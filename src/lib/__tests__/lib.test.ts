import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abbreviateName } from '../names.ts';
import { buildZaloMessage } from '../zalo.ts';
import { sanitizeParams } from '../analytics.ts';
import { recommend } from '../placement.ts';
import { intakeStatus, nextIntake, perSessionFee, formatShortDate, getOffering, OFFERINGS, claimText } from '../../data/offerings.ts';

test('abbreviateName', () => {
  assert.equal(abbreviateName('Nguyễn Văn Minh'), 'Minh N.');
  assert.equal(abbreviateName('  Lê   Ngọc Bảo An '), 'An L.');
  assert.equal(abbreviateName('Minh'), 'Minh');
  assert.equal(abbreviateName('   '), 'Học viên');
});

test('buildZaloMessage giữ chỗ có khóa + khối lớp + đợt', () => {
  const msg = buildZaloMessage({ intent: 'hold_seat', course: 'IC3 Spark', grade: 'Lớp 5', intakeLabel: 'Khai giảng 26/12' });
  assert.match(msg, /giữ chỗ khóa IC3 Spark – đợt Khai giảng 26\/12/);
  assert.match(msg, /Khối lớp: Lớp 5\./);
  assert.doesNotMatch(msg, /đặt cọc/);
});

test('sanitizeParams bỏ PII và giá trị rỗng', () => {
  assert.deepEqual(sanitizeParams({ name: 'A', phone: '09', Email: 'x', course: 'MOS', grade: '' }), { course: 'MOS' });
});

test('intake: chuyển "Đang xếp lớp" khi qua ngày khai giảng', () => {
  const ic3 = getOffering('course-ic3-spark')!;
  assert.equal(intakeStatus(ic3.intakes[0], '2026-12-10'), 'upcoming');
  assert.equal(intakeStatus(ic3.intakes[0], '2026-12-26'), 'arranging');
  assert.equal(nextIntake(ic3, '2027-01-01'), undefined);
});

test('học phí quy ra buổi và định dạng ngày', () => {
  assert.equal(perSessionFee(getOffering('course-middle-school-roadmap')!), 200_000);
  assert.equal(perSessionFee(getOffering('course-applied-ai-pro')!), 250_000);
  assert.equal(formatShortDate('2027-01-02'), 'T7 02/01');
  assert.equal(formatShortDate('2026-12-18'), 'T6 18/12');
});

test('mỗi khóa có lịch khai giảng hợp lệ', () => {
  for (const o of OFFERINGS) {
    assert.ok(o.intakes.length > 0, o.courseId);
    for (const i of o.intakes) {
      assert.match(i.startDate, /^\d{4}-\d{2}-\d{2}$/);
      if (i.endDate) assert.ok(i.endDate > i.startDate, i.id);
    }
  }
});

test('claim chưa có bằng chứng thì dùng câu thay thế', () => {
  assert.doesNotMatch(claimText('ai-productivity'), /x10/);
  assert.doesNotMatch(claimText('cert-score'), /900/);
});

test('recommend theo luật', () => {
  assert.equal(recommend({ gradeGroup: 'primary', goal: 'cert', experience: 'none', computer: 'basic', logicCorrect: 0 }).courseId, 'course-ic3-spark');
  assert.equal(recommend({ gradeGroup: 'thcs', goal: 'build', experience: 'scratch', computer: 'office', logicCorrect: 2 }).startPoint, 'Học phần 3 – Game Scratch nâng cao');
  assert.equal(recommend({ gradeGroup: 'thcs', goal: 'hsg', experience: 'python', computer: 'office', logicCorrect: 2 }).courseId, 'course-hsg-tin');
  assert.equal(recommend({ gradeGroup: 'thcs', goal: 'hsg', experience: 'none', computer: 'office', logicCorrect: 2 }).courseId, 'course-middle-school-roadmap');
  assert.equal(recommend({ gradeGroup: 'adult', goal: 'ai', experience: 'none', computer: 'office', logicCorrect: 0 }).courseId, 'course-applied-ai-pro');
  assert.equal(recommend({ gradeGroup: 'adult', goal: 'cert', experience: 'none', computer: 'fluent', logicCorrect: 0 }).courseId, 'course-mos-mastery');
});

import { normalizeVnPhone } from '../validate.ts';
test('normalizeVnPhone', () => {
  assert.equal(normalizeVnPhone('0901 315 275'), '0901315275');
  assert.equal(normalizeVnPhone('+84 901.315.275'), '0901315275');
  assert.equal(normalizeVnPhone('0123456789'), null);
  assert.equal(normalizeVnPhone('09013'), null);
});

import { validateLead } from '../leadSchema.ts';
import { offeringsFor, minFee, earliestUpcoming } from '../../data/offerings.ts';
test('validateLead', () => {
  const ok = validateLead({ name: '  Trần Thị Hoa ', phone: '+84 901 315 275', grade: 'Lớp 7', desiredCourse: 'MOS' });
  assert.ok(ok.ok);
  if (ok.ok) assert.deepEqual(ok.data, { name: 'Trần Thị Hoa', phone: '0901315275', grade: 'Lớp 7', desiredCourse: 'MOS' });
  const bad = validateLead({ name: 'A', phone: '123', grade: 'Lớp 13' as never, desiredCourse: 'MOS' });
  assert.ok(!bad.ok);
  if (!bad.ok) assert.deepEqual(Object.keys(bad.errors).sort(), ['grade', 'name', 'phone']);
});
test('offeringsFor / minFee / earliestUpcoming', () => {
  assert.deepEqual(offeringsFor('primary').map((o) => o.courseId), ['course-ic3-spark']);
  assert.equal(offeringsFor('all').length, 5);
  assert.equal(minFee(), 1_500_000);
  assert.equal(earliestUpcoming(undefined, '2026-12-10'), '2026-12-18');
  assert.equal(earliestUpcoming(undefined, '2027-12-01'), undefined);
});
