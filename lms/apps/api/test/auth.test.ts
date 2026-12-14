import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, db, loginAs, makeUser, ORIGIN, resetDb } from './helpers';

const login = (identifier: string, password: string, extra: Record<string, unknown> = {}) =>
  request(app).post('/api/v1/auth/login').set('Origin', ORIGIN).send({ identifier, password, ...extra });

describe('đăng nhập', () => {
  beforeEach(resetDb);

  it('thành công: đặt cookie httpOnly SameSite=Lax, trả user không có hash', async () => {
    await makeUser({ username: 'an.nv' });
    const res = await login('AN.NV ', 'MatKhau-Manh-2027');
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ username: 'an.nv', roles: ['STUDENT'] });
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|argon/);
    const cookie = res.headers['set-cookie']?.[0] ?? '';
    expect(cookie).toMatch(/ta_sid=/);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);
    expect(cookie).not.toMatch(/Expires/); // không "Ghi nhớ" → cookie phiên
  });

  it('"Ghi nhớ" → cookie có hạn 30 ngày', async () => {
    await makeUser({ username: 'an.nv' });
    const res = await login('an.nv', 'MatKhau-Manh-2027', { remember: true });
    expect(res.headers['set-cookie']?.[0]).toMatch(/Expires=/);
    const s = await db.session.findFirstOrThrow();
    expect(s.expiresAt.getTime() - Date.now()).toBeGreaterThan(29 * 86400_000);
  });

  it('sai mật khẩu và sai username trả cùng thông báo', async () => {
    await makeUser({ username: 'an.nv' });
    const a = await login('an.nv', 'sai-mat-khau');
    const b = await login('khong.co', 'sai-mat-khau');
    expect(a.status).toBe(401);
    expect(b.status).toBe(401);
    expect(a.body.message).toBe(b.body.message);
  });

  it('khoá 15 phút sau 5 lần sai, đúng mật khẩu vẫn bị chặn', async () => {
    await makeUser({ username: 'an.nv' });
    for (let i = 0; i < 4; i += 1) expect((await login('an.nv', 'sai')).status).toBe(401);
    const fifth = await login('an.nv', 'sai');
    expect(fifth.status).toBe(423);
    const correct = await login('an.nv', 'MatKhau-Manh-2027');
    expect(correct.status).toBe(423);
    expect(correct.body.message).toMatch(/15 phút/);
    expect(await db.auditLog.count({ where: { action: 'auth.locked' } })).toBe(1);
  });

  it('HS chưa có đồng ý của phụ huynh không đăng nhập được', async () => {
    await makeUser({ username: 'an.nv', consent: false });
    const res = await login('an.nv', 'MatKhau-Manh-2027');
    expect(res.status).toBe(403);
    expect(res.body.code).toBe('CONSENT_REQUIRED');
  });

  it('tài khoản bị khoá bởi GV', async () => {
    const u = await makeUser({ username: 'an.nv' });
    await db.user.update({ where: { id: u.id }, data: { status: 'DISABLED' } });
    expect((await login('an.nv', 'MatKhau-Manh-2027')).body.code).toBe('ACCOUNT_DISABLED');
  });

  it('validate: thiếu dữ liệu → 400 kèm lỗi từng ô', async () => {
    const res = await login('', '');
    expect(res.status).toBe(400);
    expect(res.body.fields).toHaveProperty('identifier');
  });

  it('chặn CSRF: POST không có Origin hợp lệ', async () => {
    await makeUser({ username: 'an.nv' });
    const res = await request(app).post('/api/v1/auth/login').set('Origin', 'https://evil.example').send({ identifier: 'an.nv', password: 'MatKhau-Manh-2027' });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe('BAD_ORIGIN');
    const noOrigin = await request(app).post('/api/v1/auth/login').send({ identifier: 'an.nv', password: 'MatKhau-Manh-2027' });
    expect(noOrigin.status).toBe(403);
  });
});

describe('/auth/me và CORS cho web chính', () => {
  beforeEach(resetDb);

  it('chưa đăng nhập → user null; đã đăng nhập → user', async () => {
    expect((await request(app).get('/api/v1/auth/me')).body).toEqual({ user: null });
    await makeUser({ username: 'an.nv' });
    const agent = await loginAs('an.nv');
    const me = await agent.get('/api/v1/auth/me').set('Origin', 'http://web.test');
    expect(me.body.user.username).toBe('an.nv');
    expect(me.headers['access-control-allow-origin']).toBe('http://web.test');
    expect(me.headers['access-control-allow-credentials']).toBe('true');
    expect(me.headers['cache-control']).toBe('no-store');
  });

  it('origin lạ không nhận header CORS', async () => {
    const res = await request(app).get('/api/v1/auth/me').set('Origin', 'https://evil.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('đăng xuất xoá phiên trong DB', async () => {
    await makeUser({ username: 'an.nv' });
    const agent = await loginAs('an.nv');
    expect(await db.session.count()).toBe(1);
    await agent.post('/api/v1/auth/logout').set('Origin', ORIGIN).expect(204);
    expect(await db.session.count()).toBe(0);
    expect((await agent.get('/api/v1/auth/me')).body.user).toBeNull();
  });

  it('DB chỉ lưu hash của token, không lưu token', async () => {
    await makeUser({ username: 'an.nv' });
    const res = await login('an.nv', 'MatKhau-Manh-2027');
    const token = /ta_sid=([^;]+)/.exec(res.headers['set-cookie']?.[0] ?? '')?.[1] ?? '';
    const s = await db.session.findFirstOrThrow();
    expect(s.id).not.toBe(token);
    expect(s.id).toMatch(/^[a-f0-9]{64}$/);
  });
});

describe('đổi mật khẩu lần đầu', () => {
  beforeEach(resetDb);

  it('bị chặn mọi API khác tới khi đổi mật khẩu', async () => {
    await makeUser({ username: 'an.nv', mustChangePassword: true });
    const agent = await loginAs('an.nv');
    const blocked = await agent.get('/api/v1/me/dashboard');
    expect(blocked.status).toBe(403);
    expect(blocked.body.code).toBe('PASSWORD_CHANGE_REQUIRED');

    const weak = await agent.post('/api/v1/auth/change-password').set('Origin', ORIGIN).send({
      currentPassword: 'MatKhau-Manh-2027', newPassword: '12345678', confirmPassword: '12345678'
    });
    expect(weak.status).toBe(400);
    expect(weak.body.fields.newPassword).toMatch(/dễ đoán/);

    const ok = await agent.post('/api/v1/auth/change-password').set('Origin', ORIGIN).send({
      currentPassword: 'MatKhau-Manh-2027', newPassword: 'Pleiku-2027!', confirmPassword: 'Pleiku-2027!'
    });
    expect(ok.status).toBe(200);
    expect((await agent.get('/api/v1/me/dashboard')).status).toBe(200);
  });

  it('HS nhỏ được mật khẩu 6 ký tự; nhập sai mật khẩu hiện tại bị từ chối', async () => {
    await makeUser({ username: 'be.nt', mustChangePassword: true, young: true });
    const agent = await loginAs('be.nt');
    const wrong = await agent.post('/api/v1/auth/change-password').set('Origin', ORIGIN).send({
      currentPassword: 'sai', newPassword: 'meo789', confirmPassword: 'meo789'
    });
    expect(wrong.body.fields).toHaveProperty('currentPassword');
    const ok = await agent.post('/api/v1/auth/change-password').set('Origin', ORIGIN).send({
      currentPassword: 'MatKhau-Manh-2027', newPassword: 'meo789', confirmPassword: 'meo789'
    });
    expect(ok.status).toBe(200);
  });

  it('đổi mật khẩu đăng xuất các thiết bị khác', async () => {
    await makeUser({ username: 'an.nv' });
    const phone = await loginAs('an.nv');
    const laptop = await loginAs('an.nv');
    await laptop.post('/api/v1/auth/change-password').set('Origin', ORIGIN).send({
      currentPassword: 'MatKhau-Manh-2027', newPassword: 'Pleiku-2027!', confirmPassword: 'Pleiku-2027!'
    }).expect(200);
    expect((await phone.get('/api/v1/auth/me')).body.user).toBeNull();
    expect((await laptop.get('/api/v1/auth/me')).body.user).not.toBeNull();
  });

  it('đăng xuất mọi thiết bị', async () => {
    await makeUser({ username: 'an.nv' });
    const a = await loginAs('an.nv');
    await loginAs('an.nv');
    await a.post('/api/v1/auth/logout-all').set('Origin', ORIGIN).expect(204);
    expect(await db.session.count()).toBe(0);
  });
});
