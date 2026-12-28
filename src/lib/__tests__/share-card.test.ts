import { describe, expect, it } from 'vitest';
import { generateQrMatrix } from '../qrMatrix';
import { formatIssueDate, imageFilename, NAME_MAX, sanitizeName, shareUrl, wrapLines } from '../shareCard';

describe('mã QR', () => {
  it.each([
    'https://www.tuananhtinhoc.info.vn/hoc-thu/python',
    'https://www.tuananhtinhoc.info.vn/?test=qr',
    'https://www.tuananhtinhoc.info.vn/' + 'x'.repeat(90),
  ])('đúng cấu trúc chuẩn: %s', (url) => {
    const g = generateQrMatrix(url);
    const n = g.length;
    expect(n >= 21 && (n - 17) % 4 === 0).toBe(true);
    expect(g.every((row) => row.length === n)).toBe(true);
    for (const [top, left] of [[0, 0], [0, n - 7], [n - 7, 0]] as const) {
      expect(g[top]![left]).toBe(true);
      expect(g[top + 3]![left + 3]).toBe(true);
      expect(g[top + 1]![left + 1]).toBe(false);
    }
    expect(g[n - 8]![8]).toBe(true);
    // đường timing xen kẽ ở hàng 6
    for (let c = 8; c < n - 8; c++) expect(g[6]![c]).toBe(c % 2 === 0);
  });

  it('cùng nội dung cho cùng ma trận; quá 134 byte thì báo lỗi', () => {
    expect(generateQrMatrix('abc')).toEqual(generateQrMatrix('abc'));
    expect(() => generateQrMatrix('x'.repeat(135))).toThrow(/quá dài/);
  });
});

describe('thẻ kết quả', () => {
  it('làm sạch tên', () => {
    expect(sanitizeName('  Minh   Quân ')).toBe('Minh Quân');
    expect(sanitizeName('A\u200b\u0000B\nC')).toBe('AB C');
    expect(sanitizeName('Nguye\u0302\u0303n')).toBe('Nguyễn');
    expect([...sanitizeName('ễ'.repeat(60))]).toHaveLength(NAME_MAX);
    expect(sanitizeName('   ')).toBe('');
  });

  it('link QR luôn trong site và đủ ngắn', () => {
    expect(shareUrl('/hoc-thu/python')).toBe('https://www.tuananhtinhoc.info.vn/hoc-thu/python');
    expect(shareUrl('/?test=qr')).toBe('https://www.tuananhtinhoc.info.vn/?test=qr');
    expect(shareUrl('https://evil.com')).toBe('https://www.tuananhtinhoc.info.vn/');
    expect(shareUrl('//evil.com')).toBe('https://www.tuananhtinhoc.info.vn/');
    expect(shareUrl('/<script>')).toBe('https://www.tuananhtinhoc.info.vn/');
    expect(shareUrl('/' + 'a'.repeat(200))).toBe('https://www.tuananhtinhoc.info.vn/');
  });

  it('tên tệp không dấu, an toàn', () => {
    expect(imageFilename('card', 'python')).toBe('ta-tech-ket-qua-python.png');
    expect(imageFilename('certificate', 'Cụm HSG & Đồ thị')).toBe('ta-tech-chung-nhan-cum-hsg-do-thi.png');
    expect(imageFilename('card', '../../etc')).toBe('ta-tech-ket-qua-etc.png');
    expect(imageFilename('card', '')).toBe('ta-tech-ket-qua-bai.png');
  });

  it('ngày cấp theo giờ Việt Nam', () => {
    expect(formatIssueDate(new Date('2026-12-24T18:30:00Z'))).toBe('25/12/2026');
  });

  it('ngắt dòng theo bề rộng, thêm … khi quá số dòng hoặc từ quá dài', () => {
    const m = (s: string) => s.length; // 1 ký tự = 1 đơn vị
    expect(wrapLines(m, 'một hai ba bốn', 7, 3)).toEqual(['một hai', 'ba bốn']);
    expect(wrapLines(m, 'một hai ba bốn năm sáu bảy', 7, 2)).toEqual(['một hai', 'ba bốn…']);
    expect(wrapLines(m, 'abcdefghijklmnop', 6, 1)).toEqual(['abcde…']);
    expect(wrapLines(m, '   ', 6, 2)).toEqual([]);
  });
});
