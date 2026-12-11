import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { LoginRequestSchema, RegisterRequestSchema } from '@oryn/shared';
import { prisma } from '../../config/prisma.js';
import { asyncHandler, BadRequestError, UnauthorizedError } from '../../utils/errors.js';
import { requireAuth, signAuthToken } from '../../middleware/auth.js';

export const authRouter = Router();

authRouter.post(
  '/register',
  asyncHandler(async (req, res) => {
    const body = RegisterRequestSchema.parse(req.body);
    const email = body.email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new BadRequestError('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    const user = await prisma.user.create({
      data: {
        name: body.name,
        email,
        passwordHash,
        isGuest: false,
        accessibilitySettings: {
          create: {},
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        isGuest: true,
        createdAt: true,
      },
    });

    const token = signAuthToken({
      userId: user.id,
      email: user.email,
      isGuest: user.isGuest,
    });

    res.status(201).json({
      success: true,
      data: { user, token },
    });
  })
);

authRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    const body = LoginRequestSchema.parse(req.body);
    const email = body.email.toLowerCase();

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const valid = await bcrypt.compare(body.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = signAuthToken({
      userId: user.id,
      email: user.email,
      isGuest: user.isGuest,
    });

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          isGuest: user.isGuest,
          createdAt: user.createdAt,
        },
        token,
      },
    });
  })
);

authRouter.post(
  '/guest',
  asyncHandler(async (_req, res) => {
    const suffix = crypto.randomBytes(4).toString('hex');
    const guestEmail = `guest-${suffix}@demo.oryn.local`;
    const passwordHash = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 8);

    const user = await prisma.user.create({
      data: {
        name: 'Guest Learner (Demo)',
        email: guestEmail,
        passwordHash,
        isGuest: true,
        accessibilitySettings: {
          create: {},
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        isGuest: true,
        createdAt: true,
      },
    });

    const token = signAuthToken({
      userId: user.id,
      email: user.email,
      isGuest: true,
    });

    res.status(201).json({
      success: true,
      data: { user, token },
    });
  })
);

authRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: {
        id: true,
        name: true,
        email: true,
        isGuest: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new UnauthorizedError('User account no longer exists');
    }

    res.json({
      success: true,
      data: { user },
    });
  })
);
