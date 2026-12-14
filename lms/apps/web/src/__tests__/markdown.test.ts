import { describe, expect, it } from 'vitest';
import { renderMarkdown } from '../components/markdownRender';
import { fmtScore, fmtSize } from '../lib/format';

describe('renderMarkdown', () => {
  it('loại bỏ script, onerror, javascript: và iframe', () => {
    const html = renderMarkdown('# Chào\n<script>alert(1)</script>\n<img src=x onerror="alert(1)">\n[bấm](javascript:alert(1))\n<iframe src="https://evil.test"></iframe>');
    expect(html).toContain('<h1');
    expect(html).not.toMatch(/<script|onerror|href="?javascript:|<iframe/i);
  });
  it('link https mở tab mới an toàn', () => {
    const html = renderMarkdown('[web](https://example.com)');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('noopener');
  });
});

describe('format', () => {
  it('điểm và dung lượng', () => {
    expect(fmtScore(null, 'TEN')).toBe('—');
    expect(fmtScore(1, 'PASS_FAIL')).toBe('Đạt');
    expect(fmtScore(7.75, 'TEN')).toBe('7.75');
    expect(fmtSize(2 * 1048576)).toBe('2.0 MB');
    expect(fmtSize(10)).toBe('1 KB');
  });
});
