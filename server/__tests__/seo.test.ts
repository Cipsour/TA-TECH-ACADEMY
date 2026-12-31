// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildSitemap, escapeHtml, injectPage, jsonForScript, registerSeo, renderHead } from '../seo';
import { library } from '../../src/content/ai/library';
import { scenes } from '../../src/content/ai/scenes';
import { DOCS, TRACKS } from '../../src/content/learn';
import { playableLessons } from '../../src/lib/practice';

const app = express();
let dist = '';

beforeAll(() => {
  dist = fs.mkdtempSync(path.join(os.tmpdir(), 'ta-seo-'));
  fs.copyFileSync('index.html', path.join(dist, 'index.html'));
  fs.writeFileSync(path.join(dist, 'app-ABCDEF12.js'), '1');
  fs.writeFileSync(path.join(dist, 'server.cjs'), 'bi mat');
  registerSeo(app, dist);
});
afterAll(() => fs.rmSync(dist, { recursive: true, force: true }));

const ldOf = (html: string) => JSON.parse(/<script type="application\/ld\+json" data-seo>(.*?)<\/script>/s.exec(html)![1]) as { '@graph': Record<string, unknown>[] };

describe('escape', () => {
  it('không cho thoát khỏi thuộc tính HTML hay thẻ script', () => {
    expect(escapeHtml(`"><img src=x onerror='1'>&`)).toBe('&quot;&gt;&lt;img src=x onerror=&#39;1&#39;&gt;&amp;');
    const s = jsonForScript({ a: '</script><script>alert(1)</script>\u2028' });
    expect(s).not.toMatch(/<|\u2028/);
    expect(JSON.parse(s)).toEqual({ a: '</script><script>alert(1)</script>\u2028' });
    expect(renderHead({ title: 'a"<b>', description: '', path: '/' }, [])).toContain('<title>a&quot;&lt;b&gt;</title>');
  });
  it('ký tự $ trong nội dung giữ nguyên', () => {
    expect(injectPage('<!--seo-head-->x<!--/seo-head--><div id="root"></div>', '$& $1', "$' $$")).toBe(`$& $1<div id="root">$' $$</div>`);
  });
});

describe('registerSeo', () => {
  it('trang chủ: nội dung có sẵn trong HTML', async () => {
    const res = await request(app).get('/').expect(200);
    expect(res.text).toContain('<link rel="canonical" href="https://www.tuananhtinhoc.info.vn/" />');
    expect(res.text.match(/<h1/g)).toHaveLength(1);
    expect(res.text.match(/<title>/g)).toHaveLength(1);
    expect(res.text).toContain('1.500.000đ');
    expect(JSON.stringify(ldOf(res.text))).not.toMatch(/aggregateRating|review/i);
  });

  it('mọi lộ trình và tài liệu: 200, đúng title/canonical, có nội dung, JSON-LD hợp lệ', async () => {
    for (const t of TRACKS) {
      const { text } = await request(app).get(`/lo-trinh/${t.slug}`).expect(200);
      expect(text, t.slug).toContain(`href="https://www.tuananhtinhoc.info.vn/lo-trinh/${t.slug}"`);
      expect(text, t.slug).toContain(escapeHtml(t.phases.at(-1)!.sessions.at(-1)!.title).replace(/&#39;/g, '&#x27;'));
      const course = ldOf(text)['@graph'].find((x) => x['@type'] === 'Course')!;
      expect(course.name).toBe(t.title);
      expect('offers' in course, t.slug).toBe(t.status === 'open');
    }
    for (const d of DOCS.filter((x) => fs.existsSync(`content/tai-lieu/${x.slug}.md`))) {
      const { text } = await request(app).get(`/tai-lieu/${d.slug}`).expect(200);
      expect(text, d.slug).toContain(`<meta property="og:title" content="${escapeHtml(d.title)} | TA Tech Academy" />`);
      expect(text, d.slug).toContain('class="prose-ta');
      expect(text.match(/<h1/g), d.slug).toHaveLength(1);
      expect(ldOf(text)['@graph'][0]).toMatchObject({ headline: d.title, isAccessibleForFree: true });
    }
  }, 60_000);

  it('48 bài Học cùng AI có đủ nội dung trong HTML; trang phụ huynh không cho lập chỉ mục', async () => {
    for (const l of library) {
      const { text } = await request(app).get(`/hoc-cung-ai/bai-${String(l.id).padStart(2, '0')}`).expect(200);
      expect(text.match(/<h1/g), `bài ${l.id}`).toHaveLength(1);
      expect(text).toContain(`/hoc-cung-ai/bai-${String(l.id).padStart(2, '0')}" />`);
      expect(text).toContain('Ngoài lớp học');
      expect(text).toContain(escapeHtml(scenes[l.id]!.frames.at(-1)!.text).replace(/&#39;/g, '&#x27;'));
    }
    expect((await request(app).get('/hoc-cung-ai').expect(200)).text).toContain('/hoc-cung-ai/bai-48');
    const parent = await request(app).get('/phu-huynh').expect(200);
    expect(parent.headers['x-robots-tag']).toBe('noindex');
    expect(parent.text).toContain('content="noindex"');
  }, 60_000);

  it('URL lạ → 404 nhưng vẫn trả app; file thiếu và API lạ không trả HTML', async () => {
    for (const p of ['/lo-trinh/khong-co', '/tai-lieu/khong-co', '/hoc-cung-ai/bai-49', '/abc']) {
      const res = await request(app).get(p).expect(404);
      expect(res.text).toContain('Không tìm thấy trang này');
      expect(res.text).toContain('content="noindex"');
      expect(res.text).toContain('id="root"');
    }
    expect((await request(app).get('/app-XXXXXXXX.js').expect(404)).text).not.toContain('<html');
    for (const p of ['/server.cjs', '/SERVER.cjs', '/server.cjs.map', '/server%2ecjs']) expect((await request(app).get(p).expect(404)).text, p).not.toContain('bi mat');
    expect((await request(app).get('/api/khong-co').expect(404)).body).toMatchObject({ success: false });
  });

  it('khu đăng nhập: noindex, không dựng nội dung', async () => {
    for (const p of ['/hoc-vien', '/quan-tri']) {
      const res = await request(app).get(p).expect(200);
      expect(res.headers['x-robots-tag']).toBe('noindex');
      expect(res.text).toContain('<div id="root"></div>');
    }
  });

  it('chuyển hướng dấu / cuối, không nhảy sang tên miền khác', async () => {
    expect((await request(app).get('/tai-lieu/?q=a').expect(301)).headers.location).toBe('/tai-lieu?q=a');
    expect((await request(app).get('//evil.com/').expect(301)).headers.location).toBe('/evil.com');
  });

  it('trang Học thử: mọi bài được dựng sẵn HTML, id lạ trả 404', async () => {
    const list = (await request(app).get('/hoc-thu').expect(200)).text;
    expect(list).toContain('<link rel="canonical" href="https://www.tuananhtinhoc.info.vn/hoc-thu" />');
    for (const l of playableLessons()) {
      expect(list).toContain(`/hoc-thu/${l.id}"`);
      const { text } = await request(app).get(`/hoc-thu/${l.id}`).expect(200);
      expect(text.match(/<h1/g), l.id).toHaveLength(1);
      expect(text).toContain(escapeHtml(l.title).replace(/&#39;/g, '&#x27;'));
    }
    await request(app).get('/hoc-thu/khong-co').expect(404);
  });

  it('trang game 2D có HTML dựng sẵn, case study chưa công bố thì noindex; link bản cũ chuyển 301', async () => {
    const course = (await request(app).get('/khoa-hoc/lap-trinh-game-2d').expect(200)).text;
    expect(course).toContain('<link rel="canonical" href="https://www.tuananhtinhoc.info.vn/khoa-hoc/lap-trinh-game-2d" />');
    expect(course.match(/<h1/g)).toHaveLength(1);
    expect(JSON.stringify(ldOf(course))).toContain('"Course"');
    const cs = (await request(app).get('/case-study/worse-and-worse').expect(200)).text;
    expect(cs).toContain('noindex');
    expect((await request(app).get('/admin').expect(301)).headers.location).toBe('/quan-tri');
    expect((await request(app).get('/kham-pha?try=python').expect(301)).headers.location).toBe('/hoc-thu/python');
  });

  it('trang Hướng nghiệp là trang thật, không còn chuyển hướng', async () => {
    const html = (await request(app).get('/huong-nghiep').expect(200)).text;
    expect(html).toContain('<link rel="canonical" href="https://www.tuananhtinhoc.info.vn/huong-nghiep" />');
    expect(html.match(/<h1/g)).toHaveLength(1);
    for (const name of ['Khoa học máy tính', 'Phát triển game', 'Kỹ thuật phần mềm', 'Khoa học dữ liệu']) expect(html).toContain(name);
  });

  it('trang Quyền riêng tư được dựng sẵn; trang đặt mật khẩu thì noindex', async () => {
    const html = (await request(app).get('/quyen-rieng-tu').expect(200)).text;
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain('Ai xem được');
    const reset = await request(app).get('/dat-lai-mat-khau').expect(200);
    expect(reset.headers['x-robots-tag']).toBe('noindex');
  });

  it('robots và sitemap', async () => {
    const robots = (await request(app).get('/robots.txt').expect(200)).text;
    for (const p of ['/hoc-vien', '/quan-tri', '/api']) expect(robots).toContain(`Disallow: ${p}`);
    const xml = (await request(app).get('/sitemap.xml').expect(200)).text;
    expect(xml).toBe(buildSitemap());
    expect(xml.match(/<url>/g)).toHaveLength(9 + TRACKS.length + DOCS.length + 48 + playableLessons().length);
    expect(xml).not.toMatch(/hoc-vien|quan-tri|phu-huynh/);
  });

  it('file có mã băm được cache lâu, HTML thì không', async () => {
    expect((await request(app).get('/app-ABCDEF12.js')).headers['cache-control']).toContain('immutable');
    expect((await request(app).get('/')).headers['cache-control']).toBe('no-cache');
  });
});
