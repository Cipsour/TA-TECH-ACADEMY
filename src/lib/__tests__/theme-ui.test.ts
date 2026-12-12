import { afterEach, describe, expect, it } from 'vitest';
import { applyTheme, nextTheme, parseTheme, persistTheme, readStoredTheme, THEME_COLOR, THEME_STORAGE_KEY } from '../theme';
import { splitHighlight } from '../../components/ui/Mark';
import { OFFERINGS, arrangingOfferings, formatDayMonth, formatMillions, upcomingSchedule } from '../../data/offerings';
import { TEACHER } from '../../data/teacher';

const memStorage = (init: Record<string, string> = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), map: m };
};
const throwing = {
  getItem: () => {
    throw new Error('SecurityError');
  },
  setItem: () => {
    throw new Error('QuotaExceeded');
  },
};

describe('theme', () => {
  afterEach(() => {
    delete document.documentElement.dataset.theme;
  });

  it('parseTheme chỉ nhận light/dark', () => {
    expect(parseTheme('dark')).toBe('dark');
    expect(parseTheme('light')).toBe('light');
    for (const bad of ['Dark', '', null, undefined, 1, 'auto']) expect(parseTheme(bad)).toBeNull();
  });

  it('mặc định là nền sáng – kể cả khi chưa lưu, giá trị rác, hoặc storage bị chặn', () => {
    expect(readStoredTheme(memStorage())).toBe('light');
    expect(readStoredTheme(memStorage({ [THEME_STORAGE_KEY]: 'purple' }))).toBe('light');
    expect(readStoredTheme(throwing)).toBe('light');
    expect(readStoredTheme(null)).toBe('light');
    expect(readStoredTheme(memStorage({ [THEME_STORAGE_KEY]: 'dark' }))).toBe('dark');
  });

  it('persistTheme lưu đúng key; storage lỗi thì không văng lỗi', () => {
    const s = memStorage();
    persistTheme('dark', s);
    expect(s.map.get(THEME_STORAGE_KEY)).toBe('dark');
    expect(() => persistTheme('dark', throwing)).not.toThrow();
  });

  it('applyTheme đặt data-theme và màu thanh trình duyệt', () => {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
    applyTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(meta.content).toBe(THEME_COLOR.dark);
    applyTheme('light');
    expect(meta.content).toBe(THEME_COLOR.light);
    meta.remove();
    expect(() => applyTheme('dark')).not.toThrow(); // thiếu thẻ meta vẫn chạy
  });

  it('nextTheme đảo qua lại', () => {
    expect(nextTheme('light')).toBe('dark');
    expect(nextTheme('dark')).toBe('light');
  });
});

describe('splitHighlight – tô nổi 1 cụm', () => {
  it('tách đúng 3 phần', () => {
    expect(splitHighlight('Con học Tin học đúng lộ trình.', 'đúng lộ trình')).toEqual(['Con học Tin học ', 'đúng lộ trình', '.']);
  });
  it('cụm ở đầu/cuối câu', () => {
    expect(splitHighlight('3 bước, nhanh', '3 bước')).toEqual(['', '3 bước', ', nhanh']);
    expect(splitHighlight('Các lớp sắp mở', 'sắp mở')).toEqual(['Các lớp ', 'sắp mở', '']);
  });
  it('không có cụm hoặc cụm không khớp → null (hiện chữ thường)', () => {
    expect(splitHighlight('Tiêu đề')).toBeNull();
    expect(splitHighlight('Tiêu đề', '')).toBeNull();
    expect(splitHighlight('Tiêu đề', 'không có')).toBeNull();
  });
  it('chỉ tô lần xuất hiện đầu tiên', () => {
    expect(splitHighlight('học và học', 'học')).toEqual(['', 'học', ' và học']);
  });
});

describe('định dạng số & lịch', () => {
  it('formatMillions', () => {
    expect(formatMillions(1_500_000)).toBe('1,5 triệu');
    expect(formatMillions(2_000_000)).toBe('2 triệu');
    expect(formatMillions(2_400_000)).toBe('2,4 triệu');
    expect(formatMillions(900_000)).toBe('900 nghìn');
    expect(formatMillions(12_000_000)).toBe('12 triệu');
    expect(formatMillions(-1)).toBe('');
    expect(formatMillions(Number.NaN)).toBe('');
  });

  it('formatDayMonth', () => {
    expect(formatDayMonth('2026-12-26')).toBe('26/12');
    expect(formatDayMonth('2027-01-02')).toBe('02/01');
  });

  it('upcomingSchedule: chỉ đợt sắp tới, sớm nhất trước', () => {
    const rows = upcomingSchedule(OFFERINGS, '2026-12-11');
    expect(rows.map((r) => r.intake.startDate)).toEqual(['2026-12-18', '2026-12-26', '2027-01-02', '2027-01-04', '2027-01-05']);
    expect(upcomingSchedule(OFFERINGS, '2026-12-26').map((r) => r.intake.startDate)).toEqual(['2027-01-02', '2027-01-04', '2027-01-05']); // đúng ngày khai giảng → không còn nhận
    expect(upcomingSchedule(OFFERINGS, '2027-06-01')).toEqual([]);
    expect(upcomingSchedule([], '2026-12-11')).toEqual([]);
  });

  it('arrangingOfferings: khóa đã qua ngày khai giảng', () => {
    expect(arrangingOfferings(OFFERINGS, '2026-12-11')).toEqual([]);
    expect(arrangingOfferings(OFFERINGS, '2026-12-20').map((o) => o.shortName)).toEqual(['HSG Tin học']);
  });
});

describe('số liệu về thầy', () => {
  it('ít nhưng có, không có con số chưa chứng minh', () => {
    expect(TEACHER.facts.length).toBeGreaterThanOrEqual(2);
    expect(TEACHER.facts.length).toBeLessThanOrEqual(4);
    for (const f of TEACHER.facts) {
      expect(f.value).not.toMatch(/\d+\s*\+|%/); // không "900+", "100%"
      expect(f.label.length).toBeGreaterThan(10);
    }
  });
});
