import { z } from 'zod';
import { normalizeCode, normalizeFullName } from '../domain/identity';

/**
 * Schema Zod dùng chung FE/BE. Thông báo lỗi tiếng Việt để hiện thẳng cho HS/GV.
 */

export const ROLES = ['ADMIN', 'ASSISTANT', 'STUDENT', 'PARENT'] as const;
export type Role = (typeof ROLES)[number];

export const CLASS_TYPES = ['COURSE', 'SCHOOL', 'EXAM'] as const;
export type ClassType = (typeof CLASS_TYPES)[number];

const trimmed = (max: number, label: string) =>
  z
    .string({ required_error: `Vui lòng nhập ${label}.` })
    .trim()
    .min(1, `Vui lòng nhập ${label}.`)
    .max(max, `${label} tối đa ${max} ký tự.`);

// ---------- Auth ----------
export const loginSchema = z.object({
  /** Username GV cấp hoặc email. */
  identifier: trimmed(120, 'tên đăng nhập').transform((v) => v.toLowerCase()),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu.').max(128),
  remember: z.boolean().default(false)
});
export type LoginInput = z.infer<typeof loginSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại.').max(128),
    newPassword: z.string().min(1, 'Vui lòng nhập mật khẩu mới.').max(128),
    confirmPassword: z.string()
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Hai lần nhập mật khẩu mới chưa khớp.'
  })
  .refine((v) => v.newPassword !== v.currentPassword, {
    path: ['newPassword'],
    message: 'Mật khẩu mới phải khác mật khẩu hiện tại.'
  });
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export interface MeUser {
  id: string;
  fullName: string;
  username: string | null;
  email: string | null;
  roles: Role[];
  mustChangePassword: boolean;
  isYoungLearner: boolean;
}

// ---------- Tài khoản (GV quản lý) ----------
/** Họ tên luôn được chuẩn hoá ("  nguyễn  văn AN" → "Nguyễn Văn An") trước khi lưu. */
const fullNameSchema = trimmed(100, 'họ tên').transform(normalizeFullName);

export const createStudentSchema = z.object({
  fullName: fullNameSchema,
  dob: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày sinh không hợp lệ.')
    .nullable()
    .optional(),
  isYoungLearner: z.boolean().default(false),
  guardianConsent: z.literal(true, {
    errorMap: () => ({ message: 'Cần xác nhận đã có đồng ý của phụ huynh trước khi tạo tài khoản.' })
  }),
  classId: z.string().uuid().optional()
});
export type CreateStudentInput = z.infer<typeof createStudentSchema>;

export const importCommitSchema = z.object({
  rows: z
    .array(
      z.object({
        fullName: fullNameSchema,
        dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
        note: z.string().max(100).nullable()
      })
    )
    .min(1, 'Danh sách trống.')
    .max(500, 'Mỗi lần nhập tối đa 500 học sinh.'),
  classId: z.string().uuid().optional(),
  isYoungLearner: z.boolean().default(false),
  guardianConsent: z.literal(true, {
    errorMap: () => ({ message: 'Cần xác nhận đã thu phiếu đồng ý của phụ huynh.' })
  })
});
export type ImportCommitInput = z.infer<typeof importCommitSchema>;

/** Phiếu đăng nhập in cho HS (chỉ trả về 1 lần sau khi tạo/đặt lại mật khẩu). */
export interface LoginSlip {
  userId: string;
  fullName: string;
  username: string;
  tempPassword: string;
  note: string | null;
}

// ---------- Khóa học, lớp ----------
export const slugSchema = z
  .string()
  .trim()
  .min(3, 'Đường dẫn tối thiểu 3 ký tự.')
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Đường dẫn chỉ gồm chữ thường không dấu, số và dấu gạch ngang.');

export const createCourseSchema = z.object({
  title: trimmed(150, 'tên khóa học'),
  slug: slugSchema,
  description: z.string().trim().max(5000).default(''),
  isPaid: z.boolean().default(true)
});
export type CreateCourseInput = z.infer<typeof createCourseSchema>;

export const createClassSchema = z.object({
  name: trimmed(120, 'tên lớp'),
  type: z.enum(CLASS_TYPES),
  courseId: z.string().uuid().nullable().optional(),
  schoolYear: z
    .string()
    .regex(/^\d{4}-\d{4}$/, 'Năm học dạng 2026-2027.')
    .nullable()
    .optional(),
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày khai giảng không hợp lệ.')
    .nullable()
    .optional(),
  /** Không gửi → theo loại lớp (Q-24). */
  joinApproval: z.enum(['AUTO', 'MANUAL']).optional()
});
export type CreateClassInput = z.infer<typeof createClassSchema>;

export const joinClassSchema = z.object({
  code: z
    .string({ required_error: 'Vui lòng nhập mã lớp.' })
    .transform(normalizeCode)
    .pipe(z.string().regex(/^[A-Z0-9]{6}$/, 'Mã lớp gồm 6 ký tự, ví dụ K7MPQ3.'))
});
export type JoinClassInput = z.infer<typeof joinClassSchema>;

export const enrollmentDecisionSchema = z.object({
  userIds: z.array(z.string().uuid()).min(1).max(500),
  decision: z.enum(['APPROVE', 'REJECT'])
});

// ---------- Lỗi API ----------
export interface ApiError {
  code: string;
  message: string;
  fields?: Record<string, string>;
}

/** Gom lỗi Zod thành { field: message } để form hiện dưới từng ô. */
export function zodFieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_';
    fields[key] ??= issue.message;
  }
  return fields;
}
