import { describe, expect, it } from 'vitest';
import { parseCsv, parseDob, validateStudentTable } from '../studentImport';

const NOW = new Date('2026-12-14T00:00:00Z');

describe('parseCsv', () => {
  it('BOM, dấu ";", ô trong ngoặc kép, CRLF', () => {
    const text = '﻿Họ tên;Ngày sinh\r\n"Nguyễn; Văn ""Bé"" An";05/03/2013\r\n\r\nTrần Thị Mai;\r\n';
    expect(parseCsv(text)).toEqual([
      ['Họ tên', 'Ngày sinh'],
      ['Nguyễn; Văn "Bé" An', '05/03/2013'],
      ['Trần Thị Mai', '']
    ]);
  });
  it('dấu "," và dòng cuối không xuống dòng', () => {
    expect(parseCsv('Họ tên,Ghi chú\nAn,8A3')).toEqual([['Họ tên', 'Ghi chú'], ['An', '8A3']]);
  });
});

describe('parseDob', () => {
  it('các định dạng hợp lệ', () => {
    expect(parseDob('5/3/2013', NOW)).toBe('2013-03-05');
    expect(parseDob('05-03-2013', NOW)).toBe('2013-03-05');
    expect(parseDob('2013-03-05', NOW)).toBe('2013-03-05');
  });
  it('từ chối ngày sai hoặc tuổi vô lý', () => {
    expect(parseDob('31/02/2013', NOW)).toBeNull();
    expect(parseDob('01/01/2025', NOW)).toBeNull();
    expect(parseDob('hôm qua', NOW)).toBeNull();
  });
});

describe('validateStudentTable', () => {
  it('đọc dòng hợp lệ và báo lỗi theo số dòng Excel', () => {
    const table = [
      ['HỌ VÀ TÊN', 'Ngày sinh', 'Lớp'],
      ['nguyễn văn an', '05/03/2013', '8A3'],
      ['', '01/01/2013', ''],
      ['Trần Thị Mai', '32/01/2013', ''],
      ['Nguyễn Văn An', '05/03/2013', ''],
      ['Nguyễn Văn An', '', '']
    ];
    const r = validateStudentTable(table, NOW);
    expect(r.rows).toEqual([
      { line: 2, fullName: 'Nguyễn Văn An', dob: '2013-03-05', note: '8A3' },
      { line: 6, fullName: 'Nguyễn Văn An', dob: null, note: null }
    ]);
    expect(r.errors.map((e) => e.line)).toEqual([3, 4, 5]);
    expect(r.errors[2]?.message).toMatch(/Trùng với dòng 2/);
  });
  it('thiếu cột họ tên, file trống, quá dài, quá nhiều dòng', () => {
    expect(validateStudentTable([['Tuổi']], NOW).errors[0]?.message).toMatch(/Họ tên/);
    expect(validateStudentTable([], NOW).errors[0]?.message).toMatch(/trống/);
    expect(validateStudentTable([['Họ tên'], ['A'.repeat(101)]], NOW).errors[0]?.message).toMatch(/100/);
    const big = [['Họ tên'], ...Array.from({ length: 501 }, (_, i) => [`HS ${i}`])];
    expect(validateStudentTable(big, NOW).errors[0]?.message).toMatch(/500/);
  });
});
