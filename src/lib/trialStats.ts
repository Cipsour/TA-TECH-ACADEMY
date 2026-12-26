/**
 * Thống kê học thử (/hoc-thu): hợp đồng dữ liệu và phép tổng hợp, dùng chung cho client và server.
 * Chỉ ghi mã phiên ngẫu nhiên, mã bài, bước và thời điểm; không có tên, SĐT, email hay IP.
 */
import { z } from 'zod';
import { INTERACTIVE_LESSON_LIST } from '../content/practice/lessons';

export const TRIAL_STAGES = ['open', 'run', 'complete', 'view_track', 'lead'] as const;
export type TrialStage = (typeof TRIAL_STAGES)[number];

export const TRIAL_STAGE_LABELS: Record<TrialStage, string> = {
  open: 'Mở bài',
  run: 'Bắt đầu làm',
  complete: 'Hoàn thành',
  view_track: 'Xem lộ trình',
  lead: 'Bấm nhờ tư vấn',
};

export const SESSION_ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
const LESSON_IDS = new Set(INTERACTIVE_LESSON_LIST.map((l) => l.id));

export const trialEventSchema = z.object({
  sessionId: z.string().regex(SESSION_ID_RE, 'Mã phiên không hợp lệ.'),
  lessonId: z.string().max(40).refine((id) => LESSON_IDS.has(id), 'Mã bài học không hợp lệ.'),
  stage: z.enum(TRIAL_STAGES, { errorMap: () => ({ message: 'Bước không hợp lệ.' }) }),
});
export type TrialEventInput = z.infer<typeof trialEventSchema>;

/** Một dòng trong file trial-events.jsonl (khóa ngắn cho file nhỏ). */
export interface StoredTrialEvent {
  t: string;
  s: string;
  l: string;
  g: TrialStage;
}

export const TRIAL_RANGES = ['7', '30', '90', 'all'] as const;
export type TrialRange = (typeof TRIAL_RANGES)[number];

export type StageCounts = Record<TrialStage, number>;

export interface TrialSummary {
  range: TrialRange;
  /** Số phiên (trình duyệt) khác nhau trong khoảng */
  sessions: number;
  totals: StageCounts;
  lessons: Array<{ lessonId: string; title: string } & StageCounts>;
}

const emptyCounts = (): StageCounts => ({ open: 0, run: 0, complete: 0, view_track: 0, lead: 0 });

/** Dòng hỏng hoặc lạ thì bỏ qua, không làm hỏng cả bảng. */
export function parseStoredLine(line: string): StoredTrialEvent | null {
  try {
    const v = JSON.parse(line) as Partial<StoredTrialEvent>;
    if (typeof v.t !== 'string' || Number.isNaN(Date.parse(v.t))) return null;
    if (typeof v.s !== 'string' || !SESSION_ID_RE.test(v.s)) return null;
    if (typeof v.l !== 'string' || !LESSON_IDS.has(v.l)) return null;
    if (!(TRIAL_STAGES as readonly string[]).includes(v.g as string)) return null;
    return v as StoredTrialEvent;
  } catch {
    return null;
  }
}

/** Đếm số phiên khác nhau ở mỗi bước, tổng và theo bài; bài theo thứ tự danh sách gốc, bỏ bài chưa ai mở. */
export function summarizeTrialEvents(events: readonly StoredTrialEvent[], range: TrialRange, now = Date.now()): TrialSummary {
  const since = range === 'all' ? -Infinity : now - Number(range) * 86_400_000;
  const sessions = new Set<string>();
  const total = new Map<TrialStage, Set<string>>(TRIAL_STAGES.map((g) => [g, new Set()]));
  const perLesson = new Map<string, Map<TrialStage, Set<string>>>();
  for (const e of events) {
    if (Date.parse(e.t) < since) continue;
    sessions.add(e.s);
    total.get(e.g)?.add(e.s);
    let m = perLesson.get(e.l);
    if (!m) {
      m = new Map(TRIAL_STAGES.map((g) => [g, new Set<string>()]));
      perLesson.set(e.l, m);
    }
    m.get(e.g)?.add(e.s);
  }
  const count = (m: Map<TrialStage, Set<string>>): StageCounts => {
    const c = emptyCounts();
    for (const g of TRIAL_STAGES) c[g] = m.get(g)?.size ?? 0;
    return c;
  };
  return {
    range,
    sessions: sessions.size,
    totals: count(total),
    lessons: INTERACTIVE_LESSON_LIST.filter((l) => perLesson.has(l.id)).map((l) => ({
      lessonId: l.id,
      title: l.shortTitle,
      ...count(perLesson.get(l.id)!),
    })),
  };
}

/** Tỉ lệ phần trăm làm tròn; mẫu 0 thì trả '–'. */
export const percent = (part: number, whole: number): string => (whole > 0 ? `${Math.round((part / whole) * 100)}%` : '–');
