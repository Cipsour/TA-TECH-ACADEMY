/**
 * Chuyển dữ liệu từ academy.sqlite (bản live, kiến trúc Codex, nhánh vps-live) sang file JSON của v2.
 * Hàm thuần: nhận các dòng đã đọc từ SQLite và dữ liệu v2 hiện có, trả dữ liệu mới và báo cáo.
 * Không xóa, không ghi đè bản ghi đã có (so theo id và email), nên chạy lại nhiều lần vẫn an toàn.
 */
import type { Booking, Lead, User, UserRole } from '../db';
import type { Assignment, LmsClass, Submission } from '../../src/lib/lms/contract';

/* ---------- Dòng SQLite của bản live (server/academy.ts trên vps-live) ---------- */
export interface CodexClass { id: string; program: string; title: string; teacher: string; starts: string; location: string; fee: number; capacity: number; open: number; sessions?: number | null }
export interface CodexRequest { id: string; name: string; phone: string; email: string | null; grade: string | null; desiredCourse: string; notes: string | null; source: string; status: string; createdAt: string; classId: string | null; seat: string }
export interface CodexStudent { id: string; email: string; name: string; secret: string; role: string }
export interface CodexEnrollment { id: string; requestId: string; classId: string; userId: string; studentName: string; attended: number | null; assessment: string | null; hasCertificate: number }
export interface CodexTask { id: string; classId: string; title: string; body: string }
export interface CodexAnswer { taskId: string; enrollmentId: string; answer: string; feedback: string; revision: number }
export interface CodexProgress { enrollmentId: string; lessonId: string }

export interface CodexData {
  classes: CodexClass[];
  requests: CodexRequest[];
  students: CodexStudent[];
  enrollments: CodexEnrollment[];
  tasks: CodexTask[];
  answers: CodexAnswer[];
  progress: CodexProgress[];
}

export interface V2Data {
  users: User[];
  leads: Lead[];
  bookings: Booking[];
  classes: LmsClass[];
  assignments: Assignment[];
  submissions: Submission[];
}

/** Thông tin bản live có mà v2 không có chỗ chứa: lưu riêng một file để thầy tra cứu. */
export interface CodexExtra {
  enrollments: Array<{ className: string; studentName: string; email: string; attended: boolean; assessment: string; hasCertificate: boolean; completedLessons: string[] }>;
  scheduleOnlyClasses: Array<{ title: string; program: string; starts: string; location: string; fee: number; capacity: number }>;
}

export interface MigrationReport {
  added: { users: number; leads: number; classes: number; assignments: number; submissions: number };
  skipped: string[];
  warnings: string[];
}

/** Bản live băm mật khẩu học viên: secret = "<salt hex>:<scryptSync(pw, salt, 32) hex>", tham số mặc định N=16384, r=8, p=1. */
export function convertCodexSecret(secret: string): string | null {
  const [salt, key] = secret.split(':');
  if (!salt || !key || !/^[0-9a-f]+$/i.test(key) || key.length !== 64) return null;
  return ['scrypt', 16384, 8, 1, Buffer.from(salt, 'utf8').toString('base64url'), Buffer.from(key, 'hex').toString('base64url')].join('$');
}

const LEAD_STATUS: readonly Lead['status'][] = ['NEW', 'CONTACTED', 'CONVERTED'];
const LEAD_SOURCE: readonly Lead['source'][] = ['FORM', 'ZALO', 'LANDING'];
const vnDateTime = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short' });
};

/** Chứng nhận PDF cần chép từ SQLite: script đọc nội dung file theo enrollmentId. */
export interface CertificateCopy { enrollmentId: string; classId: string; className: string; studentId: string }

export function migrateCodex(codex: CodexData, current: V2Data, now = new Date().toISOString()): { data: V2Data; extra: CodexExtra; report: MigrationReport; certificates: CertificateCopy[] } {
  const report: MigrationReport = { added: { users: 0, leads: 0, classes: 0, assignments: 0, submissions: 0 }, skipped: [], warnings: [] };
  const data: V2Data = {
    users: [...current.users], leads: [...current.leads], bookings: [...current.bookings],
    classes: [...current.classes], assignments: [...current.assignments], submissions: [...current.submissions],
  };

  /* 1. Tài khoản học viên/giáo viên: giữ id và mật khẩu cũ */
  const userByEmail = new Map(data.users.map((u) => [u.email.toLowerCase(), u]));
  const userIds = new Set(data.users.map((u) => u.id));
  /** id tài khoản bản live → id tài khoản v2 (khác nhau khi email đã có sẵn trong users.json) */
  const userMap = new Map<string, string>();
  for (const s of codex.students) {
    const email = s.email.trim().toLowerCase();
    const existing = userByEmail.get(email);
    if (existing) {
      userMap.set(s.id, existing.id);
      report.skipped.push(`Tài khoản ${email} đã có trong users.json: giữ tài khoản hiện có.`);
      continue;
    }
    const passwordHash = convertCodexSecret(s.secret);
    if (!passwordHash) {
      report.warnings.push(`Không đọc được mật khẩu của ${email}: bỏ qua, thầy tạo lại tài khoản này.`);
      continue;
    }
    const role: UserRole = s.role === 'TEACHER' ? 'TEACHER' : 'STUDENT';
    const id = userIds.has(s.id) ? `cdx-${s.id}` : s.id;
    const user: User = { id, email, name: s.name.trim().slice(0, 60) || email, role, passwordHash, createdAt: now };
    data.users.push(user);
    userByEmail.set(email, user);
    userIds.add(id);
    userMap.set(s.id, id);
    report.added.users++;
  }

  /* 2. Đăng ký tư vấn: bản live lưu trong bảng requests (có cả hồ sơ cũ chép từ leads.json) */
  const leadIds = new Set(data.leads.map((l) => l.id));
  const classTitle = new Map(codex.classes.map((c) => [c.id, c.title]));
  for (const r of codex.requests) {
    if (leadIds.has(r.id)) continue;
    const extraNotes = [r.notes ?? '', r.classId ? `[Bản cũ] Lớp: ${classTitle.get(r.classId) ?? r.classId}, chỗ: ${r.seat}` : ''].filter(Boolean).join('\n');
    const status: Lead['status'] = r.seat === 'ENROLLED' ? 'CONVERTED' : LEAD_STATUS.includes(r.status as Lead['status']) ? (r.status as Lead['status']) : 'NEW';
    data.leads.push({
      id: r.id,
      name: r.name,
      phone: r.phone,
      email: r.email ?? '',
      grade: r.grade ?? '',
      desiredCourse: r.desiredCourse,
      notes: extraNotes.slice(0, 5000),
      source: LEAD_SOURCE.includes(r.source as Lead['source']) ? (r.source as Lead['source']) : 'FORM',
      status,
      createdAt: r.createdAt,
    });
    leadIds.add(r.id);
    report.added.leads++;
  }

  /* 3. Lớp có học viên hoặc bài tập → lớp LMS; lớp chỉ là lịch mở → ghi vào file tra cứu */
  const enrollByClass = new Map<string, CodexEnrollment[]>();
  for (const e of codex.enrollments) enrollByClass.set(e.classId, [...(enrollByClass.get(e.classId) ?? []), e]);
  const taskClasses = new Set(codex.tasks.map((t) => t.classId));
  const classIds = new Set(data.classes.map((c) => c.id));
  const enrollmentUser = new Map<string, string>();
  const certificates: CertificateCopy[] = [];
  const extra: CodexExtra = { enrollments: [], scheduleOnlyClasses: [] };
  const progressBy = new Map<string, string[]>();
  for (const p of codex.progress) progressBy.set(p.enrollmentId, [...(progressBy.get(p.enrollmentId) ?? []), p.lessonId]);

  for (const c of codex.classes) {
    const enrolled = enrollByClass.get(c.id) ?? [];
    if (enrolled.length === 0 && !taskClasses.has(c.id)) {
      extra.scheduleOnlyClasses.push({ title: c.title, program: c.program, starts: c.starts, location: c.location, fee: c.fee, capacity: c.capacity });
      continue;
    }
    const studentIds: string[] = [];
    for (const e of enrolled) {
      const uid = userMap.get(e.userId);
      if (!uid) {
        report.warnings.push(`Học viên "${e.studentName}" của lớp "${c.title}" không có tài khoản: không đưa vào lớp.`);
        continue;
      }
      enrollmentUser.set(e.id, uid);
      if (!studentIds.includes(uid)) studentIds.push(uid);
      if (e.hasCertificate) certificates.push({ enrollmentId: e.id, classId: c.id, className: c.title, studentId: uid });
      extra.enrollments.push({
        className: c.title,
        studentName: e.studentName,
        email: data.users.find((u) => u.id === uid)?.email ?? '',
        attended: Boolean(e.attended),
        assessment: e.assessment ?? '',
        hasCertificate: Boolean(e.hasCertificate),
        completedLessons: progressBy.get(e.id) ?? [],
      });
    }
    if (classIds.has(c.id)) {
      report.skipped.push(`Lớp "${c.title}" đã có trong v2.`);
      continue;
    }
    data.classes.push({
      id: c.id,
      name: c.title.slice(0, 100),
      schedule: `Khai giảng ${vnDateTime(c.starts)} · ${c.location}`.slice(0, 120),
      status: 'active',
      studentIds,
      createdAt: now,
    });
    classIds.add(c.id);
    report.added.classes++;
  }

  /* 4. Bài tập và bài làm */
  const assignmentIds = new Set(data.assignments.map((a) => a.id));
  for (const t of codex.tasks) {
    if (assignmentIds.has(t.id) || !classIds.has(t.classId)) continue;
    data.assignments.push({ id: t.id, classId: t.classId, title: t.title.slice(0, 160), instructions: t.body.slice(0, 20_000) || t.title, sessionNumber: null, dueAt: null, maxScore: 10, createdAt: now });
    assignmentIds.add(t.id);
    report.added.assignments++;
  }
  const submissionKey = new Set(data.submissions.map((s) => `${s.assignmentId}:${s.studentId}`));
  for (const a of codex.answers) {
    const studentId = enrollmentUser.get(a.enrollmentId);
    if (!studentId || !assignmentIds.has(a.taskId)) {
      report.warnings.push(`Bài làm của bài ${a.taskId} không gắn được học viên: bỏ qua.`);
      continue;
    }
    if (submissionKey.has(`${a.taskId}:${studentId}`)) continue;
    const graded = a.feedback.trim() !== '';
    data.submissions.push({
      id: `cdx-${a.taskId}-${a.enrollmentId}`.slice(0, 80),
      assignmentId: a.taskId, studentId, text: a.answer.slice(0, 20_000), code: '', link: '', files: [],
      attempt: Math.max(1, a.revision || 1), submittedAt: now, isLate: false,
      status: graded ? 'graded' : 'submitted', score: null, feedback: a.feedback.slice(0, 20_000), gradedAt: graded ? now : null,
    });
    submissionKey.add(`${a.taskId}:${studentId}`);
    report.added.submissions++;
  }

  return { data, extra, report, certificates };
}
