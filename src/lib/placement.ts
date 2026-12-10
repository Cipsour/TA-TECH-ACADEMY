/**
 * Bài test đầu vào 3 phút: chấm theo luật (rule-based), không dùng AI.
 * Tách khỏi UI để test được.
 */
import type { CourseId } from '../data/offerings';

export type GradeGroup = 'primary' | 'thcs' | 'thpt' | 'adult';
export type Goal = 'cert' | 'build' | 'hsg' | 'ai';
export type Experience = 'none' | 'scratch' | 'python' | 'algorithm';
export type ComputerSkill = 'basic' | 'office' | 'fluent';

export interface PlacementAnswers {
  gradeGroup: GradeGroup;
  goal: Goal;
  experience: Experience;
  computer: ComputerSkill;
  /** Số câu logic trả lời đúng (0–2) */
  logicCorrect: number;
}

export interface Recommendation {
  courseId: CourseId;
  /** Điểm bắt đầu trong lộ trình, ví dụ "Học phần 1" */
  startPoint: string | null;
  reason: string;
}

export const GRADE_GROUP_LABEL: Record<GradeGroup, string> = {
  primary: 'Tiểu học (lớp 3–5)',
  thcs: 'THCS (lớp 6–9)',
  thpt: 'THPT (lớp 10–12)',
  adult: 'Sinh viên / Người đi làm',
};

const THCS_START: Record<Experience, string> = {
  none: 'Học phần 1 – Tư duy lập trình',
  scratch: 'Học phần 3 – Game Scratch nâng cao',
  python: 'Học phần 4 – Python',
  algorithm: 'Học phần 5 – Thuật toán',
};

export function recommend(a: PlacementAnswers): Recommendation {
  const logic = Math.max(0, Math.min(2, Math.trunc(a.logicCorrect)));

  if (a.gradeGroup === 'adult') {
    if (a.goal === 'cert' || (a.goal !== 'ai' && a.computer !== 'fluent')) {
      return { courseId: 'course-mos-mastery', startPoint: null, reason: 'Chứng chỉ MOS giúp dùng Word/Excel/PowerPoint thành thạo cho học tập và công việc.' };
    }
    return { courseId: 'course-applied-ai-pro', startPoint: null, reason: 'Applied AI tập trung vào việc dùng AI cho công việc hằng ngày.' };
  }

  if (a.goal === 'cert') {
    if (a.gradeGroup === 'primary' || (a.gradeGroup === 'thcs' && a.computer === 'basic')) {
      return { courseId: 'course-ic3-spark', startPoint: null, reason: 'IC3 Spark phù hợp để con làm quen máy tính và có chứng chỉ quốc tế đầu tiên.' };
    }
    return { courseId: 'course-mos-mastery', startPoint: null, reason: 'Con đã dùng máy tính khá, MOS là bước chứng chỉ tiếp theo.' };
  }

  if (a.goal === 'hsg') {
    const ready = a.gradeGroup !== 'primary' && (a.experience === 'python' || a.experience === 'algorithm') && logic >= 1;
    if (ready) {
      return { courseId: 'course-hsg-tin', startPoint: null, reason: 'Con đã có nền lập trình và tư duy logic tốt, có thể vào luyện đề HSG.' };
    }
    return {
      courseId: 'course-middle-school-roadmap',
      startPoint: THCS_START[a.experience],
      reason: 'Nên vững Python và thuật toán cơ bản trước khi luyện đề HSG.',
    };
  }

  if (a.goal === 'ai' && a.gradeGroup === 'thpt') {
    return { courseId: 'course-applied-ai-pro', startPoint: null, reason: 'Học sinh THPT có thể học dùng AI cho học tập và dự án cá nhân.' };
  }

  if (a.gradeGroup === 'primary' && a.experience === 'none' && a.computer === 'basic') {
    return { courseId: 'course-ic3-spark', startPoint: null, reason: 'Con nên làm quen máy tính trước, rồi chuyển sang lập trình.' };
  }

  return {
    courseId: 'course-middle-school-roadmap',
    startPoint: THCS_START[a.experience],
    reason: 'Con học lập trình bằng cách làm game và app, mỗi học phần có 1 sản phẩm.',
  };
}
