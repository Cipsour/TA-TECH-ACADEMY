import { describe, expect, it } from 'vitest';
import { recommend, type PlacementAnswers } from '../placement';
import {
  CLAIMS, OFFERINGS, claimText, earliestUpcoming, formatShortDate, formatVnd, getOffering, intakeStatus,
  minFee, nextIntake, offeringsFor, perSessionFee, todayVN,
} from '../../data/offerings';
import { COURSES_DATA } from '../../data/coursesData';

const base: PlacementAnswers = { gradeGroup: 'thcs', goal: 'build', experience: 'none', computer: 'office', logicCorrect: 1 };

describe('recommend – mọi nhánh luật', () => {
  it.each<[string, Partial<PlacementAnswers>, string, string | null]>([
    ['người lớn muốn chứng chỉ → MOS', { gradeGroup: 'adult', goal: 'cert' }, 'course-mos-mastery', null],
    ['người lớn, AI → Applied AI', { gradeGroup: 'adult', goal: 'ai' }, 'course-applied-ai-pro', null],
    ['người lớn, mục tiêu khác, chưa thạo máy → MOS', { gradeGroup: 'adult', goal: 'build', computer: 'basic' }, 'course-mos-mastery', null],
    ['người lớn, mục tiêu khác, thạo máy → Applied AI', { gradeGroup: 'adult', goal: 'build', computer: 'fluent' }, 'course-applied-ai-pro', null],
    ['tiểu học muốn chứng chỉ → IC3', { gradeGroup: 'primary', goal: 'cert' }, 'course-ic3-spark', null],
    ['THCS ít dùng máy, chứng chỉ → IC3', { goal: 'cert', computer: 'basic' }, 'course-ic3-spark', null],
    ['THCS dùng máy khá, chứng chỉ → MOS', { goal: 'cert', computer: 'office' }, 'course-mos-mastery', null],
    ['THPT chứng chỉ → MOS', { gradeGroup: 'thpt', goal: 'cert', computer: 'basic' }, 'course-mos-mastery', null],
    ['HSG đủ nền → HSG', { goal: 'hsg', experience: 'algorithm', logicCorrect: 2 }, 'course-hsg-tin', null],
    ['HSG biết Python nhưng logic 0 → THCS HP4', { goal: 'hsg', experience: 'python', logicCorrect: 0 }, 'course-middle-school-roadmap', 'Học phần 4 – Python'],
    ['HSG tiểu học → THCS', { gradeGroup: 'primary', goal: 'hsg', experience: 'python', logicCorrect: 2 }, 'course-middle-school-roadmap', 'Học phần 4 – Python'],
    ['THPT muốn AI → Applied AI', { gradeGroup: 'thpt', goal: 'ai' }, 'course-applied-ai-pro', null],
    ['THCS muốn AI → THCS HP3', { goal: 'ai', experience: 'scratch' }, 'course-middle-school-roadmap', 'Học phần 3 – Game Scratch nâng cao'],
    ['tiểu học chưa biết gì, ít dùng máy → IC3', { gradeGroup: 'primary', goal: 'build', computer: 'basic' }, 'course-ic3-spark', null],
    ['tiểu học muốn làm game, dùng máy khá → THCS HP1', { gradeGroup: 'primary', goal: 'build' }, 'course-middle-school-roadmap', 'Học phần 1 – Tư duy lập trình'],
    ['THCS đã giải thuật toán → THCS HP5', { experience: 'algorithm' }, 'course-middle-school-roadmap', 'Học phần 5 – Thuật toán'],
  ])('%s', (_label, patch, courseId, startPoint) => {
    const r = recommend({ ...base, ...patch });
    expect(r.courseId).toBe(courseId);
    expect(r.startPoint).toBe(startPoint);
    expect(r.reason.length).toBeGreaterThan(10);
  });

  it('logicCorrect ngoài khoảng 0–2 vẫn chạy an toàn', () => {
    expect(recommend({ ...base, goal: 'hsg', experience: 'python', logicCorrect: 99 }).courseId).toBe('course-hsg-tin');
    expect(recommend({ ...base, goal: 'hsg', experience: 'python', logicCorrect: -5 }).courseId).toBe('course-middle-school-roadmap');
  });

  it('mọi tổ hợp câu trả lời (576) đều gợi ý khóa có học phí & lịch', () => {
    let n = 0;
    for (const gradeGroup of ['primary', 'thcs', 'thpt', 'adult'] as const)
      for (const goal of ['cert', 'build', 'hsg', 'ai'] as const)
        for (const experience of ['none', 'scratch', 'python', 'algorithm'] as const)
          for (const computer of ['basic', 'office', 'fluent'] as const)
            for (const logicCorrect of [0, 1, 2]) {
              expect(getOffering(recommend({ gradeGroup, goal, experience, computer, logicCorrect }).courseId)).toBeDefined();
              n++;
            }
    expect(n).toBe(576);
  });
});

describe('offerings – học phí & lịch', () => {
  it('mỗi khóa trong danh mục đều có học phí/lịch và ngược lại', () => {
    expect(OFFERINGS.map((o) => o.courseId).sort()).toEqual(COURSES_DATA.map((c) => c.id).sort());
  });

  it.each(OFFERINGS.map((o) => [o.shortName, o] as const))('%s: số liệu hợp lệ', (_n, o) => {
    expect(o.fee).toBeGreaterThan(0);
    expect(o.totalSessions).toBeGreaterThanOrEqual(o.sessionsPerUnit);
    expect(o.grades.length).toBeGreaterThan(0);
    expect(o.audiences.length).toBeGreaterThan(0);
    expect(o.intakes.length).toBeGreaterThan(0);
    for (const i of o.intakes) {
      expect(i.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (i.endDate) expect(i.endDate > i.startDate).toBe(true);
    }
  });

  it('trạng thái đợt: trước khai giảng = đang nhận; từ ngày khai giảng = đang xếp lớp', () => {
    const intake = getOffering('course-ic3-spark')!.intakes[0];
    expect(intakeStatus(intake, '2026-12-25')).toBe('upcoming');
    expect(intakeStatus(intake, '2026-12-26')).toBe('arranging');
  });

  it('nextIntake / earliestUpcoming theo ngày', () => {
    const ic3 = getOffering('course-ic3-spark')!;
    expect(nextIntake(ic3, '2026-12-11')?.startDate).toBe('2026-12-26');
    expect(nextIntake(ic3, '2026-12-26')).toBeUndefined();
    expect(earliestUpcoming(undefined, '2026-12-11')).toBe('2026-12-18');
    expect(earliestUpcoming(undefined, '2026-12-18')).toBe('2026-12-26');
    expect(earliestUpcoming(undefined, '2027-12-01')).toBeUndefined();
  });

  it('todayVN dùng giờ Việt Nam (UTC+7)', () => {
    expect(todayVN(new Date('2026-12-17T17:30:00Z'))).toBe('2026-12-18');
    expect(todayVN(new Date('2026-12-17T16:59:00Z'))).toBe('2026-12-17');
  });

  it('lọc theo đối tượng: nhóm nào cũng có khóa', () => {
    expect(offeringsFor('all')).toHaveLength(OFFERINGS.length);
    for (const a of ['primary', 'thcs', 'thpt', 'adult'] as const) expect(offeringsFor(a).length).toBeGreaterThan(0);
    expect(offeringsFor('primary').map((o) => o.courseId)).toEqual(['course-ic3-spark']);
  });

  it('định dạng tiền, giá/buổi, ngày', () => {
    expect(formatVnd(1_500_000)).toBe('1.500.000đ');
    expect(minFee()).toBe(1_500_000);
    expect(perSessionFee(getOffering('course-middle-school-roadmap')!)).toBe(200_000);
    expect(perSessionFee(getOffering('course-hsg-tin')!)).toBe(250_000);
    expect(formatShortDate('2027-01-02')).toBe('T7 02/01');
    expect(formatShortDate('2027-01-03')).toBe('CN 03/01');
  });

  it('claim chưa có bằng chứng → câu thay thế, không có số liệu phóng đại', () => {
    for (const c of CLAIMS) {
      expect(claimText(c.id)).toBe(c.evidence ? c.claim : c.fallback);
      if (!c.evidence) expect(claimText(c.id)).not.toMatch(/900|100%|x10/);
    }
  });
});
