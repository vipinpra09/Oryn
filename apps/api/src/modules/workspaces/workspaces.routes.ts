import { Router } from 'express';
import { CreateWorkspaceSchema, UpdateWorkspaceSchema } from '@oryn/shared';
import { prisma } from '../../config/prisma.js';
import { requireAuth, requireWorkspaceOwnership } from '../../middleware/auth.js';
import { asyncHandler } from '../../utils/errors.js';

export const workspacesRouter = Router();

workspacesRouter.use(requireAuth);

workspacesRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const body = CreateWorkspaceSchema.parse(req.body);
    const workspace = await prisma.workspace.create({
      data: {
        ownerId: req.user!.userId,
        title: body.title,
        subject: body.subject,
        targetTopic: body.targetTopic,
        description: body.description,
      },
    });

    res.status(201).json({
      success: true,
      data: { workspace },
    });
  })
);

workspacesRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const userId = req.user!.userId;
    const workspaces = await prisma.workspace.findMany({
      where: { ownerId: userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: {
          select: {
            concepts: true,
            materials: true,
            assessments: true,
          },
        },
        concepts: {
          select: {
            id: true,
            masteryRecords: {
              where: { userId },
              select: { score: true, band: true },
            },
          },
        },
      },
    });

    const formatted = workspaces.map((ws) => {
      const scores = ws.concepts
        .map((c) => c.masteryRecords[0]?.score)
        .filter((s): s is number => s !== null && s !== undefined);
      const averageMastery =
        scores.length > 0
          ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
          : null;
      const masteredCount = ws.concepts.filter(
        (c) => (c.masteryRecords[0]?.score ?? -1) >= 80
      ).length;
      const attentionCount = ws.concepts.filter((c) => {
        const score = c.masteryRecords[0]?.score;
        return score !== null && score !== undefined && score < 60;
      }).length;

      return {
        id: ws.id,
        title: ws.title,
        subject: ws.subject,
        targetTopic: ws.targetTopic,
        description: ws.description,
        isDemo: ws.isDemo,
        createdAt: ws.createdAt,
        updatedAt: ws.updatedAt,
        counts: ws._count,
        averageMastery,
        masteredCount,
        attentionCount,
      };
    });

    res.json({
      success: true,
      data: { workspaces: formatted },
    });
  })
);

workspacesRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const workspaceId = String(req.params.id);
    await requireWorkspaceOwnership(workspaceId, req.user!.userId);

    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: {
        materials: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            title: true,
            sourceType: true,
            fileName: true,
            status: true,
            createdAt: true,
          },
        },
        concepts: {
          orderBy: { createdAt: 'asc' },
          include: {
            masteryRecords: {
              where: { userId: req.user!.userId },
            },
          },
        },
        assessments: {
          orderBy: { createdAt: 'desc' },
          include: {
            attempts: {
              where: { userId: req.user!.userId },
              orderBy: { startedAt: 'desc' },
              take: 1,
            },
          },
        },
        learningPaths: {
          where: { userId: req.user!.userId },
          orderBy: { updatedAt: 'desc' },
          take: 1,
          include: {
            items: {
              orderBy: { priority: 'asc' },
              include: { concept: true },
            },
          },
        },
      },
    });

    res.json({
      success: true,
      data: { workspace },
    });
  })
);

workspacesRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const workspaceId = String(req.params.id);
    await requireWorkspaceOwnership(workspaceId, req.user!.userId);
    const body = UpdateWorkspaceSchema.parse(req.body);

    const workspace = await prisma.workspace.update({
      where: { id: workspaceId },
      data: body,
    });

    res.json({
      success: true,
      data: { workspace },
    });
  })
);

workspacesRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const workspaceId = String(req.params.id);
    await requireWorkspaceOwnership(workspaceId, req.user!.userId);

    await prisma.workspace.delete({
      where: { id: workspaceId },
    });

    res.json({
      success: true,
      data: { deleted: true },
    });
  })
);
