import { describe, expect, it } from 'vitest';
import { parseHash } from '../route';
import { DOCS } from '../../data/docs';

describe('parseHash', () => {
  it('hash rỗng hoặc section thường → trang chủ', () => {
    expect(parseHash('')).toEqual({ page: 'home' });
    expect(parseHash('#khoa-hoc')).toEqual({ page: 'home' });
  });
  it('#/tai-lieu → danh sách', () => {
    expect(parseHash('#/tai-lieu')).toEqual({ page: 'docs' });
  });
  it('#/tai-lieu/slug → bài viết', () => {
    expect(parseHash('#/tai-lieu/abc-1')).toEqual({ page: 'doc', slug: 'abc-1' });
  });
  it('slug sai định dạng → về danh sách', () => {
    expect(parseHash('#/tai-lieu/A B')).toEqual({ page: 'docs' });
    expect(parseHash('#/tai-lieu/a/b')).toEqual({ page: 'docs' });
  });
  it('slug của mọi bài hợp lệ và không trùng', () => {
    const slugs = DOCS.map((d) => d.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    slugs.forEach((s) => expect(parseHash(`#/tai-lieu/${s}`)).toEqual({ page: 'doc', slug: s }));
  });
});
