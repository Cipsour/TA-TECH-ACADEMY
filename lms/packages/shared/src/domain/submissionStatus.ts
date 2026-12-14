/**
 * Trạng thái bài nộp được SUY RA từ phiên bản nộp mới nhất + bản ghi điểm, không lưu riêng
 * (SRS mục 7): Chưa nộp → Đã nộp (đúng hạn / muộn) → Đang chấm → Đã trả → Yêu cầu làm lại → Đã nộp lại.
 */

export type SubmissionStatus =
  | 'NOT_SUBMITTED'
  | 'SUBMITTED'
  | 'SUBMITTED_LATE'
  | 'GRADING'
  | 'RETURNED'
  | 'REVISION_REQUESTED'
  | 'RESUBMITTED'
  | 'MISSING';

export interface LatestSubmission {
  version: number;
  isLate: boolean;
  submittedAt: Date;
  withdrawn: boolean;
}

export interface GradeRecord {
  status: 'DRAFT' | 'RELEASED' | 'REVISION_REQUESTED';
  /** Phiên bản đã chấm. */
  gradedVersion: number | null;
  /** Thời điểm GV yêu cầu làm lại (để biết lần nộp sau là "nộp lại"). */
  updatedAt: Date;
}

export interface StatusInput {
  now: Date;
  closeAt: Date;
  latest: LatestSubmission | null;
  grade: GradeRecord | null;
  /** HS không thấy điểm nháp: với HS, GRADING hiển thị như SUBMITTED. */
  viewer: 'STUDENT' | 'STAFF';
}

export function deriveSubmissionStatus(input: StatusInput): SubmissionStatus {
  const { latest, grade, now, closeAt, viewer } = input;
  const hasSubmission = latest !== null && !latest.withdrawn;

  if (grade?.status === 'REVISION_REQUESTED') {
    if (hasSubmission && latest.submittedAt.getTime() > grade.updatedAt.getTime()) return 'RESUBMITTED';
    return 'REVISION_REQUESTED';
  }
  if (grade?.status === 'RELEASED') return 'RETURNED';

  if (!hasSubmission) {
    return now.getTime() > closeAt.getTime() ? 'MISSING' : 'NOT_SUBMITTED';
  }
  if (grade?.status === 'DRAFT' && viewer === 'STAFF') return 'GRADING';
  return latest.isLate ? 'SUBMITTED_LATE' : 'SUBMITTED';
}

export const SUBMISSION_STATUS_LABEL: Record<SubmissionStatus, string> = {
  NOT_SUBMITTED: 'Chưa nộp',
  SUBMITTED: 'Đã nộp',
  SUBMITTED_LATE: 'Nộp muộn',
  GRADING: 'Đang chấm',
  RETURNED: 'Đã trả bài',
  REVISION_REQUESTED: 'Cần làm lại',
  RESUBMITTED: 'Đã nộp lại',
  MISSING: 'Thiếu bài'
};

/** HS có được nộp thêm phiên bản mới không (Q-33): chưa trả bài, hoặc đang được yêu cầu làm lại. */
export function canStudentSubmit(grade: GradeRecord | null): boolean {
  return grade === null || grade.status === 'DRAFT' || grade.status === 'REVISION_REQUESTED';
}

/** HS rút bài (Q-34): chỉ trước hạn và khi GV chưa bắt đầu chấm. */
export function canWithdraw(now: Date, dueAt: Date, latest: LatestSubmission | null, grade: GradeRecord | null): boolean {
  return latest !== null && !latest.withdrawn && grade === null && now.getTime() <= dueAt.getTime();
}
