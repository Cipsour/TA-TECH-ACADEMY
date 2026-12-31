// @vitest-environment node
import { expect, it, vi } from 'vitest';
import { ADMIN, setupApp } from './helpers';

interface Row { id: string; email: string; name: string; role: string; passwordHash: string; phone: string | null; avatarUrl: null; createdAt: Date }
const db = vi.hoisted(() => ({ users: [] as unknown[] }));
const rows = db.users as Row[];

vi.mock('@prisma/client', () => ({
  PrismaClient: class {
    $connect = async () => undefined;
    user = {
      findUnique: async ({ where }: { where: { id?: string; email?: string } }) =>
        rows.find((u) => (where.id ? u.id === where.id : u.email === where.email)) ?? null,
      findMany: async () => rows,
      create: async ({ data }: { data: Omit<Row, 'createdAt' | 'avatarUrl'> }) => {
        if (rows.some((u) => u.email === data.email)) throw Object.assign(new Error('unique'), { code: 'P2002' });
        const row: Row = { ...data, avatarUrl: null, createdAt: new Date() };
        rows.push(row);
        return row;
      },
      updateMany: async ({ where, data }: { where: { id: string; passwordHash?: string }; data: Partial<Row> }) => {
        const hit = rows.filter((u) => u.id === where.id && (!where.passwordHash || u.passwordHash === where.passwordHash));
        for (const u of hit) Object.assign(u, data);
        return { count: hit.length };
      },
    };
  },
}));

const ctx = setupApp();

it('có Prisma: tài khoản mới vào database, admin trong file vẫn dùng được, danh sách gộp cả hai', async () => {
  vi.stubEnv('DATABASE_URL', 'postgresql://u:p@localhost/db');
  const teacher = ctx.as(await ctx.token(ADMIN));
  const res = await teacher.post('/api/lms/students', { name: 'Trần Văn An', email: 'an@example.com' });
  expect(res.status).toBe(201);
  expect(rows.map((u) => u.email)).toEqual(['an@example.com']);

  const emails = (await teacher.get('/api/lms/students')).body.students.map((s: { email: string }) => s.email);
  expect(emails.sort()).toEqual(['an@example.com', 'hocvien@tuananhtinhoc.info.vn']);
  // Trùng với tài khoản trong file hay trong database đều 409
  for (const email of emails) expect((await teacher.post('/api/lms/students', { name: 'Trùng', email })).status).toBe(409);

  const old = await ctx.token({ email: 'an@example.com', password: res.body.temporaryPassword });
  const reset = await teacher.post(`/api/lms/students/${res.body.student.id}/reset-password`);
  expect((await ctx.as(old).get('/api/auth/me')).status).toBe(401);
  expect((await ctx.login('an@example.com', reset.body.temporaryPassword)).status).toBe(200);

  // Sửa thì ghi vào database; khóa nằm ở file riêng, không cần thêm cột
  const id = res.body.student.id as string;
  const edited = await teacher.patch(`/api/lms/students/${id}`, { name: 'Trần Văn Anh', phone: '0912345678', locked: true });
  expect(edited.body.student).toMatchObject({ name: 'Trần Văn Anh', phone: '0912345678' });
  expect(rows[0]).toMatchObject({ name: 'Trần Văn Anh', phone: '0912345678' });
  expect(rows[0]).not.toHaveProperty('lockedAt');
  expect((await ctx.login('an@example.com', reset.body.temporaryPassword)).status).toBe(403);
});
