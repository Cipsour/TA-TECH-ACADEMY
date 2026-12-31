// @vitest-environment node
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../../app';
import type { User } from '../../db';
import { resetMailContent, type ResetMail } from '../notify';
import { ADMIN, STUDENT, setupApp } from './helpers';

const ctx = setupApp();
const NEW_PASSWORD = 'mat-khau-moi-2026';

/** App có hộp thư giả. */
function withMailbox() {
  const mails: ResetMail[] = [];
  ctx.app = createApp({ resetMailer: async (m) => void mails.push(m) });
  const forgot = (email: string) => request(ctx.app).post('/api/auth/forgot-password').send({ email });
  const reset = (token: string, newPassword = NEW_PASSWORD) => request(ctx.app).post('/api/auth/reset-password').send({ token, newPassword });
  const nextToken = async (email = STUDENT.email) => {
    const before = mails.length;
    expect((await forgot(email)).status).toBe(202);
    await vi.waitFor(() => expect(mails).toHaveLength(before + 1));
    return mails.at(-1)!.token;
  };
  return { mails, forgot, reset, nextToken };
}
const settle = () => new Promise((r) => setTimeout(r, 100));
const studentId = 'user-student-01';

describe('quên mật khẩu', () => {
  it('đặt lại được, phiên cũ mất hiệu lực, link chỉ dùng một lần', async () => {
    const old = ctx.as(await ctx.token(STUDENT));
    const { reset, nextToken } = withMailbox();
    const [first, second] = [await nextToken(), await nextToken('  HocVien@TuanAnhTinHoc.info.vn ')];
    expect((await reset(first, 'ngan')).body.error).toContain('ít nhất 10');
    expect((await reset(first)).status).toBe(200);
    expect((await old.get('/api/auth/me')).status).toBe(401);
    expect((await ctx.login(STUDENT.email, STUDENT.password)).status).toBe(401);
    expect((await ctx.login(STUDENT.email, NEW_PASSWORD)).status).toBe(200);
    for (const t of [first, second]) expect((await reset(t, 'mat-khau-khac-2026')).status).toBe(400);
  });

  it('không lộ email nào có tài khoản, không gửi cho admin; mỗi tài khoản tối đa 3 email mỗi giờ', async () => {
    const { mails, forgot } = withMailbox();
    const known = await forgot(STUDENT.email);
    for (const email of ['khong-co@example.com', ADMIN.email]) {
      const res = await forgot(email);
      expect([res.status, res.body]).toEqual([known.status, known.body]);
    }
    for (let i = 0; i < 4; i++) await forgot(STUDENT.email);
    // Lần đọc đầu phải tạo tài khoản mẫu (scrypt) nên chờ theo kết quả, rồi chờ thêm để chắc không có email thứ 4
    await vi.waitFor(() => expect(mails.length).toBeGreaterThanOrEqual(3), 5000);
    await settle();
    expect(mails.map((m) => m.to)).toEqual([STUDENT.email, STUDENT.email, STUDENT.email]);
    expect((await forgot('sai')).status).toBe(400);
  });

  it('link hết hạn, bị sửa hoặc trộn với token đăng nhập đều bị từ chối', async () => {
    const login = await ctx.token(STUDENT);
    const { reset, nextToken } = withMailbox();
    const token = await nextToken();
    const [id, exp, sig] = token.split('.') as [string, string, string];
    const admin = Buffer.from('user-admin-01').toString('base64url');
    for (const bad of [`${admin}.${exp}.${sig}`, `${id}.${Number(exp) + 1}.${sig}`, `${id}.${exp}.x`, `${token}.x`, login, 'x']) {
      expect((await reset(bad)).status, bad).toBe(400);
    }
    expect((await ctx.as(token).get('/api/auth/me')).status).toBe(401);
    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 31 * 60_000 });
    expect((await reset(token)).status).toBe(400);
  });

  it('chưa cấu hình Gmail → 503 như nhau với mọi email', async () => {
    for (const email of [STUDENT.email, 'khong-co@example.com']) {
      const res = await request(ctx.app).post('/api/auth/forgot-password').send({ email });
      expect(res.status).toBe(503);
      expect(res.body.error).toContain('Zalo');
    }
  });

  it('email: link trỏ tên miền thật, token sau dấu #, tên được escape', () => {
    vi.stubEnv('NODE_ENV', 'production');
    const { html, text } = resetMailContent({ name: '<b>An</b>', token: 'abc.1.def' });
    expect(text).toContain('https://www.tuananhtinhoc.info.vn/dat-lai-mat-khau#abc.1.def');
    expect(html).toContain('&lt;b&gt;An&lt;/b&gt;');
    expect(html).not.toContain('<b>An</b>');
  });
});

describe('sửa và khóa tài khoản', () => {
  it('khóa: phiên đang mở mất hiệu lực, không đăng nhập hay đặt lại mật khẩu được; mở khóa thì dùng lại', async () => {
    const { mails, forgot, reset, nextToken } = withMailbox();
    const student = ctx.as(await ctx.token(STUDENT));
    const teacher = ctx.as(await ctx.token(ADMIN));
    const token = await nextToken();
    const lock = (locked: boolean) => teacher.patch(`/api/lms/students/${studentId}`, { locked });
    expect((await lock(true)).body.student.lockedAt).toBeTruthy();
    expect((await student.get('/api/lms/me/overview')).status).toBe(401);
    expect((await reset(token)).status).toBe(400);
    await forgot(STUDENT.email);
    await settle();
    expect(mails).toHaveLength(1);

    const right = await ctx.login(STUDENT.email, STUDENT.password);
    expect([right.status, right.body.token]).toEqual([403, undefined]);
    expect(right.body.error).toContain('tạm khóa');
    // Sai mật khẩu thì không cho biết tài khoản đang khóa
    expect((await ctx.login(STUDENT.email, 'sai-mat-khau')).status).toBe(401);

    ctx.restart(); // khóa phải còn sau khi khởi động lại
    expect((await ctx.login(STUDENT.email, STUDENT.password)).status).toBe(403);
    expect((await teacher.get('/api/lms/students')).body.students[0].lockedAt).toBeTruthy();
    expect((await lock(false)).body.student.lockedAt).toBeUndefined();
    expect((await student.get('/api/lms/me/overview')).status).toBe(200);
    expect(JSON.stringify(await ctx.readJson<User[]>('users.json'))).not.toContain('lockedAt');
  });

  it('sửa tên, email, SĐT; link gửi tới email cũ hết hiệu lực; email trùng 409', async () => {
    const { reset, nextToken } = withMailbox();
    const teacher = ctx.as(await ctx.token(ADMIN));
    const edit = (body: object, id = studentId) => teacher.patch(`/api/lms/students/${id}`, body);
    const token = await nextToken();
    const res = await edit({ name: 'Nguyễn Minh Quân', email: 'Quan@Example.com', phone: '0912345678' });
    expect(res.body.student).toMatchObject({ name: 'Nguyễn Minh Quân', email: 'quan@example.com', phone: '0912345678' });
    expect(JSON.stringify(res.body)).not.toContain('passwordHash');
    expect((await reset(token)).status).toBe(400);
    expect((await ctx.login('quan@example.com', STUDENT.password)).status).toBe(200);
    expect((await ctx.login(STUDENT.email, STUDENT.password)).status).toBe(401);

    expect((await edit({ phone: '' })).body.student).not.toHaveProperty('phone');
    expect((await edit({ email: ADMIN.email })).status).toBe(409);
    expect((await edit({ email: 'quan@example.com' })).status).toBe(200);
    for (const bad of [{ name: 'A' }, { email: 'sai' }, { locked: 'có' }]) expect((await edit(bad)).status).toBe(400);
  });

  it('chỉ giáo viên sửa được, và chỉ sửa tài khoản học viên', async () => {
    const student = ctx.as(await ctx.token(STUDENT));
    const teacher = ctx.as(await ctx.token(ADMIN));
    expect((await student.patch(`/api/lms/students/${studentId}`, { name: 'Tự Sửa' })).status).toBe(403);
    expect((await request(ctx.app).patch(`/api/lms/students/${studentId}`).send({ locked: true })).status).toBe(401);
    for (const id of ['user-admin-01', 'khong-co']) expect((await teacher.patch(`/api/lms/students/${id}`, { locked: true })).status).toBe(404);
    expect((await teacher.get('/api/auth/me')).status).toBe(200);
  });
});
