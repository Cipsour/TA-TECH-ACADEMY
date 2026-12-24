/** Logic thuần của các bài học thử (không phụ thuộc React), có test ở __tests__/practice.test.ts. */

/** Đáp số nhập tay: chỉ nhận số nguyên (cho phép khoảng trắng 2 đầu). Ô trống hay "7km" → null. */
export function parseIntegerAnswer(text: string): number | null {
  const t = text.trim();
  return /^-?\d{1,9}$/.test(t) ? Number(t) : null;
}

export const isCorrectNumber = (text: string, expected: number): boolean => parseIntegerAnswer(text) === expected;

/* ---------- Tìm kiếm nhị phân: em đóng vai thuật toán ---------- */

export interface BinaryStep {
  mid: number;
  value: number;
  /** 'found': đúng số cần tìm; 'right': giá trị nhỏ hơn → bỏ nửa trái; 'left': lớn hơn → bỏ nửa phải */
  outcome: 'found' | 'right' | 'left';
  low: number;
  high: number;
}

export interface BinaryState {
  low: number;
  high: number;
  steps: readonly BinaryStep[];
  found: boolean;
}

export type BinaryPick =
  | { kind: 'ignored' }
  | { kind: 'wrong-mid'; expectedMid: number }
  | { kind: 'step'; step: BinaryStep; state: BinaryState };

export const initialBinaryState = (length: number): BinaryState => ({ low: 0, high: length - 1, steps: [], found: false });

export const midOf = (s: Pick<BinaryState, 'low' | 'high'>): number => Math.floor((s.low + s.high) / 2);

/** Em bấm ô `idx`. Ô ngoài đoạn đang xét hoặc đã tìm thấy → bỏ qua; không phải mid → nhắc; đúng mid → thu hẹp đoạn. */
export function pickBinary(state: BinaryState, idx: number, array: readonly number[], target: number): BinaryPick {
  if (state.found || state.low > state.high || idx < state.low || idx > state.high) return { kind: 'ignored' };
  const mid = midOf(state);
  if (idx !== mid) return { kind: 'wrong-mid', expectedMid: mid };
  const value = array[mid]!;
  if (value === target) {
    const step: BinaryStep = { mid, value, outcome: 'found', low: state.low, high: state.high };
    return { kind: 'step', step, state: { ...state, steps: [...state.steps, step], found: true } };
  }
  const goRight = value < target;
  const low = goRight ? mid + 1 : state.low;
  const high = goRight ? state.high : mid - 1;
  const step: BinaryStep = { mid, value, outcome: goRight ? 'right' : 'left', low, high };
  return { kind: 'step', step, state: { low, high, steps: [...state.steps, step], found: false } };
}
