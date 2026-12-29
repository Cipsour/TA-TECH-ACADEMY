import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import request from 'supertest';
import { afterEach, beforeEach, vi } from 'vitest';
import { createApp } from '../../app';
import type { SubmissionNotice } from '../notify';

// src/test/setup.ts dùng chung cho mọi test và cần vài biến của trình duyệt; test server chạy môi trường node.
if (typeof document === 'undefined') {
  vi.stubGlobal('window', {});
  vi.stubGlobal('Element', class {});
  vi.stubGlobal('document', { body: { style: {}, childNodes: [], removeChild: () => undefined } });
}

// scrypt cố ý tốn CPU: máy bận chạy nhiều file test cùng lúc có thể vượt 5 giây mặc định
vi.setConfig({ testTimeout: 30_000 });

export const ADMIN = { email: 'admin@tuananhtinhoc.info.vn', password: 'Admin@123456' };
export const STUDENT = { email: 'hocvien@tuananhtinhoc.info.vn', password: 'Hocvien@123456' };

/** Mỗi test: thư mục dữ liệu tạm và app mới. */
export function setupApp() {
  const ctx = {
    dir: '',
    app: undefined as unknown as ReturnType<typeof createApp>,
    notices: [] as SubmissionNotice[],
    file: (name: string) => path.join(ctx.dir, name),
    readJson: async <T>(name: string) => JSON.parse(await fs.readFile(ctx.file(name), 'utf-8')) as T,
    uploads: () => fs.readdir(ctx.file('uploads')).catch(() => [] as string[]),
    login: (email: string, password: string) => request(ctx.app).post('/api/auth/login').send({ email, password }),
    token: async (who: { email: string; password: string }) => {
      const res = await ctx.login(who.email, who.password);
      if (res.status !== 200) throw new Error(`Đăng nhập lỗi ${res.status}: ${res.text}`);
      return res.body.token as string;
    },
    as: (token: string) => {
      const auth = { Authorization: `Bearer ${token}` };
      return {
        get: (url: string) => request(ctx.app).get(url).set(auth),
        post: (url: string, body?: object) => request(ctx.app).post(url).set(auth).send(body),
        patch: (url: string, body: object) => request(ctx.app).patch(url).set(auth).send(body),
        put: (url: string) => request(ctx.app).put(url).set(auth),
        del: (url: string) => request(ctx.app).delete(url).set(auth),
        upload: (url: string) => request(ctx.app).post(url).set(auth),
      };
    },
    restart: () => {
      ctx.app = createApp({ onSubmission: (n) => void ctx.notices.push(n) });
    },
  };

  beforeEach(async () => {
    vi.useRealTimers();
    ctx.dir = await fs.mkdtemp(path.join(os.tmpdir(), 'ta-lms-'));
    vi.stubEnv('DATA_DIR', ctx.dir);
    vi.stubEnv('DATABASE_URL', '');
    vi.stubEnv('NODE_ENV', 'test');
    for (const k of ['TELEGRAM_BOT_TOKEN', 'GMAIL_USER', 'ADMIN_PASSWORD', 'STUDENT_SEED_PASSWORD', 'JWT_SECRET', 'AUTH_SALT']) vi.stubEnv(k, '');
    ctx.notices = [];
    ctx.restart();
  });
  afterEach(async () => {
    vi.unstubAllEnvs();
    await fs.rm(ctx.dir, { recursive: true, force: true });
  });
  return ctx;
}
