import { test } from "node:test";
import assert from "node:assert/strict";
import { runPython, runPythonTests } from "../src/utils/pythonRunner.ts";
import { INTERACTIVE_LESSONS } from "../src/data/interactiveLessons.ts";
import { generateQrMatrix } from "../src/utils/qrMatrix.ts";
import { CLASS_POLICIES, INSTRUCTOR_PROFILE, PARENT_EXPERIENCES } from "../src/data/trustData.ts";

test("PythonRunner: bài Đoán số (3, 7, 9) chấm đúng lời giải và phát hiện thiếu nhánh", () => {
  const lesson = INTERACTIVE_LESSONS.python;
  assert.equal(lesson.kind, "python");

  // Starter code chỉ có nhánh if guess < secret -> chỉ đạt test 1 (3), trượt test 2 (7) và test 3 (9)
  const starterResults = runPythonTests(lesson.starterCode, lesson.tests);
  assert.equal(starterResults[0].passed, true);
  assert.equal(starterResults[1].passed, false);
  assert.equal(starterResults[2].passed, false);

  // Solution code đạt đủ 3/3 test
  const solutionResults = runPythonTests(lesson.solutionCode, lesson.tests);
  assert.equal(solutionResults.filter((r) => r.passed).length, 3);
});

test("PythonRunner: bài HSG Tìm số lớn nhất phát hiện bẫy dãy toàn số âm", () => {
  const lesson = INTERACTIVE_LESSONS.vnoj;
  assert.equal(lesson.kind, "python");

  // Starter code gán best = 0 -> Test 2 ([-8, -2, -5]) bị sai thành 0
  const starterResults = runPythonTests(lesson.starterCode, lesson.tests, lesson.presetVarsPerTest);
  assert.equal(starterResults[0].passed, true);
  assert.equal(starterResults[1].passed, false);
  assert.equal(starterResults[1].actualOutput, "0");
  assert.equal(starterResults[2].passed, true);

  // Solution code gán best = arr[0] -> đạt 3/3
  const solutionResults = runPythonTests(lesson.solutionCode, lesson.tests, lesson.presetVarsPerTest);
  assert.equal(solutionResults.filter((r) => r.passed).length, 3);
});

test("PythonRunner: báo lỗi tiếng Việt rõ ràng khi thiếu dấu hai chấm, sai thụt lề, chia 0 hoặc lặp vô hạn", () => {
  const missingColon = runPython('x = 5\nif x > 3\n    print("ok")');
  assert.equal(missingColon.ok, false);
  assert.match(missingColon.error || "", /dấu hai chấm/i);

  const badIndent = runPython('x = 5\nif x > 3:\nprint("ok")');
  assert.equal(badIndent.ok, false);
  assert.match(badIndent.error || "", /thụt lề/i);

  const divZero = runPython("print(10 / 0)");
  assert.equal(divZero.ok, false);
  assert.match(divZero.error || "", /chia cho 0/i);

  const infiniteLoop = runPython("x = 1\nwhile x > 0:\n    x += 1");
  assert.equal(infiniteLoop.ok, false);
  assert.match(infiniteLoop.error || "", /vòng lặp|giới hạn/i);
});

test("PythonRunner: hỗ trợ def/return, import math, dict, slicing và list methods", () => {
  const fnCode = [
    "import math",
    "def fib(n):",
    "    if n <= 1:",
    "        return n",
    "    return fib(n - 1) + fib(n - 2)",
    "nums = [5, 1, 9]",
    "nums.append(3)",
    "nums.sort()",
    "d = {'uoc': math.gcd(24, 36), 'can': math.isqrt(20)}",
    "print(fib(6), nums[1:3], d['uoc'], d['can'])",
  ].join("\n");
  const res = runPython(fnCode);
  assert.equal(res.ok, true, res.error);
  assert.deepEqual(res.stdout, ["8 [3, 5] 12 4"]);

  const deepRecursion = runPython("def loop(n):\n    return loop(n + 1)\nloop(1)");
  assert.equal(deepRecursion.ok, false);
  assert.match(deepRecursion.error || "", /đệ quy quá sâu/i);
});

test("InteractiveLessons: 12 bài tương tác đầy đủ cấu trúc và bài Excel có sản phẩm mẫu XML", () => {
  const expectedIds = [
    "python",
    "timduong",
    "vnoj",
    "hsg",
    "ioi",
    "excel",
    "word",
    "powerpoint",
    "spark",
    "gs6",
    "scratch",
    "dulieu",
  ];
  for (const id of expectedIds) {
    assert.ok(INTERACTIVE_LESSONS[id], `Thiếu bài tương tác ${id}`);
  }
  const excel = INTERACTIVE_LESSONS.excel;
  assert.equal(excel.kind, "mos-excel");
  assert.match(excel.sampleExcelXml, /=SUM\(R\[-3\]C:R\[-1\]C\)/);
});

test("QrMatrix: tạo mã QR hợp lệ cho URL học thử và Test đầu vào, đủ 3 finder pattern và dark module", () => {
  for (const url of [
    "https://tuananhtinhoc.info.vn/kham-pha?try=python",
    "https://tuananhtinhoc.info.vn/test-dau-vao",
  ]) {
    const grid = generateQrMatrix(url);
    const n = grid.length;
    assert.ok(n >= 21 && (n - 17) % 4 === 0, `Kích thước QR phải là 17 + 4*v, nhận ${n}`);
    assert.equal(grid[0].length, n);
    // 3 góc finder pattern 7x7 (viền ngoài đen, tâm 3x3 đen)
    for (const [top, left] of [[0, 0], [0, n - 7], [n - 7, 0]]) {
      assert.equal(grid[top][left], true);
      assert.equal(grid[top + 3][left + 3], true);
      assert.equal(grid[top + 1][left + 1], false);
    }
    // Dark module bắt buộc ở (n - 8, 8)
    assert.equal(grid[n - 8][8], true);
  }
  assert.ok(INSTRUCTOR_PROFILE.credentials.length >= 4);
  assert.ok(CLASS_POLICIES.length >= 4);
  assert.ok(PARENT_EXPERIENCES.length >= 3);
});
