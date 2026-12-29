import { describe, expect, it } from 'vitest';
import { legacyRedirect } from '../legacyRedirects';

describe('đường dẫn bản cũ (vps-live) → v2', () => {
  it('chuyển các trang cũ sang trang tương ứng', () => {
    expect(legacyRedirect('/admin')).toBe('/quan-tri');
    expect(legacyRedirect('/lms')).toBe('/hoc-vien');
    expect(legacyRedirect('/luyen-thi')).toBe('/lo-trinh/hsg-tin-hoc');
    expect(legacyRedirect('/lop-dang-mo')).toBe('/#lich-khai-giang');
    expect(legacyRedirect('/test-dau-vao')).toBe('/?test=trang_cu');
    expect(legacyRedirect('/kham-pha/')).toBe('/hoc-thu');
  });
  it('/kham-pha?try=<bài> mở thẳng bài học thử nếu bài có thật', () => {
    expect(legacyRedirect('/kham-pha', '?try=python')).toBe('/hoc-thu/python');
    expect(legacyRedirect('/kham-pha', '?try=khong-co')).toBe('/hoc-thu');
  });
  it('không đụng trang v2 và trang game 2D', () => {
    for (const p of ['/', '/hoc-thu', '/huong-nghiep', '/khoa-hoc/lap-trinh-game-2d', '/case-study/worse-and-worse', '/quan-tri', '/toString', '/__proto__']) {
      expect(legacyRedirect(p), p).toBeNull();
    }
  });
});
