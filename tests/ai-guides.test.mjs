import test from "node:test";
import assert from "node:assert/strict";
import { AI_GUIDES, GUIDE_FILTERS, filterGuides } from "../src/data/aiGuides.ts";
import { library } from "../src/data/aiLibrary.ts";

test("6 hướng dẫn: id duy nhất, đủ bước, prompt và kiểm chứng", () => {
  assert.equal(AI_GUIDES.length, 6);
  assert.equal(new Set(AI_GUIDES.map((g) => g.id)).size, AI_GUIDES.length);
  assert.equal(new Set(AI_GUIDES.map((g) => g.title)).size, AI_GUIDES.length);
  for (const g of AI_GUIDES) {
    assert.match(g.id, /^[a-z0-9-]+$/, g.id);
    assert.ok(g.steps.length >= 3, g.id);
    assert.ok(g.verify.length >= 1, g.id);
    assert.ok(g.prompt.length > 30, g.id);
    assert.ok(g.thinkFirst.endsWith("?"), g.id);
    assert.ok(g.minutes >= 3 && g.minutes <= 15, g.id);
    assert.ok(g.audience.length >= 1, g.id);
  }
});

test("mỗi hướng dẫn nối tới bài có thật trong thư viện 48 bài", () => {
  const ids = new Set(library.map((l) => l.id));
  for (const g of AI_GUIDES) {
    assert.ok(g.related.length >= 1, g.id);
    assert.equal(new Set(g.related).size, g.related.length, g.id);
    for (const id of g.related) assert.ok(ids.has(id), `${g.id}: bài ${id} không tồn tại`);
  }
});

test("lọc theo đối tượng", () => {
  assert.equal(filterGuides(AI_GUIDES, "Tất cả").length, AI_GUIDES.length);
  for (const f of GUIDE_FILTERS.slice(1)) {
    const list = filterGuides(AI_GUIDES, f);
    assert.ok(list.length > 0, f);
    assert.ok(list.every((g) => g.audience.includes(f)), f);
  }
});
