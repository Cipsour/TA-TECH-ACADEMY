/**
 * HỢP ĐỒNG API CỦA LMS – dùng chung cho server (validate) và client (kiểu dữ liệu).
 * Mọi đường dẫn bắt đầu bằng /api/lms, header Authorization: Bearer <token>.
 * Thành công: { success: true, ...payload }. Lỗi: HTTP 4xx/5xx + { success: false, error: string tiếng Việt }.
 * STAFF = ADMIN | TEACHER. STUDENT chỉ thấy lớp mình học và bài của chính mình.
 *
 * GET    /me/overview                      STUDENT → { overview: StudentOverview }
 * POST   /me/password                      mọi vai trò, ChangePasswordInput → { token?: string }
 *                                          (token mới cho phiên hiện tại; mọi token cũ mất hiệu lực, client phải thay token đang lưu)
 * GET    /students                         STAFF → { students: LmsStudent[] }
 * POST   /students                         STAFF, CreateStudentInput → { student, temporaryPassword } (mật khẩu chỉ trả 1 lần)
 * PATCH  /students/:id                     STAFF, UpdateStudentInput → { student } (chỉ tài khoản STUDENT; locked: true = khóa, mọi phiên mất hiệu lực ngay)
 * POST   /students/:id/reset-password      STAFF → { temporaryPassword }  (chỉ tài khoản STUDENT)
 * POST   /students/:id/parent-code         STAFF → { code } mã mới cho phụ huynh, chỉ trả 1 lần; mã cũ hết hiệu lực
 * DELETE /students/:id/parent-code         STAFF → {} thu hồi mã
 * POST   /parent/lookup                    KHÔNG cần đăng nhập, { code } → { report: ParentReport }; mã sai → 404
 * GET    /classes                          STAFF → { classes: LmsClass[] }
 * POST   /classes                          STAFF, ClassInput → { class }
 * PATCH  /classes/:id                      STAFF, Partial<ClassInput> → { class }
 * GET    /classes/:id                      STAFF hoặc học viên của lớp → { detail: ClassDetail }
 *                                          (STUDENT: students = [], attendance và submissions chỉ của chính mình)
 * POST   /classes/:id/sessions             STAFF, SessionInput → { session }
 * PATCH  /sessions/:id                     STAFF, Partial<SessionInput> → { session }
 * DELETE /sessions/:id                     STAFF → {}
 * POST   /classes/:id/assignments          STAFF, AssignmentInput → { assignment }
 * PATCH  /assignments/:id                  STAFF, Partial<AssignmentInput> → { assignment }
 * DELETE /assignments/:id                  STAFF; 409 nếu đã có bài nộp → {}
 * POST   /assignments/:id/submission       STUDENT, multipart: text, code, link, files[] → { submission }
 *                                          nộp lại được khi chưa chấm hoặc khi status = 'returned'; 'graded' → 409
 * GET    /submissions?status=submitted     STAFF → { submissions: SubmissionWithContext[] }
 * PATCH  /submissions/:id/grade            STAFF, GradeInput → { submission }
 * PUT    /classes/:id/certificates/:studentId   STAFF, multipart: file (PDF) → { certificate }; cấp lại thì thay file cũ
 * DELETE /classes/:id/certificates/:studentId   STAFF → {} thu hồi
 * GET    /files/:fileId                    STAFF hoặc chủ bài nộp, chủ chứng nhận → tải file (Content-Disposition: attachment, nosniff)
 *
 * Quên mật khẩu (không cần đăng nhập, chỉ tài khoản STUDENT):
 * POST   /api/auth/forgot-password  { email } → 202 dù email có tài khoản hay không; 503 nếu máy chủ chưa cấu hình Gmail
 * POST   /api/auth/reset-password   { token, newPassword } → {}; link hết hạn, đã dùng → 400
 */
import { z } from 'zod';

export const LMS_LIMITS = {
  maxFiles: 5,
  maxFileBytes: 10 * 1024 * 1024,
  maxCertificateBytes: 5 * 1024 * 1024,
  maxTextLength: 20_000,
  extensions: ['.py', '.ipynb', '.cpp', '.c', '.h', '.js', '.ts', '.tsx', '.html', '.css', '.sb3', '.ino', '.gd', '.txt', '.md', '.csv', '.json', '.pdf', '.docx', '.xlsx', '.pptx', '.png', '.jpg', '.jpeg', '.webp', '.zip'],
} as const;

const httpUrl = z
  .string()
  .trim()
  .max(500, 'Đường dẫn quá dài.')
  .url('Đường dẫn chưa đúng.')
  .refine((u) => /^https?:\/\//i.test(u), 'Đường dẫn phải bắt đầu bằng http:// hoặc https://');
const optionalUrl = z.union([z.literal(''), httpUrl]).optional();
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày chưa đúng (YYYY-MM-DD).');

export const createStudentSchema = z.object({
  name: z.string().trim().min(2, 'Nhập họ tên học viên.').max(60, 'Họ tên tối đa 60 ký tự.'),
  email: z.string().trim().toLowerCase().max(120).email('Email chưa đúng.'),
  phone: z.string().trim().max(20).optional(),
  classIds: z.array(z.string().max(80)).max(20).default([]),
});
/** phone: '' = xóa số. */
export const updateStudentSchema = createStudentSchema.omit({ classIds: true }).partial().extend({ locked: z.boolean().optional() });
const newPassword = z.string().min(10, 'Mật khẩu mới cần ít nhất 10 ký tự.').max(200);
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Nhập mật khẩu hiện tại.').max(200),
  newPassword,
});
export const forgotPasswordSchema = z.object({
  email: z.string({ required_error: 'Nhập email.' }).trim().toLowerCase().max(120, 'Email quá dài.').email('Email chưa đúng.'),
});
export const resetPasswordSchema = z.object({ token: z.string().min(1).max(500), newPassword });
export const classSchema = z.object({
  name: z.string().trim().min(2, 'Nhập tên lớp.').max(100),
  trackSlug: z.string().trim().max(80).optional(),
  meetUrl: optionalUrl,
  schedule: z.string().trim().max(120).default(''),
  status: z.enum(['active', 'archived']).default('active'),
  studentIds: z.array(z.string().max(80)).max(100).default([]),
});
export const attendanceStatusSchema = z.enum(['present', 'late', 'absent']);
export const sessionSchema = z.object({
  number: z.number().int().min(1).max(200),
  date: isoDate,
  title: z.string().trim().min(2, 'Nhập tên buổi học.').max(160),
  /** Markdown: hôm nay học gì, cần xem lại gì */
  summary: z.string().trim().max(LMS_LIMITS.maxTextLength).default(''),
  recordingUrl: optionalUrl,
  attendance: z.record(z.string().max(80), attendanceStatusSchema).default({}),
});
export const assignmentSchema = z.object({
  title: z.string().trim().min(2, 'Nhập tên bài tập.').max(160),
  /** Markdown */
  instructions: z.string().trim().min(1, 'Nhập đề bài.').max(LMS_LIMITS.maxTextLength),
  sessionNumber: z.number().int().min(1).max(200).nullable().default(null),
  /** ISO datetime có múi giờ, null = không hạn */
  dueAt: z.string().datetime({ offset: true }).nullable().default(null),
  maxScore: z.number().min(1).max(100).default(10),
});
/** Trình duyệt gửi multipart đổi \n thành \r\n: đưa về \n trước khi đếm độ dài. */
const multilineText = z
  .string()
  .transform((v) => v.replace(/\r\n?/g, '\n'))
  .pipe(z.string().max(LMS_LIMITS.maxTextLength, `Tối đa ${LMS_LIMITS.maxTextLength} ký tự.`))
  .default('');
export const submissionSchema = z.object({
  text: multilineText,
  code: multilineText,
  link: z.union([z.literal(''), httpUrl]).default(''),
});
export const gradeSchema = z.object({
  /** graded = chấm xong; returned = yêu cầu làm lại (score có thể null) */
  status: z.enum(['graded', 'returned']),
  score: z.number().min(0).max(100).nullable().default(null),
  feedback: z.string().trim().max(LMS_LIMITS.maxTextLength).default(''),
  /** Lần nộp thầy đang xem; học viên đã nộp lại sau đó → 409, không chấm nhầm bản chưa xem */
  attempt: z.number().int().min(1).optional(),
});

/** Phụ huynh hay gõ hoa, thiếu gạch, thừa khoảng trắng: chỉ giữ chữ và số. */
export const parentLookupSchema = z.object({
  code: z.string().max(60).transform((v) => v.toLowerCase().replace(/[^a-z0-9]/g, '')).pipe(z.string().length(12, 'Mã gồm 12 chữ và số, ví dụ k7mp-x3qa-9wte.')),
});

export type CreateStudentInput = z.input<typeof createStudentSchema>;
export type UpdateStudentInput = z.input<typeof updateStudentSchema>;
export type ChangePasswordInput = z.input<typeof changePasswordSchema>;
export type ClassInput = z.input<typeof classSchema>;
export type SessionInput = z.input<typeof sessionSchema>;
export type AssignmentInput = z.input<typeof assignmentSchema>;
export type GradeInput = z.input<typeof gradeSchema>;
export type AttendanceStatus = z.infer<typeof attendanceStatusSchema>;

export interface LmsStudent { id: string; name: string; email: string; phone?: string; classIds: string[]; createdAt: string; /** Chỉ trả cho giáo viên: lúc cấp mã phụ huynh đang dùng */ parentCodeAt?: string; /** Chỉ trả cho giáo viên: lúc khóa tài khoản */ lockedAt?: string }
export interface LmsClass {
  id: string; name: string; trackSlug?: string; meetUrl?: string; schedule: string;
  status: 'active' | 'archived'; studentIds: string[]; createdAt: string;
}
export interface ClassSession {
  id: string; classId: string; number: number; date: string; title: string; summary: string;
  recordingUrl?: string; attendance: Record<string, AttendanceStatus>;
}
export interface Assignment {
  id: string; classId: string; title: string; instructions: string; sessionNumber: number | null;
  dueAt: string | null; maxScore: number; createdAt: string;
}
export interface SubmissionFile { id: string; name: string; size: number }
export interface Submission {
  id: string; assignmentId: string; studentId: string; text: string; code: string; link: string;
  files: SubmissionFile[]; attempt: number; submittedAt: string; isLate: boolean;
  /** Mốc dùng để xét trễ hạn: làm lại theo yêu cầu của thầy thì giữ mốc của lần nộp trước */
  deadlineBasis?: string;
  status: 'submitted' | 'graded' | 'returned'; score: number | null; feedback: string; gradedAt: string | null;
}
export interface SubmissionWithContext extends Submission { studentName: string; assignmentTitle: string; classId: string; className: string; maxScore: number }
/** Chứng nhận hoàn thành thầy cấp cho một học viên của lớp, mỗi học viên tối đa 1 file PDF. */
export interface Certificate { id: string; classId: string; studentId: string; file: SubmissionFile; issuedAt: string }
export interface ClassDetail {
  class: LmsClass; students: LmsStudent[]; sessions: ClassSession[]; assignments: Assignment[]; submissions: Submission[];
  /** STUDENT: chỉ chứng nhận của chính mình */
  certificates: Certificate[];
}
export interface StudentOverview { student: LmsStudent; classes: ClassDetail[] }

/** Những gì phụ huynh thấy: không có email, số điện thoại, nội dung bài nộp, link lớp hay dữ liệu bạn khác. */
export interface ParentReport {
  studentName: string;
  classes: {
    name: string; schedule: string; status: LmsClass['status'];
    sessions: { number: number; date: string; title: string; attendance: AttendanceStatus | null }[];
    assignments: {
      title: string; dueAt: string | null; maxScore: number;
      status: Submission['status'] | 'missing'; isLate: boolean; score: number | null; feedback: string;
    }[];
  }[];
}
