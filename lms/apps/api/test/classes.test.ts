import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, db, loginAs, makeUser, ORIGIN, resetDb } from './helpers';

async function setup() {
  await makeUser({ username: 'tuananh', roles: ['ADMIN'], password: 'Admin-Rat-Manh-2027' });
  const admin = await loginAs('tuananh', 'Admin-Rat-Manh-2027');
  const course = await admin.post('/api/v1/courses').set('Origin', ORIGIN).send({ title: 'Python căn bản 24 buổi', slug: 'python-can-ban' });
  const paid = await admin.post('/api/v1/classes').set('Origin', ORIGIN).send({ name: 'Python K05', type: 'COURSE', courseId: course.body.id });
  const school = await admin.post('/api/v1/classes').set('Origin', ORIGIN).send({ name: 'Tin 8A3', type: 'SCHOOL', schoolYear: '2026-2027' });
  return { admin, course: course.body as { id: string }, paid: paid.body as { id: string; joinCode: string }, school: school.body as { id: string; joinCode: string } };
}

describe('lớp học', () => {
  beforeEach(resetDb);

  it('tạo lớp: mã 6 ký tự, 2 nhóm điểm mặc định 40/60, duyệt theo loại lớp', async () => {
    const { admin, paid, school } = await setup();
    expect(paid.joinCode).toMatch(/^[A-Z2-9]{6}$/);
    const detail = await admin.get(`/api/v1/classes/${paid.id}`);
    expect(detail.body.categories.map((c: { weight: number }) => c.weight)).toEqual([40, 60]);
    expect(detail.body.joinApproval).toBe('MANUAL');
    expect((await admin.get(`/api/v1/classes/${school.id}`)).body.joinApproval).toBe('AUTO');
  });

  it('tham gia lớp bằng mã: lớp trường vào ngay, gõ chữ thường có gạch vẫn nhận, gọi lại không trùng', async () => {
    const { school } = await setup();
    await makeUser({ username: 'an.nv' });
    const s = await loginAs('an.nv');
    const typed = `${school.joinCode.slice(0, 3).toLowerCase()}-${school.joinCode.slice(3)}`;
    const first = await s.post('/api/v1/classes/join').set('Origin', ORIGIN).send({ code: typed });
    expect(first.body).toMatchObject({ status: 'ACTIVE', alreadyMember: false });
    const again = await s.post('/api/v1/classes/join').set('Origin', ORIGIN).send({ code: school.joinCode });
    expect(again.body.alreadyMember).toBe(true);
    expect(await db.enrollment.count()).toBe(1);
    const mine = await s.get('/api/v1/classes');
    expect(mine.body.items[0]).toMatchObject({ name: 'Tin 8A3', joinCode: null, myRole: 'STUDENT' });
  });

  it('lớp khóa trả phí: chờ duyệt, HS chưa xem được lớp; GV duyệt → xem được', async () => {
    const { admin, paid } = await setup();
    const u = await makeUser({ username: 'an.nv' });
    const s = await loginAs('an.nv');
    expect((await s.post('/api/v1/classes/join').set('Origin', ORIGIN).send({ code: paid.joinCode })).body.status).toBe('PENDING');
    expect((await s.get(`/api/v1/classes/${paid.id}`)).status).toBe(404);
    const list = await admin.get('/api/v1/classes');
    expect(list.body.items.find((c: { id: string }) => c.id === paid.id).pendingCount).toBe(1);
    await admin.post(`/api/v1/classes/${paid.id}/enrollments/decision`).set('Origin', ORIGIN).send({ userIds: [u.id], decision: 'APPROVE' }).expect(200);
    const detail = await s.get(`/api/v1/classes/${paid.id}`);
    expect(detail.status).toBe(200);
    expect(detail.body.members).toBeNull(); // HS không thấy danh sách lớp
  });

  it('mã sai → 404, mã sai định dạng → 400', async () => {
    await setup();
    await makeUser({ username: 'an.nv' });
    const s = await loginAs('an.nv');
    expect((await s.post('/api/v1/classes/join').set('Origin', ORIGIN).send({ code: 'ZZZZZZ' })).status).toBe(404);
    expect((await s.post('/api/v1/classes/join').set('Origin', ORIGIN).send({ code: 'AB' })).status).toBe(400);
  });

  it('HS ngoài lớp và trợ giảng lớp khác không xem được lớp (404, không lộ lớp tồn tại)', async () => {
    const { admin, paid, school } = await setup();
    await makeUser({ username: 'an.nv' });
    const ta = await makeUser({ username: 'tg.mot', roles: ['ASSISTANT'] });
    await admin.post(`/api/v1/classes/${school.id}/members`).set('Origin', ORIGIN).send({ userIds: [ta.id], role: 'TA' }).expect(200);
    const s = await loginAs('an.nv');
    expect((await s.get(`/api/v1/classes/${paid.id}`)).status).toBe(404);
    const t = await loginAs('tg.mot');
    expect((await t.get(`/api/v1/classes/${paid.id}`)).status).toBe(404);
    const own = await t.get(`/api/v1/classes/${school.id}`);
    expect(own.body.myRole).toBe('TA');
    expect(own.body.members).not.toBeNull();
    expect((await t.post(`/api/v1/classes/${school.id}/archive`).set('Origin', ORIGIN)).status).toBe(403);
  });

  it('không gán trợ giảng cho tài khoản HS', async () => {
    const { admin, school } = await setup();
    const u = await makeUser({ username: 'an.nv' });
    const res = await admin.post(`/api/v1/classes/${school.id}/members`).set('Origin', ORIGIN).send({ userIds: [u.id], role: 'TA' });
    expect(res.status).toBe(400);
  });

  it('in lại phiếu cả lớp', async () => {
    const { admin, school } = await setup();
    const a = await makeUser({ username: 'an.nv' });
    const b = await makeUser({ username: 'mai.tt' });
    await admin.post(`/api/v1/classes/${school.id}/members`).set('Origin', ORIGIN).send({ userIds: [a.id, b.id] }).expect(200);
    const res = await admin.post(`/api/v1/classes/${school.id}/reset-passwords`).set('Origin', ORIGIN);
    expect(res.body.slips).toHaveLength(2);
  });

  it('lưu trữ lớp: mã không dùng được nữa', async () => {
    const { admin, school } = await setup();
    await admin.post(`/api/v1/classes/${school.id}/archive`).set('Origin', ORIGIN).expect(204);
    await makeUser({ username: 'an.nv' });
    const s = await loginAs('an.nv');
    expect((await s.post('/api/v1/classes/join').set('Origin', ORIGIN).send({ code: school.joinCode })).status).toBe(404);
  });

  it('slug khóa học trùng → 409; HS chỉ thấy khóa của lớp mình', async () => {
    const { admin, school } = await setup();
    expect((await admin.post('/api/v1/courses').set('Origin', ORIGIN).send({ title: 'Khác', slug: 'python-can-ban' })).status).toBe(409);
    await makeUser({ username: 'an.nv' });
    const s = await loginAs('an.nv');
    expect((await s.get('/api/v1/courses')).body.items).toEqual([]);
    await s.post('/api/v1/classes/join').set('Origin', ORIGIN).send({ code: school.joinCode });
    expect((await s.get('/api/v1/courses')).body.items).toEqual([]); // lớp trường không gắn khóa
  });

  it('health và 404 đường dẫn', async () => {
    expect((await request(app).get('/api/v1/health')).body.status).toBe('ok');
    expect((await request(app).get('/api/v1/khong-co')).status).toBe(401); // chưa đăng nhập không dò được đường dẫn
    await makeUser({ username: 'an.nv' });
    const nf = await (await loginAs('an.nv')).get('/api/v1/khong-co');
    expect(nf.status).toBe(404);
    expect(nf.body.code).toBe('NOT_FOUND');
  });
});
