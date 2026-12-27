import assert from 'node:assert/strict';
import { test } from 'node:test';
import { trials } from '../src/data/aiTrials.ts';
import { lessons } from '../src/data/aiLessons.ts';

test('Mỗi bài ngoài 16 mô hình riêng có hai cách thử với kết quả và giải thích khác nhau', () => {
  const custom = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 17, 18, 23, 30, 48];
  assert.deepEqual(Object.keys(trials), Object.keys(lessons).filter(id => !custom.includes(Number(id))));
  for (const [id, { task, paths }] of Object.entries(trials)) {
    assert.ok(task.trim(), id);
    assert.equal(paths.length, 2, id);
    for (const index of [0, 1, 2]) {
      const values = paths.map(path => path[index].trim());
      assert.ok(values.every(Boolean), id);
      assert.notEqual(...values, id);
    }
  }
});
