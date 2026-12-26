// @vitest-environment node
import { expect, it, vi } from 'vitest';
import { ADMIN, setupApp } from './helpers';

vi.mock('@prisma/client', () => ({
  PrismaClient: class {
    $connect = async () => {
      throw new Error('connect ECONNREFUSED');
    };
  },
}));

const ctx = setupApp();

it('database đã cấu hình nhưng chưa kết nối được: admin trong file vẫn vào, việc cần database trả 503', async () => {
  vi.stubEnv('DATABASE_URL', 'postgresql://u:p@localhost/db');
  const teacher = ctx.as(await ctx.token(ADMIN));
  expect((await ctx.login('hocvien-trong-db@example.com', 'matkhau-bat-ky')).status).toBe(503);
  expect((await teacher.get('/api/lms/students')).status).toBe(503);
  expect((await teacher.post('/api/lms/students', { name: 'Trần Văn An', email: 'an@example.com' })).status).toBe(503);
});
