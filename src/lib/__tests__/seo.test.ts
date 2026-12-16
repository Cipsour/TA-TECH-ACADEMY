import { describe, expect, it } from 'vitest';
import { applyPageMeta, buildSitemap, getPageMeta, matchRoute, safeJson } from '../seo';

const HTML = `<html><head><title>Trang chủ</title>
<meta name="description" content="cũ" />
<meta property="og:title" content="cũ" /></head><body><div id="root"></div></body></html>`;

describe('SEO route', () => {
  it('nhận đúng 2 route, bỏ qua dấu / cuối và query', () => {
    expect(matchRoute('/khoa-hoc/lap-trinh-game-2d')).toBe('game-course');
    expect(matchRoute('/khoa-hoc/lap-trinh-game-2d/')).toBe('game-course');
    expect(matchRoute('/case-study/worse-and-worse?preview=1')).toBe('case-study');
    expect(matchRoute('/')).toBeNull();
    expect(matchRoute('/khoa-hoc')).toBeNull();
  });
  it('meta description ≤ 160 ký tự', () => {
    expect(getPageMeta('game-course').description.length).toBeLessThanOrEqual(160);
    expect(getPageMeta('case-study').description.length).toBeLessThanOrEqual(160);
  });
  it('trang khóa học có JSON-LD Course và FAQPage', () => {
    const types = getPageMeta('game-course').jsonLd.map((j) => j['@type']);
    expect(types).toEqual(['Course', 'FAQPage']);
  });
  it('case study chưa published: noindex, không JSON-LD, không vào sitemap', () => {
    const m = getPageMeta('case-study');
    expect(m.indexable).toBe(false);
    expect(m.jsonLd).toEqual([]);
    expect(buildSitemap()).not.toContain('case-study');
    expect(buildSitemap()).toContain('/khoa-hoc/lap-trinh-game-2d');
  });
});

describe('applyPageMeta', () => {
  it('thay title/meta cũ, thêm canonical, giữ đúng 1 title, chèn nội dung chữ vào #root', () => {
    const out = applyPageMeta(HTML, getPageMeta('game-course'));
    expect(out.match(/<title>/g)).toHaveLength(1);
    expect(out).toContain('<link data-seo="1" rel="canonical" href="https://www.tuananhtinhoc.info.vn/khoa-hoc/lap-trinh-game-2d"');
    expect(out).not.toContain('content="cũ"');
    expect(out).toMatch(/<div id="root"><h1>Con tự làm game/);
    expect(out).toContain('https://zalo.me/0901315275');
  });
  it('JSON-LD không thể thoát khỏi thẻ script', () => {
    expect(safeJson({ a: '</script><script>alert(1)' })).not.toContain('</script>');
  });
});
