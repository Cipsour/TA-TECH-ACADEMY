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

/* ---------- Trắc nghiệm thực hành ---------- */

/** Băm chuỗi FNV-1a 32-bit: thứ tự cố định nên HTML server và trình duyệt khớp nhau. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/** Xáo cố định các phương án (dữ liệu gốc hay để đáp án đúng ở đầu, em dễ đoán). */
export function stableShuffle<T extends { id: string }>(key: string, options: readonly T[]): T[] {
  return [...options].sort((a, b) => hash(`${key}:${a.id}`) - hash(`${key}:${b.id}`) || a.id.localeCompare(b.id));
}

interface QuizQuestion {
  id: string;
  options: readonly { id: string; correct: boolean }[];
}

export const countCorrect = (questions: readonly QuizQuestion[], answers: Readonly<Record<string, string>>): number =>
  questions.filter((q) => q.options.some((o) => o.correct && o.id === answers[q.id])).length;

/** Xong bài khi đúng hết câu hỏi và tích đủ tiêu chí tự kiểm (nếu bài có). */
export function quizComplete(
  questions: readonly QuizQuestion[],
  answers: Readonly<Record<string, string>>,
  checklistSize: number,
  checkedCount: number,
): boolean {
  return countCorrect(questions, answers) === questions.length && checkedCount >= checklistSize;
}

/* ---------- MOS Excel ---------- */

/** "55.000", "55,000", "55 000 đ", "55000 VND" → 55000. Khác đi → null. */
export function parseMoney(text: string): number | null {
  const t = text.trim().replace(/\s*(đ|vnd|vnđ)$/i, '').replace(/[.,\s]/g, '');
  return parseIntegerAnswer(t);
}

export type ExcelMissing = 'sum' | 'top' | 'checklist';

export function evaluateExcel(
  expected: { sum: number; topItem: string; checklistSize: number },
  input: { sum: string; topItem: string; checkedCount: number },
): ExcelMissing[] {
  const missing: ExcelMissing[] = [];
  if (parseMoney(input.sum) !== expected.sum) missing.push('sum');
  if (input.topItem !== expected.topItem) missing.push('top');
  if (input.checkedCount < expected.checklistSize) missing.push('checklist');
  return missing;
}

export const formatVnd = (n: number): string => n.toLocaleString('vi-VN');

/* ---------- Game Phi thuyền: 3 làn, né thiên thạch theo lượt ---------- */

export type LaneIndex = 0 | 1 | 2;
export type LanePhase = 'ready' | 'flying' | 'crashed' | 'finished';

export interface LaneGameState {
  lane: LaneIndex;
  passed: number;
  phase: LanePhase;
}

export type LaneGameAction =
  | { type: 'pick'; lane: LaneIndex }
  | { type: 'move'; delta: -1 | 1 }
  | { type: 'launch' }
  | { type: 'arrive'; obstacles: readonly LaneIndex[] }
  | { type: 'restart' };

export const initialLaneGame: LaneGameState = { lane: 1, passed: 0, phase: 'ready' };

const clampLane = (n: number): LaneIndex => (n <= 0 ? 0 : n >= 2 ? 2 : 1);

/** Chỉ đổi làn khi đang chờ hoặc đang bay; tới nơi mà trùng làn thiên thạch thì va chạm. */
export function laneGameReducer(state: LaneGameState, action: LaneGameAction): LaneGameState {
  switch (action.type) {
    case 'pick':
    case 'move': {
      if (state.phase !== 'ready' && state.phase !== 'flying') return state;
      const lane = action.type === 'pick' ? clampLane(action.lane) : clampLane(state.lane + action.delta);
      return lane === state.lane ? state : { ...state, lane };
    }
    case 'launch':
      return state.phase === 'ready' ? { ...state, phase: 'flying' } : state;
    case 'arrive': {
      if (state.phase !== 'flying') return state;
      if (state.lane === action.obstacles[state.passed]) return { ...state, phase: 'crashed' };
      const passed = state.passed + 1;
      return { ...state, passed, phase: passed >= action.obstacles.length ? 'finished' : 'ready' };
    }
    case 'restart':
      return initialLaneGame;
  }
}
