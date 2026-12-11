import { Router } from 'express';
import { z } from 'zod';
import {
  analyzeKnowledgeGaps,
  AnswerEvaluationOutputSchema,
  calculateConceptMastery,
  DIFFICULTY_WEIGHTS,
  QuestionGenerationOutputSchema,
} from '@oryn/shared';
import type { ConfidenceLevel, DifficultyLevel, MasteryBand } from '@oryn/shared';
import { prisma } from '../../config/prisma.js';
import { requireAuth, requireWorkspaceOwnership } from '../../middleware/auth.js';
import {
  asyncHandler,
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from '../../utils/errors.js';
import { callGeminiStructured, isGeminiConfigured } from '../../services/gemini/geminiClient.js';
import {
  buildAnswerEvaluationPrompt,
  buildQuestionGenerationPrompt,
} from '../../prompts/templates.js';
import { DEMO_QUESTIONS } from '../../services/demo/gradientDescentDemo.js';

export const assessmentsRouter = Router();
assessmentsRouter.use(requireAuth);

const CreateAssessmentSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  type: z.enum(['DIAGNOSTIC', 'REASSESSMENT']).default('DIAGNOSTIC'),
  conceptIds: z.array(z.string()).optional(),
});

assessmentsRouter.post(
  '/workspaces/:id/assessments',
  asyncHandler(async (req, res) => {
    const workspaceId = String(req.params.id);
    const workspace = await requireWorkspaceOwnership(workspaceId, req.user!.userId);
    const body = CreateAssessmentSchema.parse(req.body ?? {});

    const concepts = await prisma.concept.findMany({
      where: {
        workspaceId,
        ...(body.conceptIds && body.conceptIds.length > 0
          ? { id: { in: body.conceptIds } }
          : {}),
      },
      orderBy: { createdAt: 'asc' },
    });

    if (concepts.length === 0) {
      throw new BadRequestError(
        'No concepts found in this workspace. Extract concepts before creating an assessment.'
      );
    }

    const titleToConcept = new Map(concepts.map((c) => [c.title.toLowerCase(), c]));

    let generatedQuestions = DEMO_QUESTIONS.filter((q) =>
      titleToConcept.has(q.conceptTitle.toLowerCase())
    );
    let sourceLabel: 'GEMINI' | 'DEMONSTRATION_DATASET' = 'DEMONSTRATION_DATASET';

    if (!(workspace.isDemo && !isGeminiConfigured()) && (isGeminiConfigured() || !workspace.isDemo)) {
      sourceLabel = 'GEMINI';
      const prompt = buildQuestionGenerationPrompt(
        workspace.targetTopic,
        concepts.map((c) => ({
          title: c.title,
          description: c.description,
          learningObjective: c.learningObjective,
          difficulty: c.difficulty,
        }))
      );
      const aiResult = await callGeminiStructured(
        prompt.system,
        prompt.user,
        QuestionGenerationOutputSchema
      );
      generatedQuestions = aiResult.questions;
    }

    const assessment = await prisma.assessment.create({
      data: {
        workspaceId,
        title:
          body.title ??
          (body.type === 'REASSESSMENT'
            ? `${workspace.targetTopic} — Reassessment`
            : `${workspace.targetTopic} — Diagnostic Assessment`),
        type: body.type,
      },
    });

    const createdQuestions = [];
    let order = 0;
    for (const q of generatedQuestions) {
      const concept =
        titleToConcept.get(q.conceptTitle.toLowerCase()) ?? concepts[0]!;
      const created = await prisma.question.create({
        data: {
          assessmentId: assessment.id,
          conceptId: concept.id,
          questionText: q.questionText,
          questionType: q.questionType,
          difficulty: q.difficulty,
          options: q.options ? (q.options as object) : undefined,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          learningObjective: q.learningObjective,
          orderIndex: order++,
        },
        select: {
          id: true,
          conceptId: true,
          questionText: true,
          questionType: true,
          difficulty: true,
          options: true,
          learningObjective: true,
          orderIndex: true,
        },
      });
      createdQuestions.push(created);
    }

    res.status(201).json({
      success: true,
      data: {
        source: sourceLabel,
        assessment: {
          ...assessment,
          questions: createdQuestions,
        },
      },
    });
  })
);

assessmentsRouter.get(
  '/assessments/:id',
  asyncHandler(async (req, res) => {
    const assessment = await prisma.assessment.findUnique({
      where: { id: String(req.params.id) },
      include: {
        workspace: { select: { id: true, ownerId: true, title: true, isDemo: true } },
        questions: {
          orderBy: { orderIndex: 'asc' },
          select: {
            id: true,
            conceptId: true,
            concept: { select: { id: true, title: true } },
            questionText: true,
            questionType: true,
            difficulty: true,
            options: true,
            learningObjective: true,
            orderIndex: true,
            // Never expose correctAnswer or explanation before submission
          },
        },
        attempts: {
          where: { userId: req.user!.userId },
          orderBy: { startedAt: 'desc' },
          take: 5,
        },
      },
    });

    if (!assessment) throw new NotFoundError('Assessment not found');
    if (assessment.workspace.ownerId !== req.user!.userId) {
      throw new ForbiddenError('You do not have access to this assessment');
    }

    res.json({ success: true, data: { assessment } });
  })
);

assessmentsRouter.post(
  '/assessments/:id/attempts',
  asyncHandler(async (req, res) => {
    const assessment = await prisma.assessment.findUnique({
      where: { id: String(req.params.id) },
      include: { workspace: { select: { ownerId: true } } },
    });

    if (!assessment) throw new NotFoundError('Assessment not found');
    if (assessment.workspace.ownerId !== req.user!.userId) {
      throw new ForbiddenError('You do not have access to this assessment');
    }

    const attempt = await prisma.attempt.create({
      data: {
        assessmentId: assessment.id,
        userId: req.user!.userId,
        status: 'IN_PROGRESS',
      },
    });

    res.status(201).json({ success: true, data: { attempt } });
  })
);

const SubmitAttemptSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        answer: z.string(),
      })
    )
    .min(1),
});

function evaluateShortAnswerDeterministic(
  studentAnswer: string,
  correctAnswer: string
): { fraction: number; isCorrect: boolean; feedback: string } {
  const s = studentAnswer.trim().toLowerCase();
  const c = correctAnswer.trim().toLowerCase();
  if (!s) {
    return {
      fraction: 0,
      isCorrect: false,
      feedback: 'No answer was provided.',
    };
  }
  if (s === c || s.includes(c)) {
    return {
      fraction: 1,
      isCorrect: true,
      feedback: 'Your response captures the key concept accurately.',
    };
  }

  const keywords = c
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4);
  if (keywords.length === 0) {
    return {
      fraction: 0,
      isCorrect: false,
      feedback: `Expected answer: ${correctAnswer}`,
    };
  }

  const matched = keywords.filter((kw) => s.includes(kw)).length;
  const ratio = matched / keywords.length;
  if (ratio >= 0.5) {
    return {
      fraction: Math.min(0.8, Math.round(ratio * 100) / 100),
      isCorrect: ratio >= 0.7,
      feedback: 'Partially accurate response; review the full technical explanation for precision.',
    };
  }

  return {
    fraction: 0,
    isCorrect: false,
    feedback: 'Your response missed key conceptual elements. Review the explanation and foundational prerequisites.',
  };
}

assessmentsRouter.post(
  '/attempts/:id/submit',
  asyncHandler(async (req, res) => {
    const attemptId = String(req.params.id);
    const body = SubmitAttemptSchema.parse(req.body);

    const attempt = await prisma.attempt.findUnique({
      where: { id: attemptId },
      include: {
        assessment: {
          include: {
            workspace: true,
            questions: {
              include: { concept: true },
            },
          },
        },
      },
    });

    if (!attempt) throw new NotFoundError('Attempt not found');
    if (attempt.userId !== req.user!.userId) {
      throw new ForbiddenError('You do not own this attempt');
    }
    if (attempt.status === 'SUBMITTED') {
      throw new BadRequestError('This attempt has already been submitted');
    }

    const questionMap = new Map(attempt.assessment.questions.map((q) => [q.id, q]));
    const answerResults = [];

    for (const item of body.answers) {
      const q = questionMap.get(item.questionId);
      if (!q) continue;

      const diffWeight = DIFFICULTY_WEIGHTS[q.difficulty as DifficultyLevel] ?? 1.0;
      let isCorrect = false;
      let awardedFraction = 0;
      let feedback = q.explanation;
      let evaluationSource = 'DETERMINISTIC';

      if (q.questionType === 'MULTIPLE_CHOICE' || q.questionType === 'TRUE_FALSE') {
        isCorrect =
          item.answer.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
        awardedFraction = isCorrect ? 1 : 0;
        feedback = isCorrect
          ? `Correct. ${q.explanation}`
          : `Incorrect (correct answer: ${q.correctAnswer}). ${q.explanation}`;
      } else {
        if (isGeminiConfigured() && item.answer.trim().length > 0) {
          evaluationSource = 'GEMINI_VALIDATED';
          const evalPrompt = buildAnswerEvaluationPrompt(
            q.concept.title,
            q.questionText,
            q.correctAnswer,
            item.answer
          );
          const aiEval = await callGeminiStructured(
            evalPrompt.system,
            evalPrompt.user,
            AnswerEvaluationOutputSchema
          );
          isCorrect = aiEval.isCorrect;
          awardedFraction = aiEval.awardedScore;
          feedback = `${aiEval.feedback} (${aiEval.explanation})`;
        } else {
          const det = evaluateShortAnswerDeterministic(item.answer, q.correctAnswer);
          isCorrect = det.isCorrect;
          awardedFraction = det.fraction;
          feedback = `${det.feedback} Reference: ${q.explanation}`;
        }
      }

      const saved = await prisma.answerResponse.upsert({
        where: {
          attemptId_questionId: {
            attemptId: attempt.id,
            questionId: q.id,
          },
        },
        update: {
          submittedAnswer: item.answer,
          isCorrect,
          awardedFraction,
          difficultyWeight: diffWeight,
          feedback,
          evaluationSource,
        },
        create: {
          attemptId: attempt.id,
          questionId: q.id,
          submittedAnswer: item.answer,
          isCorrect,
          awardedFraction,
          difficultyWeight: diffWeight,
          feedback,
          evaluationSource,
        },
      });

      answerResults.push({
        ...saved,
        questionText: q.questionText,
        correctAnswer: q.correctAnswer,
        conceptId: q.conceptId,
        conceptTitle: q.concept.title,
      });
    }

    const totalPossible = answerResults.reduce((s, r) => s + r.difficultyWeight, 0);
    const totalEarned = answerResults.reduce(
      (s, r) => s + r.awardedFraction * r.difficultyWeight,
      0
    );
    const overallScore =
      totalPossible > 0 ? Math.round((100 * totalEarned) / totalPossible) : 0;

    await prisma.attempt.update({
      where: { id: attempt.id },
      data: {
        status: 'SUBMITTED',
        overallScore,
        submittedAt: new Date(),
      },
    });

    // Deterministically recalculate mastery for every concept in this workspace
    const workspaceId = attempt.assessment.workspaceId;
    const userId = req.user!.userId;
    const workspaceConcepts = await prisma.concept.findMany({
      where: { workspaceId },
    });

    for (const concept of workspaceConcepts) {
      const allResponses = await prisma.answerResponse.findMany({
        where: {
          attempt: { userId, status: 'SUBMITTED' },
          question: { conceptId: concept.id },
        },
        include: {
          question: { select: { difficulty: true } },
        },
      });

      const mastery = calculateConceptMastery(
        allResponses.map((r) => ({
          correctnessFraction: r.awardedFraction,
          difficulty: r.question.difficulty as DifficultyLevel,
        }))
      );

      await prisma.conceptMastery.upsert({
        where: {
          userId_conceptId: { userId, conceptId: concept.id },
        },
        update: {
          score: mastery.score,
          evidenceCount: mastery.evidenceCount,
          confidence: mastery.confidence,
          band: mastery.band,
          lastAttemptId: attempt.id,
        },
        create: {
          userId,
          conceptId: concept.id,
          score: mastery.score,
          evidenceCount: mastery.evidenceCount,
          confidence: mastery.confidence,
          band: mastery.band,
          lastAttemptId: attempt.id,
        },
      });
    }

    // Recompute gaps & update personalized learning path
    const updatedMasteries = await prisma.conceptMastery.findMany({
      where: { userId, concept: { workspaceId } },
      include: { concept: true },
    });

    const conceptIds = workspaceConcepts.map((c) => c.id);
    const edges = await prisma.conceptPrerequisite.findMany({
      where: {
        prerequisiteId: { in: conceptIds },
        dependentId: { in: conceptIds },
      },
    });

    const masteryByConcept = new Map(updatedMasteries.map((m) => [m.conceptId, m]));
    const snapshots = workspaceConcepts.map((c) => {
      const m = masteryByConcept.get(c.id);
      return {
        conceptId: c.id,
        title: c.title,
        difficulty: c.difficulty as DifficultyLevel,
        score: m?.score ?? null,
        evidenceCount: m?.evidenceCount ?? 0,
        confidence: (m?.confidence ?? 'NONE') as ConfidenceLevel,
        band: (m?.band ?? 'UNASSESSED') as MasteryBand,
      };
    });

    const gapAnalysis = analyzeKnowledgeGaps(
      snapshots,
      edges.map((e) => ({
        prerequisiteId: e.prerequisiteId,
        dependentId: e.dependentId,
      }))
    );

    // Save or refresh the active learning path
    await prisma.learningPath.deleteMany({
      where: { userId, workspaceId },
    });

    const learningPath = await prisma.learningPath.create({
      data: {
        userId,
        workspaceId,
        summary:
          gapAnalysis.gaps.length > 0
            ? `Prioritizing ${gapAnalysis.gaps[0]!.title} first to resolve foundational prerequisites.`
            : 'All assessed concepts meet proficiency thresholds.',
        items: {
          create: gapAnalysis.gaps.map((g) => ({
            conceptId: g.conceptId,
            priority: g.priority,
            reason: g.explanation,
            evidenceType: g.evidenceType,
            estimatedMinutes: g.estimatedMinutes,
            status: 'PENDING',
          })),
        },
      },
      include: {
        items: {
          orderBy: { priority: 'asc' },
          include: { concept: true },
        },
      },
    });

    res.json({
      success: true,
      data: {
        attemptId: attempt.id,
        overallScore,
        responses: answerResults,
        gapAnalysis,
        learningPath,
      },
    });
  })
);
