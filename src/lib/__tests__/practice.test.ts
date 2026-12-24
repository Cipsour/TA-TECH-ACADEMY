import { describe, expect, it } from 'vitest';
import { INTERACTIVE_LESSONS, INTERACTIVE_LESSON_LIST, LESSON_CLUSTERS } from '../../content/practice/lessons';
import { TRACKS } from '../../content/learn';
import { playableClusters, playableLessons, practiceLessonById } from '../practice';
import { parsePracticeProgress } from '../practiceProgress';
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
  it('12 bài gốc, id khớp key, lộ trình gợi ý có thật', () => {
    expect(INTERACTIVE_LESSON_LIST).toHaveLength(12);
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

  it('đợt này mở 2 bài Python; bài chưa có trình phát thì không mở', () => {
    expect(playableLessons().map((l) => l.id)).toEqual(['python', 'vnoj']);
    expect(practiceLessonById('timduong')).toBeUndefined();
    expect(practiceLessonById('toString')).toBeUndefined();
    expect(practiceLessonById('__proto__')).toBeUndefined();
    expect(playableClusters().every((c) => c.lessons.length > 0)).toBe(true);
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
