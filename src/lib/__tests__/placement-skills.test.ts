import { describe, expect, it } from 'vitest';
import { computeSkills, toLogicLevel, tierFor, SKILL_IDS, type SkillItem } from '../placement';
import { PLACEMENT_QUESTIONS, CHALLENGE_COUNT } from '../../data/placementChallenges';

describe('computeSkills', () => {
  it('mọi kỹ năng đúng hết → 100, không có câu → 0', () => {
    const items: SkillItem[] = [{ skill: 'loop', correct: true }, { skill: 'loop', correct: true }];
    const s = computeSkills(items);
    expect(s.loop).toBe(100);
    expect(s.sequence).toBe(0);
  });

  it('làm sai hoặc bỏ qua đều tính là không đúng', () => {
    const s = computeSkills([
      { skill: 'debug', correct: false },
      { skill: 'debug', correct: true },
      { skill: 'debug', correct: false },
    ]);
    expect(s.debug).toBe(33);
  });

  it('làm tròn tỷ lệ, luôn nằm trong 0–100', () => {
    const s = computeSkills([
      { skill: 'algorithm', correct: true },
      { skill: 'algorithm', correct: false },
      { skill: 'algorithm', correct: false },
    ]);
    expect(s.algorithm).toBe(33);
    for (const id of SKILL_IDS) {
      expect(s[id]).toBeGreaterThanOrEqual(0);
      expect(s[id]).toBeLessThanOrEqual(100);
    }
  });

  it('bộ câu thử thách phủ đủ 6 kỹ năng và mỗi kỹ năng có ít nhất 1 câu', () => {
    const challenges = PLACEMENT_QUESTIONS.filter((q) => q.type === 'challenge');
    expect(challenges).toHaveLength(CHALLENGE_COUNT);
    const seen = new Set(challenges.map((q) => (q.type === 'challenge' ? q.skill : '')));
    for (const id of SKILL_IDS) expect(seen.has(id)).toBe(true);
  });
});

describe('toLogicLevel', () => {
  it.each([
    [0, 0],
    [2, 0],
    [3, 1],
    [5, 1],
    [6, 2],
    [8, 2],
  ])('đúng %i câu → mức %i', (correct, level) => {
    expect(toLogicLevel(correct)).toBe(level);
  });

  it('giá trị ngoài khoảng vẫn an toàn', () => {
    expect(toLogicLevel(-4)).toBe(0);
    expect(toLogicLevel(99)).toBe(2);
  });
});

describe('tierFor', () => {
  it.each([
    [0, 'Tập sự'],
    [3, 'Tập sự'],
    [4, 'Tập viên'],
    [6, 'Tập viên'],
    [7, 'Lập trình viên'],
    [8, 'Lập trình viên'],
  ] as const)('đúng %i câu → %s', (n, tier) => {
    expect(tierFor(n)).toBe(tier);
  });
});
