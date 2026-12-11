import { Router } from 'express';
import { analyzeKnowledgeGaps } from '@oryn/shared';
import type { ConfidenceLevel, DifficultyLevel, MasteryBand } from '@oryn/shared';
import { prisma } from '../../config/prisma.js';
import { requireAuth, requireWorkspaceOwnership } from '../../middleware/auth.js';
import { asyncHandler } from '../../utils/errors.js';

export const masteryRouter = Router();
masteryRouter.use(requireAuth);

masteryRouter.get(
  '/workspaces/:id/mastery',
  asyncHandler(async (req, res) => {
    const workspaceId = String(req.params.id);
    const userId = req.user!.userId;
    await requireWorkspaceOwnership(workspaceId, userId);

    const concepts = await prisma.concept.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'asc' },
      include: {
        masteryRecords: {
          where: { userId },
        },
      },
    });

    const conceptIds = concepts.map((c) => c.id);
    const edges = await prisma.conceptPrerequisite.findMany({
      where: {
        prerequisiteId: { in: conceptIds },
        dependentId: { in: conceptIds },
      },
    });

    const latestAttempt = await prisma.attempt.findFirst({
      where: {
        userId,
        status: 'SUBMITTED',
        assessment: { workspaceId },
      },
      orderBy: { submittedAt: 'desc' },
      include: {
        responses: {
          include: {
            question: {
              select: {
                id: true,
                questionText: true,
                conceptId: true,
                difficulty: true,
              },
            },
          },
        },
      },
    });

    const snapshots = concepts.map((c) => {
      const m = c.masteryRecords[0];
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

    const assessedScores = snapshots
      .map((s) => s.score)
      .filter((s): s is number => s !== null);
    const overallMastery =
      assessedScores.length > 0
        ? Math.round(assessedScores.reduce((a, b) => a + b, 0) / assessedScores.length)
        : null;

    res.json({
      success: true,
      data: {
        overallMastery,
        latestAttemptScore: latestAttempt?.overallScore ?? null,
        latestAttemptAt: latestAttempt?.submittedAt ?? null,
        evidence: latestAttempt?.responses ?? [],
        concepts: snapshots,
        gapAnalysis,
      },
    });
  })
);

masteryRouter.get(
  '/workspaces/:id/progress',
  asyncHandler(async (req, res) => {
    const workspaceId = String(req.params.id);
    const userId = req.user!.userId;
    await requireWorkspaceOwnership(workspaceId, userId);

    const [concepts, attempts, learningPath] = await Promise.all([
      prisma.concept.findMany({
        where: { workspaceId },
        include: {
          masteryRecords: { where: { userId } },
        },
      }),
      prisma.attempt.findMany({
        where: {
          userId,
          status: 'SUBMITTED',
          assessment: { workspaceId },
        },
        orderBy: { submittedAt: 'asc' },
        include: {
          assessment: { select: { title: true, type: true } },
        },
      }),
      prisma.learningPath.findFirst({
        where: { userId, workspaceId },
        orderBy: { updatedAt: 'desc' },
        include: {
          items: { orderBy: { priority: 'asc' } },
        },
      }),
    ]);

    const conceptMastery = concepts.map((c) => ({
      conceptId: c.id,
      title: c.title,
      score: c.masteryRecords[0]?.score ?? null,
      band: c.masteryRecords[0]?.band ?? 'UNASSESSED',
      confidence: c.masteryRecords[0]?.confidence ?? 'NONE',
      evidenceCount: c.masteryRecords[0]?.evidenceCount ?? 0,
    }));

    const completedConcepts = conceptMastery.filter(
      (c) => c.score !== null && c.score >= 80
    ).length;
    const revisionConcepts = conceptMastery.filter(
      (c) => c.score !== null && c.score < 60
    ).length;

    const totalPathItems = learningPath?.items.length ?? 0;
    const completedPathItems =
      learningPath?.items.filter((i) => i.status === 'COMPLETED').length ?? 0;

    res.json({
      success: true,
      data: {
        conceptMastery,
        assessmentHistory: attempts.map((a) => ({
          attemptId: a.id,
          title: a.assessment.title,
          type: a.assessment.type,
          overallScore: a.overallScore,
          submittedAt: a.submittedAt,
        })),
        summary: {
          totalConcepts: concepts.length,
          completedConcepts,
          revisionConcepts,
          learningPathCompletionPercent:
            totalPathItems > 0
              ? Math.round((completedPathItems / totalPathItems) * 100)
              : null,
          sufficientTrendData: attempts.length >= 2,
        },
      },
    });
  })
);
