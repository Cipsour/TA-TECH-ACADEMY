import { randomUUID } from 'node:crypto';
import express, { type Express } from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import type { Env } from './config/env';
import type { Db } from './lib/prisma';
import type { Logger } from './lib/logger';
import { loadSession } from './middleware/session';
import { cors, originCheck } from './middleware/security';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './modules/auth/auth.routes';
import { usersRouter } from './modules/users/users.routes';
import { classesRouter } from './modules/classes/classes.routes';
import { coursesRouter } from './modules/courses/courses.routes';
import { meRouter } from './modules/me/me.routes';
import { notFound } from './lib/errors';

export interface AppDeps {
  env: Env;
  db: Db;
  logger: Logger;
}

/** Tạo Express app (không listen) để test bằng supertest. Kiến trúc: routes → services → Prisma. */
export function createApp({ env, db, logger }: AppDeps): Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY);
  app.set('query parser', 'simple');

  app.use(
    pinoHttp({
      logger,
      genReqId: (req, res) => {
        const incoming = req.headers['x-request-id'];
        const id = typeof incoming === 'string' && /^[\w-]{8,64}$/.test(incoming) ? incoming : randomUUID();
        res.setHeader('X-Request-Id', id);
        return id;
      },
      autoLogging: env.NODE_ENV !== 'test'
    })
  );
  app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'same-site' } }));
  app.use(cors(env.CORS_ORIGINS));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  const api = express.Router();
  api.get('/health', async (_req, res) => {
    await db.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', time: new Date().toISOString() });
  });
  api.use(originCheck(env.CORS_ORIGINS));
  api.use(loadSession(db));
  api.use('/auth', authRouter(db, env));
  api.use('/users', usersRouter(db));
  api.use('/classes', classesRouter(db, env));
  api.use('/courses', coursesRouter(db));
  api.use('/me', meRouter(db));
  api.use(() => {
    throw notFound('Đường dẫn');
  });

  app.use('/api/v1', api);
  app.use(errorHandler(logger));
  return app;
}
