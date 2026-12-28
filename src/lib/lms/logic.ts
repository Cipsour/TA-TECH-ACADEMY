/** Logic thuần của LMS: không React, không fetch, không đọc giờ máy (luôn nhận `now`). */
import type { Track, TrackSession } from '../../content/learn/types';
import {
  LMS_LIMITS,
  type Assignment, type AttendanceStatus, type ClassDetail, type ClassSession, type LmsStudent, type Submission,
} from './contract';

/* ---------- Ngày giờ Việt Nam (UTC+7, không có giờ mùa hè) ---------- */

const VN_OFFSET_MS = 7 * 3_600_000;
const DAY_MS = 86_400_000;
const WEEKDAY = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const pad = (n: number) => String(n).padStart(2, '0');

/** Date có các trường UTC trùng với giờ treo tường ở Việt Nam */
const vnWall = (ms: number) => new Date(ms + VN_OFFSET_MS);

/** YYYY-MM-DD theo giờ Việt Nam */
export function vnToday(now: Date): string {
  return vnWall(now.getTime()).toISOString().slice(0, 10);
}

/** "T6 25/12/2026" */
export function formatDate(isoDate: string): string {
  const [y, m, d] = isoDate.slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return `${WEEKDAY[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]} ${pad(d)}/${pad(m)}/${y}`;
}

/** "20:00 T6 25/12/2026" */
export function formatDateTime(iso: string): string {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return iso;
  const w = vnWall(ms).toISOString();
  return `${w.slice(11, 16)} ${formatDate(w)}`;
}

/** Giá trị <input type="datetime-local"> (hiểu là giờ Việt Nam) → ISO có múi giờ; rỗng → null */
export function vnLocalToIso(value: string): string | null {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value) ? `${value.slice(0, 16)}:00+07:00` : null;
}

export function isoToVnLocal(iso: string | null): string {
  const ms = iso ? Date.parse(iso) : NaN;
  return Number.isNaN(ms) ? '' : vnWall(ms).toISOString().slice(0, 16);
}

export interface DueInfo {
  label: string;
  tone: 'none' | 'ok' | 'soon' | 'late';
}

/** Hạn còn bao lâu. "soon" = còn dưới 48 giờ. */
export function describeDue(dueAt: string | null, now: Date): DueInfo {
  if (!dueAt) return { label: 'Không có hạn', tone: 'none' };
  const diff = Date.parse(dueAt) - now.getTime();
  const abs = Math.abs(diff);
  const amount =
    abs >= DAY_MS ? `${Math.floor(abs / DAY_MS)} ngày` : abs >= 3_600_000 ? `${Math.floor(abs / 3_600_000)} giờ` : `${Math.max(1, Math.floor(abs / 60_000))} phút`;
  if (diff < 0) return { label: `Quá hạn ${amount}`, tone: 'late' };
  return { label: `Còn ${amount}`, tone: diff < 2 * DAY_MS ? 'soon' : 'ok' };
}

/* ---------- Trạng thái bài tập ---------- */

export type WorkState = 'todo' | 'overdue' | 'submitted' | 'returned' | 'graded';

export const WORK_STATE_LABEL: Record<WorkState, string> = {
  todo: 'Chưa nộp',
  overdue: 'Quá hạn, chưa nộp',
  submitted: 'Đã nộp, chờ chấm',
  returned: 'Cần làm lại',
  graded: 'Đã chấm',
};

export const ATTENDANCE_LABEL: Record<AttendanceStatus, string> = {
  present: 'Có mặt',
  late: 'Đi trễ',
  absent: 'Vắng',
};

/** Lần nộp mới nhất của một học viên cho một bài */
export function findSubmission(submissions: Submission[], assignmentId: string, studentId: string): Submission | undefined {
  return submissions
    .filter((s) => s.assignmentId === assignmentId && s.studentId === studentId)
    .reduce<Submission | undefined>((best, s) => (!best || s.attempt > best.attempt ? s : best), undefined);
}

export function workState(assignment: Assignment, submission: Submission | undefined, now: Date): WorkState {
  if (submission) return submission.status;
  return assignment.dueAt && Date.parse(assignment.dueAt) < now.getTime() ? 'overdue' : 'todo';
}

export function canSubmit(submission: Submission | undefined): boolean {
  return submission?.status !== 'graded';
}

export function formatScore(score: number): string {
  return String(Math.round(score * 100) / 100).replace('.', ',');
}

/** Nhận cả "8,5" lẫn "8.5". Trả lỗi tiếng Việt nếu sai. */
export function parseScore(raw: string, maxScore: number): { score: number | null; error?: string } {
  const text = raw.trim().replace(',', '.');
  if (!text) return { score: null };
  const score = Number(text);
  if (!/^\d+(\.\d+)?$/.test(text) || score > maxScore) return { score: null, error: `Điểm phải là số từ 0 đến ${formatScore(maxScore)}.` };
  return { score };
}

export interface WorkItem {
  assignment: Assignment;
  submission?: Submission;
  state: WorkState;
  classId: string;
  className: string;
}

export function classWork(detail: ClassDetail, studentId: string, now: Date): WorkItem[] {
  return detail.assignments.map((assignment) => {
    const submission = findSubmission(detail.submissions, assignment.id, studentId);
    return { assignment, submission, state: workState(assignment, submission, now), classId: detail.class.id, className: detail.class.name };
  });
}

const dueMs = (a: Assignment) => (a.dueAt ? Date.parse(a.dueAt) : Number.POSITIVE_INFINITY);
const byDue = (a: WorkItem, b: WorkItem) => {
  const x = dueMs(a.assignment);
  const y = dueMs(b.assignment);
  return x === y ? a.assignment.createdAt.localeCompare(b.assignment.createdAt) : x < y ? -1 : 1;
};

const isActive = (d: ClassDetail) => d.class.status === 'active';

/** Việc cần làm: bài thầy trả lại lên trước, rồi theo hạn gần nhất (quá hạn trước), không hạn xếp cuối. */
export function buildTodos(classes: ClassDetail[], studentId: string, now: Date): WorkItem[] {
  const items = classes.filter(isActive).flatMap((c) => classWork(c, studentId, now));
  return [
    ...items.filter((i) => i.state === 'returned').sort(byDue),
    ...items.filter((i) => i.state === 'todo' || i.state === 'overdue').sort(byDue),
  ];
}

/** Bài thầy chấm xong trong 14 ngày gần đây, mới nhất trước */
export function recentGrades(classes: ClassDetail[], studentId: string, now: Date, days = 14): WorkItem[] {
  const since = now.getTime() - days * DAY_MS;
  const at = (i: WorkItem) => Date.parse(i.submission?.gradedAt ?? '') || 0;
  return classes
    .flatMap((c) => classWork(c, studentId, now))
    .filter((i) => i.state === 'graded' && at(i) >= since)
    .sort((a, b) => at(b) - at(a));
}

/** Trong lớp: việc còn phải làm trước, bài đã xong sau */
export function sortClassWork(items: WorkItem[]): WorkItem[] {
  const rank: Record<WorkState, number> = { returned: 0, overdue: 1, todo: 1, submitted: 2, graded: 3 };
  return [...items].sort((a, b) => rank[a.state] - rank[b.state] || byDue(a, b));
}

/* ---------- Buổi học và lộ trình ---------- */

/** Buổi gần nhất chưa qua (tính cả hôm nay, trừ buổi đã điểm danh học viên này tức là đã học xong) */
export function nextSession(sessions: ClassSession[], now: Date, studentId = ''): ClassSession | undefined {
  const today = vnToday(now);
  return sessions.filter((s) => s.date >= today && !s.attendance[studentId]).sort((a, b) => a.date.localeCompare(b.date) || a.number - b.number)[0];
}

export function sortSessions(sessions: ClassSession[]): ClassSession[] {
  return [...sessions].sort((a, b) => b.date.localeCompare(a.date) || b.number - a.number);
}

export const allTrackSessions = (track: Track): TrackSession[] => track.phases.flatMap((p) => p.sessions);

export interface TrackProgress {
  /** số buổi trong lộ trình → buổi lớp đã học */
  taught: Map<number, ClassSession>;
  done: number;
  total: number;
  percent: number;
  /** Buổi kế tiếp chưa học */
  nextNumber: number | null;
}

/** Tính từ nhật ký buổi học thật: buổi đã qua (đến hết hôm nay) và có số nằm trong lộ trình. */
export function trackProgress(track: Track, sessions: ClassSession[], now: Date): TrackProgress {
  const today = vnToday(now);
  const numbers = allTrackSessions(track).map((s) => s.n);
  const taught = new Map<number, ClassSession>();
  for (const s of sessions) if (s.date <= today && numbers.includes(s.number)) taught.set(s.number, s);
  const total = numbers.length;
  return {
    taught,
    done: taught.size,
    total,
    percent: total ? Math.round((taught.size / total) * 100) : 0,
    nextNumber: numbers.find((n) => !taught.has(n)) ?? null,
  };
}

export function nextSessionNumber(sessions: ClassSession[]): number {
  return sessions.reduce((max, s) => Math.max(max, s.number), 0) + 1;
}

export function sessionDraftFromTrack(s: TrackSession): { number: number; title: string; summary: string } {
  const goals = s.objectives.map((o) => `- ${o}`).join('\n');
  return {
    number: s.n,
    title: s.title,
    summary: [goals && `**Sau buổi này bạn làm được**\n\n${goals}`, s.practice && `**Làm trong buổi**\n\n${s.practice}`].filter(Boolean).join('\n\n'),
  };
}

export function assignmentDraftFromTrack(s: TrackSession): { sessionNumber: number; title: string; instructions: string } {
  return {
    sessionNumber: s.n,
    title: `Bài tập buổi ${s.n}: ${s.title}`.slice(0, 160),
    instructions: [s.homework, s.practice && `**Xem lại phần đã làm trong buổi**\n\n${s.practice}`].filter(Boolean).join('\n\n'),
  };
}

/** Điền sẵn mà không đè chữ thầy đã tự gõ: chỉ thay ô rỗng hoặc ô còn nguyên nội dung điền lần trước. */
export function applyPrefill(current: string, lastPrefill: string, next: string): string {
  return !current.trim() || current === lastPrefill ? next : current;
}

/* ---------- File ---------- */

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

export function fileExtension(name: string): string {
  const i = name.lastIndexOf('.');
  return i < 0 ? '' : name.slice(i).toLowerCase();
}

interface FileLike {
  name: string;
  size: number;
}

/** Gộp file mới vào danh sách đang chọn; file sai bị bỏ ra kèm lý do. */
export function addFiles<T extends FileLike>(current: T[], incoming: T[]): { files: T[]; errors: string[] } {
  const files = [...current];
  const errors: string[] = [];
  for (const f of incoming) {
    const ext = fileExtension(f.name);
    if (files.some((x) => x.name === f.name && x.size === f.size)) continue;
    if (!(LMS_LIMITS.extensions as readonly string[]).includes(ext)) {
      errors.push(`"${f.name}": chưa nhận loại file ${ext || 'không có đuôi'}. Bạn nén thành .zip rồi chọn lại.`);
    } else if (f.size === 0) {
      errors.push(`"${f.name}": file rỗng.`);
    } else if (f.size > LMS_LIMITS.maxFileBytes) {
      errors.push(`"${f.name}": nặng ${formatBytes(f.size)}, tối đa ${formatBytes(LMS_LIMITS.maxFileBytes)} mỗi file.`);
    } else if (files.length >= LMS_LIMITS.maxFiles) {
      errors.push(`"${f.name}": chỉ gửi được tối đa ${LMS_LIMITS.maxFiles} file mỗi lần.`);
    } else {
      files.push(f);
    }
  }
  return { files, errors };
}

/* ---------- Khác ---------- */

/** Chỉ mở link http(s) do người dùng nhập, tránh javascript: */
export function safeUrl(url: string | undefined): string | undefined {
  return url && /^https?:\/\//i.test(url) ? url : undefined;
}

/** Tên gọi trong tiếng Việt là chữ cuối: "Nguyễn Văn An" → "An" */
export function givenName(name: string): string {
  return name.trim().split(/\s+/).pop() || name;
}

export function parentCodeMessage(studentName: string, code: string, url: string): string {
  return [
    `Thầy gửi anh/chị mã xem kết quả học của ${studentName} trên web TA Tech Academy:`,
    `Mở trang: ${url}`,
    `Nhập mã: ${code}`,
    'Trang có điểm danh, bài tập, điểm và nhận xét. Anh/chị giữ mã riêng, ai có mã cũng xem được.',
  ].join('\n');
}

export function accountMessage(student: Pick<LmsStudent, 'name' | 'email'>, temporaryPassword: string, loginUrl: string): string {
  return [
    `Chào ${givenName(student.name)}, thầy gửi bạn tài khoản học trên web TA Tech Academy:`,
    `Đăng nhập: ${loginUrl}`,
    `Email: ${student.email}`,
    `Mật khẩu tạm: ${temporaryPassword}`,
    'Đăng nhập xong bạn vào mục "Đổi mật khẩu" để đặt mật khẩu riêng nhé.',
  ].join('\n');
}
