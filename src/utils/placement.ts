/**
 * Logic chấm bài test đầu vào 12 câu: theo luật (rule-based), không dùng AI.
 * Tách khỏi UI để kiểm thử bằng node:test.
 */

export type GradeGroup = "primary" | "thcs" | "thpt" | "adult";
export type Goal = "cert" | "build" | "hsg" | "ai";
export type Experience = "none" | "scratch" | "python" | "algorithm";
export type ComputerSkill = "basic" | "office" | "fluent";

/** Mã chương trình khớp với `programs` (src/data/programs.ts) và lớp trong DB. */
export type PlacementProgram =
  | "course-middle-school-roadmap"
  | "hsg"
  | "course-ic3-spark"
  | "course-mos-mastery"
  | "course-applied-ai-pro";

export const PLACEMENT_PROGRAMS: readonly PlacementProgram[] = [
  "course-middle-school-roadmap",
  "hsg",
  "course-ic3-spark",
  "course-mos-mastery",
  "course-applied-ai-pro",
];

export interface PlacementAnswers {
  gradeGroup: GradeGroup;
  goal: Goal;
  experience: Experience;
  computer: ComputerSkill;
  /** Mức logic 0–2, quy đổi từ số thử thách đúng bằng toLogicLevel() */
  logicCorrect: number;
}

export interface Recommendation {
  program: PlacementProgram;
  /** Điểm bắt đầu trong lộ trình, ví dụ "Học phần 1 – Tư duy lập trình" */
  startPoint: string | null;
  reason: string;
}

/** Nhãn khối lớp: giữ đúng chuỗi cũ để hồ sơ đăng ký và lọc lớp không đổi. */
export const GRADE_GROUP_LABEL: Record<GradeGroup, string> = {
  primary: "Tiểu học (Lớp 3 - 5)",
  thcs: "THCS (Lớp 6 - 9)",
  thpt: "THPT (Lớp 10 - 12)",
  adult: "Sinh viên / Người đi làm",
};

const THCS_START: Record<Experience, string> = {
  none: "Học phần 1 – Tư duy lập trình",
  scratch: "Học phần 3 – Game Scratch nâng cao",
  python: "Học phần 4 – Python",
  algorithm: "Học phần 5 – Thuật toán",
};

function clampLogic(n: number): number {
  return Math.max(0, Math.min(2, Math.trunc(Number.isFinite(n) ? n : 0)));
}

export function recommend(a: PlacementAnswers): Recommendation {
  const logic = clampLogic(a.logicCorrect);

  if (a.gradeGroup === "adult") {
    if (a.goal === "cert" || (a.goal !== "ai" && a.computer !== "fluent")) {
      return {
        program: "course-mos-mastery",
        startPoint: null,
        reason: "Chứng chỉ MOS giúp dùng Word/Excel/PowerPoint thành thạo cho học tập và công việc.",
      };
    }
    return {
      program: "course-applied-ai-pro",
      startPoint: null,
      reason: "Applied AI tập trung vào việc dùng AI cho công việc hằng ngày.",
    };
  }

  if (a.goal === "cert") {
    if (a.gradeGroup === "primary" || (a.gradeGroup === "thcs" && a.computer === "basic")) {
      return {
        program: "course-ic3-spark",
        startPoint: null,
        reason: "IC3 Spark phù hợp để con làm quen máy tính và có chứng chỉ quốc tế đầu tiên.",
      };
    }
    return {
      program: "course-mos-mastery",
      startPoint: null,
      reason: "Con đã dùng máy tính khá, MOS là bước chứng chỉ tiếp theo.",
    };
  }

  if (a.goal === "hsg") {
    const ready =
      a.gradeGroup !== "primary" &&
      (a.experience === "python" || a.experience === "algorithm") &&
      logic >= 1;
    if (ready) {
      return {
        program: "hsg",
        startPoint: null,
        reason: "Con đã có nền lập trình và tư duy logic tốt, có thể vào luyện đề HSG.",
      };
    }
    return {
      program: "course-middle-school-roadmap",
      startPoint: THCS_START[a.experience],
      reason: "Nên vững Python và thuật toán cơ bản trước khi luyện đề HSG.",
    };
  }

  if (a.goal === "ai" && a.gradeGroup === "thpt") {
    return {
      program: "course-applied-ai-pro",
      startPoint: null,
      reason: "Học sinh THPT có thể học dùng AI cho học tập và dự án cá nhân.",
    };
  }

  if (a.gradeGroup === "primary" && a.experience === "none" && a.computer === "basic") {
    return {
      program: "course-ic3-spark",
      startPoint: null,
      reason: "Con nên làm quen máy tính trước, rồi chuyển sang lập trình.",
    };
  }

  return {
    program: "course-middle-school-roadmap",
    startPoint: THCS_START[a.experience],
    reason: "Con học lập trình bằng cách làm game và app, mỗi học phần có 1 sản phẩm.",
  };
}

/** 6 kỹ năng đo trong phần thử thách */
export type SkillId = "sequence" | "loop" | "condition" | "variable" | "debug" | "algorithm";

export const SKILL_IDS: readonly SkillId[] = ["sequence", "loop", "condition", "variable", "debug", "algorithm"];

export const SKILL_LABEL: Record<SkillId, string> = {
  sequence: "Tuần tự",
  loop: "Vòng lặp",
  condition: "Điều kiện",
  variable: "Biến",
  debug: "Tìm lỗi",
  algorithm: "Thuật toán",
};

/** Quy đổi số thử thách đúng (0–8) thành mức logic 0–2 cho recommend(). */
export function toLogicLevel(correctCount: number): number {
  const n = Math.max(0, Math.trunc(Number.isFinite(correctCount) ? correctCount : 0));
  if (n >= 6) return 2;
  if (n >= 3) return 1;
  return 0;
}

export type Tier = "Tập sự" | "Tập viên" | "Lập trình viên";

/** Danh hiệu theo số thử thách đúng (0–8). */
export function tierFor(correctCount: number): Tier {
  const n = Math.max(0, Math.trunc(Number.isFinite(correctCount) ? correctCount : 0));
  if (n >= 7) return "Lập trình viên";
  if (n >= 4) return "Tập viên";
  return "Tập sự";
}

export interface SkillItem {
  skill: SkillId;
  correct: boolean;
}

/** Điểm 0–100 mỗi kỹ năng = câu đúng / tổng câu của kỹ năng. Câu bỏ qua tính là sai. */
export function computeSkills(items: readonly SkillItem[]): Record<SkillId, number> {
  const total: Record<SkillId, number> = { sequence: 0, loop: 0, condition: 0, variable: 0, debug: 0, algorithm: 0 };
  const right: Record<SkillId, number> = { ...total };
  for (const it of items) {
    total[it.skill] += 1;
    if (it.correct) right[it.skill] += 1;
  }
  const out: Record<SkillId, number> = { ...total };
  for (const id of SKILL_IDS) {
    out[id] = total[id] === 0 ? 0 : Math.round((right[id] / total[id]) * 100);
  }
  return out;
}

/** Kỹ năng mạnh (≥ 50 điểm, cao trước) và cần rèn (< 50 điểm). */
export function splitSkills(scores: Record<SkillId, number>): { strengths: SkillId[]; gaps: SkillId[] } {
  const strengths = SKILL_IDS.filter((id) => scores[id] >= 50).sort((a, b) => scores[b] - scores[a]);
  const gaps = SKILL_IDS.filter((id) => scores[id] < 50);
  return { strengths, gaps };
}
