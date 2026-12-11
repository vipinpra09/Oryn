import { Router } from 'express';
import { analyzeKnowledgeGaps, validateAndSortGraph } from '@oryn/shared';
import type { DifficultyLevel, MasteryBand, ConfidenceLevel } from '@oryn/shared';
import { prisma } from '../../config/prisma.js';
import { requireAuth, requireWorkspaceOwnership } from '../../middleware/auth.js';
import { asyncHandler } from '../../utils/errors.js';

export const graphRouter = Router();
graphRouter.use(requireAuth);

async function buildGraphPayload(workspaceId: string, userId: string) {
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

  const validation = validateAndSortGraph(
    concepts.map((c) => ({ id: c.id, title: c.title })),
    edges.map((e) => ({
      id: e.id,
      prerequisiteId: e.prerequisiteId,
      dependentId: e.dependentId,
      reason: e.relationshipReason,
      confidence: e.confidence,
    }))
  );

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

  const nodes = concepts.map((c) => {
    const m = c.masteryRecords[0];
    return {
      id: c.id,
      title: c.title,
      description: c.description,
      learningObjective: c.learningObjective,
      difficulty: c.difficulty,
      score: m?.score ?? null,
      evidenceCount: m?.evidenceCount ?? 0,
      confidence: m?.confidence ?? 'NONE',
      band: m?.band ?? 'UNASSESSED',
      isRecommendedNext: gapAnalysis.recommendedNextConceptId === c.id,
    };
  });

  const formattedEdges = edges.map((e) => ({
    id: e.id,
    source: e.prerequisiteId,
    target: e.dependentId,
    relationshipReason: e.relationshipReason,
    confidence: e.confidence,
  }));

  return {
    nodes,
    edges: formattedEdges,
    validation,
    recommendedNextConceptId: gapAnalysis.recommendedNextConceptId,
  };
}

graphRouter.post(
  '/workspaces/:id/validate-graph',
  asyncHandler(async (req, res) => {
    const workspaceId = String(req.params.id);
    await requireWorkspaceOwnership(workspaceId, req.user!.userId);
    const payload = await buildGraphPayload(workspaceId, req.user!.userId);

    res.json({
      success: true,
      data: {
        validation: payload.validation,
      },
    });
  })
);

graphRouter.get(
  '/workspaces/:id/graph',
  asyncHandler(async (req, res) => {
    const workspaceId = String(req.params.id);
    await requireWorkspaceOwnership(workspaceId, req.user!.userId);
    const payload = await buildGraphPayload(workspaceId, req.user!.userId);

    res.json({
      success: true,
      data: payload,
    });
  })
);
