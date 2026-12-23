// @vitest-environment node
import fs from 'fs/promises';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { LMS_LIMITS, type LmsClass, type Submission } from '../../../src/lib/lms/contract';
import { createLmsStore } from '../store';
import { ADMIN, setupApp } from './helpers';

const ctx = setupApp();

/** Lớp A có học viên an, lớp B có học viên binh; mỗi lớp 1 bài tập. */
async function scenario() {
  const teacher = ctx.as(await ctx.token(ADMIN));
  const makeClass = async (name: string) => (await teacher.post('/api/lms/classes', { name })).body.class.id as string;
  const [classA, classB] = [await makeClass('Python A'), await makeClass('Python B')];
  const makeStudent = async (name: string, email: string, classId: string) => {
    const res = await teacher.post('/api/lms/students', { name, email, classIds: [classId] });
    expect(res.status).toBe(201);
    const password = res.body.temporaryPassword as string;
    return { id: res.body.student.id as string, email, password, api: ctx.as(await ctx.token({ email, password })) };
  };
  const an = await makeStudent('Trần Văn An', 'an@example.com', classA);
  const binh = await makeStudent('Lê Thị Bình', 'binh@example.com', classB);
  const makeAssignment = async (classId: string, extra = {}) =>
    (await teacher.post(`/api/lms/classes/${classId}/assignments`, { title: 'Bài 1', instructions: 'Viết vòng lặp', ...extra })).body.assignment.id as string;
  return { teacher, classA, classB, an, binh, makeAssignment, taskA: await makeAssignment(classA), taskB: await makeAssignment(classB) };
}

describe('phân quyền', () => {
  it('chưa đăng nhập → 401, học viên gọi API của thầy → 403, thầy không nộp bài được', async () => {
    const s = await scenario();
    expect((await request(ctx.app).get('/api/lms/classes')).status).toBe(401);
    const calls = [
      s.an.api.get('/api/lms/students'), s.an.api.post('/api/lms/students', {}), s.an.api.post(`/api/lms/students/${s.binh.id}/reset-password`),
      s.an.api.get('/api/lms/classes'), s.an.api.post('/api/lms/classes', {}), s.an.api.patch(`/api/lms/classes/${s.classA}`, {}),
      s.an.api.post(`/api/lms/classes/${s.classA}/sessions`, {}), s.an.api.patch('/api/lms/sessions/x', {}), s.an.api.del('/api/lms/sessions/x'),
      s.an.api.post(`/api/lms/classes/${s.classA}/assignments`, {}), s.an.api.patch(`/api/lms/assignments/${s.taskA}`, {}), s.an.api.del(`/api/lms/assignments/${s.taskA}`),
      s.an.api.get('/api/lms/submissions'), s.an.api.patch('/api/lms/submissions/x/grade', {}), s.an.api.get('/api/leads'),
      s.teacher.upload(`/api/lms/assignments/${s.taskA}/submission`).field('text', 'x'), s.teacher.get('/api/lms/me/overview'),
    ];
    for (const res of await Promise.all(calls)) expect(res.status).toBe(403);
  });

  it('học viên không xem được lớp, bài tập, file của người khác', async () => {
    const s = await scenario();
    expect((await s.an.api.get(`/api/lms/classes/${s.classB}`)).status).toBe(404);
    expect((await s.an.api.upload(`/api/lms/assignments/${s.taskB}/submission`).field('text', 'lén nộp')).status).toBe(404);

    const sent = await s.binh.api.upload(`/api/lms/assignments/${s.taskB}/submission`).attach('files', Buffer.from('print(1)'), 'b.py');
    const url = `/api/lms/files/${sent.body.submission.files[0].id}`;
    expect((await s.an.api.get(url)).status).toBe(404);
    expect((await s.binh.api.get(url)).status).toBe(200);
    expect((await s.teacher.get(url)).status).toBe(200);
    expect((await s.teacher.get('/api/lms/files/..%2F..%2Fusers.json')).status).toBe(404);
  });

  it('cùng lớp: chỉ thấy điểm danh và bài nộp của mình, không thấy bạn học', async () => {
    const s = await scenario();
    await s.teacher.patch(`/api/lms/classes/${s.classA}`, { studentIds: [s.an.id, s.binh.id] });
    await s.teacher.post(`/api/lms/classes/${s.classA}/sessions`, { number: 1, date: '2026-12-01', title: 'Biến', attendance: { [s.an.id]: 'present', [s.binh.id]: 'absent' } });
    await s.an.api.upload(`/api/lms/assignments/${s.taskA}/submission`).field('text', 'bài của An');
    await s.binh.api.upload(`/api/lms/assignments/${s.taskA}/submission`).field('text', 'bài của Bình');

    const { body } = await s.an.api.get(`/api/lms/classes/${s.classA}`);
    expect(JSON.stringify(body)).not.toContain(s.binh.id);
    expect(body.detail.students).toEqual([]);
    expect(body.detail.sessions[0].attendance).toEqual({ [s.an.id]: 'present' });
    expect(body.detail.submissions).toHaveLength(1);
    expect(JSON.stringify((await s.an.api.get('/api/lms/me/overview')).body)).not.toContain(s.binh.id);

    const staffView = (await s.teacher.get(`/api/lms/classes/${s.classA}`)).body.detail;
    expect(staffView.students).toHaveLength(2);
    expect(staffView.submissions).toHaveLength(2);
    expect(JSON.stringify(staffView)).not.toContain('passwordHash');
  });
});

describe('nộp bài và chấm bài', () => {
  it('nộp → trả lại → nộp lại thay file cũ → chấm → khóa', async () => {
    const s = await scenario();
    const url = `/api/lms/assignments/${s.taskA}/submission`;
    const first = await s.an.api.upload(url).field('text', 'lần 1').attach('files', Buffer.from('a = 1'), 'bai1.py');
    expect(first.status).toBe(201);
    expect(first.body.submission).toMatchObject({ attempt: 1, status: 'submitted', isLate: false, score: null });
    const id = first.body.submission.id as string;

    const returned = await s.teacher.patch(`/api/lms/submissions/${id}/grade`, { status: 'returned', feedback: 'Thiếu print' });
    expect(returned.body.submission).toMatchObject({ status: 'returned', score: null, feedback: 'Thiếu print' });

    const second = await s.an.api.upload(url).field('code', 'print(a)').attach('files', Buffer.from('a = 2'), 'bai1.py');
    expect(second.body.submission).toMatchObject({ id, attempt: 2, status: 'submitted', text: '', code: 'print(a)' });
    expect(await ctx.uploads()).toEqual([second.body.submission.files[0].id]);

    const queue = await s.teacher.get('/api/lms/submissions?status=submitted');
    expect(queue.body.submissions).toHaveLength(1);
    expect(queue.body.submissions[0]).toMatchObject({ studentName: 'Trần Văn An', assignmentTitle: 'Bài 1', className: 'Python A', maxScore: 10 });

    const grade = (body: object) => s.teacher.patch(`/api/lms/submissions/${id}/grade`, body);
    expect((await grade({ status: 'graded', score: 11 })).status).toBe(400);
    expect((await grade({ status: 'graded' })).status).toBe(400);
    expect((await grade({ status: 'graded', score: 8.5, feedback: 'Tốt' })).body.submission).toMatchObject({ status: 'graded', score: 8.5 });

    const blocked = await s.an.api.upload(url).field('text', 'nộp nữa').attach('files', Buffer.from('x'), 'x.py');
    expect(blocked.status).toBe(409);
    expect(await ctx.uploads()).toHaveLength(1);
    expect((await s.teacher.del(`/api/lms/assignments/${s.taskA}`)).status).toBe(409);
    expect((await s.teacher.patch(`/api/lms/assignments/${s.taskA}`, { maxScore: 5 })).status).toBe(409);
    expect(ctx.notices.map((n) => n.attempt)).toEqual([1, 2]);
  });

  it('nộp trễ, gia hạn thì hết trễ; lớp archived không nhận bài', async () => {
    const s = await scenario();
    const task = await s.makeAssignment(s.classA, { dueAt: '2020-01-01T00:00:00+07:00' });
    expect((await s.an.api.upload(`/api/lms/assignments/${task}/submission`).field('text', 'trễ')).body.submission.isLate).toBe(true);
    await s.teacher.patch(`/api/lms/assignments/${task}`, { dueAt: null });
    const detail = (await s.an.api.get(`/api/lms/classes/${s.classA}`)).body.detail;
    expect(detail.submissions[0].isLate).toBe(false);

    await s.teacher.patch(`/api/lms/classes/${s.classA}`, { status: 'archived' });
    expect((await s.an.api.upload(`/api/lms/assignments/${s.taskA}/submission`).field('text', 'x')).status).toBe(409);
    expect((await s.an.api.get(`/api/lms/classes/${s.classA}`)).status).toBe(200);
  });

  it('làm lại theo yêu cầu của thầy sau hạn không bị tính trễ', async () => {
    const s = await scenario();
    const task = await s.makeAssignment(s.classA, { dueAt: new Date(Date.now() + 1500).toISOString() });
    const url = `/api/lms/assignments/${task}/submission`;
    const first = (await s.an.api.upload(url).field('text', 'đúng hạn')).body.submission;
    expect(first.isLate).toBe(false);
    await s.teacher.patch(`/api/lms/submissions/${first.id}/grade`, { status: 'returned', feedback: 'Sửa lại' });
    await new Promise((r) => setTimeout(r, 1600));
    expect((await s.an.api.upload(url).field('text', 'làm lại')).body.submission).toMatchObject({ attempt: 2, isLate: false });
  });

  it('chấm theo lần nộp đã xem: học viên nộp lại giữa chừng → 409, không gắn điểm nhầm', async () => {
    const s = await scenario();
    const url = `/api/lms/assignments/${s.taskA}/submission`;
    const { id } = (await s.an.api.upload(url).field('text', 'lần 1')).body.submission;
    await s.an.api.upload(url).field('text', 'lần 2');
    const grade = (attempt: number) => s.teacher.patch(`/api/lms/submissions/${id}/grade`, { status: 'graded', score: 5, attempt });
    expect((await grade(1)).status).toBe(409);
    expect((await grade(2)).body.submission).toMatchObject({ status: 'graded', text: 'lần 2' });
  });

  it('xuống dòng CRLF của trình duyệt không làm bài sát giới hạn bị từ chối', async () => {
    const s = await scenario();
    const lines = Array(10_000).fill('a').join('\n'); // 19.999 ký tự, CRLF thì vượt 20.000
    const res = await s.an.api.upload(`/api/lms/assignments/${s.taskA}/submission`).field('code', lines.replace(/\n/g, '\r\n'));
    expect(res.status).toBe(201);
    expect(res.body.submission.code).toBe(lines);
  });

  it('từ chối bài trống, sai đuôi, quá cỡ, quá nhiều file, link javascript: và không để lại file rác', async () => {
    const s = await scenario();
    const post = () => s.an.api.upload(`/api/lms/assignments/${s.taskA}/submission`);
    const ok = Buffer.from('ok');
    expect((await post().field('text', '   ')).status).toBe(400);
    const badExt = await post().attach('files', ok, 'ok.py').attach('files', ok, 'virus.exe');
    expect(badExt.status).toBe(400);
    expect(badExt.body.error).toContain('.exe');
    expect((await post().attach('files', Buffer.alloc(LMS_LIMITS.maxFileBytes + 1), 'to.zip')).status).toBe(413);
    let many = post();
    for (let i = 0; i <= LMS_LIMITS.maxFiles; i++) many = many.attach('files', ok, `${i}.py`);
    expect((await many).status).toBe(400);
    expect((await post().field('link', 'javascript:alert(1)').attach('files', ok, 'ok.py')).status).toBe(400);
    expect((await post().field('text', 'x'.repeat(LMS_LIMITS.maxTextLength + 1)).attach('files', ok, 'ok.py')).status).toBe(400);
    expect(await ctx.uploads()).toEqual([]);
    expect((await s.teacher.get('/api/lms/submissions')).body.submissions).toEqual([]);
  });

  it('nhận file đúng bằng giới hạn; tên tiếng Việt giữ nguyên dấu và không dùng làm tên trên đĩa', async () => {
    const s = await scenario();
    const name = 'Bài tập số 1 – Nguyễn Đức.py';
    const res = await s.an.api.upload(`/api/lms/assignments/${s.taskA}/submission`)
      .attach('files', Buffer.from('print("chào")'), name)
      .attach('files', Buffer.alloc(LMS_LIMITS.maxFileBytes), '../../hack.zip');
    expect(res.status).toBe(201);
    const files = (res.body.submission as Submission).files;
    expect(files.map((f) => f.name)).toEqual([name, 'hack.zip']);
    expect((await ctx.uploads()).sort()).toEqual(files.map((f) => f.id).sort());

    const download = await s.an.api.get(`/api/lms/files/${files[0]!.id}`).buffer(true);
    expect(download.headers['content-disposition']).toContain(`filename*=UTF-8''${encodeURIComponent(name)}`);
    expect(download.headers['content-disposition']).toMatch(/^attachment/);
    expect(download.headers['x-content-type-options']).toBe('nosniff');
    expect(Buffer.from(download.body as Uint8Array).toString()).toBe('print("chào")');
  });

  it('nhiều request nộp đồng thời: không mất bài, chỉ còn file của lần cuối', async () => {
    const s = await scenario();
    const post = (i: number) => s.an.api.upload(`/api/lms/assignments/${s.taskA}/submission`).attach('files', Buffer.from(String(i)), `${i}.py`);
    const results = await Promise.all([0, 1, 2, 3, 4, 5].map(post));
    expect(results.map((r) => r.body.submission.attempt).sort()).toEqual([1, 2, 3, 4, 5, 6]);
    const saved = await ctx.readJson<Submission[]>('lms/submissions.json');
    expect(saved).toHaveLength(1);
    expect(await ctx.uploads()).toEqual(saved[0]!.files.map((f) => f.id));
  });
});

describe('lớp, buổi học, dữ liệu', () => {
  it('chỉ nhận http(s), ngày thật, học viên có thật; PATCH không xóa trường khác', async () => {
    const s = await scenario();
    expect((await s.teacher.post('/api/lms/classes', { name: 'X1', meetUrl: 'javascript:alert(1)' })).status).toBe(400);
    expect((await s.teacher.post('/api/lms/classes', { name: 'X1', studentIds: ['ma'] })).status).toBe(400);
    const sessions = `/api/lms/classes/${s.classA}/sessions`;
    expect((await s.teacher.post(sessions, { number: 1, date: '2026-02-31', title: 'Biến' })).status).toBe(400);
    expect((await s.teacher.post(sessions, { number: 1, date: '2026-02-01', title: 'Biến', attendance: { [s.binh.id]: 'present' } })).status).toBe(400);
    expect((await s.teacher.post(sessions, { number: 1, date: '2026-02-01', title: 'Biến', recordingUrl: 'ftp://a.b/c' })).status).toBe(400);
    const created = await s.teacher.post(sessions, { number: 1, date: '2026-02-01', title: 'Biến', summary: 'Ôn biến' });
    const patched = await s.teacher.patch(`/api/lms/sessions/${created.body.session.id}`, { title: 'Biến và kiểu' });
    expect(patched.body.session).toMatchObject({ title: 'Biến và kiểu', summary: 'Ôn biến', number: 1 });
    const cls = await s.teacher.patch(`/api/lms/classes/${s.classA}`, { schedule: 'T7 9h' });
    expect(cls.body.class).toMatchObject({ name: 'Python A', studentIds: [s.an.id], schedule: 'T7 9h' });
    expect((await s.teacher.del(`/api/lms/sessions/${created.body.session.id}`)).status).toBe(200);
  });

  it('ghi đồng thời không mất dữ liệu', async () => {
    const teacher = ctx.as(await ctx.token(ADMIN));
    const all = await Promise.all(Array.from({ length: 25 }, (_, i) => teacher.post('/api/lms/classes', { name: `Lớp ${i}` })));
    expect(all.every((r) => r.status === 201)).toBe(true);
    expect(await ctx.readJson<LmsClass[]>('lms/classes.json')).toHaveLength(25);
  });

  it('file JSON hỏng: báo 500 và giữ nguyên file', async () => {
    const teacher = ctx.as(await ctx.token(ADMIN));
    await fs.mkdir(ctx.file('lms'), { recursive: true });
    await fs.writeFile(ctx.file('lms/classes.json'), '[{"id":"class-1", hỏng');
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const res = await teacher.post('/api/lms/classes', { name: 'Lớp mới' });
    expect(res.status).toBe(500);
    expect(res.body.error).not.toContain(ctx.dir);
    expect(log).toHaveBeenCalled();
    expect(await fs.readFile(ctx.file('lms/classes.json'), 'utf-8')).toBe('[{"id":"class-1", hỏng');
  });

  it('lỗi giữa chừng không ghi gì và không làm kẹt hàng đợi', async () => {
    const store = createLmsStore(ctx.dir);
    await expect(store.mutate((d) => { d.classes.push({ id: 'x' } as LmsClass); throw new Error('dừng'); })).rejects.toThrow('dừng');
    expect((await store.read()).classes).toEqual([]);
    await expect(store.mutate(() => 'ok')).resolves.toBe('ok');
  });
});
