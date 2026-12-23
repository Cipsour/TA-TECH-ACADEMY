// @vitest-environment node
import fs from 'fs/promises';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { ParentReport } from '../../../src/lib/lms/contract';
import { ADMIN, STUDENT, setupApp } from './helpers';

const ctx = setupApp();
const lookup = (code: unknown) => request(ctx.app).post('/api/lms/parent/lookup').send({ code });

async function setup() {
  const teacher = ctx.as(await ctx.token(ADMIN));
  const make = async (name: string, email: string) => (await teacher.post('/api/lms/students', { name, email, phone: '0912345678' })).body as { student: { id: string }; temporaryPassword: string };
  const an = await make('Trần Văn An', 'an@example.com');
  const binh = await make('Lê Bình', 'binh@example.com');
  const cls = (await teacher.post('/api/lms/classes', { name: 'Python 1', schedule: 'T7 9:00', meetUrl: 'https://meet.google.com/abc', studentIds: [an.student.id, binh.student.id] })).body.class;
  await teacher.post(`/api/lms/classes/${cls.id}/sessions`, { number: 1, date: '2026-12-01', title: 'Biến', summary: 'ghi chú riêng', attendance: { [an.student.id]: 'late', [binh.student.id]: 'absent' } });
  const assignment = (await teacher.post(`/api/lms/classes/${cls.id}/assignments`, { title: 'Bài 1', instructions: 'Đề' })).body.assignment;
  await teacher.post(`/api/lms/classes/${cls.id}/assignments`, { title: 'Bài 2', instructions: 'Đề' });
  for (const [who, email, score, feedback] of [[an, 'an@example.com', 8.5, 'Tốt'], [binh, 'binh@example.com', 3, 'Nhận xét của Bình']] as const) {
    const s = ctx.as(await ctx.token({ email, password: who.temporaryPassword }));
    const sub = (await s.upload(`/api/lms/assignments/${assignment.id}/submission`).field('code', 'print("bai lam")')).body.submission;
    await teacher.patch(`/api/lms/submissions/${sub.id}/grade`, { status: 'graded', score, feedback });
  }
  return { teacher, an: an.student.id };
}

describe('mã phụ huynh', () => {
  it('chỉ thấy kết quả của con mình, không lộ liên hệ, bài làm, link lớp hay bạn khác', async () => {
    const { teacher, an } = await setup();
    const { code } = (await teacher.post(`/api/lms/students/${an}/parent-code`)).body;
    // gõ hoa, dùng khoảng trắng thay gạch vẫn được
    const res = await lookup(` ${code.toUpperCase().replaceAll('-', ' ')} `);
    expect(res.status).toBe(200);
    const report = res.body.report as ParentReport;
    expect(report.studentName).toBe('Trần Văn An');
    expect(report.classes[0]!.sessions).toEqual([{ number: 1, date: '2026-12-01', title: 'Biến', attendance: 'late' }]);
    expect(report.classes[0]!.assignments).toHaveLength(2);
    expect(report.classes[0]!.assignments).toContainEqual(expect.objectContaining({ title: 'Bài 1', status: 'graded', score: 8.5, feedback: 'Tốt' }));
    expect(report.classes[0]!.assignments).toContainEqual(expect.objectContaining({ title: 'Bài 2', status: 'missing', score: null }));
    expect(res.text).not.toMatch(/Bình|example\.com|0912345678|bai lam|meet\.google|ghi chú riêng|student-|user-/);
    expect(res.headers['cache-control']).toBe('no-store');
  });

  it('chỉ lưu hash; cấp lại hoặc thu hồi thì mã cũ hết hiệu lực', async () => {
    const { teacher, an } = await setup();
    const make = async () => (await teacher.post(`/api/lms/students/${an}/parent-code`)).body.code as string;
    const first = await make();
    const stored = await fs.readFile(ctx.file('lms/parentAccess.json'), 'utf-8');
    expect(stored).not.toContain(first);
    expect(stored).not.toContain(first.replaceAll('-', ''));
    const second = await make();
    expect((await lookup(first)).status).toBe(404);
    expect((await lookup(second)).status).toBe(200);
    const listed = (await teacher.get('/api/lms/students')).body.students.find((s: { id: string }) => s.id === an);
    expect(listed.parentCodeAt).toBeTruthy();
    expect(JSON.stringify(listed)).not.toContain('codeHash');
    expect((await teacher.del(`/api/lms/students/${an}/parent-code`)).status).toBe(200);
    expect((await lookup(second)).status).toBe(404);
  });

  it('học viên không cấp được mã; không cấp mã cho giáo viên; dữ liệu lạ → 400', async () => {
    const student = ctx.as(await ctx.token(STUDENT));
    expect((await student.post('/api/lms/students/user-student-01/parent-code')).status).toBe(403);
    expect((await request(ctx.app).post('/api/lms/students/x/parent-code')).status).toBe(401);
    const teacher = ctx.as(await ctx.token(ADMIN));
    expect((await teacher.post('/api/lms/students/user-admin-01/parent-code')).status).toBe(404);
    for (const bad of [undefined, '', 'abc', { a: 1 }, ['x']]) expect((await lookup(bad)).status).toBe(400);
  });

  it('nhập sai 10 lần thì bị chặn, tra đúng không tính vào giới hạn', async () => {
    const { teacher, an } = await setup();
    const { code } = (await teacher.post(`/api/lms/students/${an}/parent-code`)).body;
    for (let i = 0; i < 12; i++) expect((await lookup(code)).status).toBe(200);
    for (let i = 0; i < 10; i++) expect((await lookup('aaaa-bbbb-cccc')).status).toBe(404);
    expect((await lookup(code)).status).toBe(429);
  });
});
