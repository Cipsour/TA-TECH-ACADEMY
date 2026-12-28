import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LessonDemo } from '../../components/home/ai/LessonDemo';
import { LESSON_DEMOS } from '../../data/ai/demos';
import { AI_LESSONS } from '../../data/ai/lessons';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('animation trong bài học', () => {
  let host: HTMLDivElement;
  let root: Root;
  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it('mỗi animation gắn với một bài có thật', () => {
    const ids = AI_LESSONS.map((l) => l.id);
    for (const id of Object.keys(LESSON_DEMOS)) expect(ids).toContain(id);
  });

  it.each(Object.entries(LESSON_DEMOS))('%s: bấm Tiếp tới hết, rồi lùi được', (_id, demo) => {
    act(() => root.render(<LessonDemo demo={demo} />));
    const btn = (name: string) => [...host.querySelectorAll('button')].find((b) => b.textContent?.trim() === name);
    const n = demo.captions.length;
    for (let i = 1; i < n; i++) act(() => btn('Tiếp')?.click());
    expect(host.textContent).toContain(`Bước ${n}/${n}.`);
    expect(host.textContent).toContain(demo.captions[n - 1]);
    expect(btn('Tiếp')?.disabled).toBe(true);
    act(() => btn('Lùi')?.click());
    expect(host.textContent).toContain(`Bước ${n - 1}/${n}.`);
  });
});
