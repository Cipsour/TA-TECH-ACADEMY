import { describe, expect, it } from 'vitest';
import { canStudentSubmit, canWithdraw, deriveSubmissionStatus, type GradeRecord, type LatestSubmission } from '../submissionStatus';

const now = new Date('2027-01-10T00:00:00Z');
const closeAt = new Date('2027-01-20T00:00:00Z');
const sub = (over: Partial<LatestSubmission> = {}): LatestSubmission => ({
  version: 1,
  isLate: false,
  submittedAt: new Date('2027-01-09T00:00:00Z'),
  withdrawn: false,
  ...over
});
const grade = (status: GradeRecord['status'], updatedAt = '2027-01-09T12:00:00Z'): GradeRecord => ({
  status,
  gradedVersion: 1,
  updatedAt: new Date(updatedAt)
});

describe('deriveSubmissionStatus', () => {
  const base = { now, closeAt, viewer: 'STAFF' as const };
  it('chưa nộp / thiếu bài', () => {
    expect(deriveSubmissionStatus({ ...base, latest: null, grade: null })).toBe('NOT_SUBMITTED');
    expect(deriveSubmissionStatus({ ...base, now: new Date('2027-01-21T00:00:00Z'), latest: null, grade: null })).toBe('MISSING');
    expect(deriveSubmissionStatus({ ...base, latest: sub({ withdrawn: true }), grade: null })).toBe('NOT_SUBMITTED');
  });
  it('đã nộp, nộp muộn', () => {
    expect(deriveSubmissionStatus({ ...base, latest: sub(), grade: null })).toBe('SUBMITTED');
    expect(deriveSubmissionStatus({ ...base, latest: sub({ isLate: true }), grade: null })).toBe('SUBMITTED_LATE');
  });
  it('HS không thấy điểm nháp', () => {
    expect(deriveSubmissionStatus({ ...base, latest: sub(), grade: grade('DRAFT') })).toBe('GRADING');
    expect(deriveSubmissionStatus({ ...base, viewer: 'STUDENT', latest: sub(), grade: grade('DRAFT') })).toBe('SUBMITTED');
  });
  it('trả bài, yêu cầu làm lại, nộp lại', () => {
    expect(deriveSubmissionStatus({ ...base, latest: sub(), grade: grade('RELEASED') })).toBe('RETURNED');
    expect(deriveSubmissionStatus({ ...base, latest: sub(), grade: grade('REVISION_REQUESTED') })).toBe('REVISION_REQUESTED');
    expect(
      deriveSubmissionStatus({ ...base, latest: sub({ version: 2, submittedAt: new Date('2027-01-09T13:00:00Z') }), grade: grade('REVISION_REQUESTED') })
    ).toBe('RESUBMITTED');
  });
});

describe('quyền nộp và rút', () => {
  it('nộp thêm', () => {
    expect(canStudentSubmit(null)).toBe(true);
    expect(canStudentSubmit(grade('DRAFT'))).toBe(true);
    expect(canStudentSubmit(grade('REVISION_REQUESTED'))).toBe(true);
    expect(canStudentSubmit(grade('RELEASED'))).toBe(false);
  });
  it('rút bài', () => {
    const due = new Date('2027-01-15T00:00:00Z');
    expect(canWithdraw(now, due, sub(), null)).toBe(true);
    expect(canWithdraw(now, due, sub(), grade('DRAFT'))).toBe(false);
    expect(canWithdraw(new Date('2027-01-16T00:00:00Z'), due, sub(), null)).toBe(false);
    expect(canWithdraw(now, due, null, null)).toBe(false);
  });
});
