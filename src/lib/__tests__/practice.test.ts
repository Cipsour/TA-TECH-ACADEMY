import { describe, expect, it } from 'vitest';
import { INTERACTIVE_LESSONS, INTERACTIVE_LESSON_LIST, LESSON_CLUSTERS } from '../../content/practice/lessons';
import { TRACKS } from '../../content/learn';
import { playableClusters, playableLessons, practiceLessonById } from '../practice';
import { parsePracticeProgress } from '../practiceProgress';
import { countCorrect, evaluateExcel, initialBinaryState, initialLaneGame, isCorrectNumber, laneGameReducer, parseIntegerAnswer, parseMoney, pickBinary, quizComplete, stableShuffle } from '../practiceLogic';
import { normalizeOutput, runPython, runPythonTests } from '../pythonRunner';
import { parseRoute, PATHS } from '../router';
import { splitInputs } from '../../components/practice/PythonPlayer';

const lesson = (id: string) => {
  const l = INTERACTIVE_LESSONS[id];
  if (l?.kind !== 'python') throw new Error(`${id} không phải bài Python`);
  return l;
};

describe('pythonRunner', () => {
  it('bài Đoán số: code khung chỉ đạt test 1, lời giải đạt 3/3', () => {
    const l = lesson('python');
    expect(runPythonTests(l.starterCode, l.tests).map((r) => r.passed)).toEqual([true, false, false]);
    expect(runPythonTests(l.solutionCode, l.tests).every((r) => r.passed)).toBe(true);
  });

  it('bài Tìm số lớn nhất: bắt được bẫy dãy toàn số âm', () => {
    const l = lesson('vnoj');
    const starter = runPythonTests(l.starterCode, l.tests, l.presetVarsPerTest);
    expect(starter.map((r) => r.passed)).toEqual([true, false, true]);
    expect(starter[1]?.actualOutput).toBe('0');
    expect(runPythonTests(l.solutionCode, l.tests, l.presetVarsPerTest).every((r) => r.passed)).toBe(true);
  });

  it.each([
    ['x = 5\nif x > 3\n    print("ok")', /dấu hai chấm/i],
    ['x = 5\nif x > 3:\nprint("ok")', /thụt lề/i],
    ['print(10 / 0)', /chia cho 0/i],
    ['x = 1\nwhile x > 0:\n    x += 1', /vòng lặp|giới hạn/i],
    ['def loop(n):\n    return loop(n + 1)\nloop(1)', /đệ quy quá sâu/i],
  ])('báo lỗi tiếng Việt: %s', (code, pattern) => {
    const r = runPython(code);
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(pattern);
  });

  it('hỗ trợ def/return, import math, dict, slicing, list method', () => {
    const code = [
      'import math',
      'def fib(n):',
      '    if n <= 1:',
      '        return n',
      '    return fib(n - 1) + fib(n - 2)',
      'nums = [5, 1, 9]',
      'nums.append(3)',
      'nums.sort()',
      "d = {'uoc': math.gcd(24, 36), 'can': math.isqrt(20)}",
      "print(fib(6), nums[1:3], d['uoc'], d['can'])",
    ].join('\n');
    const r = runPython(code);
    expect(r.error).toBeUndefined();
    expect(r.stdout).toEqual(['8 [3, 5] 12 4']);
  });

  it('thiếu input thì báo lỗi, không treo', () => {
    const r = runPython('a = input()\nb = input()\nprint(a + b)', { inputs: ['1'] });
    expect(r.ok).toBe(false);
  });

  it('không chạy được mã JavaScript hay truy cập đối tượng trình duyệt', () => {
    expect(runPython('print(globalThis)').ok).toBe(false);
    expect(runPython('__import__("os")').ok).toBe(false);
  });

  it('chuẩn hóa đầu ra: bỏ khoảng trắng cuối dòng và dòng trống cuối', () => {
    expect(normalizeOutput('a  \r\nb\n\n')).toBe(normalizeOutput('a\nb'));
  });
});

describe('bài học thử', () => {
  it('13 bài gốc, id khớp key, lộ trình gợi ý có thật', () => {
    expect(INTERACTIVE_LESSON_LIST).toHaveLength(13);
    const slugs = new Set(TRACKS.map((t) => t.slug));
    for (const [key, l] of Object.entries(INTERACTIVE_LESSONS)) {
      expect(l.id).toBe(key);
      expect(l.id).toMatch(/^[a-z0-9-]{1,80}$/);
      expect(slugs.has(l.trackSlug), `${l.id} → ${l.trackSlug}`).toBe(true);
      if (l.nextLessonId) expect(INTERACTIVE_LESSONS[l.nextLessonId], `${l.id} → ${l.nextLessonId}`).toBeDefined();
    }
    for (const c of LESSON_CLUSTERS) {
      expect(slugs.has(c.trackSlug)).toBe(true);
      for (const id of c.lessonIds) expect(INTERACTIVE_LESSONS[id], `${c.id} → ${id}`).toBeDefined();
    }
  });

  it('mở đủ 13/13 bài; id lạ thì không có', () => {
    expect(playableLessons().map((l) => l.id)).toEqual(INTERACTIVE_LESSON_LIST.map((l) => l.id));
    expect(practiceLessonById('khong-co')).toBeUndefined();
    expect(practiceLessonById('toString')).toBeUndefined();
    expect(practiceLessonById('__proto__')).toBeUndefined();
    expect(playableClusters().every((c) => c.lessons.length > 0)).toBe(true);
    // bài nào cũng phải nằm trong 1 cụm, nếu không trang /hoc-thu không hiện bài đó
    expect([...new Set(playableClusters().flatMap((c) => c.lessons.map((l) => l.id)))].sort()).toEqual(INTERACTIVE_LESSON_LIST.map((l) => l.id).sort());
  });

  it('đường dẫn /hoc-thu', () => {
    expect(parseRoute('/hoc-thu')).toEqual({ page: 'practice' });
    expect(parseRoute('/hoc-thu/python')).toEqual({ page: 'practice-lesson', slug: 'python' });
    expect(PATHS.practiceLesson('vnoj')).toBe('/hoc-thu/vnoj');
  });

  it('đọc tiến độ an toàn', () => {
    expect(parsePracticeProgress(null)).toEqual([]);
    expect(parsePracticeProgress('{hỏng')).toEqual([]);
    expect(parsePracticeProgress('{"a":1}')).toEqual([]);
    expect(parsePracticeProgress('["python","python","khong-co",1,"vnoj"]')).toEqual(['python', 'vnoj']);
  });

  it('tách input thử nhanh theo dòng', () => {
    expect(splitInputs('  ')).toEqual([]);
    expect(splitInputs('3\r\n4')).toEqual(['3', '4']);
  });
});

describe('logic bài HSG', () => {
  it('đáp số chỉ nhận số nguyên', () => {
    expect(parseIntegerAnswer(' 7 ')).toBe(7);
    expect(parseIntegerAnswer('')).toBeNull();
    expect(parseIntegerAnswer('7km')).toBeNull();
    expect(parseIntegerAnswer('7.0')).toBeNull();
    expect(parseIntegerAnswer('1e1')).toBeNull();
    expect(isCorrectNumber('0', 0)).toBe(true);
    expect(isCorrectNumber('', 0)).toBe(false);
  });

  it('bài đường ngắn nhất: đáp án khớp độ dài cạnh', () => {
    const l = INTERACTIVE_LESSONS.timduong;
    if (l?.kind !== 'graph-path') throw new Error('timduong');
    expect(l.mainAnswer).toBe(Math.min(l.edges.ab + l.edges.bc, l.edges.ac));
    expect(l.mainQuestion).toContain(`AB = ${l.edges.ab} km`);
  });

  it('tìm kiếm nhị phân: đúng 2 bước tìm 16, bấm sai mid thì nhắc, ô đã loại thì bỏ qua', () => {
    const l = INTERACTIVE_LESSONS.hsg;
    if (l?.kind !== 'binary-search') throw new Error('hsg');
    expect([...l.array].sort((a, b) => a - b)).toEqual(l.array);
    expect(l.array).toContain(l.target);
    let s = initialBinaryState(l.array.length);
    expect(pickBinary(s, 0, l.array, l.target)).toEqual({ kind: 'wrong-mid', expectedMid: 3 });
    const r1 = pickBinary(s, 3, l.array, l.target);
    if (r1.kind !== 'step') throw new Error('bước 1');
    expect(r1.step.outcome).toBe('right');
    s = r1.state;
    expect([s.low, s.high]).toEqual([4, 6]);
    expect(pickBinary(s, 2, l.array, l.target)).toEqual({ kind: 'ignored' });
    const r2 = pickBinary(s, 5, l.array, l.target);
    if (r2.kind !== 'step') throw new Error('bước 2');
    expect(r2.state.found).toBe(true);
    expect(r2.state.steps).toHaveLength(2);
    expect(pickBinary(r2.state, 5, l.array, l.target)).toEqual({ kind: 'ignored' });
  });

  it('tìm kiếm nhị phân: đi sang trái khi giá trị lớn hơn, mọi số trong dãy đều tìm được', () => {
    const arr = [1, 3, 5, 7, 9, 11, 13, 15];
    for (const target of arr) {
      let s = initialBinaryState(arr.length);
      for (let guard = 0; !s.found && guard < 10; guard++) {
        const r = pickBinary(s, Math.floor((s.low + s.high) / 2), arr, target);
        if (r.kind !== 'step') throw new Error(`kẹt khi tìm ${target}`);
        s = r.state;
      }
      expect(s.found, `tìm ${target}`).toBe(true);
      expect(s.steps.length).toBeLessThanOrEqual(4);
    }
  });

  it('bài subtask có đúng 1 phương án đúng', () => {
    const l = INTERACTIVE_LESSONS.ioi;
    if (l?.kind !== 'subtask') throw new Error('ioi');
    expect(l.quizOptions.filter((o) => o.correct)).toHaveLength(1);
    expect(l.subtasks.reduce((t, st) => t + st.points, 0)).toBe(100);
  });
});

describe('logic bài MOS, IC3, Scratch, dữ liệu', () => {
  it('đọc số tiền nhiều cách viết', () => {
    for (const t of ['55000', '55.000', '55,000', '55 000', ' 55.000 đ', '55000 VND', '55.000vnđ']) expect(parseMoney(t), t).toBe(55000);
    for (const t of ['', 'năm lăm nghìn', '55k', '5,5e4']) expect(parseMoney(t), t).toBeNull();
  });

  it('chấm Excel: báo đúng phần còn thiếu', () => {
    const l = INTERACTIVE_LESSONS.excel;
    if (l?.kind !== 'mos-excel') throw new Error('excel');
    const exp = { sum: l.expectedSum, topItem: l.expectedTopItem, checklistSize: l.checklist.length };
    expect(l.sampleRows.reduce((t, r) => t + r.amount, 0)).toBe(l.expectedSum);
    expect([...l.sampleRows].sort((a, b) => b.amount - a.amount)[0]?.item).toBe(l.expectedTopItem);
    expect(evaluateExcel(exp, { sum: '', topItem: '', checkedCount: 0 })).toEqual(['sum', 'top', 'checklist']);
    expect(evaluateExcel(exp, { sum: '55.000', topItem: l.expectedTopItem, checkedCount: 2 })).toEqual(['checklist']);
    expect(evaluateExcel(exp, { sum: '55000', topItem: l.expectedTopItem, checkedCount: 3 })).toEqual([]);
    expect(l.sampleExcelXml).toMatch(/=SUM\(R\[-3\]C:R\[-1\]C\)/);
    expect(l.sampleExcelXml).toContain(`>${l.expectedSum}<`);
  });

  it('mỗi câu trắc nghiệm có đúng 1 đáp án; tệp tải về và link ngoài hợp lệ', () => {
    for (const l of INTERACTIVE_LESSON_LIST) {
      if (l.kind !== 'practice-quiz') continue;
      expect(l.questions.length, l.id).toBeGreaterThan(0);
      for (const q of l.questions) expect(q.options.filter((o) => o.correct), `${l.id}/${q.id}`).toHaveLength(1);
      if (l.downloadFile) {
        expect(l.downloadFile.filename).toMatch(/^[a-z0-9-]+\.(txt|csv)$/);
        expect(l.downloadFile.mime).toMatch(/charset=utf-8$/);
      }
      for (const link of l.externalLinks ?? []) expect(link.href, l.id).toMatch(/^https:\/\//);
      if (l.table) for (const r of l.table.rows) expect(r).toHaveLength(l.table.headers.length);
    }
  });

  it('xáo phương án cố định, giữ đủ phương án, không phải lúc nào đáp án đúng cũng ở đầu', () => {
    const opts = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    expect(stableShuffle('k', opts)).toEqual(stableShuffle('k', opts));
    expect(stableShuffle('k', opts).map((o) => o.id).sort()).toEqual(['a', 'b', 'c']);
    const firstIsCorrect = INTERACTIVE_LESSON_LIST.flatMap((l) => (l.kind === 'practice-quiz' ? l.questions.map((q) => stableShuffle(`${l.id}:${q.id}`, q.options)[0]!.correct) : []));
    expect(firstIsCorrect.some((x) => x)).toBe(true);
    expect(firstIsCorrect.some((x) => !x)).toBe(true);
  });

  it('trắc nghiệm: xong khi đúng hết và tích đủ tiêu chí', () => {
    const qs = [{ id: 'q1', options: [{ id: 'a', correct: true }, { id: 'b', correct: false }] }, { id: 'q2', options: [{ id: 'a', correct: false }, { id: 'b', correct: true }] }];
    expect(countCorrect(qs, { q1: 'a', q2: 'a' })).toBe(1);
    expect(quizComplete(qs, { q1: 'a', q2: 'b' }, 2, 1)).toBe(false);
    expect(quizComplete(qs, { q1: 'a', q2: 'b' }, 2, 2)).toBe(true);
    expect(quizComplete(qs, { q1: 'a', q2: 'b' }, 0, 0)).toBe(true);
  });
});

describe('game Phi thuyền', () => {
  const obstacles = [1, 2, 0] as const;
  it('né đủ 3 lượt thì về đích', () => {
    let s = initialLaneGame;
    for (const lane of [0, 0, 1] as const) {
      s = laneGameReducer(s, { type: 'pick', lane });
      s = laneGameReducer(s, { type: 'launch' });
      expect(s.phase).toBe('flying');
      s = laneGameReducer(s, { type: 'arrive', obstacles });
    }
    expect(s).toEqual({ lane: 1, passed: 3, phase: 'finished' });
  });
  it('trùng làn thiên thạch thì va chạm, sau đó không đổi làn hay bay tiếp được', () => {
    let s = laneGameReducer(initialLaneGame, { type: 'launch' });
    s = laneGameReducer(s, { type: 'arrive', obstacles });
    expect(s.phase).toBe('crashed');
    expect(laneGameReducer(s, { type: 'move', delta: 1 })).toBe(s);
    expect(laneGameReducer(s, { type: 'launch' })).toBe(s);
    expect(laneGameReducer(s, { type: 'restart' })).toEqual(initialLaneGame);
  });
  it('đổi làn không ra ngoài 3 làn; tới nơi khi chưa bay thì bỏ qua', () => {
    let s = laneGameReducer(initialLaneGame, { type: 'move', delta: -1 });
    s = laneGameReducer(s, { type: 'move', delta: -1 });
    expect(s.lane).toBe(0);
    expect(laneGameReducer({ ...s, lane: 2 }, { type: 'move', delta: 1 }).lane).toBe(2);
    expect(laneGameReducer(s, { type: 'arrive', obstacles })).toBe(s);
  });
});
