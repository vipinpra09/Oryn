import { Router } from 'express';
import { analyzeKnowledgeGaps } from '@oryn/shared';
import type { ConfidenceLevel, DifficultyLevel, MasteryBand } from '@oryn/shared';
import { prisma } from '../../config/prisma.js';
import { requireAuth, requireWorkspaceOwnership } from '../../middleware/auth.js';
import { asyncHandler, ForbiddenError, NotFoundError } from '../../utils/errors.js';

export const learningPathsRouter = Router();
learningPathsRouter.use(requireAuth);

learningPathsRouter.post(
  '/workspaces/:id/learning-paths',
  asyncHandler(async (req, res) => {
    const workspaceId = String(req.params.id);
    const userId = req.user!.userId;
    await requireWorkspaceOwnership(workspaceId, userId);

    const concepts = await prisma.concept.findMany({
      where: { workspaceId },
      include: {
        masteryRecords: { where: { userId } },
      },
    });

    const conceptIds = concepts.map((c) => c.id);
    const edges = await prisma.conceptPrerequisite.findMany({
      where: {
        prerequisiteId: { in: conceptIds },
        dependentId: { in: conceptIds },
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

    await prisma.learningPath.deleteMany({
      where: { userId, workspaceId },
    });

    const learningPath = await prisma.learningPath.create({
      data: {
        userId,
        workspaceId,
        summary:
          gapAnalysis.gaps.length > 0
            ? `Recommended starting point: ${gapAnalysis.gaps[0]!.title}`
            : 'No unresolved knowledge gaps detected.',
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
          include: {
            concept: {
              include: {
                masteryRecords: { where: { userId } },
              },
            },
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      data: { learningPath },
    });
  })
);

learningPathsRouter.get(
  '/learning-paths/:id',
  asyncHandler(async (req, res) => {
    const learningPath = await prisma.learningPath.findUnique({
      where: { id: String(req.params.id) },
      include: {
        items: {
          orderBy: { priority: 'asc' },
          include: {
            concept: {
              include: {
                masteryRecords: { where: { userId: req.user!.userId } },
              },
            },
          },
        },
      },
    });

    if (!learningPath) throw new NotFoundError('Learning path not found');
    if (learningPath.userId !== req.user!.userId) {
      throw new ForbiddenError('You do not have access to this learning path');
    }

    res.json({ success: true, data: { learningPath } });
  })
);

learningPathsRouter.post(
  '/learning-paths/:id/items/:itemId/complete',
  asyncHandler(async (req, res) => {
    const learningPathId = String(req.params.id);
    const itemId = String(req.params.itemId);

    const pathRecord = await prisma.learningPath.findUnique({
      where: { id: learningPathId },
    });
    if (!pathRecord) throw new NotFoundError('Learning path not found');
    if (pathRecord.userId !== req.user!.userId) {
      throw new ForbiddenError('You do not have access to this learning path');
    }

    const updatedItem = await prisma.learningPathItem.update({
      where: { id: itemId },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
      },
      include: { concept: true },
    });

    res.json({ success: true, data: { item: updatedItem } });
  })
);
