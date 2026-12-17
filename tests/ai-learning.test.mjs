import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AI_PATH, library, chapters, chapterOf, searchLessons, lessonPath } from '../src/data/aiLibrary.ts';
import { lessons } from '../src/data/aiLessons.ts';
import { sources } from '../src/data/aiSources.ts';
import { INTERACTIVE_LESSONS } from '../src/data/interactiveLessons.ts';
import { pageMeta, routeSlug, indexableRoutes } from '../src/routes.ts';

test('Học cùng AI có đủ 48 bài, lời giải, đáp án, nguồn và liên kết thực hành', () => {
  assert.equal(library.length, 48);
  assert.equal(Object.keys(lessons).length, 48);
  assert.equal(new Set(library.map(l => l.title)).size, 48);
  assert.equal(chapters.length, 6);
  for (const [i, l] of library.entries()) {
    assert.equal(l.id, i + 1);
    assert.ok(chapters[chapterOf(l.id)]);
    const a = lessons[l.id];
    for (const key of ['story','prompt','check','question','reason','exercise','solution','output']) {
      assert.ok(a[key].trim(), 'Bài ' + l.id + ' thiếu ' + key);
    }
    assert.equal(new Set(a.choices).size, 3);
    assert.ok(a.choices[a.answer]);
    assert.ok(a.sources.length);
    for (const key of a.sources) assert.equal(new URL(sources[key][1]).protocol, 'https:');
    if (a.related) assert.ok(INTERACTIVE_LESSONS[a.related], a.related);
  }
  assert.equal(new Set(Object.values(lessons).map(l => l.question)).size, 48);
});

test('Mục lục tìm được tiếng Việt không dấu và kết hợp chủ đề với trình độ', () => {
  assert.ok(searchLessons('MUON SACH', '', '').some(item => item.id === 17));
  assert.deepEqual(searchLessons('', 'SV', '6').map(l => l.id), [43, 45, 47]);
  assert.deepEqual(searchLessons('khong-co-bai-nay', '', ''), []);
  assert.equal(searchLessons('', '', '').length, 48);
});

test('Từng bài có URL và tiêu đề riêng, trang cũ vẫn dùng route ban đầu', () => {
  const paths = new Set(indexableRoutes().map(r => r.path));
  assert.ok(paths.has('/' + AI_PATH));
  for (const l of library) {
    const path = lessonPath(l.id);
    assert.ok(paths.has(path));
    assert.equal(routeSlug(path + '/'), path.slice(1));
    assert.ok(pageMeta(routeSlug(path)).title.startsWith(l.title));
  }
  assert.equal(routeSlug('/kham-pha/hoc-cung-ai/bai-99'), AI_PATH);
  assert.equal(routeSlug('/kham-pha'), 'kham-pha');
  assert.equal(routeSlug('/admin/abc'), 'admin');
  assert.equal(routeSlug('/'), 'home');
});
