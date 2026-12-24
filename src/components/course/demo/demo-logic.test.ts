import { describe, expect, it } from 'vitest';
import { MAP_COLS, MAP_ROWS, START, WALLS, stepPlayer } from './WalkDemo';
import { applyChoice, START_STATS, CHOICES } from './StatBarsDemo';
import { DIALOGUE_LINES, visibleChars } from './DialogueDemo';
import { darkness, sunPosition } from './DayCycleDemo';

describe('stepPlayer (va chạm bản đồ)', () => {
  it('đi vào ô trống thì đổi vị trí', () => {
    expect(stepPlayer(START, 'down')).toEqual({ pos: { x: 2, y: 3 }, blocked: false });
  });

  it('đụng giường thì đứng yên', () => {
    // giường ở (3,2): từ (2,2) đi phải bị chặn
    expect(stepPlayer(START, 'right')).toEqual({ pos: START, blocked: true });
    // giường ở (3,2): từ (3,1) đi xuống bị chặn
    expect(stepPlayer({ x: 3, y: 1 }, 'down')).toEqual({ pos: { x: 3, y: 1 }, blocked: true });
  });

  it('không ra khỏi viền phòng', () => {
    expect(stepPlayer({ x: 1, y: 1 }, 'left')).toEqual({ pos: { x: 1, y: 1 }, blocked: true });
    expect(stepPlayer({ x: MAP_COLS - 2, y: 1 }, 'right')).toEqual({ pos: { x: MAP_COLS - 2, y: 1 }, blocked: true });
    expect(stepPlayer({ x: 1, y: MAP_ROWS - 2 }, 'down')).toEqual({ pos: { x: 1, y: MAP_ROWS - 2 }, blocked: true });
  });

  it('mọi ô tường đều bị chặn khi đi từ ô bên cạnh', () => {
    for (const key of WALLS) {
      const [x, y] = key.split(',').map(Number) as [number, number];
      if (x > 0 && !WALLS.has(`${x - 1},${y}`)) {
        expect(stepPlayer({ x: x - 1, y }, 'right').blocked).toBe(true);
      }
    }
  });
});

describe('applyChoice (clampi 0–100)', () => {
  it('cộng delta bình thường', () => {
    expect(applyChoice(START_STATS, CHOICES[0].delta)).toEqual({ energy: 30, trust: 70, money: 50 });
  });

  it('kẹp ở 0 và 100, không âm và không vượt', () => {
    const low = applyChoice({ energy: 5, trust: 50, money: 10 }, { energy: -20, trust: 0, money: -25 });
    expect(low).toEqual({ energy: 0, trust: 50, money: 0 });
    const high = applyChoice({ energy: 90, trust: 95, money: 50 }, { energy: 25, trust: 20, money: 0 });
    expect(high).toEqual({ energy: 100, trust: 100, money: 50 });
  });
});

describe('visibleChars (hiệu ứng gõ chữ)', () => {
  const text = DIALOGUE_LINES[0].text;
  it('bắt đầu bằng 0 ký tự và không vượt độ dài', () => {
    expect(visibleChars(text, 0)).toBe(0);
    expect(visibleChars(text, 1_000_000)).toBe(text.length);
  });

  it('tăng đều theo thời gian với tốc độ mặc định 40 ký tự/giây', () => {
    expect(visibleChars('abcdefghij', 250)).toBe(10);
    expect(visibleChars('abcdefghij', 125)).toBe(5);
  });
});

describe('darkness & sunPosition (vòng ngày)', () => {
  it('ban ngày sáng, nửa đêm tối nhất', () => {
    expect(darkness(12)).toBe(0);
    expect(darkness(0)).toBe(0.75);
    expect(darkness(24)).toBe(0.75);
    expect(darkness(-1)).toBe(0.75);
  });

  it('mặt trời chỉ hiện từ 6h đến 18h và đỉnh cung ở giữa trưa', () => {
    expect(sunPosition(5)).toBeNull();
    expect(sunPosition(19)).toBeNull();
    const noon = sunPosition(12);
    const dawn = sunPosition(6);
    expect(noon).not.toBeNull();
    expect(noon!.y).toBeLessThan(dawn!.y);
  });
});
