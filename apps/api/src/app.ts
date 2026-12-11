import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { accessibilityRouter } from './modules/accessibility/accessibility.routes.js';
import { workspacesRouter } from './modules/workspaces/workspaces.routes.js';
import { materialsRouter } from './modules/materials/materials.routes.js';
import { conceptsRouter } from './modules/concepts/concepts.routes.js';
import { graphRouter } from './modules/graph/graph.routes.js';
import { assessmentsRouter } from './modules/assessments/assessments.routes.js';
import { masteryRouter } from './modules/mastery/mastery.routes.js';
import { learningPathsRouter } from './modules/learning-paths/learningPaths.routes.js';
import { isGeminiConfigured } from './services/gemini/geminiClient.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api/v1', apiLimiter);

  app.get('/api/v1/health', (_req, res) => {
    res.json({
      success: true,
      data: {
        status: 'ok',
        service: 'oryn-api',
        geminiConfigured: isGeminiConfigured(),
        timestamp: new Date().toISOString(),
      },
    });
  });

  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/users', accessibilityRouter);
  app.use('/api/v1/workspaces', workspacesRouter);
  app.use('/api/v1', materialsRouter);
  app.use('/api/v1', conceptsRouter);
  app.use('/api/v1', graphRouter);
  app.use('/api/v1', assessmentsRouter);
  app.use('/api/v1', masteryRouter);
  app.use('/api/v1', learningPathsRouter);

  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      error: { code: 'NOT_FOUND', message: 'Endpoint not found' },
    });
  });

  app.use(errorHandler);
  return app;
}
