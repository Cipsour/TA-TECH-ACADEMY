import { describe, expect, it } from 'vitest';
import {
  finalScore,
  latePenaltyPercent,
  roundToStep,
  rubricMax,
  rubricTotal,
  scaleMax,
  toTenScale,
  weightedAverage,
  weightsAreValid,
  type RubricCriterion
} from '../scoring';

describe('roundToStep', () => {
  it('làm tròn 0,25 nửa lên', () => {
    expect(roundToStep(7.74, 0.25)).toBe(7.75);
    expect(roundToStep(7.625, 0.25)).toBe(7.75);
    expect(roundToStep(7.6, 0.25)).toBe(7.5);
    expect(roundToStep(0.1 + 0.2, 0.25)).toBe(0.25);
    expect(roundToStep(86.5, 1)).toBe(87);
  });
  it('từ chối giá trị không hợp lệ', () => {
    expect(() => roundToStep(Number.NaN, 0.25)).toThrow();
    expect(() => roundToStep(5, 0)).toThrow();
  });
});

describe('finalScore', () => {
  const rule = { perDayPercent: 10, maxPercent: 30 };
  it('ví dụ Q-40: 8,6 muộn 1 ngày trừ 10% → 7,75', () => {
    expect(finalScore(8.6, 'TEN', 1, rule)).toBe(7.75);
  });
  it('trừ tối đa 30%', () => {
    expect(latePenaltyPercent(5, rule)).toBe(30);
    expect(finalScore(10, 'TEN', 5, rule)).toBe(7);
  });
  it('không muộn, không quy tắc', () => {
    expect(finalScore(9.1, 'TEN', 0, rule)).toBe(9);
    expect(finalScore(9.1, 'TEN', 3, null)).toBe(9);
  });
  it('kẹp trong [0, max]', () => {
    expect(finalScore(12, 'TEN', 0, null)).toBe(10);
    expect(finalScore(-1, 'HUNDRED', 0, null)).toBe(0);
    expect(finalScore(1, 'PASS_FAIL', 0, null)).toBe(1);
    expect(scaleMax('PASS_FAIL')).toBe(1);
  });
});

describe('rubric', () => {
  const python: RubricCriterion[] = [
    { id: 'run', title: 'Chạy đúng', levels: [{ label: 'Sai', points: 0 }, { label: 'Một phần', points: 2 }, { label: 'Đúng', points: 4 }] },
    { id: 'input', title: 'Xử lý input sai', levels: [{ label: 'Không', points: 0 }, { label: 'Có', points: 2 }] },
    { id: 'name', title: 'Đặt tên biến rõ', levels: [{ label: 'Chưa', points: 0 }, { label: 'Rõ', points: 2 }] },
    { id: 'doc', title: 'Chú thích', levels: [{ label: 'Không', points: 0 }, { label: 'Có', points: 2 }] }
  ];
  it('ví dụ SRS: tối đa 10 điểm', () => {
    expect(rubricMax(python)).toBe(10);
    expect(rubricTotal(python, { run: 2, input: 0, name: 1, doc: 1 })).toBe(8);
  });
  it('báo lỗi khi thiếu tiêu chí hoặc mức sai', () => {
    expect(() => rubricTotal(python, { run: 2 })).toThrow(/Xử lý input sai/);
    expect(() => rubricTotal(python, { run: 9, input: 0, name: 0, doc: 0 })).toThrow(/Mức không hợp lệ/);
  });
});

describe('weightedAverage', () => {
  it('BT 40% + KT 60%', () => {
    expect(weightedAverage([
      { categoryId: 'bt', weight: 40, scores: [8, 10] },
      { categoryId: 'kt', weight: 60, scores: [7] }
    ])).toBe(7.8);
  });
  it('bỏ qua nhóm chưa có điểm và chia lại trọng số', () => {
    expect(weightedAverage([
      { categoryId: 'bt', weight: 40, scores: [8, null] },
      { categoryId: 'kt', weight: 60, scores: [null] }
    ])).toBe(8);
    expect(weightedAverage([{ categoryId: 'bt', weight: 40, scores: [] }])).toBeNull();
  });
  it('quy đổi thang và kiểm tra trọng số', () => {
    expect(toTenScale(85, 'HUNDRED')).toBe(8.5);
    expect(weightsAreValid([40, 60])).toBe(true);
    expect(weightsAreValid([40, 50])).toBe(false);
    expect(weightsAreValid([40.5, 59.5])).toBe(false);
    expect(weightsAreValid([])).toBe(false);
  });
});
