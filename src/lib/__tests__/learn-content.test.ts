import { describe, expect, it } from 'vitest';
import { DOCS, TRACKS } from '../../content/learn';
import { OFFERINGS } from '../../data/offerings';

const files = Object.keys(import.meta.glob('/content/tai-lieu/*.md')).map((p) => p.split('/').pop()!.replace('.md', ''));

describe('Lộ trình và tài liệu', () => {
  it('slug không trùng và đúng dạng', () => {
    for (const list of [TRACKS.map((t) => t.slug), DOCS.map((d) => d.slug)]) {
      expect(new Set(list).size).toBe(list.length);
      for (const s of list) expect(s).toMatch(/^[a-z0-9-]{1,80}$/);
    }
  });
  it('mỗi tài liệu có đúng 1 file markdown và ngược lại', () => {
    expect([...files].sort()).toEqual(DOCS.map((d) => d.slug).sort());
  });
  it('số buổi liên tục và khớp tổng', () => {
    for (const t of TRACKS) {
      const ns = t.phases.flatMap((p) => p.sessions.map((s) => s.n));
      expect(ns, t.slug).toEqual(Array.from({ length: t.totalSessions }, (_, i) => i + 1));
    }
  });
  it('liên kết chéo giữa lộ trình và tài liệu đều tồn tại', () => {
    const docs = new Set(DOCS.map((d) => d.slug));
    const tracks = new Set(TRACKS.map((t) => t.slug));
    for (const t of TRACKS) for (const s of t.phases.flatMap((p) => p.sessions)) for (const d of s.docSlugs ?? []) expect(docs.has(d), `${t.slug} → ${d}`).toBe(true);
    for (const d of DOCS) for (const s of d.trackSlugs) expect(tracks.has(s), `${d.slug} → ${s}`).toBe(true);
  });
  it("lộ trình 'open' khớp số buổi và thời lượng trong OFFERINGS", () => {
    for (const t of TRACKS.filter((x) => x.status === 'open')) {
      const o = OFFERINGS.find((x) => x.courseId === t.courseId);
      expect(o, t.slug).toBeDefined();
      expect(t.totalSessions, t.slug).toBe(o!.totalSessions);
      expect(t.sessionMinutes, t.slug).toBe(o!.sessionMinutes);
    }
  });
  it('mô tả SEO dài 110–165 ký tự', () => {
    for (const x of [...TRACKS, ...DOCS]) {
      expect(x.description.length, x.slug).toBeGreaterThanOrEqual(110);
      expect(x.description.length, x.slug).toBeLessThanOrEqual(165);
    }
  });
});
