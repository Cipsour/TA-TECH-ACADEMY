import { describe, expect, it } from 'vitest';
import { parseStoredLine, percent, summarizeTrialEvents, trialEventSchema, type StoredTrialEvent } from '../trialStats';

const NOW = Date.parse('2026-12-25T12:00:00Z');
const day = (n: number) => new Date(NOW - n * 86_400_000).toISOString();
const ev = (s: string, l: string, g: StoredTrialEvent['g'], daysAgo = 0): StoredTrialEvent => ({ t: day(daysAgo), s: `sess${s}aaaa`, l, g });

describe('thống kê học thử', () => {
  it('chỉ nhận mã phiên, bài có thật và bước hợp lệ', () => {
    expect(trialEventSchema.safeParse({ sessionId: 'abcd1234', lessonId: 'python', stage: 'open' }).success).toBe(true);
    expect(trialEventSchema.safeParse({ sessionId: 'abc', lessonId: 'python', stage: 'open' }).success).toBe(false);
    expect(trialEventSchema.safeParse({ sessionId: 'abcd1234', lessonId: 'khong-co', stage: 'open' }).success).toBe(false);
    expect(trialEventSchema.safeParse({ sessionId: 'abcd1234', lessonId: '__proto__', stage: 'open' }).success).toBe(false);
    expect(trialEventSchema.safeParse({ sessionId: 'abcd1234', lessonId: 'python', stage: 'hack' }).success).toBe(false);
    expect(trialEventSchema.safeParse({ sessionId: 'abcd1234', lessonId: 'python', stage: 'open', name: 'An' })).toMatchObject({ data: { sessionId: 'abcd1234', lessonId: 'python', stage: 'open' } });
  });

  it('dòng hỏng trong file thì bỏ qua', () => {
    expect(parseStoredLine('{"t":"2026-12-25T00:00:00Z","s":"abcd1234","l":"python","g":"run"}')).not.toBeNull();
    for (const bad of ['{', '[]', '{"t":"x","s":"abcd1234","l":"python","g":"run"}', '{"t":"2026-12-25T00:00:00Z","s":"abcd1234","l":"python","g":"bad"}']) {
      expect(parseStoredLine(bad), bad).toBeNull();
    }
  });

  it('đếm phiên khác nhau, trùng thì tính 1, lọc theo khoảng ngày', () => {
    const events = [
      ev('1', 'python', 'open'), ev('1', 'python', 'open'), ev('1', 'python', 'run'), ev('1', 'python', 'complete'),
      ev('2', 'python', 'open'), ev('2', 'phithuyen', 'open'), ev('2', 'phithuyen', 'lead'),
      ev('3', 'python', 'open', 40),
    ];
    const s30 = summarizeTrialEvents(events, '30', NOW);
    expect(s30.sessions).toBe(2);
    expect(s30.totals).toEqual({ open: 2, run: 1, complete: 1, view_track: 0, lead: 1 });
    expect(s30.lessons.map((l) => [l.lessonId, l.open, l.complete])).toEqual([['python', 2, 1], ['phithuyen', 1, 0]]);
    const all = summarizeTrialEvents(events, 'all', NOW);
    expect(all.sessions).toBe(3);
    expect(all.lessons[0]?.open).toBe(3);
    expect(summarizeTrialEvents([], '7', NOW)).toMatchObject({ sessions: 0, lessons: [] });
  });

  it('tỉ lệ phần trăm', () => {
    expect(percent(1, 3)).toBe('33%');
    expect(percent(0, 0)).toBe('–');
  });
});
