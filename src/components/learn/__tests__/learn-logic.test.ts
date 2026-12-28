import { afterEach, describe, expect, it } from 'vitest';
import type { DocMeta } from '../../../content/learn/types';
import { PATHS, navigate, parseRoute } from '../../../lib/router';
import { tokenize } from '../highlight';
import { extractToc } from '../markdownParts';
import { buildDocQuery, filterDocs, normalizeVi, parseDocFilter } from '../search';

afterEach(() => window.history.replaceState(null, '', '/'));

describe('router', () => {
  it('nhận đúng từng trang, kể cả có dấu / cuối', () => {
    expect(parseRoute('/')).toEqual({ page: 'home' });
    expect(parseRoute(PATHS.tracks)).toEqual({ page: 'tracks' });
    expect(parseRoute(PATHS.track('python-co-ban'))).toEqual({ page: 'track', slug: 'python-co-ban' });
    expect(parseRoute('/tai-lieu/')).toEqual({ page: 'docs' });
    expect(parseRoute(PATHS.doc('vong-lap'))).toEqual({ page: 'doc', slug: 'vong-lap' });
    expect(parseRoute(PATHS.learnOnline)).toEqual({ page: 'learn-online' });
    expect(parseRoute(PATHS.student)).toEqual({ page: 'student' });
    expect(parseRoute(PATHS.staff)).toEqual({ page: 'staff' });
  });
  it('đường dẫn lạ hoặc slug sai dạng → không tìm thấy', () => {
    for (const p of ['/khong-co', '/lo-trinh/a/b', '/tai-lieu/..%2f..', '/tai-lieu/<script>', '/hoc-vien/x', `/tai-lieu/${'a'.repeat(81)}`]) expect(parseRoute(p), p).toEqual({ page: 'not-found' });
  });
  it('navigate đổi URL và phát sự kiện', () => {
    let fired = 0;
    const on = () => fired++;
    window.addEventListener('ta:navigate', on);
    navigate('/lo-trinh');
    window.removeEventListener('ta:navigate', on);
    expect(window.location.pathname).toBe('/lo-trinh');
    expect(fired).toBe(1);
  });
});

const doc = (over: Partial<DocMeta>): DocMeta => ({
  slug: 'x', title: 'Vòng lặp for trong Python', description: 'Lặp với range và duyệt danh sách.', group: 'python', kind: 'bai-hoc', level: 'Bắt đầu', readMinutes: 5, updated: '2026-12-23', trackSlugs: [], ...over,
});

describe('tìm tài liệu không phân biệt dấu', () => {
  const docs = [doc({ slug: 'a' }), doc({ slug: 'b', title: 'Đệ quy là gì', description: 'Hàm gọi lại chính nó.', level: 'Nâng cao' }), doc({ slug: 'c', title: 'Hàm Excel thường dùng', description: 'SUM, IF.', group: 'van-phong-chung-chi', kind: 'cheat-sheet', level: 'Cơ bản' })];
  const slugs = (q: string, group: DocMeta['group'] | null = null) => filterDocs(docs, { q, group, level: null }).map((d) => d.slug);

  it('chuẩn hóa: bỏ dấu, đ → d, gộp khoảng trắng, nhận cả chữ tổ hợp (NFD)', () => {
    expect(normalizeVi('  Đệ  QUY  ')).toBe('de quy');
    expect(normalizeVi('vòng lặp'.normalize('NFD'))).toBe('vong lap');
  });
  it('gõ có dấu, không dấu, đảo thứ tự từ đều ra', () => {
    expect(slugs('vong lap')).toEqual(['a']);
    expect(slugs('Vòng Lặp')).toEqual(['a']);
    expect(slugs('lap python')).toEqual(['a']);
    expect(slugs('de quy')).toEqual(['b']);
    expect(slugs('bang tra')).toEqual(['c']);
    expect(slugs('')).toEqual(['a', 'b', 'c']);
    expect(slugs('khong co gi')).toEqual([]);
    expect(slugs('ham', 'python')).toEqual(['b']);
  });
  it('bộ lọc ↔ query URL; giá trị lạ bị bỏ qua', () => {
    const f = { q: 'vòng lặp', group: 'python', level: 'co-ban' } as const;
    expect(parseDocFilter(buildDocQuery(f))).toEqual(f);
    expect(buildDocQuery({ q: ' ', group: null, level: null })).toBe('');
    expect(parseDocFilter('?nhom=toString&cap-do=xyz')).toEqual({ q: '', group: null, level: null });
  });
});

describe('extractToc', () => {
  it('lấy H2, bỏ dòng ## trong khối code, id không trùng', () => {
    const md = ['## Bài 1: `for`', '```python', '## chú thích', '```', '### Đáp án', '~~~', '```', '## trong ngã', '~~~', '## Bài 1: for', '## Đọc [thêm](/x)'].join('\n');
    expect(extractToc(md)).toEqual([
      { id: 'bai-1-for', text: 'Bài 1: for' },
      { id: 'bai-1-for-2', text: 'Bài 1: for' },
      { id: 'doc-them', text: 'Đọc thêm' },
    ]);
  });
});

describe('tokenize', () => {
  it('giữ nguyên văn bản gốc và nhận đúng loại', () => {
    const code = 'for i in range(3):  # lặp "3" lần\n    print("số", i)';
    const t = tokenize(code, 'python');
    expect(t.map((x) => x.text).join('')).toBe(code);
    expect(t.filter((x) => x.kind === 'com').map((x) => x.text)).toEqual(['# lặp "3" lần']);
    expect(t.filter((x) => x.kind === 'str').map((x) => x.text)).toEqual(['"số"']);
    expect(tokenize('a < b', 'xyz')).toEqual([{ text: 'a < b', kind: 'plain' }]);
  });
});
