export type GradingScale = 'TEN' | 'HUNDRED' | 'PASS_FAIL';

/** Bước làm tròn theo thang điểm: thang 10 → 0,25; thang 100 → 1; Đạt/Chưa đạt → 1 (0 hoặc 1). */
export function scaleStep(scale: GradingScale): number {
  return scale === 'TEN' ? 0.25 : 1;
}

export function scaleMax(scale: GradingScale): number {
  if (scale === 'TEN') return 10;
  if (scale === 'HUNDRED') return 100;
  return 1;
}

/**
 * Làm tròn về bội số gần nhất của `step`, nửa lên (7,625 → 7,75 với bước 0,25).
 * Dùng số nguyên trung gian để tránh lỗi dấu phẩy động (0,1 + 0,2).
 */
export function roundToStep(value: number, step: number): number {
  if (!Number.isFinite(value) || step <= 0) throw new RangeError('Giá trị hoặc bước làm tròn không hợp lệ');
  const scaled = Math.round((value / step) * 1e6) / 1e6;
  return Number((Math.floor(scaled + 0.5) * step).toFixed(4));
}

export interface LatePenaltyRule {
  /** % trừ mỗi ngày muộn, 0–100. */
  perDayPercent: number;
  /** % trừ tối đa, 0–100. */
  maxPercent: number;
}

/** Tổng % bị trừ cho số ngày muộn, không vượt mức tối đa. */
export function latePenaltyPercent(lateDays: number, rule: LatePenaltyRule): number {
  if (lateDays <= 0) return 0;
  return Math.min(lateDays * rule.perDayPercent, rule.maxPercent, 100);
}

/**
 * Điểm cuối cùng (Q-40): trừ % muộn trên điểm gốc, kẹp trong [0, max], làm tròn ở bước cuối.
 * Ví dụ: 8,6 điểm, muộn 1 ngày, trừ 10 %/ngày → 7,74 → 7,75.
 */
export function finalScore(
  rawScore: number,
  scale: GradingScale,
  lateDays: number,
  rule: LatePenaltyRule | null
): number {
  const max = scaleMax(scale);
  const clamped = Math.min(Math.max(rawScore, 0), max);
  const penalty = rule ? latePenaltyPercent(lateDays, rule) : 0;
  return roundToStep(clamped * (1 - penalty / 100), scaleStep(scale));
}

export interface RubricLevel {
  label: string;
  points: number;
  description?: string;
}

export interface RubricCriterion {
  id: string;
  title: string;
  levels: RubricLevel[];
}

/** Điểm tối đa của rubric = tổng mức cao nhất mỗi tiêu chí. */
export function rubricMax(criteria: RubricCriterion[]): number {
  return criteria.reduce((sum, c) => sum + Math.max(0, ...c.levels.map((l) => l.points)), 0);
}

/**
 * Tổng điểm rubric từ lựa chọn của GV (criterionId → chỉ số mức).
 * Ném lỗi nếu thiếu tiêu chí hoặc chỉ số mức không tồn tại, để không lưu điểm sai.
 */
export function rubricTotal(criteria: RubricCriterion[], picks: Record<string, number>): number {
  return criteria.reduce((sum, c) => {
    const index = picks[c.id];
    if (index === undefined) throw new RangeError(`Chưa chọn mức cho tiêu chí "${c.title}"`);
    const level = c.levels[index];
    if (!level) throw new RangeError(`Mức không hợp lệ cho tiêu chí "${c.title}"`);
    return sum + level.points;
  }, 0);
}

export interface CategoryScores {
  categoryId: string;
  /** Trọng số %, tổng các nhóm = 100. */
  weight: number;
  /** Điểm các bài trong nhóm, đã quy về thang 10. null = chưa có điểm (không tính). */
  scores: Array<number | null>;
}

/**
 * Điểm trung bình có trọng số (GV-10). Nhóm chưa có điểm nào bị bỏ qua và trọng số
 * được chia lại cho các nhóm còn lại. Trả null nếu chưa có điểm nào.
 */
export function weightedAverage(categories: CategoryScores[]): number | null {
  let weightSum = 0;
  let total = 0;
  for (const cat of categories) {
    const graded = cat.scores.filter((s): s is number => s !== null);
    if (graded.length === 0 || cat.weight <= 0) continue;
    const avg = graded.reduce((a, b) => a + b, 0) / graded.length;
    total += avg * cat.weight;
    weightSum += cat.weight;
  }
  if (weightSum === 0) return null;
  return Math.round((total / weightSum) * 100) / 100;
}

/** Quy điểm về thang 10 để tính trung bình giữa các bài khác thang. */
export function toTenScale(score: number, scale: GradingScale): number {
  return (score / scaleMax(scale)) * 10;
}

export function weightsAreValid(weights: number[]): boolean {
  return weights.length > 0 && weights.every((w) => Number.isInteger(w) && w >= 0) && weights.reduce((a, b) => a + b, 0) === 100;
}
