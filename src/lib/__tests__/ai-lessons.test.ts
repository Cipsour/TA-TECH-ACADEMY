import { describe, expect, it } from 'vitest';
import { cases } from '../../content/ai/cases';
import { lessons } from '../../content/ai/lessons';
import { chapterOf, chapters, lessonBySlug, library, searchLessons } from '../../content/ai/library';
import { SCENE_FRAME_MAX, SCENE_FRAME_MIN, sceneIds, scenes } from '../../content/ai/scenes';
import { sources } from '../../content/ai/sources';
import { AI_GUIDES } from '../../data/aiGuides';
import { PATHS, aiLessonSlug, parseRoute } from '../router';

describe('48 bài Học cùng AI', () => {
  it('đủ nội dung, đáp án, nguồn và minh họa cho từng bài', () => {
    expect(library.map((l) => l.id)).toEqual(Array.from({ length: 48 }, (_, i) => i + 1));
    expect(new Set(library.map((l) => l.title)).size).toBe(48);
    expect(cases).toHaveLength(48);
    expect(sceneIds()).toEqual(library.map((l) => l.id));
    for (const { id } of library) {
      const a = lessons[id]!;
      expect(chapters[chapterOf(id)], `bài ${id}`).toBeTruthy();
      for (const k of ['story', 'prompt', 'check', 'question', 'reason', 'exercise', 'solution', 'output'] as const) expect(a[k].trim(), `bài ${id} ${k}`).not.toBe('');
      expect(new Set(a.choices).size).toBe(3);
      expect(a.choices[a.answer]).toBeTruthy();
      expect(a.sources.length).toBeGreaterThan(0);
      for (const k of a.sources) expect(sources[k][1], `bài ${id} ${k}`).toMatch(/^https:\/\//);
      expect(cases[id - 1]!.lines[cases[id - 1]!.wrong]).toBeTruthy();
      const { frames } = scenes[id]!;
      expect(frames.length).toBeGreaterThanOrEqual(SCENE_FRAME_MIN);
      expect(frames.length).toBeLessThanOrEqual(SCENE_FRAME_MAX);
      expect(new Set(frames.map((f) => f.text)).size, `bài ${id}: khung trùng chữ`).toBe(frames.length);
      expect(frames.at(-1)!.tone).toBe('ok');
    }
  });
  it('tìm không dấu, lọc trình độ và chủ đề', () => {
    expect(searchLessons('MUON SACH', '', '').some((l) => l.id === 17)).toBe(true);
    expect(searchLessons('', 'SV', '6').map((l) => l.id)).toEqual([43, 45, 47]);
    expect(searchLessons('khong-co-bai-nay', '', '')).toEqual([]);
  });
  it('đường dẫn và liên kết từ hướng dẫn nhanh đều có thật', () => {
    for (const l of library) {
      expect(parseRoute(PATHS.aiLesson(l.id))).toEqual({ page: 'ai-lesson', slug: aiLessonSlug(l.id) });
      expect(lessonBySlug(aiLessonSlug(l.id))).toBe(l);
    }
    for (const s of ['bai-49', 'bai-1', 'bai-00']) expect(lessonBySlug(s)).toBeUndefined();
    for (const id of AI_GUIDES.flatMap((g) => g.related)) expect(library.some((l) => l.id === id)).toBe(true);
  });
});
