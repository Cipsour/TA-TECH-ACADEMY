import { z } from 'zod';
import { ATTACHMENT_KINDS, validateAttachment } from '../domain/embed';
import { parseVnLocalDateTime } from '../domain/time';
import { normalizeCode } from '../domain/identity';

const uuid = z.string().uuid('Mã không hợp lệ.');
const title = (max: number, label: string) =>
  z.string({ required_error: `Vui lòng nhập ${label}.` }).trim().min(1, `Vui lòng nhập ${label}.`).max(max, `${label} tối đa ${max} ký tự.`);

/** Ngày giờ theo giờ Việt Nam, dạng "YYYY-MM-DDTHH:mm" (ô datetime-local) → Date (UTC). */
export const vnDateTime = z
  .string({ required_error: 'Vui lòng chọn ngày giờ.' })
  .transform((v, ctx) => {
    const d = parseVnLocalDateTime(v);
    if (!d) ctx.addIssue({ code: 'custom', message: 'Ngày giờ không hợp lệ.' });
    return d ?? new Date(NaN);
  });

// ---------- Bài học ----------
export const PUBLISH_STATUSES = ['DRAFT', 'SCHEDULED', 'PUBLISHED'] as const;
export type PublishStatusValue = (typeof PUBLISH_STATUSES)[number];

export const attachmentSchema = z
  .object({ kind: z.enum(ATTACHMENT_KINDS as [string, ...string[]]), url: z.string().trim().max(500), title: title(120, 'tên tài liệu') })
  .superRefine((a, ctx) => {
    const err = validateAttachment(a as Parameters<typeof validateAttachment>[0]);
    if (err) ctx.addIssue({ code: 'custom', path: ['url'], message: err });
  });

const publishFields = {
  status: z.enum(PUBLISH_STATUSES).default('DRAFT'),
  publishAt: vnDateTime.nullable().optional()
};
const refinePublish = <T extends { status: PublishStatusValue; publishAt?: Date | null }>(v: T, ctx: z.RefinementCtx) => {
  if (v.status === 'SCHEDULED' && !v.publishAt) ctx.addIssue({ code: 'custom', path: ['publishAt'], message: 'Chọn giờ tự động mở.' });
};

export const moduleInputSchema = z.object({ title: title(150, 'tên chương'), ...publishFields }).superRefine(refinePublish);
export const lessonInputSchema = z
  .object({
    title: title(150, 'tên bài học'),
    content: z.string().max(50_000, 'Nội dung tối đa 50.000 ký tự.').default(''),
    attachments: z.array(attachmentSchema).max(20, 'Tối đa 20 tài liệu mỗi bài.').default([]),
    ...publishFields
  })
  .superRefine(refinePublish);
export const reorderSchema = z.object({ ids: z.array(uuid).min(1).max(500) });

export const duplicateCourseSchema = z.object({ title: title(150, 'tên khóa học'), slug: z.string().trim().min(3).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Đường dẫn chỉ gồm chữ thường không dấu, số, dấu gạch ngang.') });
export const duplicateClassSchema = z.object({
  name: title(120, 'tên lớp'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày khai giảng không hợp lệ.')
});

// ---------- Rubric ----------
export const rubricSchema = z.object({
  title: title(120, 'tên rubric'),
  criteria: z
    .array(
      z.object({
        id: z.string().min(1).max(40),
        title: title(100, 'tên tiêu chí'),
        levels: z
          .array(z.object({ label: title(60, 'tên mức'), points: z.number().min(0).max(100), description: z.string().max(300).optional() }))
          .min(2, 'Mỗi tiêu chí cần ít nhất 2 mức.')
          .max(5, 'Mỗi tiêu chí tối đa 5 mức.')
      })
    )
    .min(1, 'Rubric cần ít nhất 1 tiêu chí.')
    .max(8, 'Rubric tối đa 8 tiêu chí.')
});
export type RubricInput = z.infer<typeof rubricSchema>;

// ---------- Bài tập ----------
export const SUBMISSION_TYPES = ['FILE', 'TEXT', 'LINK'] as const;
export const GRADING_SCALES = ['TEN', 'HUNDRED', 'PASS_FAIL'] as const;
export const LATE_POLICIES = ['REJECT', 'ACCEPT_FLAG', 'PENALTY'] as const;
export const TARGET_SCOPES = ['CLASS', 'STUDENTS', 'CODE', 'PUBLIC'] as const;

export const assignmentInputSchema = z
  .object({
    title: title(150, 'tiêu đề bài tập'),
    instructions: z.string().max(30_000, 'Đề bài tối đa 30.000 ký tự.').default(''),
    courseId: uuid.nullable().optional(),
    submissionTypes: z.array(z.enum(SUBMISSION_TYPES)).min(1, 'Chọn ít nhất 1 cách nộp.'),
    allowedExt: z.array(z.string().trim().toLowerCase().regex(/^[a-z0-9]{1,8}$/, 'Đuôi file không hợp lệ.')).max(30).default([]),
    maxFiles: z.number().int().min(1).max(10).default(10),
    maxFileSizeMb: z.number().int().min(1).max(100).default(50),
    maxTotalSizeMb: z.number().int().min(1).max(100).default(100),
    gradingScale: z.enum(GRADING_SCALES).default('TEN'),
    rubricId: uuid.nullable().optional(),
    latePolicy: z.enum(LATE_POLICIES).default('ACCEPT_FLAG'),
    latePenaltyPerDay: z.number().int().min(0).max(100).default(0),
    latePenaltyMax: z.number().int().min(0).max(100).default(0),
    missingAsZero: z.boolean().default(false),
    shareExemplars: z.boolean().default(false)
  })
  .superRefine((v, ctx) => {
    if (v.maxFileSizeMb > v.maxTotalSizeMb) ctx.addIssue({ code: 'custom', path: ['maxTotalSizeMb'], message: 'Tổng dung lượng phải ≥ dung lượng 1 file.' });
    if (v.latePolicy === 'PENALTY' && (v.latePenaltyPerDay === 0 || v.latePenaltyMax < v.latePenaltyPerDay)) {
      ctx.addIssue({ code: 'custom', path: ['latePenaltyPerDay'], message: 'Nhập % trừ mỗi ngày (> 0) và mức trừ tối đa (≥ % mỗi ngày).' });
    }
  });
export type AssignmentInput = z.infer<typeof assignmentInputSchema>;

export const targetInputSchema = z
  .object({
    scope: z.enum(TARGET_SCOPES),
    classId: uuid.nullable().optional(),
    studentIds: z.array(uuid).max(500).optional(),
    categoryId: uuid.nullable().optional(),
    openAt: vnDateTime,
    dueAt: vnDateTime,
    closeAt: vnDateTime.nullable().optional(),
    status: z.enum(PUBLISH_STATUSES).default('PUBLISHED')
  })
  .superRefine((v, ctx) => {
    if (v.scope === 'CLASS' && !v.classId) ctx.addIssue({ code: 'custom', path: ['classId'], message: 'Chọn lớp.' });
    if (v.scope === 'STUDENTS' && !(v.studentIds?.length)) ctx.addIssue({ code: 'custom', path: ['studentIds'], message: 'Chọn ít nhất 1 học sinh.' });
    if (v.dueAt.getTime() < v.openAt.getTime()) ctx.addIssue({ code: 'custom', path: ['dueAt'], message: 'Hạn nộp phải sau giờ mở bài.' });
    if (v.closeAt && v.closeAt.getTime() < v.dueAt.getTime()) ctx.addIssue({ code: 'custom', path: ['closeAt'], message: 'Giờ đóng bài phải sau hạn nộp.' });
  });
export type TargetInput = z.input<typeof targetInputSchema>;

export const targetPatchSchema = z.object({
  openAt: vnDateTime.optional(),
  dueAt: vnDateTime.optional(),
  closeAt: vnDateTime.optional(),
  status: z.enum(PUBLISH_STATUSES).optional(),
  categoryId: uuid.nullable().optional()
});

export const extensionSchema = z.object({
  studentId: uuid,
  dueAt: vnDateTime,
  reason: title(300, 'lý do')
});

export const openCodeSchema = z.object({
  code: z.string({ required_error: 'Vui lòng nhập mã bài.' }).transform(normalizeCode).pipe(z.string().regex(/^[A-Z0-9]{6}$/, 'Mã bài gồm 6 ký tự.'))
});

// ---------- Nộp bài ----------
export const uploadInitSchema = z.object({
  name: z.string().trim().min(1, 'Thiếu tên file.').max(200, 'Tên file quá dài.'),
  size: z.number().int().min(1, 'File rỗng.').max(100 * 1024 * 1024, 'File quá lớn.'),
  mime: z.string().trim().max(100).default('application/octet-stream')
});

export const submissionCreateSchema = z.object({
  fileIds: z.array(uuid).max(10).default([]),
  text: z.string().max(100_000, 'Bài viết tối đa 100.000 ký tự.').nullable().optional(),
  links: z
    .array(z.string().trim().max(500))
    .max(10)
    .default([])
});
export type SubmissionCreateInput = z.input<typeof submissionCreateSchema>;

// ---------- Chấm ----------
export const gradeSchema = z.object({
  rawScore: z.number().min(0, 'Điểm không được âm.').max(100).nullable().optional(),
  rubricPicks: z.record(z.string(), z.number().int().min(0).max(4)).nullable().optional(),
  feedback: z.string().max(10_000, 'Nhận xét tối đa 10.000 ký tự.').default(''),
  /** Bắt buộc khi sửa điểm đã trả (SRS mục 7). */
  reason: z.string().trim().max(300).optional()
});
export type GradeInput = z.infer<typeof gradeSchema>;

export const releaseSchema = z.object({ studentIds: z.array(uuid).max(500).optional() });
export const revisionSchema = z.object({
  reason: title(500, 'lý do'),
  newDueAt: vnDateTime.optional()
});
export const commentSchema = z.object({
  body: title(5000, 'nội dung nhận xét'),
  fileId: uuid.nullable().optional(),
  lineNo: z.number().int().min(1).max(100000).nullable().optional()
});
export const commentTemplateSchema = z.object({ body: title(500, 'câu nhận xét'), tags: z.array(z.string().trim().max(30)).max(5).default([]) });
export const lockGradesSchema = z.object({ locked: z.boolean() });

export const notificationPrefsSchema = z.object({
  types: z.record(z.enum(['ASSIGNMENT_NEW', 'DUE_SOON', 'OVERDUE', 'GRADE_RELEASED', 'REVISION_REQUESTED', 'ANNOUNCEMENT']), z.boolean())
});
