import { deriveSubmissionStatus, type GradeRecord, type LatestSubmission, type SubmissionStatus } from '@ta-lms/shared';
import type { AssignmentTarget, Grade, Submission } from '@prisma/client';
import type { Db } from './prisma';

export interface StudentTargetState {
  status: SubmissionStatus;
  dueAt: Date;
  closeAt: Date;
  latest: Submission | null;
  grade: Grade | null;
}

const toLatest = (s: Submission): LatestSubmission => ({ version: s.version, isLate: s.isLate, submittedAt: s.submittedAt, withdrawn: s.state === 'WITHDRAWN' });
const toGradeRecord = (g: Grade): GradeRecord => ({ status: g.status, gradedVersion: g.gradedVersion, updatedAt: g.updatedAt });

/**
 * Trạng thái bài của 1 HS trên nhiều bài giao, gom truy vấn (không N+1).
 * `viewer`: HS không thấy điểm nháp nên "Đang chấm" hiển thị như "Đã nộp".
 */
export async function studentStates(
  db: Db,
  studentId: string,
  targets: Pick<AssignmentTarget, 'id' | 'dueAt' | 'closeAt'>[],
  viewer: 'STUDENT' | 'STAFF',
  now = new Date()
): Promise<Map<string, StudentTargetState>> {
  const ids = targets.map((t) => t.id);
  const [subs, grades, exts] = await Promise.all([
    db.submission.findMany({ where: { studentId, targetId: { in: ids } }, orderBy: { version: 'desc' } }),
    db.grade.findMany({ where: { studentId, targetId: { in: ids } } }),
    db.extension.findMany({ where: { studentId, targetId: { in: ids } } })
  ]);
  const latestBy = new Map<string, Submission>();
  for (const s of subs) if (!latestBy.has(s.targetId)) latestBy.set(s.targetId, s);
  const gradeBy = new Map(grades.map((g) => [g.targetId, g]));
  const extBy = new Map(exts.map((e) => [e.targetId, e]));

  const out = new Map<string, StudentTargetState>();
  for (const t of targets) {
    const latest = latestBy.get(t.id) ?? null;
    const grade = gradeBy.get(t.id) ?? null;
    const ext = extBy.get(t.id);
    const dueAt = ext?.dueAt ?? t.dueAt;
    const closeAt = ext?.closeAt ?? t.closeAt;
    out.set(t.id, {
      status: deriveSubmissionStatus({ now, closeAt, latest: latest ? toLatest(latest) : null, grade: grade ? toGradeRecord(grade) : null, viewer }),
      dueAt,
      closeAt,
      latest,
      grade
    });
  }
  return out;
}
