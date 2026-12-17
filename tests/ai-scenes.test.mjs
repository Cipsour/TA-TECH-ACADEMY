import { test } from 'node:test';
import assert from 'node:assert/strict';
import { library } from '../src/data/aiLibrary.ts';
import { scenes, sceneIds, SCENE_FRAME_MIN, SCENE_FRAME_MAX } from '../src/data/aiScenes.ts';

test('Animation và phần Ngoài lớp học của từng bài đủ dữ liệu', () => {
  const ids = sceneIds();
  assert.ok(ids.length > 0);
  const titles = new Set();
  for (const id of ids) {
    assert.ok(library.some(l => l.id === id), 'Bài ' + id + ' không có trong mục lục');
    const scene = scenes[id];
    assert.ok(scene.title.trim(), 'Bài ' + id + ' thiếu tên minh họa');
    titles.add(scene.title);
    assert.ok(scene.frames.length >= SCENE_FRAME_MIN && scene.frames.length <= SCENE_FRAME_MAX, 'Bài ' + id + ' cần 3–5 khung');
    for (const frame of scene.frames) {
      assert.ok(frame.icon.trim() && frame.text.trim(), 'Bài ' + id + ' có khung trống');
      assert.ok(frame.text.length <= 140, 'Bài ' + id + ' có khung quá dài cho điện thoại');
      if (frame.who) assert.ok(['em', 'ai'].includes(frame.who));
      if (frame.tone) assert.ok(['warn', 'ok'].includes(frame.tone));
    }
    assert.equal(scene.frames.at(-1).tone, 'ok', 'Bài ' + id + ' nên kết bằng cách làm đúng');
    for (const key of ['situation', 'people', 'challenge']) {
      assert.ok(scene.realWorld[key].trim().length >= 40, 'Bài ' + id + ' thiếu ' + key);
    }
  }
  assert.equal(titles.size, ids.length, 'Tên minh họa bị trùng');
});

test('Đủ 48/48 bài có animation và phần Ngoài lớp học', () => {
  assert.deepEqual(sceneIds(), library.map(l => l.id));
  assert.equal(sceneIds().length, 48);
});
