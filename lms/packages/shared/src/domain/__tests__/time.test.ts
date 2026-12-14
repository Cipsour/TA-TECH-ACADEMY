import { describe, expect, it } from 'vitest';
import { dayOffset, formatVnDateTime, parseVnLocalDateTime, shiftByDays, toVnLocalInput } from '../time';

describe('giờ Việt Nam', () => {
  it('21:00 VN = 14:00 UTC', () => {
    expect(parseVnLocalDateTime('2027-01-15T21:00')?.toISOString()).toBe('2027-01-15T14:00:00.000Z');
  });
  it('00:30 VN rơi vào ngày hôm trước theo UTC', () => {
    expect(parseVnLocalDateTime('2027-01-01 00:30')?.toISOString()).toBe('2026-12-31T17:30:00.000Z');
  });
  it('từ chối ngày không tồn tại và sai định dạng', () => {
    expect(parseVnLocalDateTime('2027-02-30T10:00')).toBeNull();
    expect(parseVnLocalDateTime('2027-13-01T10:00')).toBeNull();
    expect(parseVnLocalDateTime('2027-01-01T24:00')).toBeNull();
    expect(parseVnLocalDateTime('15/01/2027 21:00')).toBeNull();
  });
  it('định dạng hai chiều', () => {
    const d = new Date('2027-01-15T14:00:00Z');
    expect(toVnLocalInput(d)).toBe('2027-01-15T21:00');
    expect(formatVnDateTime(d)).toBe('21:00 · 15/01/2027');
  });
  it('nhân bản khóa: dời theo số ngày lệch, giữ giờ', () => {
    const oldStart = parseVnLocalDateTime('2026-09-05T08:00')!;
    const newStart = parseVnLocalDateTime('2027-02-22T19:00')!;
    const offset = dayOffset(oldStart, newStart);
    expect(offset).toBe(170);
    const oldDue = parseVnLocalDateTime('2026-09-12T21:00')!;
    expect(toVnLocalInput(shiftByDays(oldDue, offset))).toBe('2027-03-01T21:00');
  });
});

import { isPublished } from '../time';
describe('isPublished', () => {
  const at = new Date('2027-01-10T00:00:00Z');
  it('nháp, lên lịch, đã mở', () => {
    expect(isPublished('DRAFT', null, at)).toBe(false);
    expect(isPublished('DRAFT', new Date('2020-01-01'), at)).toBe(false);
    expect(isPublished('PUBLISHED', null, at)).toBe(true);
    expect(isPublished('SCHEDULED', new Date('2027-01-10T00:00:01Z'), at)).toBe(false);
    expect(isPublished('SCHEDULED', at, at)).toBe(true);
    expect(isPublished('SCHEDULED', null, at)).toBe(false);
  });
});
