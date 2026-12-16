import { describe, expect, it } from 'vitest';
import { currentMilestone, formatDate, lastUpdated, parseLocalDate, progressPercent, sortJournal } from '../progress';

const m = (status: 'chua-bat-dau' | 'dang-lam' | 'hoan-thanh') => ({ status });

describe('progressPercent', () => {
  it('0 mốc → 0, không chia cho 0', () => expect(progressPercent([])).toBe(0));
  it('tất cả xong → 100', () => expect(progressPercent([m('hoan-thanh'), m('hoan-thanh')])).toBe(100));
  it('một phần, làm tròn xuống: 1/3 → 33', () => expect(progressPercent([m('hoan-thanh'), m('dang-lam'), m('chua-bat-dau')])).toBe(33));
  it('không mốc nào xong → 0', () => expect(progressPercent([m('dang-lam'), m('chua-bat-dau')])).toBe(0));
});

describe('currentMilestone', () => {
  it('ưu tiên mốc đang làm', () => {
    const list = [{ id: 'a', ...m('hoan-thanh') }, { id: 'b', ...m('chua-bat-dau') }, { id: 'c', ...m('dang-lam') }];
    expect(currentMilestone(list)?.id).toBe('c');
  });
  it('không có mốc đang làm → mốc chưa bắt đầu đầu tiên; xong hết → null', () => {
    expect(currentMilestone([{ id: 'a', ...m('hoan-thanh') }, { id: 'b', ...m('chua-bat-dau') }])?.id).toBe('b');
    expect(currentMilestone([m('hoan-thanh')])).toBeNull();
  });
});

describe('ngày', () => {
  it('parse theo giờ địa phương và định dạng dd/MM/yyyy', () => {
    const d = parseLocalDate('2026-12-05');
    expect(d && [d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 11, 5]);
    expect(formatDate('2026-12-05')).toBe('05/12/2026');
  });
  it('ngày không tồn tại hoặc sai dạng → rỗng', () => {
    expect(formatDate('2026-02-31')).toBe('');
    expect(formatDate('15/12/2026')).toBe('');
  });
  it('nhật ký sắp mới nhất lên đầu, không sửa mảng gốc; rỗng → null', () => {
    const src = [{ date: '2026-12-15' }, { date: '2027-01-10' }, { date: '2026-12-20' }];
    expect(sortJournal(src).map((e) => e.date)).toEqual(['2027-01-10', '2026-12-20', '2026-12-15']);
    expect(src[0].date).toBe('2026-12-15');
    expect(lastUpdated(src)).toBe('2027-01-10');
    expect(lastUpdated([])).toBeNull();
  });
});
