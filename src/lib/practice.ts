/** Bài học thử nào đang mở trên web. Mỗi đợt chuyển thêm trình phát thì thêm loại bài vào đây. */
import {
  INTERACTIVE_LESSON_LIST,
  INTERACTIVE_LESSONS,
  LESSON_CLUSTERS,
  type InteractiveLesson,
  type InteractiveLessonKind,
} from '../content/practice/lessons';

export const PLAYABLE_KINDS: ReadonlySet<InteractiveLessonKind> = new Set<InteractiveLessonKind>(['python', 'graph-path', 'binary-search', 'subtask', 'mos-excel', 'practice-quiz', 'lane-game']);

export const isPlayable = (l: InteractiveLesson): boolean => PLAYABLE_KINDS.has(l.kind);

/** Bài đang mở, theo thứ tự trong danh sách gốc. */
export const playableLessons = (): InteractiveLesson[] => INTERACTIVE_LESSON_LIST.filter(isPlayable);

export function practiceLessonById(id: string): InteractiveLesson | undefined {
  const l = Object.prototype.hasOwnProperty.call(INTERACTIVE_LESSONS, id) ? INTERACTIVE_LESSONS[id] : undefined;
  return l && isPlayable(l) ? l : undefined;
}

/** Các cụm bài, chỉ giữ bài đang mở; cụm không còn bài nào thì ẩn. */
export function playableClusters() {
  return LESSON_CLUSTERS.map((c) => ({
    ...c,
    lessons: c.lessonIds.map((id) => practiceLessonById(id)).filter((l): l is InteractiveLesson => l !== undefined),
  })).filter((c) => c.lessons.length > 0);
}
