import type {
  AiExercise,
  AiLesson,
  AiLevel,
  AiLevelFilter,
  AiLibraryItem,
  AiSource,
  ExerciseRecord,
  LessonProgress,
  ProgressState,
  Rubric,
} from '../data/ai/types';

export const AI_LEVELS: readonly AiLevel[] = ['THCS', 'THPT', 'Sinh viên'];
export const LEVEL_FILTERS: readonly AiLevelFilter[] = ['Tất cả', ...AI_LEVELS];
/** Ngưỡng đạt mặc định (phần trăm điểm tối đa) */
export const PASS_PERCENT = 60;

const LEVEL_SLUG: Readonly<Record<AiLevelFilter, string>> = {
  'Tất cả': 'tat-ca',
  THCS: 'thcs',
  THPT: 'thpt',
  'Sinh viên': 'sinh-vien',
};

export function lessonsForLevel(lessons: readonly AiLesson[], level: AiLevelFilter): readonly AiLesson[] {
  return level === 'Tất cả' ? lessons : lessons.filter((l) => l.levels.includes(level));
}

export function exercisesFor(lesson: AiLesson, level: AiLevelFilter): readonly AiExercise[] {
  return level === 'Tất cả' ? lesson.exercises : lesson.exercises.filter((e) => e.levels.includes(level));
}

// ---------- chấm điểm ----------

export interface RubricResult {
  readonly complete: boolean;
  readonly score: number;
  readonly max: number;
  readonly percent: number;
  readonly passed: boolean;
}

export function maxScore(rubric: Rubric): number {
  return rubric.criteria.reduce((sum, c) => sum + Math.max(0, ...c.levels.map((l) => l.score)), 0);
}

/** `picked`: criterionId → điểm đã chọn. Mức không có trong rubric bị coi là chưa chọn. */
export function scoreRubric(rubric: Rubric, picked: Readonly<Record<string, number>>): RubricResult {
  const max = maxScore(rubric);
  let score = 0;
  let complete = true;
  for (const c of rubric.criteria) {
    const v = picked[c.id];
    if (typeof v === 'number' && c.levels.some((l) => l.score === v)) score += v;
    else complete = false;
  }
  const percent = max > 0 ? Math.round((score / max) * 100) : 0;
  return { complete, score, max, percent, passed: complete && percent >= PASS_PERCENT };
}

export function isPassed(record: ExerciseRecord | undefined): boolean {
  return !!record && record.max > 0 && Math.round((record.score / record.max) * 100) >= PASS_PERCENT;
}

export type LessonStatus = 'chua-hoc' | 'dang-lam' | 'da-xong';

export function lessonStatus(lesson: AiLesson, level: AiLevelFilter, progress: ProgressState): LessonStatus {
  const p: LessonProgress | undefined = progress.lessons[lesson.id];
  const exs = exercisesFor(lesson, level);
  if (exs.length === 0) return p?.read ? 'da-xong' : 'chua-hoc';
  const done = exs.filter((e) => isPassed(p?.exercises[e.id])).length;
  if (done === exs.length) return 'da-xong';
  return done > 0 || (p && Object.keys(p.exercises).length > 0) ? 'dang-lam' : 'chua-hoc';
}

// ---------- hash: #hoc-cung-ai/<cấp>/<id-bài> ----------

export interface AiHashTarget {
  readonly level: AiLevelFilter;
  readonly lessonId: string | null;
}

export function buildAiHash(level: AiLevelFilter, lessonId: string | null): string {
  return `#hoc-cung-ai/${LEVEL_SLUG[level]}${lessonId ? `/${lessonId}` : ''}`;
}

/** Trả về null nếu hash không thuộc mục này. Dữ liệu lạ rơi về mặc định, không ném lỗi. */
export function parseAiHash(hash: string, lessons: readonly AiLesson[]): AiHashTarget | null {
  const m = /^#hoc-cung-ai(?:\/([a-z-]+))?(?:\/([a-z0-9-]+))?$/.exec(hash);
  if (!m) return null;
  const level = LEVEL_FILTERS.find((l) => LEVEL_SLUG[l] === m[1]) ?? 'Tất cả';
  const lesson = lessons.find((l) => l.id === m[2]);
  if (!lesson) return { level, lessonId: null };
  const fitLevel = level === 'Tất cả' || lesson.levels.includes(level) ? level : (lesson.levels[0] ?? 'Tất cả');
  return { level: fitLevel, lessonId: lesson.id };
}

// ---------- validate dữ liệu ----------

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const PLACEHOLDER = /\[[^\]]+\]/;
const PERSONAL = /(\b0\d{9,10}\b|[\w.+-]+@[\w-]+\.[\w.]+)/;

function dup(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of values) {
    if (seen.has(v)) out.push(v);
    seen.add(v);
  }
  return out;
}

/** Trả về danh sách lỗi (rỗng = hợp lệ). Chạy trong test với dữ liệu thật. */
export function validateCatalog(lessons: readonly AiLesson[], sources: readonly AiSource[]): string[] {
  const errs: string[] = [];
  const sourceIds = new Set(sources.map((s) => s.id));
  for (const d of dup(sources.map((s) => s.id))) errs.push(`Nguồn trùng id: ${d}`);
  for (const s of sources) {
    if (!s.url.startsWith('https://')) errs.push(`Nguồn ${s.id}: url phải bắt đầu bằng https://`);
    if (!DATE.test(s.accessed)) errs.push(`Nguồn ${s.id}: accessed sai định dạng YYYY-MM-DD`);
  }
  for (const d of dup(lessons.map((l) => l.id))) errs.push(`Bài trùng id: ${d}`);
  for (const d of dup(lessons.flatMap((l) => l.exercises.map((e) => e.id)))) errs.push(`Bài tập trùng id: ${d}`);

  for (const l of lessons) {
    const at = `Bài ${l.id}`;
    if (!KEBAB.test(l.id)) errs.push(`${at}: id không phải kebab-case`);
    if (l.levels.length === 0 || dup(l.levels).length > 0) errs.push(`${at}: levels rỗng hoặc trùng`);
    if (!Number.isInteger(l.minutes) || l.minutes < 1 || l.minutes > 60) errs.push(`${at}: minutes phải nguyên 1–60`);
    if (l.steps.length < 3 || l.steps.some((s) => s.trim() === '')) errs.push(`${at}: cần ≥3 bước, không rỗng`);
    if (l.verify.length < 1 || l.verify.some((s) => s.trim() === '')) errs.push(`${at}: cần ≥1 mục kiểm chứng`);
    if (!PLACEHOLDER.test(l.prompt)) errs.push(`${at}: prompt mẫu cần ít nhất 1 chỗ [...] để thay`);
    for (const sid of l.sourceIds) if (!sourceIds.has(sid)) errs.push(`${at}: nguồn không tồn tại: ${sid}`);
    if (l.levels.includes('THCS') && PERSONAL.test(JSON.stringify(l))) errs.push(`${at}: có vẻ chứa số điện thoại/email thật`);

    for (const e of l.exercises) {
      const ex = `${at} / ${e.id}`;
      if (!KEBAB.test(e.id)) errs.push(`${ex}: id không phải kebab-case`);
      if (!Number.isInteger(e.minutes) || e.minutes < 1 || e.minutes > 60) errs.push(`${ex}: minutes phải nguyên 1–60`);
      if (e.levels.length === 0 || e.levels.some((lv) => !l.levels.includes(lv))) errs.push(`${ex}: levels phải nằm trong levels của bài`);
      if (e.hints.length > 3) errs.push(`${ex}: tối đa 3 gợi ý`);
      if (e.answer.trim() === '' || e.task.trim() === '') errs.push(`${ex}: thiếu đề hoặc đáp án`);
      if (e.rubric.criteria.length === 0) errs.push(`${ex}: rubric rỗng`);
      for (const d of dup(e.rubric.criteria.map((c) => c.id))) errs.push(`${ex}: tiêu chí trùng id ${d}`);
      for (const c of e.rubric.criteria) {
        const scores = c.levels.map((x) => x.score);
        const increasing = scores.every((s, i) => s >= 0 && (i === 0 || s > (scores[i - 1] ?? 0)));
        if (c.levels.length < 2 || !increasing) errs.push(`${ex}/${c.id}: cần ≥2 mức, điểm không âm và tăng dần`);
      }
      if (maxScore(e.rubric) <= 0) errs.push(`${ex}: điểm tối đa phải > 0`);
    }
  }
  return errs;
}

const LIBRARY_ID = /^[a-z0-9-]+$/;
const ARTICLE_URL = /^https:\/\/ai5phut\.com\/blog\/[a-z0-9-]+$/;
const VIDEO_URL = /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/;

/** Kiểm tra thư viện xem thêm: id và link không trùng, link đúng dạng, giới thiệu ngắn. */
export function validateLibrary(items: readonly AiLibraryItem[]): string[] {
  const errs: string[] = [];
  for (const d of dup(items.map((i) => i.id))) errs.push(`Thư viện trùng id: ${d}`);
  for (const d of dup(items.flatMap((i) => [i.articleUrl, i.videoUrl]).filter((u): u is string => !!u))) errs.push(`Thư viện trùng link: ${d}`);
  for (const i of items) {
    if (!LIBRARY_ID.test(i.id)) errs.push(`Thư viện ${i.id}: id sai định dạng`);
    if (!i.articleUrl && !i.videoUrl) errs.push(`Thư viện ${i.id}: cần ít nhất 1 link`);
    if (i.articleUrl && !ARTICLE_URL.test(i.articleUrl)) errs.push(`Thư viện ${i.id}: link bài viết sai dạng`);
    if (i.videoUrl && !VIDEO_URL.test(i.videoUrl)) errs.push(`Thư viện ${i.id}: link video sai dạng`);
    if (i.title.trim() === '' || i.summary.trim() === '' || i.summary.length > 120) errs.push(`Thư viện ${i.id}: tiêu đề rỗng, hoặc giới thiệu rỗng/quá 120 ký tự`);
  }
  return errs;
}
