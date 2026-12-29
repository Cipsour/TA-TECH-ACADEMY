import { describe, expect, it } from 'vitest';
import type { Track } from '../../../content/learn/types';
import { LMS_LIMITS, type Assignment, type ClassDetail, type ClassSession, type Submission } from '../contract';
import {
  accountMessage, addFiles, applyPrefill, assignmentDraftFromTrack, buildTodos, canSubmit, describeDue, findSubmission, formatBytes, formatDate,
  formatDateTime, isoToVnLocal, nextSession, nextSessionNumber, parseScore, recentGrades, safeUrl, sessionDraftFromTrack, trackProgress, vnLocalToIso, vnToday, workState,
} from '../logic';

const NOW = new Date('2026-12-11T03:00:00Z'); // 10:00 T6 11/12 giờ VN

const assignment = (id: string, dueAt: string | null = null): Assignment => ({ id, classId: 'c1', title: id, instructions: 'x', sessionNumber: null, dueAt, maxScore: 10, createdAt: `2026-12-01T00:00:0${id.length % 10}Z` });
const submission = (assignmentId: string, patch: Partial<Submission> = {}): Submission => ({
  id: `s-${assignmentId}`, assignmentId, studentId: 'u1', text: '', code: '', link: '', files: [], attempt: 1, submittedAt: '2026-12-10T00:00:00Z', isLate: false, status: 'submitted', score: null, feedback: '', gradedAt: null, ...patch,
});
const session = (number: number, date: string): ClassSession => ({ id: `b${number}`, classId: 'c1', number, date, title: `Buổi ${number}`, summary: '', attendance: {} });
const detail = (patch: Partial<ClassDetail> = {}): ClassDetail => ({
  class: { id: 'c1', name: 'Lớp A', schedule: '', status: 'active', studentIds: ['u1'], createdAt: '' }, students: [], sessions: [], assignments: [], submissions: [], certificates: [], ...patch,
});

describe('ngày giờ Việt Nam', () => {
  it('định dạng theo UTC+7 dù máy ở múi giờ khác', () => {
    expect(formatDateTime('2026-12-25T17:30:00Z')).toBe('00:30 T7 26/12/2026');
    expect(formatDate('2026-12-27')).toBe('CN 27/12/2026');
    expect(vnToday(new Date('2026-12-11T18:00:00Z'))).toBe('2026-12-12');
  });
  it('ô nhập giờ ↔ ISO khứ hồi đúng', () => {
    const iso = vnLocalToIso('2026-12-25T20:00');
    expect(iso).toBe('2026-12-25T20:00:00+07:00');
    expect(isoToVnLocal(iso)).toBe('2026-12-25T20:00');
    expect(vnLocalToIso('')).toBeNull();
    expect(isoToVnLocal(null)).toBe('');
  });
  it('mô tả hạn', () => {
    expect(describeDue(null, NOW)).toEqual({ label: 'Không có hạn', tone: 'none' });
    expect(describeDue('2026-12-11T08:30:00Z', NOW)).toEqual({ label: 'Còn 5 giờ', tone: 'soon' });
    expect(describeDue('2026-12-15T03:00:00Z', NOW)).toEqual({ label: 'Còn 4 ngày', tone: 'ok' });
    expect(describeDue('2026-12-09T02:00:00Z', NOW)).toEqual({ label: 'Quá hạn 2 ngày', tone: 'late' });
  });
});

describe('trạng thái bài', () => {
  it('lấy lần nộp mới nhất của đúng học viên', () => {
    const list = [submission('a', { attempt: 1 }), submission('a', { attempt: 3, id: 'moi' }), submission('a', { attempt: 9, studentId: 'khac' })];
    expect(findSubmission(list, 'a', 'u1')?.id).toBe('moi');
  });
  it('chưa nộp / quá hạn / theo bài nộp', () => {
    expect(workState(assignment('a'), undefined, NOW)).toBe('todo');
    expect(workState(assignment('a', '2026-12-10T00:00:00Z'), undefined, NOW)).toBe('overdue');
    expect(workState(assignment('a', '2026-12-10T00:00:00Z'), submission('a', { status: 'returned' }), NOW)).toBe('returned');
    expect(canSubmit(undefined)).toBe(true);
    expect(canSubmit(submission('a', { status: 'returned' }))).toBe(true);
    expect(canSubmit(submission('a', { status: 'graded' }))).toBe(false);
  });
  it('việc cần làm: làm lại → quá hạn → hạn gần → không hạn; bỏ bài đã nộp và lớp đã kết thúc', () => {
    const d = detail({
      assignments: [assignment('khong-han'), assignment('xa', '2026-12-20T00:00:00Z'), assignment('gan', '2026-12-12T00:00:00Z'), assignment('qua', '2026-12-01T00:00:00Z'), assignment('lai'), assignment('nop')],
      submissions: [submission('lai', { status: 'returned' }), submission('nop')],
    });
    const old = detail({ class: { ...d.class, id: 'c2', status: 'archived' }, assignments: [assignment('cu')] });
    expect(buildTodos([d, old], 'u1', NOW).map((i) => i.assignment.id)).toEqual(['lai', 'qua', 'gan', 'xa', 'khong-han']);
  });
  it('bài vừa chấm: 14 ngày gần nhất, mới trước', () => {
    const d = detail({
      assignments: [assignment('cu'), assignment('a'), assignment('b')],
      submissions: [
        submission('cu', { status: 'graded', gradedAt: '2026-11-01T00:00:00Z' }),
        submission('a', { status: 'graded', gradedAt: '2026-12-09T00:00:00Z' }),
        submission('b', { status: 'graded', gradedAt: '2026-12-10T00:00:00Z' }),
      ],
    });
    expect(recentGrades([d], 'u1', NOW).map((i) => i.assignment.id)).toEqual(['b', 'a']);
  });
  it('đọc điểm kiểu Việt Nam', () => {
    expect(parseScore('8,5', 10)).toEqual({ score: 8.5 });
    expect(parseScore(' ', 10)).toEqual({ score: null });
    for (const bad of ['11', '-1', 'tám', '1e1']) expect(parseScore(bad, 10).error).toBe('Điểm phải là số từ 0 đến 10.');
  });
});

describe('buổi học và lộ trình', () => {
  const s = (n: number) => ({ n, title: `Bài ${n}`, objectives: ['viết được vòng lặp'], practice: 'Làm A', homework: 'Làm B' });
  const track = { phases: [{ title: 'P1', goal: '', milestone: '', sessions: [s(1), s(2)] }, { title: 'P2', goal: '', milestone: '', sessions: [s(3), s(4)] }] } as unknown as Track;

  it('tiến độ chỉ tính buổi đã diễn ra và có trong lộ trình', () => {
    const p = trackProgress(track, [session(1, '2026-12-01'), session(1, '2026-12-02'), session(2, '2026-12-11'), session(3, '2026-12-12'), session(9, '2026-12-01')], NOW);
    expect(p).toMatchObject({ done: 2, total: 4, percent: 50, nextNumber: 3 });
  });
  it('buổi kế tiếp tính cả hôm nay', () => {
    expect(nextSession([session(3, '2026-12-20'), session(2, '2026-12-11'), session(1, '2026-12-01')], NOW)?.number).toBe(2);
    expect(nextSession([session(1, '2026-12-01')], NOW)).toBeUndefined();
    expect(nextSession([{ ...session(1, '2026-12-11'), attendance: { u1: 'present' } }, session(2, '2026-12-15')], NOW, 'u1')?.number).toBe(2);
    expect(nextSessionNumber([session(4, '2026-12-01'), session(2, '2026-12-01')])).toBe(5);
  });
  it('điền sẵn từ lộ trình, không đè phần đã tự gõ', () => {
    expect(assignmentDraftFromTrack(s(2))).toMatchObject({ sessionNumber: 2, title: 'Bài tập buổi 2: Bài 2' });
    expect(assignmentDraftFromTrack(s(2)).instructions).toMatch(/^Làm B[\s\S]*Làm A$/);
    expect(sessionDraftFromTrack(s(2)).summary).toContain('- viết được vòng lặp');
    expect(applyPrefill('', '', 'mới')).toBe('mới');
    expect(applyPrefill('cũ', 'cũ', 'mới')).toBe('mới');
    expect(applyPrefill('tự gõ', 'cũ', 'mới')).toBe('tự gõ');
  });
});

describe('file và link', () => {
  const f = (name: string, size = 100) => ({ name, size });
  it('nhận file hợp lệ, bỏ file sai kèm lý do', () => {
    const r = addFiles([f('a.py')], [f('a.py'), f('B.PY'), f('x.exe'), f('README'), f('to.zip', LMS_LIMITS.maxFileBytes + 1), f('rong.txt', 0)]);
    expect(r.files.map((x) => x.name)).toEqual(['a.py', 'B.PY']);
    expect(r.errors).toHaveLength(4);
    expect(r.errors[0]).toContain('.exe');
  });
  it('tối đa 5 file', () => {
    const r = addFiles([], Array.from({ length: 6 }, (_, i) => f(`${i}.py`)));
    expect(r.files).toHaveLength(5);
    expect(r.errors[0]).toContain('tối đa 5 file');
  });
  it('dung lượng, link an toàn, tin nhắn tài khoản', () => {
    expect([formatBytes(500), formatBytes(2048), formatBytes(1.5 * 1024 * 1024)]).toEqual(['500 B', '2 KB', '1,5 MB']);
    expect(safeUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeUrl('https://a.vn')).toBe('https://a.vn');
    const m = accountMessage({ name: 'Nguyễn Văn An', email: 'an@x.vn' }, 'tam-123', 'https://web/hoc-vien');
    for (const part of ['Chào An', 'https://web/hoc-vien', 'an@x.vn', 'tam-123', 'Đổi mật khẩu']) expect(m).toContain(part);
  });
});
