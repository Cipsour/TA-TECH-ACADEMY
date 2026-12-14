import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, db, loginAs, makeUser, ORIGIN, resetDb } from './helpers';

const CSV = '﻿Họ và tên;Ngày sinh;Lớp\r\nNguyễn Văn An;05/03/2013;8A3\r\nNguyễn Văn An;;8A3\r\nTrần Thị Mai;32/01/2013;8A3\r\nLê Hoàng Nam;12/12/2012;8A3\r\n';

async function adminAgent() {
  await makeUser({ username: 'tuananh', roles: ['ADMIN'], password: 'Admin-Rat-Manh-2027' });
  return loginAs('tuananh', 'Admin-Rat-Manh-2027');
}

describe('tạo tài khoản hàng loạt (GV-01)', () => {
  beforeEach(resetDb);

  it('kịch bản nghiệm thu: import → in phiếu → HS đăng nhập lần đầu bị buộc đổi mật khẩu', async () => {
    const admin = await adminAgent();
    const cls = await admin.post('/api/v1/classes').set('Origin', ORIGIN).send({ name: 'Python K05 – T7/CN 19h', type: 'COURSE' });
    expect(cls.status).toBe(201);

    const preview = await admin.post('/api/v1/users/import/preview').set('Origin', ORIGIN).set('Content-Type', 'text/csv').send(CSV);
    expect(preview.status).toBe(200);
    expect(preview.body.rows).toHaveLength(3);
    expect(preview.body.errors).toEqual([{ line: 4, message: expect.stringMatching(/Ngày sinh/) }]);
    expect(preview.body.usernames).toEqual(['an.nv', 'an.nv2', 'nam.lh']);

    const commit = await admin.post('/api/v1/users/import/commit').set('Origin', ORIGIN).send({
      rows: preview.body.rows.map((r: { fullName: string; dob: string | null; note: string | null }) => ({ fullName: r.fullName, dob: r.dob, note: r.note })),
      classId: cls.body.id,
      guardianConsent: true
    });
    expect(commit.status).toBe(201);
    const slips = commit.body.slips as Array<{ username: string; tempPassword: string }>;
    expect(slips.map((s) => s.username)).toEqual(['an.nv', 'an.nv2', 'nam.lh']);
    expect(slips[0]?.tempPassword).toMatch(/^[a-z2-9]{4}-[a-z2-9]{4}$/);

    const enrolled = await db.enrollment.findMany({ where: { classId: cls.body.id }, orderBy: { studentNo: 'asc' } });
    expect(enrolled.map((e) => e.studentNo)).toEqual([1, 2, 3]);

    // HS gõ mật khẩu tạm có dấu gạch như trên phiếu
    const student = request.agent(app);
    const login = await student.post('/api/v1/auth/login').set('Origin', ORIGIN).send({ identifier: 'an.nv', password: slips[0]?.tempPassword });
    expect(login.status).toBe(200);
    expect(login.body.user.mustChangePassword).toBe(true);
    expect((await student.get('/api/v1/me/dashboard')).body.code).toBe('PASSWORD_CHANGE_REQUIRED');
  });

  it('thiếu xác nhận đồng ý phụ huynh → từ chối', async () => {
    const admin = await adminAgent();
    const res = await admin.post('/api/v1/users/import/commit').set('Origin', ORIGIN).send({ rows: [{ fullName: 'A B', dob: null, note: null }] });
    expect(res.status).toBe(400);
    expect(res.body.fields).toHaveProperty('guardianConsent');
  });

  it('username không trùng với tài khoản đã có', async () => {
    const admin = await adminAgent();
    await makeUser({ username: 'an.nv' });
    const res = await admin.post('/api/v1/users/students').set('Origin', ORIGIN).send({ fullName: 'nguyễn văn an', guardianConsent: true });
    expect(res.status).toBe(201);
    expect(res.body.slips[0].username).toBe('an.nv2');
    expect(res.body.slips[0].fullName).toBe('Nguyễn Văn An');
  });

  it('file Excel hỏng hoặc CSV không phải UTF-8 báo lỗi dễ hiểu', async () => {
    const admin = await adminAgent();
    const badXlsx = await admin.post('/api/v1/users/import/preview').set('Origin', ORIGIN).set('Content-Type', 'application/octet-stream').send(Buffer.from([0x50, 0x4b, 0x03, 0x04, 1, 2, 3]));
    expect(badXlsx.status).toBe(400);
    const latin1 = await admin.post('/api/v1/users/import/preview').set('Origin', ORIGIN).set('Content-Type', 'text/csv').send(Buffer.from([0x48, 0x6f, 0x20, 0x74, 0xea, 0x6e, 0x0a]));
    expect(latin1.body.message).toMatch(/UTF-8/);
  });

  it('đọc được file .xlsx có cột ngày', async () => {
    const ExcelJS = (await import('exceljs')).default;
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('DS');
    ws.addRow(['STT', 'Họ tên', 'Ngày sinh']);
    ws.addRow([1, 'Phạm Minh Khôi', new Date(Date.UTC(2013, 4, 20))]);
    const buf = Buffer.from(await wb.xlsx.writeBuffer());
    const admin = await adminAgent();
    const res = await admin.post('/api/v1/users/import/preview').set('Origin', ORIGIN).set('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet').send(buf);
    expect(res.status).toBe(200);
    expect(res.body.rows[0]).toMatchObject({ fullName: 'Phạm Minh Khôi', dob: '2013-05-20' });
  });

  it('đặt lại mật khẩu: mở khoá, đăng xuất, bắt đổi lại, ghi audit', async () => {
    const admin = await adminAgent();
    const u = await makeUser({ username: 'an.nv' });
    await loginAs('an.nv');
    await db.user.update({ where: { id: u.id }, data: { lockedUntil: new Date(Date.now() + 600_000) } });
    const res = await admin.post('/api/v1/users/reset-passwords').set('Origin', ORIGIN).send({ userIds: [u.id] });
    expect(res.status).toBe(200);
    const after = await db.user.findUniqueOrThrow({ where: { id: u.id } });
    expect(after.mustChangePassword).toBe(true);
    expect(after.lockedUntil).toBeNull();
    expect(await db.session.count({ where: { userId: u.id } })).toBe(0);
    expect(await db.auditLog.count({ where: { action: 'user.password_reset', entityId: u.id } })).toBe(1);
  });

  it('HS và trợ giảng không gọi được API quản lý tài khoản', async () => {
    await makeUser({ username: 'an.nv' });
    await makeUser({ username: 'tg.mot', roles: ['ASSISTANT'] });
    for (const name of ['an.nv', 'tg.mot']) {
      const agent = await loginAs(name);
      expect((await agent.get('/api/v1/users')).status).toBe(403);
      expect((await agent.post('/api/v1/users/students').set('Origin', ORIGIN).send({ fullName: 'X Y', guardianConsent: true })).status).toBe(403);
    }
    expect((await request(app).get('/api/v1/users')).status).toBe(401);
  });

  it('khoá tài khoản bắt buộc lý do và đăng xuất HS', async () => {
    const admin = await adminAgent();
    const u = await makeUser({ username: 'an.nv' });
    const student = await loginAs('an.nv');
    expect((await admin.patch(`/api/v1/users/${u.id}/status`).set('Origin', ORIGIN).send({ status: 'DISABLED' })).status).toBe(400);
    await admin.patch(`/api/v1/users/${u.id}/status`).set('Origin', ORIGIN).send({ status: 'DISABLED', reason: 'Nghỉ học' }).expect(204);
    expect((await student.get('/api/v1/auth/me')).body.user).toBeNull();
  });
});
