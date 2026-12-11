import { Router } from 'express';
import { z } from 'zod';
import {
  LessonGenerationOutputSchema,
  UpdateConceptSchema,
} from '@oryn/shared';
import { prisma } from '../../config/prisma.js';
import { requireAuth, requireWorkspaceOwnership } from '../../middleware/auth.js';
import { asyncHandler, ForbiddenError, NotFoundError } from '../../utils/errors.js';
import { callGeminiStructured, isGeminiConfigured } from '../../services/gemini/geminiClient.js';
import { buildLessonGenerationPrompt } from '../../prompts/templates.js';
import { DEMO_LESSONS } from '../../services/demo/gradientDescentDemo.js';

export const conceptsRouter = Router();
conceptsRouter.use(requireAuth);

async function requireConceptOwnership(conceptId: string, userId: string) {
  const concept = await prisma.concept.findUnique({
    where: { id: conceptId },
    include: { workspace: true },
  });
  if (!concept) throw new NotFoundError('Concept not found');
  if (concept.workspace.ownerId !== userId) {
    throw new ForbiddenError('You do not have access to this concept');
  }
  return concept;
}

conceptsRouter.get(
  '/workspaces/:id/concepts',
  asyncHandler(async (req, res) => {
    const workspaceId = String(req.params.id);
    await requireWorkspaceOwnership(workspaceId, req.user!.userId);

    const concepts = await prisma.concept.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'asc' },
      include: {
        masteryRecords: {
          where: { userId: req.user!.userId },
        },
        prerequisites: {
          include: { prerequisite: { select: { id: true, title: true } } },
        },
        dependents: {
          include: { dependent: { select: { id: true, title: true } } },
        },
      },
    });

    res.json({ success: true, data: { concepts } });
  })
);

conceptsRouter.patch(
  '/concepts/:id',
  asyncHandler(async (req, res) => {
    const conceptId = String(req.params.id);
    await requireConceptOwnership(conceptId, req.user!.userId);
    const body = UpdateConceptSchema.parse(req.body);

    const updated = await prisma.concept.update({
      where: { id: conceptId },
      data: body,
    });

    res.json({ success: true, data: { concept: updated } });
  })
);

conceptsRouter.delete(
  '/concepts/:id',
  asyncHandler(async (req, res) => {
    const conceptId = String(req.params.id);
    await requireConceptOwnership(conceptId, req.user!.userId);

    await prisma.concept.delete({ where: { id: conceptId } });
    res.json({ success: true, data: { deleted: true } });
  })
);

conceptsRouter.get(
  '/concepts/:id/lesson',
  asyncHandler(async (req, res) => {
    const conceptId = String(req.params.id);
    const concept = await requireConceptOwnership(conceptId, req.user!.userId);

    if (concept.lessonJson) {
      res.json({
        success: true,
        data: {
          concept: {
            id: concept.id,
            title: concept.title,
            difficulty: concept.difficulty,
            workspaceId: concept.workspaceId,
          },
          lesson: concept.lessonJson,
          source: concept.workspace.isDemo ? 'DEMONSTRATION_DATASET' : 'CACHED',
        },
      });
      return;
    }

    const demoLesson = DEMO_LESSONS[concept.title];
    if (concept.workspace.isDemo && demoLesson && !isGeminiConfigured()) {
      await prisma.concept.update({
        where: { id: conceptId },
        data: { lessonJson: demoLesson as object },
      });
      res.json({
        success: true,
        data: {
          concept: {
            id: concept.id,
            title: concept.title,
            difficulty: concept.difficulty,
            workspaceId: concept.workspaceId,
          },
          lesson: demoLesson,
          source: 'DEMONSTRATION_DATASET',
        },
      });
      return;
    }

    const prompt = buildLessonGenerationPrompt(
      concept.title,
      concept.description,
      concept.learningObjective
    );
    const lesson = await callGeminiStructured(
      prompt.system,
      prompt.user,
      LessonGenerationOutputSchema
    );

    await prisma.concept.update({
      where: { id: conceptId },
      data: { lessonJson: lesson as object },
    });

    res.json({
      success: true,
      data: {
        concept: {
          id: concept.id,
          title: concept.title,
          difficulty: concept.difficulty,
          workspaceId: concept.workspaceId,
        },
        lesson,
        source: 'GEMINI',
      },
    });
  })
);

const PracticeSubmissionSchema = z.object({
  answers: z
    .array(
      z.object({
        questionIndex: z.number().int().min(0),
        answer: z.string().trim().min(1),
      })
    )
    .min(1),
});

conceptsRouter.post(
  '/concepts/:id/practice',
  asyncHandler(async (req, res) => {
    const conceptId = String(req.params.id);
    const concept = await requireConceptOwnership(conceptId, req.user!.userId);
    const body = PracticeSubmissionSchema.parse(req.body);

    const parsedLesson = LessonGenerationOutputSchema.safeParse(concept.lessonJson);
    if (!parsedLesson.success) {
      throw new NotFoundError('Lesson has not been generated for this concept yet.');
    }

    const questions = parsedLesson.data.practiceQuestions;
    const results = body.answers.map((ans) => {
      const q = questions[ans.questionIndex];
      if (!q) {
        return {
          questionIndex: ans.questionIndex,
          isCorrect: false,
          explanation: 'Question not found.',
          correctAnswer: '',
        };
      }

      const normalizedUser = ans.answer.trim().toLowerCase();
      const normalizedCorrect = q.correctAnswer.trim().toLowerCase();
      const isCorrect =
        normalizedUser === normalizedCorrect ||
        (q.questionType === 'SHORT_ANSWER' && normalizedUser.includes(normalizedCorrect));

      return {
        questionIndex: ans.questionIndex,
        isCorrect,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      };
    });

    const correctCount = results.filter((r) => r.isCorrect).length;
    const scorePercent = Math.round((correctCount / results.length) * 100);

    // Mark matching learning path item practiceCompleted if score >= 50
    if (scorePercent >= 50) {
      await prisma.learningPathItem.updateMany({
        where: {
          conceptId,
          learningPath: { userId: req.user!.userId },
        },
        data: {
          practiceCompleted: true,
          status: 'IN_PROGRESS',
        },
      });
    }

    res.json({
      success: true,
      data: {
        scorePercent,
        correctCount,
        totalQuestions: results.length,
        results,
      },
    });
  })
);
