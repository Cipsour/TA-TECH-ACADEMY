import { describe, expect, it } from 'vitest';
import {
  baseUsername,
  CODE_ALPHABET,
  generateAccessCode,
  generateJoinCode,
  generateReceiptCode,
  generateTempPassword,
  normalizeCode,
  normalizeFullName,
  removeVietnameseTones,
  uniqueUsername
} from '../identity';

describe('tên và username', () => {
  it('bỏ dấu, đ → d', () => {
    expect(removeVietnameseTones('Nguyễn Văn Đạt')).toBe('Nguyen Van Dat');
  });
  it('chuẩn hoá họ tên', () => {
    expect(normalizeFullName('  nguyễn   văn AN ')).toBe('Nguyễn Văn An');
    expect(normalizeFullName('   ')).toBe('');
  });
  it('username gốc Q-14', () => {
    expect(baseUsername('Nguyễn Văn An')).toBe('an.nv');
    expect(baseUsername('Lê Thị Ngọc Bích')).toBe('bich.ltn');
    expect(baseUsername('Đỗ Đức Đạt')).toBe('dat.dd');
    expect(baseUsername('An')).toBe('an');
    expect(baseUsername('123 !!')).toBe('');
  });
  it('thêm số khi trùng, kể cả trong cùng lần import', () => {
    const taken = new Set(['an.nv']);
    expect(uniqueUsername('an.nv', taken)).toBe('an.nv2');
    expect(uniqueUsername('an.nv', taken)).toBe('an.nv3');
    expect(uniqueUsername('', taken)).toBe('hocsinh');
  });
});

describe('mã ngẫu nhiên', () => {
  it('mã lớp 6 ký tự trong bảng chữ an toàn', () => {
    for (let i = 0; i < 200; i += 1) {
      const code = generateJoinCode();
      expect(code).toMatch(/^[A-Z2-9]{6}$/);
      expect([...code].every((c) => CODE_ALPHABET.includes(c))).toBe(true);
    }
    expect(generateAccessCode()).toHaveLength(6);
  });
  it('mã biên nhận và mật khẩu tạm', () => {
    expect(generateReceiptCode()).toMatch(/^TA-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    const pw = generateTempPassword();
    expect(pw.value).toMatch(/^[a-z2-9]{8}$/);
    expect(pw.value).not.toMatch(/[01ilo]/);
    expect(pw.printable).toBe(`${pw.value.slice(0, 4)}-${pw.value.slice(4)}`);
  });
  it('mã không bị trùng dễ dàng', () => {
    const set = new Set(Array.from({ length: 1000 }, generateJoinCode));
    expect(set.size).toBeGreaterThan(995);
  });
  it('chuẩn hoá mã người dùng gõ', () => {
    expect(normalizeCode(' k7m-pq3 ')).toBe('K7MPQ3');
  });
});
