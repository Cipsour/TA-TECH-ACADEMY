/** Kiểu dữ liệu cho lộ trình "Học cùng AI". Tách khỏi UI để kiểm thử và validate được. */

export type AiLevel = 'THCS' | 'THPT' | 'Sinh viên';
export type AiLevelFilter = 'Tất cả' | AiLevel;

export interface RubricLevel {
  /** Điểm của mức này; tăng dần trong một tiêu chí */
  readonly score: number;
  /** Hành vi quan sát được, ngắn gọn */
  readonly description: string;
}

export interface RubricCriterion {
  readonly id: string;
  readonly label: string;
  readonly levels: readonly RubricLevel[];
}

export interface Rubric {
  readonly criteria: readonly RubricCriterion[];
}

export interface AiExercise {
  /** kebab-case, duy nhất toàn danh mục (vd. "t02-phan-tram") */
  readonly id: string;
  readonly title: string;
  readonly levels: readonly AiLevel[];
  readonly minutes: number;
  /** "bat-loi": đề đưa sẵn câu trả lời AI có chủ ý sai */
  readonly kind: 'bat-loi' | 'thuc-hanh';
  readonly task: string;
  /** Prompt mẫu, [ngoặc vuông] là chỗ cần thay */
  readonly prompt: string;
  readonly verify: string;
  /** Tối đa 3 gợi ý, từ nhẹ tới rõ */
  readonly hints: readonly string[];
  /** Chỉ hiện khi người học bấm xem */
  readonly answer: string;
  readonly rubric: Rubric;
}

export type SourceKind = 'chinh-thuc' | 'giao-duc' | 'bao-chi';

export interface AiSource {
  readonly id: string;
  readonly title: string;
  readonly publisher: string;
  readonly url: string;
  readonly kind: SourceKind;
  /** YYYY-MM-DD, ngày tra cứu */
  readonly accessed: string;
  readonly note?: string;
}

export type LibraryTopic = 'dung-dung' | 'cham-ai' | 'claude' | 'tren-may' | 'agent' | 'di-lam';

/** Mục giới thiệu tài liệu ngoài; phải có ít nhất một trong hai link */
export interface AiLibraryItem {
  readonly id: string;
  readonly topic: LibraryTopic;
  readonly title: string;
  readonly summary: string;
  readonly articleUrl?: string;
  readonly videoUrl?: string;
  /** Tài trợ, độ khó, hoặc điều cần kiểm tra lại */
  readonly note?: string;
}

export interface AiLesson {
  readonly id: string;
  readonly title: string;
  readonly levels: readonly AiLevel[];
  readonly minutes: number;
  readonly summary: string;
  readonly steps: readonly string[];
  readonly prompt: string;
  readonly thinkFirst: string;
  readonly verify: readonly string[];
  readonly exercises: readonly AiExercise[];
  readonly sourceIds: readonly string[];
}

export interface ExerciseRecord {
  readonly score: number;
  readonly max: number;
}

export interface LessonProgress {
  /** Dùng cho bài không có bài tập: người học tự đánh dấu đã đọc */
  readonly read: boolean;
  readonly exercises: Readonly<Record<string, ExerciseRecord>>;
  readonly updatedAt: number;
}

export interface ProgressState {
  readonly v: 1;
  readonly lessons: Readonly<Record<string, LessonProgress>>;
}
