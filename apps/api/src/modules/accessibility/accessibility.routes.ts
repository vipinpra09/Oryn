import { Router } from 'express';
import { AccessibilityUpdateSchema } from '@oryn/shared';
import { prisma } from '../../config/prisma.js';
import { requireAuth } from '../../middleware/auth.js';
import { asyncHandler } from '../../utils/errors.js';

export const accessibilityRouter = Router();

accessibilityRouter.use(requireAuth);

accessibilityRouter.get(
  '/me/accessibility',
  asyncHandler(async (req, res) => {
    let settings = await prisma.accessibilitySettings.findUnique({
      where: { userId: req.user!.userId },
    });

    if (!settings) {
      settings = await prisma.accessibilitySettings.create({
        data: { userId: req.user!.userId },
      });
    }

    res.json({
      success: true,
      data: { settings },
    });
  })
);

accessibilityRouter.patch(
  '/me/accessibility',
  asyncHandler(async (req, res) => {
    const updates = AccessibilityUpdateSchema.parse(req.body);

    const settings = await prisma.accessibilitySettings.upsert({
      where: { userId: req.user!.userId },
      update: updates,
      create: {
        userId: req.user!.userId,
        ...updates,
      },
    });

    res.json({
      success: true,
      data: { settings },
    });
  })
);
