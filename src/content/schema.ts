import { z } from 'zod';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày phải dạng YYYY-MM-DD');
const slug = z.string().regex(/^[a-z0-9-]+$/, 'Chỉ dùng a-z, 0-9 và dấu gạch ngang');

export const sessionSchema = z.object({
  number: z.number().int().min(1).max(16),
  title: z.string().min(1).max(80),
  /** Con học được gì (ngôn ngữ phụ huynh) */
  learn: z.string().min(1).max(160),
  /** Khái niệm lập trình của buổi (thuật ngữ thật, cho người muốn biết) */
  concept: z.string().min(1).max(160),
  /** Sản phẩm chơi được cuối buổi */
  output: z.string().min(1).max(160),
  /** Bài vẽ ở nhà cho buổi sau */
  homework: z.string().max(160).optional(),
  /** Buổi kết thúc một mốc */
  milestone: z.boolean().default(false),
});

export const phaseSchema = z.object({
  id: slug,
  name: z.string().min(1).max(60),
  sessions: z.array(sessionSchema).min(1),
  /** "Hết giai đoạn này con làm được…" */
  result: z.string().min(1).max(200),
});

export const faqSchema = z.object({ q: z.string().min(5), a: z.string().min(5) });

export const milestoneStatus = z.enum(['chua-bat-dau', 'dang-lam', 'hoan-thanh']);

export const mediaSchema = z.object({
  kind: z.enum(['image', 'video', 'demo']),
  /** Đường dẫn trong /public */
  src: z.string().min(1),
  alt: z.string().min(5).max(200),
  caption: z.string().max(200).optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  /** Ảnh/video của học sinh chỉ được build khi phụ huynh đã đồng ý */
  consentConfirmed: z.literal(true),
});

export const milestoneSchema = z.object({
  id: slug,
  name: z.string().min(1),
  sessionRange: z.tuple([z.number().int().min(1), z.number().int().min(1)]),
  goal: z.string().min(1),
  status: milestoneStatus,
  doneDate: isoDate.optional(),
  media: z.array(mediaSchema).default([]),
  /** Điều khó và cách vượt qua – chỉ ghi điều có thật */
  note: z.string().optional(),
});

export const journalEntrySchema = z.object({
  date: isoDate,
  title: z.string().min(1).max(100),
  body: z.string().min(1).max(600),
  media: z.array(mediaSchema).default([]),
});

export const caseStudySchema = z.object({
  /** false → route hiện "đang tạm ẩn" (rút lại đồng ý, hoặc chưa có đồng ý) */
  published: z.boolean(),
  /** Bút danh đã được phụ huynh đồng ý; null → chưa có */
  penName: z.string().nullable(),
  gameName: z.string().min(1),
  startingPoint: z.array(z.string().min(1)).min(1),
  scope: z.array(z.object({ item: z.string(), demo: z.string(), later: z.string() })).min(1),
  milestones: z.array(milestoneSchema).min(1),
  journal: z.array(journalEntrySchema),
  cover: mediaSchema.nullable(),
  /** 2–3 ảnh cắt từ sổ (vùng an toàn), chỉ khi đã được đồng ý */
  startingMedia: z.array(mediaSchema).default([]),
}).superRefine((cs, ctx) => {
  cs.milestones.forEach((m, i) => {
    if (m.status === 'hoan-thanh' && !m.doneDate) {
      ctx.addIssue({ code: 'custom', path: ['milestones', i, 'doneDate'], message: 'Mốc hoàn thành phải có doneDate' });
    }
    if (m.status === 'chua-bat-dau' && m.media.length > 0) {
      ctx.addIssue({ code: 'custom', path: ['milestones', i, 'media'], message: 'Mốc chưa bắt đầu không được có media' });
    }
    if (m.sessionRange[0] > m.sessionRange[1]) {
      ctx.addIssue({ code: 'custom', path: ['milestones', i, 'sessionRange'], message: 'Khoảng buổi sai thứ tự' });
    }
  });
});

export type Session = z.infer<typeof sessionSchema>;
export type Phase = z.infer<typeof phaseSchema>;
export type Faq = z.infer<typeof faqSchema>;
export type Media = z.infer<typeof mediaSchema>;
export type Milestone = z.infer<typeof milestoneSchema>;
export type MilestoneStatus = z.infer<typeof milestoneStatus>;
export type JournalEntry = z.infer<typeof journalEntrySchema>;
export type CaseStudy = z.infer<typeof caseStudySchema>;
