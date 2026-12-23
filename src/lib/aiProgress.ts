import type { ExerciseRecord, LessonProgress, ProgressState } from '../data/ai/types';

export const PROGRESS_KEY = 'ta.ai.progress.v1';
export const EMPTY_PROGRESS: ProgressState = { v: 1, lessons: {} };

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}

function sanitizeExercise(x: unknown): ExerciseRecord | null {
  if (!isRecord(x)) return null;
  const { score, max } = x;
  if (typeof score !== 'number' || typeof max !== 'number') return null;
  if (!Number.isFinite(score) || !Number.isFinite(max) || max <= 0 || score < 0 || score > max) return null;
  return { score, max };
}

function sanitizeLesson(x: unknown): LessonProgress | null {
  if (!isRecord(x)) return null;
  const exercises: Record<string, ExerciseRecord> = {};
  if (isRecord(x.exercises)) {
    for (const [id, rec] of Object.entries(x.exercises)) {
      const ok = sanitizeExercise(rec);
      if (ok) exercises[id] = ok;
    }
  }
  const updatedAt = typeof x.updatedAt === 'number' && Number.isFinite(x.updatedAt) ? x.updatedAt : 0;
  return { read: x.read === true, exercises, updatedAt };
}

/** Parse JSON lưu trong localStorage; hỏng hoặc khác phiên bản thì trả về rỗng. `validLessonIds` loại bài không còn. */
export function parseProgress(raw: string | null, validLessonIds?: ReadonlySet<string>): ProgressState {
  if (!raw) return EMPTY_PROGRESS;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return EMPTY_PROGRESS;
  }
  if (!isRecord(data) || data.v !== 1 || !isRecord(data.lessons)) return EMPTY_PROGRESS;
  const lessons: Record<string, LessonProgress> = {};
  for (const [id, p] of Object.entries(data.lessons)) {
    if (validLessonIds && !validLessonIds.has(id)) continue;
    const ok = sanitizeLesson(p);
    if (ok) lessons[id] = ok;
  }
  return { v: 1, lessons };
}

export function recordExercise(state: ProgressState, lessonId: string, exerciseId: string, rec: ExerciseRecord, now: number): ProgressState {
  const prev = state.lessons[lessonId];
  const next: LessonProgress = {
    read: prev?.read ?? false,
    exercises: { ...(prev?.exercises ?? {}), [exerciseId]: rec },
    updatedAt: now,
  };
  return { v: 1, lessons: { ...state.lessons, [lessonId]: next } };
}

export function setRead(state: ProgressState, lessonId: string, read: boolean, now: number): ProgressState {
  const prev = state.lessons[lessonId];
  const next: LessonProgress = { read, exercises: prev?.exercises ?? {}, updatedAt: now };
  return { v: 1, lessons: { ...state.lessons, [lessonId]: next } };
}

export interface ProgressStore {
  load(validLessonIds?: ReadonlySet<string>): ProgressState;
  /** false nếu trình duyệt không cho lưu (chặn, đầy, chế độ riêng tư) */
  save(state: ProgressState): boolean;
}

/** Bọc mọi truy cập localStorage trong try/catch: không bao giờ làm hỏng trang. */
export function browserStore(): ProgressStore {
  return {
    load(ids) {
      try {
        return parseProgress(window.localStorage.getItem(PROGRESS_KEY), ids);
      } catch {
        return EMPTY_PROGRESS;
      }
    },
    save(state) {
      try {
        window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(state));
        return true;
      } catch {
        return false;
      }
    },
  };
}
