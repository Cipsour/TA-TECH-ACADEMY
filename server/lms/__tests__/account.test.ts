// @vitest-environment node
import crypto from 'crypto';
import fs from 'fs/promises';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createLead, createUser, generateLeadsCsv, getAllLeads, type User } from '../../db';
import { escapeHtml, escapeTelegram } from '../notify';
import { legacyHash } from '../password';
import { ADMIN, STUDENT, setupApp } from './helpers';

const ctx = setupApp();
const NEW_PASSWORD = 'mat-khau-moi-2026';

describe('mật khẩu', () => {
  it('hash cũ vẫn đăng nhập được, tự nâng cấp, token cấp ra dùng được', async () => {
    const old: User = { id: 'u1', email: 'cu@example.com', name: 'Học Viên Cũ', role: 'STUDENT', passwordHash: legacyHash('matkhaucu'), createdAt: '2025-01-01T00:00:00.000Z' };
    await fs.writeFile(ctx.file('users.json'), JSON.stringify([old]));
    expect((await ctx.login(old.email, 'sai')).status).toBe(401);
    // 2 thiết bị đăng nhập cùng lúc khi nâng cấp: cả 2 token đều phải dùng được
    const tokens = await Promise.all([ctx.token({ email: 'CU@example.com', password: 'matkhaucu' }), ctx.token({ email: old.email, password: 'matkhaucu' })]);
    expect((await ctx.readJson<User[]>('users.json'))[0]!.passwordHash).toMatch(/^scrypt\$/);
    for (const t of tokens) expect((await ctx.as(t).get('/api/auth/me')).status).toBe(200);
    expect((await ctx.login(old.email, 'matkhaucu')).status).toBe(200);
  });

  it('đổi mật khẩu: token cũ hết hiệu lực, token mới dùng được', async () => {
    const [a, b] = [ctx.as(await ctx.token(STUDENT)), ctx.as(await ctx.token(STUDENT))];
    const change = (currentPassword: string, newPassword: string) => a.post('/api/lms/me/password', { currentPassword, newPassword });
    expect((await change('sai', NEW_PASSWORD)).status).toBe(400);
    expect((await change(STUDENT.password, 'ngan')).body.error).toContain('ít nhất 10');
    const ok = await change(STUDENT.password, NEW_PASSWORD);
    expect(ok.status).toBe(200);
    expect((await a.get('/api/auth/me')).status).toBe(401);
    expect((await b.get('/api/lms/me/overview')).status).toBe(401);
    expect((await ctx.as(ok.body.token).get('/api/auth/me')).status).toBe(200);
    expect((await ctx.login(STUDENT.email, STUDENT.password)).status).toBe(401);
    expect((await ctx.login(STUDENT.email, NEW_PASSWORD)).status).toBe(200);
  });

  it('tạo học viên: mật khẩu tạm dễ đọc, không lưu dạng rõ; email trùng 409; reset chỉ cho học viên', async () => {
    const teacher = ctx.as(await ctx.token(ADMIN));
    const make = () => teacher.post('/api/lms/students', { name: 'Trần Văn An', email: 'An@Example.com', phone: '0912345678' });
    const results = await Promise.all([make(), make()]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    const { student, temporaryPassword } = results.find((r) => r.status === 201)!.body;
    expect(student).toMatchObject({ email: 'an@example.com', classIds: [] });
    expect(temporaryPassword).toMatch(/^[a-hjkmnp-z2-9]{4}(-[a-hjkmnp-z2-9]{4}){2}$/);
    expect(await fs.readFile(ctx.file('users.json'), 'utf-8')).not.toContain(temporaryPassword);
    expect(JSON.stringify((await teacher.get('/api/lms/students')).body)).not.toMatch(/passwordHash|scrypt/);

    const old = await ctx.token({ email: 'an@example.com', password: temporaryPassword });
    const reset = await teacher.post(`/api/lms/students/${student.id}/reset-password`);
    expect(reset.status).toBe(200);
    expect((await ctx.as(old).get('/api/auth/me')).status).toBe(401);
    expect((await ctx.login('an@example.com', reset.body.temporaryPassword)).status).toBe(200);
    expect((await teacher.post('/api/lms/students/user-admin-01/reset-password')).status).toBe(404);
  });

  it('token bị sửa hoặc ký sai thì bị từ chối', async () => {
    const token = await ctx.token(STUDENT);
    const [data, sig] = token.split('.') as [string, string];
    const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(data, 'base64url').toString()), userId: 'user-admin-01' })).toString('base64url');
    for (const t of [`${forged}.${sig}`, `${data}.x`, data, `${data}.${sig}.x`, `${data}.${crypto.randomBytes(32).toString('base64url')}`]) {
      expect((await ctx.as(t).get('/api/auth/me')).status).toBe(401);
    }
  });
});

describe('API chung', () => {
  it('body lạ không làm sập server và không lộ lỗi nội bộ', async () => {
    const login = (body: object) => request(ctx.app).post('/api/auth/login').send(body);
    for (const body of [{}, { email: { a: 1 }, password: ['x'] }, { email: 'a@b.c' }]) expect((await login(body)).status).toBe(400);
    const broken = await request(ctx.app).post('/api/leads').set('Content-Type', 'application/json').send('{"a":');
    expect(broken.status).toBe(400);
    expect(broken.body).toEqual({ success: false, error: 'Yêu cầu không hợp lệ.' });
    expect((await request(ctx.app).get('/api/khong-co')).status).toBe(404);
  });

  it('không nhận token qua URL (kể cả CSV); CSV tải bằng header Authorization', async () => {
    const token = await ctx.token(ADMIN);
    expect((await request(ctx.app).get(`/api/leads?token=${token}`)).status).toBe(401);
    expect((await request(ctx.app).get(`/api/lms/classes?token=${token}`)).status).toBe(401);
    expect((await request(ctx.app).get(`/api/leads/export/csv?token=${token}`)).status).toBe(401);
    const csv = await request(ctx.app).get('/api/leads/export/csv').set('Authorization', `Bearer ${token}`);
    expect(csv.status).toBe(200);
    expect(csv.headers['content-type']).toContain('text/csv');
  });

  it('nhận đúng dữ liệu form đang gửi, từ chối dữ liệu sai', async () => {
    const body = { name: 'Trần Thị Hoa', phone: '0901 315 275', grade: 'Lớp 7', desiredCourse: 'Lập trình THCS', notes: 'Nguồn: test_result', source: 'FORM' };
    const ok = await request(ctx.app).post('/api/leads').send(body);
    expect(ok.status).toBe(201);
    expect(ok.body.lead).toMatchObject({ ...body, phone: '0901315275', status: 'NEW' });
    for (const bad of [{ ...body, phone: '123' }, { ...body, name: { x: 1 } }, { ...body, source: 'HACK' }]) {
      expect((await request(ctx.app).post('/api/leads').send(bad)).status).toBe(400);
    }
    const booking = { name: body.name, phone: body.phone, desiredCourse: 'MOS', bookingDate: '2026-12-30', timeSlot: '09:00 - 10:30' };
    expect((await request(ctx.app).post('/api/bookings').send(booking)).status).toBe(201);
    expect((await request(ctx.app).post('/api/bookings').send({ ...booking, bookingDate: '2026-02-31' })).status).toBe(400);
  });

  it('có header an toàn; đăng nhập sai nhiều lần không chặn form đăng ký; giới hạn theo IP thật sau Nginx', async () => {
    const health = await request(ctx.app).get('/api/health');
    expect(health.headers).toMatchObject({ 'x-content-type-options': 'nosniff', 'x-frame-options': 'SAMEORIGIN' });
    expect(health.headers['x-powered-by']).toBeUndefined();
    const attempt = (ip: string) => request(ctx.app).post('/api/auth/login').set('X-Forwarded-For', ip).send({});
    for (let i = 0; i < 20; i++) await attempt('1.1.1.1');
    expect((await attempt('1.1.1.1')).status).toBe(429);
    expect((await attempt('2.2.2.2')).status).toBe(400);
    const lead = await request(ctx.app).post('/api/leads').set('X-Forwarded-For', '1.1.1.1').send({ name: 'Hoa', phone: '0901315275', desiredCourse: 'MOS' });
    expect(lead.status).toBe(201);
  });

  it('CSV chống công thức, HTML và Telegram được escape', async () => {
    await createLead({ name: '=HYPERLINK("http://x")', phone: '0901315275', desiredCourse: '+cmd', source: 'FORM' });
    const csv = await generateLeadsCsv();
    expect(csv).toContain(`"'=HYPERLINK(""http://x"")"`);
    expect(csv).toContain(`"'+cmd"`);
    expect(escapeHtml(`<a href="x">&'`)).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
    expect(escapeTelegram('a_b *c* [d](e) `f`')).toBe('a\\_b \\*c\\* \\[d](e) \\`f\\`');
  });

  it('production: không có lead giả, chỉ tạo admin khi có ADMIN_PASSWORD, bắt buộc secret', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    expect(() => ctx.restart()).toThrow('JWT_SECRET');
    vi.stubEnv('JWT_SECRET', 'x'.repeat(32));
    vi.stubEnv('AUTH_SALT', 'y'.repeat(16));
    ctx.restart();
    expect(await getAllLeads()).toEqual([]);
    expect((await ctx.login(ADMIN.email, ADMIN.password)).status).toBe(401);
    vi.stubEnv('ADMIN_PASSWORD', 'mat-khau-admin-that');
    expect((await ctx.login(ADMIN.email, 'mat-khau-admin-that')).status).toBe(200);
    expect(await ctx.readJson<User[]>('users.json')).toHaveLength(1);
  });

  it('users.json hỏng: không ghi đè, không cho đăng nhập bằng tài khoản mẫu', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await fs.writeFile(ctx.file('users.json'), '{hỏng');
    expect((await ctx.login(ADMIN.email, ADMIN.password)).status).toBe(500);
    await expect(createUser({ name: 'A B', email: 'a@b.vn', role: 'STUDENT' })).rejects.toThrow();
    expect(await fs.readFile(ctx.file('users.json'), 'utf-8')).toBe('{hỏng');
  });
});
