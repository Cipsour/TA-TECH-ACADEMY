import { describe, expect, it } from 'vitest';
import { normalizeVnPhone } from '../validate';
import { validateLead } from '../leadSchema';
import { abbreviateName } from '../names';

describe('normalizeVnPhone', () => {
  it.each([
    ['0901315275', '0901315275'],
    ['0901 315 275', '0901315275'],
    ['0901.315.275', '0901315275'],
    ['0901-315-275', '0901315275'],
    ['(090) 1315275', '0901315275'],
    ['+84 901 315 275', '0901315275'],
    ['84901315275', '0901315275'],
    ['0351234567', '0351234567'],
    ['0561234567', '0561234567'],
    ['0781234567', '0781234567'],
    ['0861234567', '0861234567'],
  ])('chấp nhận %s', (input, expected) => {
    expect(normalizeVnPhone(input)).toBe(expected);
  });

  it.each([
    ['', 'rỗng'],
    ['   ', 'chỉ khoảng trắng'],
    ['09013', 'quá ngắn'],
    ['090131527500', 'quá dài'],
    ['0123456789', 'đầu số 01 cũ'],
    ['0241234567', 'số bàn 02x'],
    ['1901315275', 'không bắt đầu bằng 0'],
    ['09o1315275', 'có chữ'],
    ['+1 901 315 2750', 'mã nước khác'],
  ])('từ chối %s (%s)', (input) => {
    expect(normalizeVnPhone(input)).toBeNull();
  });
});

describe('validateLead', () => {
  const valid = { name: 'Trần Thị Hoa', phone: '0901315275', grade: 'Lớp 7' as const, desiredCourse: 'MOS' };

  it('hợp lệ: trim tên, chuẩn hóa SĐT, giữ dấu tiếng Việt', () => {
    const r = validateLead({ ...valid, name: '  Nguyễn Thị Ánh Tuyết  ', phone: '+84 901.315.275' });
    expect(r).toEqual({ ok: true, data: { ...valid, name: 'Nguyễn Thị Ánh Tuyết', phone: '0901315275' } });
  });

  it('báo đủ 3 lỗi khi để trống', () => {
    const r = validateLead({ name: '', phone: '', grade: '' as never, desiredCourse: 'MOS' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(['grade', 'name', 'phone']);
  });

  it('tên 1 ký tự hoặc chỉ khoảng trắng là lỗi', () => {
    for (const name of ['A', '     ']) {
      const r = validateLead({ ...valid, name });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errors.name).toMatch(/họ tên/i);
    }
  });

  it('tên quá 60 ký tự là lỗi', () => {
    const r = validateLead({ ...valid, name: 'A'.repeat(61) });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.name).toMatch(/60/);
  });

  it('SĐT sai có thông báo tiếng Việt kèm ví dụ', () => {
    const r = validateLead({ ...valid, phone: '12345' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.phone).toMatch(/10 số/);
  });

  it('khối lớp ngoài danh sách là lỗi', () => {
    const r = validateLead({ ...valid, grade: 'Lớp 13' as never });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.grade).toBe('Chọn khối lớp.');
  });

  it('khóa học rỗng là lỗi', () => {
    expect(validateLead({ ...valid, desiredCourse: '  ' }).ok).toBe(false);
  });
});

describe('abbreviateName', () => {
  it.each([
    ['Nguyễn Văn Minh', 'Minh N.'],
    ['  Lê   Ngọc Bảo An ', 'An L.'],
    ['đặng thu hà', 'hà Đ.'],
    ['Minh', 'Minh'],
    ['', 'Học viên'],
    ['   ', 'Học viên'],
  ])('%s → %s', (input, expected) => {
    expect(abbreviateName(input)).toBe(expected);
  });
});
