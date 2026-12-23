import test from "node:test";
import assert from "node:assert/strict";
import {
  computeSkills,
  recommend,
  splitSkills,
  tierFor,
  toLogicLevel,
  GRADE_GROUP_LABEL,
  PLACEMENT_PROGRAMS,
  SKILL_IDS,
} from "../src/utils/placement.ts";
import { PLACEMENT_QUESTIONS, CHALLENGE_COUNT, isChallenge } from "../src/data/placementChallenges.ts";
import { programs } from "../src/data/programs.ts";

const COLS = "ABCDEFGH";
const MOVES = { "↑": [0, 1], "↓": [0, -1], "→": [1, 0], "←": [-1, 0] };

test("bộ câu hỏi: 12 câu = 4 hồ sơ + 8 thử thách, id không trùng", () => {
  assert.equal(PLACEMENT_QUESTIONS.length, 12);
  assert.equal(CHALLENGE_COUNT, 8);
  const ids = PLACEMENT_QUESTIONS.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(
    PLACEMENT_QUESTIONS.slice(0, 4).map((q) => q.id),
    ["gradeGroup", "goal", "experience", "computer"],
  );
  assert.ok(PLACEMENT_QUESTIONS.slice(4).every(isChallenge));
});

test("mỗi thử thách có đúng 1 đáp án nằm trong lựa chọn, phủ đủ 6 kỹ năng", () => {
  const seen = new Set();
  for (const q of PLACEMENT_QUESTIONS.filter(isChallenge)) {
    const values = q.options.map((o) => o.value);
    assert.equal(new Set(values).size, values.length, q.id);
    assert.equal(values.filter((v) => v === q.correct).length, 1, q.id);
    assert.ok(q.title.length > 10 && q.title.length <= 120, q.id);
    seen.add(q.skill);
  }
  for (const id of SKILL_IDS) assert.ok(seen.has(id), `thiếu kỹ năng ${id}`);
});

test("đáp án thử thách robot khớp khi chạy mô phỏng lệnh trên lưới", () => {
  for (const q of PLACEMENT_QUESTIONS.filter(isChallenge)) {
    if (q.visual.kind !== "robot") continue;
    const { size, start, commands } = q.visual;
    let col = COLS.indexOf(start[0]);
    let row = Number(start.slice(1));
    for (const cmd of commands) {
      const [dc, dr] = MOVES[cmd];
      col += dc;
      row += dr;
      assert.ok(col >= 0 && col < size && row >= 1 && row <= size, `${q.id} ra khỏi lưới`);
    }
    assert.equal(`${COLS[col]}${row}`, q.correct);
  }
});

test("đáp án thử thách dãy số và biến là đúng phép tính", () => {
  const challenges = PLACEMENT_QUESTIONS.filter(isChallenge);
  const seq = challenges.find((q) => q.visual.kind === "numbers");
  const n = seq.visual.numbers;
  assert.equal(String(n.at(-1) * (n[1] / n[0])), seq.correct);
  const variable = challenges.find((q) => q.id === "c6-variable");
  assert.equal(variable.correct, "7");
});

test("nhãn khối lớp giữ đúng chuỗi cũ để lọc lớp và hồ sơ đăng ký", () => {
  assert.equal(GRADE_GROUP_LABEL.thcs, "THCS (Lớp 6 - 9)");
  assert.equal(GRADE_GROUP_LABEL.primary, "Tiểu học (Lớp 3 - 5)");
});

test("computeSkills: tỷ lệ làm tròn 0–100, bỏ qua tính là sai", () => {
  const s = computeSkills([
    { skill: "debug", correct: false },
    { skill: "debug", correct: true },
    { skill: "debug", correct: false },
    { skill: "loop", correct: true },
  ]);
  assert.equal(s.debug, 33);
  assert.equal(s.loop, 100);
  assert.equal(s.sequence, 0);
  const { strengths, gaps } = splitSkills(s);
  assert.deepEqual(strengths, ["loop"]);
  assert.ok(gaps.includes("debug") && gaps.includes("sequence"));
});

test("toLogicLevel và tierFor theo ngưỡng, an toàn với giá trị lạ", () => {
  const levels = [[0, 0], [2, 0], [3, 1], [5, 1], [6, 2], [8, 2], [-4, 0], [99, 2], [Number.NaN, 0]];
  for (const [n, lv] of levels) assert.equal(toLogicLevel(n), lv, `đúng ${n}`);
  const tiers = [[0, "Tập sự"], [3, "Tập sự"], [4, "Tập viên"], [6, "Tập viên"], [7, "Lập trình viên"], [8, "Lập trình viên"]];
  for (const [n, t] of tiers) assert.equal(tierFor(n), t, `đúng ${n}`);
});

test("recommend: mọi tổ hợp hồ sơ đều trả chương trình có thật trong danh mục", () => {
  const ids = new Set(programs.map((p) => p.id));
  for (const id of PLACEMENT_PROGRAMS) assert.ok(ids.has(id), `${id} không có trong programs`);
  for (const gradeGroup of ["primary", "thcs", "thpt", "adult"])
    for (const goal of ["cert", "build", "hsg", "ai"])
      for (const experience of ["none", "scratch", "python", "algorithm"])
        for (const computer of ["basic", "office", "fluent"])
          for (const logicCorrect of [0, 1, 2]) {
            const r = recommend({ gradeGroup, goal, experience, computer, logicCorrect });
            assert.ok(PLACEMENT_PROGRAMS.includes(r.program));
            assert.ok(r.reason.length > 20);
            if (r.program === "course-middle-school-roadmap") assert.match(r.startPoint, /^Học phần \d/);
          }
});

test("recommend: các tình huống tiêu biểu", () => {
  const base = { gradeGroup: "thcs", goal: "build", experience: "none", computer: "office", logicCorrect: 1 };
  assert.equal(recommend(base).startPoint, "Học phần 1 – Tư duy lập trình");
  assert.equal(recommend({ ...base, goal: "hsg", experience: "python" }).program, "hsg");
  assert.equal(recommend({ ...base, goal: "hsg", experience: "python", logicCorrect: 0 }).program, "course-middle-school-roadmap");
  assert.equal(recommend({ ...base, gradeGroup: "primary", goal: "cert" }).program, "course-ic3-spark");
  assert.equal(recommend({ ...base, gradeGroup: "thpt", goal: "ai" }).program, "course-applied-ai-pro");
  assert.equal(recommend({ ...base, gradeGroup: "adult", goal: "build", computer: "basic" }).program, "course-mos-mastery");
});
