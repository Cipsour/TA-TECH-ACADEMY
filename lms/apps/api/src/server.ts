import { loadEnv } from './config/env';
import { createLogger } from './lib/logger';
import { createPrisma } from './lib/prisma';
import { createApp } from './app';
import { purgeExpiredSessions } from './modules/auth/auth.service';

const env = loadEnv();
const logger = createLogger(env.LOG_LEVEL);
const db = createPrisma(env.DATABASE_URL);
const app = createApp({ env, db, logger });

const server = app.listen(env.PORT, '127.0.0.1', () => {
  logger.info({ port: env.PORT }, 'LMS API đang chạy');
});

// Dọn phiên hết hạn mỗi giờ.
const timer = setInterval(() => {
  purgeExpiredSessions(db).catch((err: unknown) => logger.error({ err }, 'Không dọn được phiên hết hạn'));
}, 3600_000);

function shutdown(signal: string) {
  logger.info({ signal }, 'Đang dừng LMS API');
  clearInterval(timer);
  server.close(() => {
    db.$disconnect().finally(() => process.exit(0));
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
