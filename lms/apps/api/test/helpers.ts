import request from 'supertest';
import type { Express } from 'express';
import type { Role } from '@ta-lms/shared';
import { createApp } from '../src/app';
import { loadEnv } from '../src/config/env';
import { createLogger } from '../src/lib/logger';
import { createPrisma, type Db } from '../src/lib/prisma';
import { hashPassword } from '../src/lib/password';

export const ORIGIN = 'http://lms.test';
const env = loadEnv();
export const db: Db = createPrisma(env.DATABASE_URL);
export const app: Express = createApp({ env, db, logger: createLogger('silent') });

/** Xoá dữ liệu giữa các test (giữ schema). */
export async function resetDb() {
  const tables = await db.$queryRaw<Array<{ tablename: string }>>`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`;
  const list = tables.map((t) => `"public"."${t.tablename}"`).join(', ');
  if (list) await db.$executeRawUnsafe(`TRUNCATE ${list} CASCADE`);
}

export async function makeUser(opts: { username: string; password?: string; roles?: Role[]; mustChangePassword?: boolean; young?: boolean; consent?: boolean }) {
  return db.user.create({
    data: {
      username: opts.username,
      fullName: `Người dùng ${opts.username}`,
      passwordHash: await hashPassword(opts.password ?? 'MatKhau-Manh-2027'),
      roles: opts.roles ?? ['STUDENT'],
      mustChangePassword: opts.mustChangePassword ?? false,
      isYoungLearner: opts.young ?? false,
      consentMethod: opts.consent === false ? null : 'PAPER',
      guardianConsentAt: opts.consent === false ? null : new Date()
    }
  });
}

/** Đăng nhập và trả agent giữ cookie. */
export async function loginAs(username: string, password = 'MatKhau-Manh-2027') {
  const agent = request.agent(app);
  const res = await agent.post('/api/v1/auth/login').set('Origin', ORIGIN).send({ identifier: username, password });
  if (res.status !== 200) throw new Error(`Đăng nhập ${username} thất bại: ${res.status} ${JSON.stringify(res.body)}`);
  return agent;
}
