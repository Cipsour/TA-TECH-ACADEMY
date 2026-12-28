import { describe, expect, it } from 'vitest';
import { AI_LIBRARY, LIBRARY_TOPICS } from '../../data/ai/library';
import { AI_LESSONS } from '../../data/ai/lessons';
import { AI_SOURCES } from '../../data/ai/sources';
import type { AiLesson, Rubric } from '../../data/ai/types';
import { buildAiHash, lessonStatus, lessonsForLevel, parseAiHash, scoreRubric, validateCatalog, validateLibrary } from '../aiCatalog';
import { EMPTY_PROGRESS, parseProgress, recordExercise, setRead } from '../aiProgress';

const rubric: Rubric = {
  criteria: [{ id: 'c', label: 'c', levels: [{ score: 1, description: 'a' }, { score: 2, description: 'b' }, { score: 3, description: 'c' }, { score: 4, description: 'd' }] }],
};

describe('dữ liệu thật', () => {
  it('validateCatalog trả về rỗng', () => {
    expect(validateCatalog(AI_LESSONS, AI_SOURCES)).toEqual([]);
  });
  it('có bài tập bắt lỗi AI cho cả 3 cấp', () => {
    for (const lv of ['THCS', 'THPT', 'Sinh viên'] as const) {
      const n = AI_LESSONS.flatMap((l) => l.exercises).filter((e) => e.kind === 'bat-loi' && e.levels.includes(lv)).length;
      expect(n).toBeGreaterThan(0);
    }
  });
});

describe('thư viện xem thêm', () => {
  it('dữ liệu thật hợp lệ và chủ đề nào cũng có mục', () => {
    expect(validateLibrary(AI_LIBRARY)).toEqual([]);
    for (const t of LIBRARY_TOPICS) expect(AI_LIBRARY.some((i) => i.topic === t.id)).toBe(true);
  });
  it('bắt thiếu link, link lạ và trùng id', () => {
    const base = { id: 'a', topic: 'agent', title: 't', summary: 's' } as const;
    expect(validateLibrary([base]).join()).toMatch(/ít nhất 1 link/);
    expect(validateLibrary([{ ...base, videoUrl: 'https://evil.example/watch?v=abcdefghijk' }]).join()).toMatch(/link video sai dạng/);
    const ok = { ...base, articleUrl: 'https://ai5phut.com/blog/x' };
    expect(validateLibrary([ok, ok]).join()).toMatch(/trùng id.*trùng link/);
  });
});

describe('validateCatalog bắt lỗi', () => {
  const base = AI_LESSONS[0] as AiLesson;
  const bad = (patch: Partial<AiLesson>) => validateCatalog([{ ...base, ...patch }], AI_SOURCES);
  it('id sai định dạng', () => expect(bad({ id: 'Sai Id' }).join()).toMatch(/kebab/));
  it('nguồn không tồn tại', () => expect(bad({ sourceIds: ['khong-co'] }).join()).toMatch(/không tồn tại/));
  it('thiếu chỗ [...] trong prompt', () => expect(bad({ prompt: 'không có ngoặc' }).join()).toMatch(/\[\.\.\.\]/));
  it('ít hơn 3 bước', () => expect(bad({ steps: ['một', 'hai'] }).join()).toMatch(/3 bước/));
  it('số điện thoại trong bài THCS', () => expect(bad({ summary: 'gọi 0912345678 nhé' }).join()).toMatch(/số điện thoại/));
  it('rubric điểm không tăng dần', () => {
    const ex = AI_LESSONS.flatMap((l) => l.exercises)[0];
    if (!ex) throw new Error('thiếu bài tập');
    const broken = { ...ex, rubric: { criteria: [{ id: 'c', label: 'c', levels: [{ score: 2, description: 'a' }, { score: 1, description: 'b' }] }] } };
    expect(bad({ exercises: [broken] }).join()).toMatch(/tăng dần/);
  });
  it('url nguồn không https', () => {
    expect(validateCatalog([], [{ id: 's', title: 't', publisher: 'p', url: 'http://x', kind: 'giao-duc', accessed: '2026-01-01' }]).join()).toMatch(/https/);
  });
});

describe('scoreRubric', () => {
  it('tính điểm và ngưỡng 60%', () => {
    expect(scoreRubric(rubric, { c: 3 })).toMatchObject({ score: 3, max: 4, percent: 75, passed: true, complete: true });
    expect(scoreRubric(rubric, { c: 2 }).passed).toBe(false);
  });
  it('thiếu hoặc mức ngoài phạm vi thì chưa tính', () => {
    expect(scoreRubric(rubric, {}).complete).toBe(false);
    expect(scoreRubric(rubric, { c: 9 }).complete).toBe(false);
  });
});

describe('hash', () => {
  it('khứ hồi', () => {
    const h = buildAiHash('THPT', 'kiem-chung-thong-tin');
    expect(parseAiHash(h, AI_LESSONS)).toEqual({ level: 'THPT', lessonId: 'kiem-chung-thong-tin' });
  });
  it('hash lạ, cấp sai, bài không tồn tại: không lỗi', () => {
    expect(parseAiHash('#khac', AI_LESSONS)).toBeNull();
    expect(parseAiHash('#hoc-cung-ai/xyz/khong-co', AI_LESSONS)).toEqual({ level: 'Tất cả', lessonId: null });
  });
  it('bài không thuộc cấp thì chọn cấp đầu của bài', () => {
    expect(parseAiHash('#hoc-cung-ai/thcs/nghien-cuu-nguon', AI_LESSONS)).toEqual({ level: 'Sinh viên', lessonId: 'nghien-cuu-nguon' });
  });
});

describe('tiến độ', () => {
  it('JSON hỏng, sai phiên bản, bài đã bỏ', () => {
    expect(parseProgress('{hỏng')).toEqual(EMPTY_PROGRESS);
    expect(parseProgress('{"v":2,"lessons":{}}')).toEqual(EMPTY_PROGRESS);
    const raw = JSON.stringify({ v: 1, lessons: { cu: { read: true, exercises: {}, updatedAt: 1 }, moi: { read: true, exercises: { a: { score: 9, max: 4 } }, updatedAt: 1 } } });
    const s = parseProgress(raw, new Set(['moi']));
    expect(Object.keys(s.lessons)).toEqual(['moi']);
    expect(s.lessons.moi?.exercises).toEqual({});
  });
  it('trạng thái bài theo bài tập', () => {
    const lesson = AI_LESSONS.find((l) => l.id === 'kiem-chung-thong-tin') as AiLesson;
    expect(lessonStatus(lesson, 'THCS', EMPTY_PROGRESS)).toBe('chua-hoc');
    const t02 = recordExercise(EMPTY_PROGRESS, lesson.id, 't02-phan-tram-lop-7a', { score: 4, max: 4 }, 1);
    expect(lessonStatus(lesson, 'THCS', t02)).toBe('dang-lam');
    const all = recordExercise(t02, lesson.id, 't05-nghien-cuu-khong-co-that', { score: 3, max: 4 }, 2);
    expect(lessonStatus(lesson, 'THCS', all)).toBe('da-xong');
  });
  it('bài không có bài tập dùng cờ đã đọc', () => {
    const lesson = AI_LESSONS.find((l) => l.id === 'ai-va-xa-hoi') as AiLesson;
    expect(lessonStatus(lesson, 'Tất cả', setRead(EMPTY_PROGRESS, lesson.id, true, 1))).toBe('da-xong');
  });
  it('lọc theo cấp', () => {
    expect(lessonsForLevel(AI_LESSONS, 'THCS').every((l) => l.levels.includes('THCS'))).toBe(true);
    expect(lessonsForLevel(AI_LESSONS, 'Tất cả')).toHaveLength(AI_LESSONS.length);
  });
});
