import { z } from 'zod';
import { normalizeVnPhone } from './validate';

export const GRADE_OPTIONS = [
  'Lớp 3', 'Lớp 4', 'Lớp 5', 'Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9',
  'Lớp 10', 'Lớp 11', 'Lớp 12', 'Sinh viên / Người đi làm',
] as const;

/** Form đăng ký học thử: 3 trường bắt buộc + khóa quan tâm (chọn sẵn). */
export const leadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nhập họ tên phụ huynh (hoặc học viên).')
    .max(60, 'Họ tên tối đa 60 ký tự.'),
  phone: z
    .string()
    .transform((v, ctx) => {
      const n = normalizeVnPhone(v);
      if (!n) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'SĐT/Zalo chưa đúng (10 số, ví dụ 0901 315 275).' });
        return z.NEVER;
      }
      return n;
    }),
  grade: z.enum(GRADE_OPTIONS, { errorMap: () => ({ message: 'Chọn khối lớp.' }) }),
  desiredCourse: z.string().trim().min(1).max(120),
});

export type LeadInput = z.input<typeof leadSchema>;
export type Lead = z.output<typeof leadSchema>;
export type LeadErrors = Partial<Record<keyof LeadInput, string>>;

export function validateLead(input: LeadInput): { ok: true; data: Lead } | { ok: false; errors: LeadErrors } {
  const r = leadSchema.safeParse(input);
  if (r.success) return { ok: true, data: r.data };
  const errors: LeadErrors = {};
  for (const issue of r.error.issues) {
    const key = issue.path[0] as keyof LeadInput;
    if (!errors[key]) errors[key] = issue.message;
  }
  return { ok: false, errors };
}
