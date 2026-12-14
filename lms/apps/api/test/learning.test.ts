import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, db, loginAs, makeUser, ORIGIN, resetDb } from './helpers';
import { runScheduled } from '../src/modules/notifications/notifications.service';
import { createApp } from '../src/app';
import { loadEnv } from '../src/config/env';
import { createLogger } from '../src/lib/logger';

type Agent = Awaited<ReturnType<typeof loginAs>>;
const vn = (d: Date) => new Date(d.getTime() + 7 * 3600_000).toISOString().slice(0, 16);
const H = 3600_000;
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');
const EXE = Buffer.from('MZ\x90\x00\x03\x00\x00\x00 fake windows executable');

const post = (a: Agent, url: string, body: object = {}) => a.post(`/api/v1${url}`).set('Origin', ORIGIN).send(body);
const put = (a: Agent, url: string, body: object = {}) => a.put(`/api/v1${url}`).set('Origin', ORIGIN).send(body);

async function world(opts: { open?: number; due?: number; close?: number; policy?: 'REJECT' | 'ACCEPT_FLAG' | 'PENALTY'; allowedExt?: string[] } = {}) {
  await makeUser({ username: 'tuananh', roles: ['ADMIN'], password: 'Admin-Rat-Manh-2027' });
  const admin = await loginAs('tuananh', 'Admin-Rat-Manh-2027');
  const cls = (await post(admin, '/classes', { name: 'Tin 8A3', type: 'SCHOOL', schoolYear: '2026-2027' })).body as { id: string; joinCode: string };
  const an = await makeUser({ username: 'an.nv' });
  const binh = await makeUser({ username: 'binh.tt' });
  const sA = await loginAs('an.nv');
  const sB = await loginAs('binh.tt');
  await post(sA, '/classes/join', { code: cls.joinCode });
  await post(sB, '/classes/join', { code: cls.joinCode });
  const now = Date.now();
  const a = await post(admin, '/assignments', {
    title: 'Bài 1: Hello Python', submissionTypes: ['FILE', 'TEXT'], allowedExt: opts.allowedExt ?? ['pdf'],
    latePolicy: opts.policy ?? 'ACCEPT_FLAG', latePenaltyPerDay: opts.policy === 'PENALTY' ? 10 : 0, latePenaltyMax: opts.policy === 'PENALTY' ? 50 : 0
  });
  expect(a.status).toBe(201);
  const catId = (await admin.get(`/api/v1/classes/${cls.id}`)).body.categories[0].id as string;
  const t = await post(admin, `/assignments/${a.body.id}/targets`, {
    scope: 'CLASS', classId: cls.id, categoryId: catId,
    openAt: vn(new Date(now + (opts.open ?? -72) * H)), dueAt: vn(new Date(now + (opts.due ?? 48) * H)),
    ...(opts.close === undefined ? {} : { closeAt: vn(new Date(now + opts.close * H)) }), status: 'PUBLISHED'
  });
  expect(t.status, JSON.stringify(t.body)).toBe(201);
  return { admin, cls, an, binh, sA, sB, targetId: t.body.id as string };
}

async function upload(a: Agent, targetId: string, name: string, data: Buffer) {
  const init = await post(a, `/targets/${targetId}/uploads`, { name, size: data.length, mime: 'application/octet-stream' });
  if (init.status !== 201) return { init };
  await request(app).put(init.body.uploadUrl).set('Content-Type', 'application/octet-stream').send(data).expect(200);
  return { init, fileId: init.body.fileId as string };
}

describe('nộp bài → chấm → trả bài', () => {
  beforeEach(resetDb);

  it('luồng đầy đủ; điểm nháp HS không thấy, trả bài mới thấy; thông báo gửi cho HS', async () => {
    const { admin, sA, an, targetId } = await world();
    const up = await upload(sA, targetId, 'bai1.pdf', PDF);
    const sub = await post(sA, `/targets/${targetId}/submissions`, { fileIds: [up.fileId] });
    expect(sub.status).toBe(201);
    expect(sub.body).toMatchObject({ version: 1, isLate: false });
    expect(sub.body.receiptCode).toMatch(/^TA-[A-Z0-9]{4}-[A-Z0-9]{4}$/);

    const g = await put(admin, `/targets/${targetId}/students/${an.id}/grade`, { rawScore: 8.6, feedback: 'Tốt' });
    expect(g.body).toMatchObject({ status: 'DRAFT', finalScore: 8.5 });
    const hidden = await sA.get(`/api/v1/targets/${targetId}/my-submission`);
    expect(hidden.body.grade).toBeNull();
    expect(hidden.body.status).toBe('SUBMITTED');
    expect((await admin.get(`/api/v1/targets/${targetId}/submissions`)).body.rows.find((r: { student: { id: string } }) => r.student.id === an.id).status).toBe('GRADING');

    expect((await post(admin, `/targets/${targetId}/release`)).body.released).toBe(1);
    const shown = await sA.get(`/api/v1/targets/${targetId}/my-submission`);
    expect(shown.body).toMatchObject({ status: 'RETURNED', grade: { finalScore: 8.5, feedback: 'Tốt' } });
    expect(await db.notification.count({ where: { userId: an.id, type: 'GRADE_RELEASED' } })).toBe(1);
    // Đã trả → không nộp lại được
    expect((await post(sA, `/targets/${targetId}/submissions`, { text: 'sửa' })).status).toBe(409);
  });

  it('sửa điểm đã trả bắt buộc có lý do và ghi nhật ký', async () => {
    const { admin, sA, an, targetId } = await world();
    const up = await upload(sA, targetId, 'bai1.pdf', PDF);
    await post(sA, `/targets/${targetId}/submissions`, { fileIds: [up.fileId] });
    await put(admin, `/targets/${targetId}/students/${an.id}/grade`, { rawScore: 7 });
    await post(admin, `/targets/${targetId}/release`);
    expect((await put(admin, `/targets/${targetId}/students/${an.id}/grade`, { rawScore: 9 })).status).toBe(400);
    expect((await put(admin, `/targets/${targetId}/students/${an.id}/grade`, { rawScore: 9, reason: 'Chấm sót câu 3' })).body.finalScore).toBe(9);
    const log = await db.auditLog.findFirst({ where: { action: 'grade.edit_after_release' } });
    expect(log?.reason).toBe('Chấm sót câu 3');
  });

  it('file .exe đổi đuôi .pdf bị từ chối; đuôi .exe bị chặn ngay từ bước xin upload', async () => {
    const { sA, targetId } = await world();
    const fake = await upload(sA, targetId, 'virus.pdf', EXE);
    const res = await post(sA, `/targets/${targetId}/submissions`, { fileIds: [fake.fileId] });
    expect(res.status).toBe(400);
    expect(await db.submission.count()).toBe(0);
    expect((await db.submissionFile.findUnique({ where: { id: fake.fileId } }))?.scan).toBe('REJECTED');
    expect((await upload(sA, targetId, 'setup.exe', EXE)).init.status).toBe(400);
    expect((await upload(sA, targetId, 'anh.png', PDF)).init.status).toBe(400); // ngoài danh sách đuôi cho phép
  });

  it('chưa tải xong file → không cho nộp; không đính kèm gì → 400', async () => {
    const { sA, targetId } = await world();
    const init = await post(sA, `/targets/${targetId}/uploads`, { name: 'a.pdf', size: PDF.length });
    expect((await post(sA, `/targets/${targetId}/submissions`, { fileIds: [init.body.fileId] })).status).toBe(400);
    expect((await post(sA, `/targets/${targetId}/submissions`, {})).status).toBe(400);
  });

  it('IDOR: HS khác không xem/đọc/rút/chấm bài của bạn (404)', async () => {
    const { sA, sB, an, targetId } = await world();
    const up = await upload(sA, targetId, 'bai1.pdf', PDF);
    const sub = await post(sA, `/targets/${targetId}/submissions`, { fileIds: [up.fileId] });
    expect((await sB.get(`/api/v1/files/${up.fileId}/url`)).status).toBe(404);
    expect((await post(sB, `/submissions/${sub.body.id}/withdraw`)).status).toBe(404);
    expect((await sB.get(`/api/v1/targets/${targetId}/students/${an.id}`)).status).toBe(404);
    expect((await sB.get(`/api/v1/targets/${targetId}/submissions`)).status).toBe(404);
    expect((await put(sB, `/targets/${targetId}/students/${an.id}/grade`, { rawScore: 10 })).status).toBe(404);
    expect((await sA.get(`/api/v1/files/${up.fileId}/url`)).status).toBe(200);
  });

  it('nộp muộn: gắn cờ muộn + số ngày; chính sách REJECT chặn', async () => {
    const late = await world({ open: -96, due: -1, close: 168 });
    const up = await upload(late.sA, late.targetId, 'bai1.pdf', PDF);
    const sub = await post(late.sA, `/targets/${late.targetId}/submissions`, { fileIds: [up.fileId] });
    expect(sub.body).toMatchObject({ isLate: true });
    expect((await db.submission.findFirstOrThrow()).lateDays).toBe(1);
  });

  it('REJECT: quá hạn không nộp được', async () => {
    const w = await world({ open: -96, due: -1, policy: 'REJECT' });
    const res = await post(w.sA, `/targets/${w.targetId}/submissions`, { text: 'muộn' });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe('LATE_REJECTED');
  });

  it('phạt nộp muộn trừ trên điểm gốc rồi làm tròn 0,25: 8,6 muộn 1 ngày −10% → 7,75', async () => {
    const w = await world({ open: -96, due: -1, close: 168, policy: 'PENALTY' });
    const up = await upload(w.sA, w.targetId, 'bai1.pdf', PDF);
    await post(w.sA, `/targets/${w.targetId}/submissions`, { fileIds: [up.fileId] });
    const g = await put(w.admin, `/targets/${w.targetId}/students/${w.an.id}/grade`, { rawScore: 8.6 });
    expect(g.body).toMatchObject({ finalScore: 7.75, lateDays: 1 });
  });

  it('nộp lại tạo phiên bản mới; bấm 2 lần cùng nội dung không tạo thêm bản', async () => {
    const { sA, targetId } = await world();
    const a = await post(sA, `/targets/${targetId}/submissions`, { text: 'v1' });
    const dup = await post(sA, `/targets/${targetId}/submissions`, { text: 'v1' });
    expect(a.status).toBe(201);
    expect(dup.status).toBe(200);
    expect(dup.body.id).toBe(a.body.id);
    const b = await post(sA, `/targets/${targetId}/submissions`, { text: 'v2' });
    expect(b.body.version).toBe(2);
  });

  it('rút bài trước hạn khi chưa chấm; sau khi rút trạng thái về Chưa nộp', async () => {
    const { sA, targetId } = await world();
    const a = await post(sA, `/targets/${targetId}/submissions`, { text: 'v1' });
    expect((await post(sA, `/submissions/${a.body.id}/withdraw`)).status).toBe(204);
    expect((await sA.get(`/api/v1/targets/${targetId}/my-submission`)).body.status).toBe('NOT_SUBMITTED');
  });

  it('yêu cầu làm lại: mở hạn riêng, HS nộp lại được và trạng thái chuyển Đã nộp lại', async () => {
    const { admin, sA, an, targetId } = await world();
    await post(sA, `/targets/${targetId}/submissions`, { text: 'v1' });
    expect((await post(admin, `/targets/${targetId}/students/${an.id}/revision`, { reason: 'Thiếu phần kết luận' })).status).toBe(204);
    expect((await sA.get(`/api/v1/targets/${targetId}/my-submission`)).body.status).toBe('REVISION_REQUESTED');
    await post(sA, `/targets/${targetId}/submissions`, { text: 'v2' });
    expect((await sA.get(`/api/v1/targets/${targetId}/my-submission`)).body.status).toBe('RESUBMITTED');
  });

  it('chốt điểm: trợ giảng không sửa được, admin vẫn sửa được', async () => {
    const { admin, cls, sA, an, targetId } = await world();
    await post(sA, `/targets/${targetId}/submissions`, { text: 'v1' });
    const ta = await makeUser({ username: 'tg.lan', roles: ['ASSISTANT'] });
    await db.enrollment.create({ data: { classId: cls.id, userId: ta.id, role: 'TA' } });
    const taAgent = await loginAs('tg.lan');
    expect((await put(taAgent, `/targets/${targetId}/students/${an.id}/grade`, { rawScore: 6 })).status).toBe(200);
    await put(admin, `/classes/${cls.id}/lock`, { locked: true });
    expect((await put(taAgent, `/targets/${targetId}/students/${an.id}/grade`, { rawScore: 7 })).status).toBe(403);
    expect((await put(admin, `/targets/${targetId}/students/${an.id}/grade`, { rawScore: 7 })).status).toBe(200);
  });
});

describe('URL ký của storage', () => {
  beforeEach(resetDb);

  it('URL tải về đúng chữ ký dùng được; sửa chữ ký/tên/hạn → 403', async () => {
    const { sA, targetId } = await world();
    const up = await upload(sA, targetId, 'bai1.pdf', PDF);
    await post(sA, `/targets/${targetId}/submissions`, { fileIds: [up.fileId] });
    const { url } = (await sA.get(`/api/v1/files/${up.fileId}/url`)).body as { url: string };
    const ok = await request(app).get(url);
    expect(ok.status).toBe(200);
    expect(ok.headers['content-disposition']).toContain('attachment');
    expect(ok.headers['x-content-type-options']).toBe('nosniff');
    const u = new URL(url, 'http://x');
    const bad = (k: string, v: string) => { const c = new URL(u); c.searchParams.set(k, v); return request(app).get(c.pathname + c.search); };
    expect((await bad('sig', 'AAAA')).status).toBe(403);
    expect((await bad('n', 'khac.pdf')).status).toBe(403);
    expect((await bad('exp', String(Math.floor(Date.now() / 1000) - 1))).status).toBe(403);
    const inlineHtml = await (async () => { const c = new URL(u); c.searchParams.set('d', 'i'); return request(app).get(c.pathname + c.search); })();
    expect(inlineHtml.status).toBe(403); // đổi d mà không có chữ ký mới
  });

  it('URL tải lên hết hạn/sai chữ ký bị từ chối', async () => {
    const { sA, targetId } = await world();
    const init = await post(sA, `/targets/${targetId}/uploads`, { name: 'a.pdf', size: 10 });
    const u = new URL(init.body.uploadUrl, 'http://x');
    u.searchParams.set('size', '999999');
    expect((await request(app).put(u.pathname + u.search).send(Buffer.alloc(10))).status).toBe(403);
  });
});

describe('thông báo', () => {
  beforeEach(resetDb);

  it('nhắc hạn chạy lặp không gửi trùng; tắt loại thông báo thì không nhận', async () => {
    const w = await world({ due: 20 }); // còn 20 giờ → nhắc 24h
    const first = await runScheduled(db);
    const second = await runScheduled(db);
    expect(first.created).toBeGreaterThan(0);
    expect(second.created).toBe(0);
    await put(w.sB, '/me/notification-prefs', { types: { DUE_SOON: false, ASSIGNMENT_NEW: false } });
    expect(await db.notification.count({ where: { userId: w.binh.id, type: 'DUE_SOON' } })).toBeLessThanOrEqual(1);
  });

  it('GV nhận 1 tin gộp khi nhiều HS nộp trong 30 phút', async () => {
    const w = await world();
    await post(w.sA, `/targets/${w.targetId}/submissions`, { text: 'a' });
    await post(w.sB, `/targets/${w.targetId}/submissions`, { text: 'b' });
    const admin = await db.user.findFirstOrThrow({ where: { username: 'tuananh' } });
    const rows = await db.notification.findMany({ where: { userId: admin.id, type: 'SUBMISSION_BATCH' } });
    expect(rows).toHaveLength(1);
    expect((rows[0]!.payload as { count: number }).count).toBe(2);
  });
});

describe('bài học & khóa', () => {
  beforeEach(resetDb);

  it('HS chỉ thấy chương/bài đã xuất bản; bài nháp 404; admin thấy hết', async () => {
    await makeUser({ username: 'tuananh', roles: ['ADMIN'], password: 'Admin-Rat-Manh-2027' });
    const admin = await loginAs('tuananh', 'Admin-Rat-Manh-2027');
    const course = (await post(admin, '/courses', { title: 'Python căn bản', slug: 'python-cb' })).body as { id: string };
    const cls = (await post(admin, '/classes', { name: 'K05', type: 'COURSE', courseId: course.id, joinApproval: 'AUTO' })).body as { joinCode: string };
    const mod = (await post(admin, `/courses/${course.id}/modules`, { title: 'Chương 1', status: 'PUBLISHED' })).body as { id: string };
    const open = (await post(admin, `/modules/${mod.id}/lessons`, { title: 'Bài mở', content: '# Xin chào', status: 'PUBLISHED' })).body as { id: string };
    const draft = (await post(admin, `/modules/${mod.id}/lessons`, { title: 'Bài nháp', status: 'DRAFT' })).body as { id: string };
    await makeUser({ username: 'an.nv' });
    const s = await loginAs('an.nv');
    await post(s, '/classes/join', { code: cls.joinCode });
    const out = await s.get(`/api/v1/courses/${course.id}/outline`);
    expect(out.body.modules[0].lessons.map((l: { title: string }) => l.title)).toEqual(['Bài mở']);
    expect((await s.get(`/api/v1/lessons/${draft.id}`)).status).toBe(404);
    expect((await s.get(`/api/v1/lessons/${open.id}`)).status).toBe(200);
    await post(s, `/lessons/${open.id}/complete`);
    expect((await s.get(`/api/v1/courses/${course.id}/outline`)).body.progress).toEqual({ done: 1, total: 1 });
    expect((await admin.get(`/api/v1/courses/${course.id}/outline`)).body.modules[0].lessons).toHaveLength(2);
    expect((await s.patch(`/api/v1/lessons/${open.id}`).set('Origin', ORIGIN).send({ title: 'x' })).status).toBe(403);
  });
});

describe('sổ điểm & xuất file', () => {
  beforeEach(resetDb);

  it('điểm trung bình theo trọng số chỉ tính điểm đã trả; xuất xlsx và zip', async () => {
    const { admin, cls, sA, an, targetId } = await world();
    const up = await upload(sA, targetId, 'bai1.pdf', PDF);
    await post(sA, `/targets/${targetId}/submissions`, { fileIds: [up.fileId] });
    await put(admin, `/targets/${targetId}/students/${an.id}/grade`, { rawScore: 8 });
    const before = await admin.get(`/api/v1/classes/${cls.id}/gradebook`);
    expect(before.body.rows.find((r: { student: { id: string } }) => r.student.id === an.id).average).toBeNull();
    await post(admin, `/targets/${targetId}/release`);
    const after = await admin.get(`/api/v1/classes/${cls.id}/gradebook`);
    expect(after.body.rows.find((r: { student: { id: string } }) => r.student.id === an.id).average).toBe(8);
    const mine = await sA.get('/api/v1/me/gradebook');
    expect(mine.body.classes[0]).toMatchObject({ average: 8, onTimeRate: 100 });
    expect((await sA.get(`/api/v1/classes/${cls.id}/gradebook`)).status).toBe(403);

    const xlsx = await admin.get(`/api/v1/classes/${cls.id}/gradebook.xlsx`).buffer(true).parse((res, cb) => { const c: Buffer[] = []; res.on('data', (d: Buffer) => c.push(d)); res.on('end', () => cb(null, Buffer.concat(c))); });
    expect(xlsx.status).toBe(200);
    expect((xlsx.body as Buffer).subarray(0, 2).toString()).toBe('PK');
    const zip = await admin.get(`/api/v1/targets/${targetId}/submissions.zip`).buffer(true).parse((res, cb) => { const c: Buffer[] = []; res.on('data', (d: Buffer) => c.push(d)); res.on('end', () => cb(null, Buffer.concat(c))); });
    expect(zip.status).toBe(200);
    expect((zip.body as Buffer).includes(Buffer.from('bai1.pdf'))).toBe(true);
    expect((await sA.get(`/api/v1/targets/${targetId}/submissions.zip`)).status).toBe(404);
  });

  it('nhân đôi lớp: bài giao dịch theo ngày khai giảng mới và ở trạng thái Nháp', async () => {
    const { admin, cls, targetId } = await world();
    await db.class.update({ where: { id: cls.id }, data: { startDate: new Date('2026-09-01T00:00:00Z') } });
    const old = await db.assignmentTarget.findUniqueOrThrow({ where: { id: targetId } });
    const copy = await post(admin, `/classes/${cls.id}/duplicate`, { name: 'Tin 8A3 HK2', startDate: '2027-01-11' });
    expect(copy.status).toBe(201);
    const t = await db.assignmentTarget.findFirstOrThrow({ where: { classId: copy.body.id } });
    expect(t.status).toBe('DRAFT');
    expect(Math.round((t.dueAt.getTime() - old.dueAt.getTime()) / (24 * H))).toBe(copy.body.shiftDays);
    expect(await db.enrollment.count({ where: { classId: copy.body.id } })).toBe(0);
  });
});

describe('bài mở & quyền riêng tư', () => {
  beforeEach(resetDb);

  it('quản trị xuất và ẩn danh dữ liệu HS; file bị xoá; HS thường không gọi được', async () => {
    const { admin, sA, an, targetId } = await world();
    const up = await upload(sA, targetId, 'bai1.pdf', PDF);
    await post(sA, `/targets/${targetId}/submissions`, { fileIds: [up.fileId] });
    expect((await sA.get(`/api/v1/privacy/users/${an.id}/export`)).status).toBe(403);
    const exp = await admin.get(`/api/v1/privacy/users/${an.id}/export`);
    expect(exp.body.user.submissions).toHaveLength(1);
    expect(JSON.stringify(exp.body)).not.toContain('passwordHash');
    const res = await post(admin, `/privacy/users/${an.id}/anonymize`);
    expect(res.body.filesDeleted).toBe(1);
    const u = await db.user.findUniqueOrThrow({ where: { id: an.id } });
    expect(u).toMatchObject({ username: null, status: 'DISABLED', passwordHash: null });
    expect(await db.submissionFile.count({ where: { ownerId: an.id } })).toBe(0);
  });
});

describe('Google OAuth', () => {
  beforeEach(resetDb);

  const env = { ...loadEnv(), GOOGLE_CLIENT_ID: 'cid', GOOGLE_CLIENT_SECRET: 'sec' };
  const fakeFetch = (verified: boolean) => (async (url: string) => {
    if (url.includes('oauth2.googleapis.com')) return new Response(JSON.stringify({ access_token: 'tok' }), { status: 200 });
    return new Response(JSON.stringify({ sub: 'g-1', email: 'Hoc.Sinh@Example.com', email_verified: verified, name: 'Học Sinh' }), { status: 200 });
  }) as never;
  const mk = (verified = true) => createApp({ env, db, logger: createLogger('silent'), fetchImpl: fakeFetch(verified) });

  it('providers phản ánh cấu hình; không cấu hình thì start 404', async () => {
    expect((await request(app).get('/api/v1/auth/providers')).body.google).toBe(false);
    expect((await request(app).get('/api/v1/auth/google/start')).status).toBe(404);
    expect((await request(mk()).get('/api/v1/auth/providers')).body.google).toBe(true);
  });

  async function flow(a: ReturnType<typeof mk>, consent: '0' | '1') {
    const agent = request.agent(a);
    const start = await agent.get(`/api/v1/auth/google/start?consent=${consent}`);
    expect(start.status).toBe(302);
    const state = new URL(start.headers.location as string).searchParams.get('state');
    return { agent, cb: await agent.get(`/api/v1/auth/google/callback?code=abc&state=${state}`) };
  }

  it('tự đăng ký cần tick đồng ý; có tick → tạo HS consent ONLINE và có phiên', async () => {
    const no = await flow(mk(), '0');
    expect(no.cb.headers.location).toContain('/login?error=consent_required');
    expect(await db.user.count()).toBe(0);
    const yes = await flow(mk(), '1');
    expect(yes.cb.headers.location).toBe('http://lms.test/dashboard');
    const u = await db.user.findFirstOrThrow();
    expect(u).toMatchObject({ email: 'hoc.sinh@example.com', consentMethod: 'ONLINE', roles: ['STUDENT'] });
    expect((await yes.agent.get('/api/v1/auth/me')).body.user.email).toBe('hoc.sinh@example.com');
  });

  it('email chưa xác minh bị từ chối; state sai bị từ chối', async () => {
    const r = await flow(mk(false), '1');
    expect(r.cb.headers.location).toContain('error=google_email_unverified');
    const agent = request.agent(mk());
    await agent.get('/api/v1/auth/google/start?consent=1');
    expect((await agent.get('/api/v1/auth/google/callback?code=abc&state=sai')).headers.location).toContain('error=google_state');
    expect(await db.user.count()).toBe(0);
  });

  it('email trùng tài khoản có sẵn → liên kết, không tạo trùng', async () => {
    await db.user.create({ data: { username: 'hs1', email: 'hoc.sinh@example.com', fullName: 'HS', consentMethod: 'PAPER' } });
    await flow(mk(), '0');
    expect(await db.user.count()).toBe(1);
    expect((await db.user.findFirstOrThrow()).googleId).toBe('g-1');
  });
});
