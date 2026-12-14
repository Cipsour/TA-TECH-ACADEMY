import { describe, expect, it } from 'vitest';
import { checkSubmission, countLateDays, defaultCloseAt, dueUrgency, isValidWindow } from '../deadline';
import { parseVnLocalDateTime } from '../time';

const vn = (s: string) => {
  const d = parseVnLocalDateTime(s);
  if (!d) throw new Error(`bad date ${s}`);
  return d;
};

describe('countLateDays', () => {
  const due = vn('2027-01-15T21:00');
  it('đúng hạn hoặc sớm = 0', () => {
    expect(countLateDays(vn('2027-01-15T20:59'), due)).toBe(0);
    expect(countLateDays(due, due)).toBe(0);
  });
  it('muộn 1 ms = 1 ngày, muộn 24h + 1 phút = 2 ngày', () => {
    expect(countLateDays(new Date(due.getTime() + 1), due)).toBe(1);
    expect(countLateDays(vn('2027-01-16T21:00'), due)).toBe(1);
    expect(countLateDays(vn('2027-01-16T21:01'), due)).toBe(2);
  });
});

describe('checkSubmission', () => {
  const window = {
    openAt: vn('2027-01-10T08:00'),
    dueAt: vn('2027-01-15T23:59'),
    closeAt: vn('2027-01-22T23:59')
  };
  it('kịch bản nghiệm thu SRS: nộp 23:59:59 khi hạn 23:59 → Muộn', () => {
    const r = checkSubmission(vn('2027-01-15T23:59:59'), window, 'ACCEPT_FLAG');
    expect(r).toEqual({ ok: true, isLate: true, lateDays: 1 });
  });
  it('nộp 23:58:59 → đúng hạn', () => {
    expect(checkSubmission(vn('2027-01-15T23:58:59'), window, 'ACCEPT_FLAG')).toEqual({ ok: true, isLate: false, lateDays: 0 });
  });
  it('chưa mở', () => {
    expect(checkSubmission(vn('2027-01-09T08:00'), window, 'ACCEPT_FLAG')).toEqual({ ok: false, reason: 'NOT_OPEN' });
  });
  it('không nhận muộn', () => {
    expect(checkSubmission(vn('2027-01-16T00:00'), window, 'REJECT')).toEqual({ ok: false, reason: 'LATE_REJECTED' });
  });
  it('đã đóng', () => {
    expect(checkSubmission(vn('2027-01-23T00:00'), window, 'PENALTY')).toEqual({ ok: false, reason: 'CLOSED' });
  });
  it('gia hạn riêng cho 1 HS', () => {
    const ext = { dueAt: vn('2027-01-18T21:00'), closeAt: vn('2027-01-25T21:00') };
    expect(checkSubmission(vn('2027-01-17T10:00'), window, 'REJECT', ext)).toEqual({ ok: true, isLate: false, lateDays: 0 });
  });
});

describe('mốc thời gian', () => {
  const due = vn('2027-01-15T21:00');
  it('closeAt mặc định', () => {
    expect(defaultCloseAt(due, 'REJECT').getTime()).toBe(due.getTime());
    expect(defaultCloseAt(due, 'PENALTY').getTime() - due.getTime()).toBe(7 * 86400000);
  });
  it('kiểm tra thứ tự', () => {
    expect(isValidWindow({ openAt: due, dueAt: due, closeAt: due })).toBe(true);
    expect(isValidWindow({ openAt: due, dueAt: vn('2027-01-14T21:00'), closeAt: due })).toBe(false);
  });
  it('mức khẩn', () => {
    expect(dueUrgency(vn('2027-01-15T22:00'), due)).toBe('OVERDUE');
    expect(dueUrgency(vn('2027-01-15T10:00'), due)).toBe('URGENT');
    expect(dueUrgency(vn('2027-01-13T10:00'), due)).toBe('NORMAL');
  });
});
