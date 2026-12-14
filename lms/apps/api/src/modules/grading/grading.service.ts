import { DAY_MS, finalScore, rubricTotal, scaleMax, shiftByDays, type GradeInput, type RubricCriterion } from '@ta-lms/shared';
import type { Prisma } from '@prisma/client';
import type { Db } from '../../lib/prisma';
import { AppError, badRequest, forbidden, notFound } from '../../lib/errors';
import { writeAudit } from '../../lib/audit';
import { studentIdsOfTarget, targetAccess, type TargetWithAssignment } from '../../lib/targets';
import { studentStates } from '../../lib/status';
import { isAdmin } from '../../middleware/session';
import { notify } from '../notifications/notifications.service';
import type { AuthUser } from '../../types/express';

const num = (d: Prisma.Decimal | null): number | null => (d === null ? null : Number(d));

async function staffTarget(db: Db, user: AuthUser, targetId: string, now = new Date()): Promise<TargetWithAssignment> {
  const { target, role } = await targetAccess(db, user, targetId, now);
  if (role !== 'STAFF') throw notFound('Bài tập'); // HS không được biết đây là trang chấm
  return target;
}

/** Sau khi lớp "chốt điểm", chỉ admin sửa được (Q-42). */
async function assertNotLocked(db: Db, user: AuthUser, classId: string | null): Promise<void> {
  if (!classId || isAdmin(user)) return;
  const c = await db.class.findUnique({ where: { id: classId }, select: { gradesLockedAt: true } });
  if (c?.gradesLockedAt) throw forbidden('Lớp đã chốt điểm. Chỉ quản trị viên được sửa.');
}

/** Danh sách bài nộp của 1 bài giao cho GV: mỗi HS một dòng + trạng thái suy ra. */
export async function listTargetSubmissions(db: Db, user: AuthUser, targetId: string, now = new Date()) {
  const target = await staffTarget(db, user, targetId, now);
  let ids = await studentIdsOfTarget(db, target);
  if (target.scope === 'PUBLIC') {
    const rows = await db.submission.findMany({ where: { targetId }, distinct: ['studentId'], select: { studentId: true } });
    ids = rows.map((r) => r.studentId);
  }
  const users = await db.user.findMany({ where: { id: { in: ids } }, select: { id: true, fullName: true, username: true } });
  users.sort((a, b) => a.fullName.localeCompare(b.fullName, 'vi'));
  const counts = await db.submission.groupBy({ by: ['studentId'], where: { targetId, studentId: { in: ids } }, _count: true });
  const countBy = new Map(counts.map((c) => [c.studentId, c._count]));
  const rows = await Promise.all(
    users.map(async (u) => {
      const st = (await studentStates(db, u.id, [target], 'STAFF', now)).get(targetId)!;
      return {
        student: u,
        status: st.status,
        versions: countBy.get(u.id) ?? 0,
        latest: st.latest && { id: st.latest.id, version: st.latest.version, submittedAt: st.latest.submittedAt, isLate: st.latest.isLate, lateDays: st.latest.lateDays },
        grade: st.grade && { status: st.grade.status, rawScore: num(st.grade.rawScore), finalScore: num(st.grade.finalScore) }
      };
    })
  );
  return { target: { id: target.id, title: target.assignment.title, scale: target.assignment.gradingScale, dueAt: target.dueAt, classId: target.classId }, rows };
}

const fileView = (f: { id: string; originalName: string; mime: string; sizeBytes: number; scan: string }) => ({ id: f.id, name: f.originalName, mime: f.mime, size: f.sizeBytes, scan: f.scan });

/** Chi tiết bài nộp của 1 HS dưới góc nhìn GV: mọi phiên bản, file, nhận xét, điểm (kể cả nháp). */
export async function studentSubmissionForStaff(db: Db, user: AuthUser, targetId: string, studentId: string, now = new Date()) {
  const target = await staffTarget(db, user, targetId, now);
  const student = await db.user.findUnique({ where: { id: studentId }, select: { id: true, fullName: true, username: true } });
  if (!student) throw notFound('Học sinh');
  const [subs, grade, ext] = await Promise.all([
    db.submission.findMany({ where: { targetId, studentId }, orderBy: { version: 'desc' }, include: { files: { where: { scan: { not: 'REJECTED' } } }, comments: { orderBy: { createdAt: 'asc' }, include: { author: { select: { fullName: true } } } } } }),
    db.grade.findUnique({ where: { targetId_studentId: { targetId, studentId } } }),
    db.extension.findUnique({ where: { targetId_studentId: { targetId, studentId } } })
  ]);
  if (subs.length === 0 && !grade) {
    const inScope = (await studentIdsOfTarget(db, target)).includes(studentId);
    if (!inScope) throw notFound('Học sinh');
  }
  const a = target.assignment;
  const rubric = a.rubricId ? await db.rubric.findUnique({ where: { id: a.rubricId } }) : null;
  return {
    student, target: { id: target.id, title: a.title, scale: a.gradingScale, latePolicy: a.latePolicy, dueAt: ext?.dueAt ?? target.dueAt, classId: target.classId },
    rubric: rubric && { id: rubric.id, title: rubric.title, criteria: rubric.criteria },
    submissions: subs.map((s) => ({
      id: s.id, version: s.version, state: s.state, submittedAt: s.submittedAt, isLate: s.isLate, lateDays: s.lateDays, receiptCode: s.receiptCode,
      text: s.textContent, links: s.links, files: s.files.map(fileView),
      comments: s.comments.map((c) => ({ id: c.id, body: c.body, fileId: c.fileId, lineNo: c.lineNo, author: c.author.fullName, createdAt: c.createdAt }))
    })),
    grade: grade && { status: grade.status, rawScore: num(grade.rawScore), finalScore: num(grade.finalScore), rubricPicks: grade.rubricPicks, feedback: grade.feedback, gradedVersion: grade.gradedVersion, releasedAt: grade.releasedAt }
  };
}

/** HS xem bài của mình: điểm và nhận xét chỉ hiện sau khi GV "Trả bài" (hoặc yêu cầu làm lại). */
export async function mySubmission(db: Db, user: AuthUser, targetId: string, now = new Date()) {
  const { target, role } = await targetAccess(db, user, targetId, now);
  if (role !== 'STUDENT') throw forbidden('Trang này dành cho học sinh.');
  const st = (await studentStates(db, user.id, [target], 'STUDENT', now)).get(targetId)!;
  const showFeedback = st.grade?.status === 'RELEASED' || st.grade?.status === 'REVISION_REQUESTED';
  const subs = await db.submission.findMany({
    where: { targetId, studentId: user.id }, orderBy: { version: 'desc' },
    include: { files: { where: { scan: { not: 'REJECTED' } } }, comments: { orderBy: { createdAt: 'asc' }, include: { author: { select: { fullName: true } } } } }
  });
  const a = target.assignment;
  const rubric = showFeedback && a.rubricId ? await db.rubric.findUnique({ where: { id: a.rubricId } }) : null;
  return {
    status: st.status, dueAt: st.dueAt, closeAt: st.closeAt,
    submissions: subs.map((s) => ({
      id: s.id, version: s.version, state: s.state, submittedAt: s.submittedAt, isLate: s.isLate, lateDays: s.lateDays, receiptCode: s.receiptCode,
      text: s.textContent, links: s.links, files: s.files.map(fileView),
      comments: showFeedback ? s.comments.map((c) => ({ id: c.id, body: c.body, fileId: c.fileId, lineNo: c.lineNo, author: c.author.fullName, createdAt: c.createdAt })) : []
    })),
    rubric: rubric && { criteria: rubric.criteria },
    grade: st.grade && showFeedback
      ? { status: st.grade.status, rawScore: st.grade.status === 'RELEASED' ? num(st.grade.rawScore) : null, finalScore: st.grade.status === 'RELEASED' ? num(st.grade.finalScore) : null, rubricPicks: st.grade.rubricPicks, feedback: st.grade.feedback, releasedAt: st.grade.releasedAt }
      : null
  };
}

/** Lưu điểm (nháp). Sửa điểm đã trả bắt buộc có lý do và được ghi nhật ký. */
export async function saveGrade(db: Db, user: AuthUser, targetId: string, studentId: string, input: GradeInput, ip?: string, now = new Date()) {
  const target = await staffTarget(db, user, targetId, now);
  await assertNotLocked(db, user, target.classId);
  const a = target.assignment;

  const latest = await db.submission.findFirst({ where: { targetId, studentId, state: 'SUBMITTED' }, orderBy: { version: 'desc' } });
  if (!latest) throw badRequest('Học sinh chưa nộp bài nên chưa chấm được.');

  let raw: number;
  let picks: Record<string, number> | null = null;
  if (a.rubricId && input.rubricPicks) {
    const rubric = await db.rubric.findUnique({ where: { id: a.rubricId } });
    if (!rubric) throw notFound('Rubric');
    try {
      raw = rubricTotal(rubric.criteria as unknown as RubricCriterion[], input.rubricPicks);
    } catch (e) {
      throw badRequest(e instanceof RangeError ? e.message : 'Rubric không hợp lệ.');
    }
    picks = input.rubricPicks;
  } else if (input.rawScore !== null && input.rawScore !== undefined) {
    raw = input.rawScore;
  } else {
    throw badRequest('Vui lòng nhập điểm hoặc chọn mức rubric.');
  }
  const max = scaleMax(a.gradingScale);
  if (raw > max) throw badRequest(`Điểm tối đa của bài này là ${max}.`);
  if (a.gradingScale === 'PASS_FAIL' && raw !== 0 && raw !== 1) throw badRequest('Bài Đạt/Chưa đạt chỉ nhận 1 (Đạt) hoặc 0 (Chưa đạt).');

  const rule = a.latePolicy === 'PENALTY' ? { perDayPercent: a.latePenaltyPerDay, maxPercent: a.latePenaltyMax } : null;
  const final = finalScore(raw, a.gradingScale, latest.isLate ? latest.lateDays : 0, rule);

  const existing = await db.grade.findUnique({ where: { targetId_studentId: { targetId, studentId } } });
  const released = existing?.status === 'RELEASED';
  if (released && !input.reason) throw badRequest('Bài đã trả. Vui lòng ghi lý do sửa điểm.', { reason: 'Vui lòng ghi lý do sửa điểm.' });

  const data = {
    gradedVersion: latest.version, rawScore: raw, finalScore: final, rubricPicks: picks ?? undefined, feedback: input.feedback, gradedById: user.id,
    status: released ? ('RELEASED' as const) : ('DRAFT' as const)
  };
  const saved = await db.$transaction(async (tx) => {
    const g = await tx.grade.upsert({
      where: { targetId_studentId: { targetId, studentId } },
      create: { targetId, studentId, ...data },
      update: data
    });
    if (released) {
      await writeAudit(tx, {
        actorId: user.id, action: 'grade.edit_after_release', entity: 'Grade', entityId: g.id, reason: input.reason, ip,
        before: { rawScore: num(existing!.rawScore), finalScore: num(existing!.finalScore), feedback: existing!.feedback },
        after: { rawScore: raw, finalScore: final, feedback: input.feedback }
      });
    }
    return g;
  });
  return { status: saved.status, rawScore: raw, finalScore: final, lateDays: latest.isLate ? latest.lateDays : 0 };
}

/** Trả bài hàng loạt: chỉ các điểm nháp đã có điểm; HS nhận thông báo. */
export async function releaseGrades(db: Db, user: AuthUser, targetId: string, studentIds: string[] | undefined, now = new Date()) {
  const target = await staffTarget(db, user, targetId, now);
  await assertNotLocked(db, user, target.classId);
  const where: Prisma.GradeWhereInput = { targetId, status: 'DRAFT', finalScore: { not: null }, ...(studentIds ? { studentId: { in: studentIds } } : {}) };
  const drafts = await db.grade.findMany({ where, select: { id: true, studentId: true } });
  if (drafts.length === 0) return { released: 0 };
  await db.grade.updateMany({ where: { id: { in: drafts.map((d) => d.id) } }, data: { status: 'RELEASED', releasedAt: now } });
  await notify(db, drafts.map((d) => ({ userId: d.studentId, type: 'GRADE_RELEASED' as const, payload: { targetId, title: target.assignment.title }, dedupeKey: `grade:${targetId}:${d.studentId}:${now.getTime()}` })));
  return { released: drafts.length };
}

/** Yêu cầu làm lại: mở lại cửa nộp riêng cho HS (Extension) và báo cho HS. */
export async function requestRevision(db: Db, user: AuthUser, targetId: string, studentId: string, input: { reason: string; newDueAt?: Date }, now = new Date()) {
  const target = await staffTarget(db, user, targetId, now);
  await assertNotLocked(db, user, target.classId);
  const latest = await db.submission.findFirst({ where: { targetId, studentId, state: 'SUBMITTED' }, orderBy: { version: 'desc' } });
  if (!latest) throw badRequest('Học sinh chưa nộp bài.');
  const dueAt = input.newDueAt ?? shiftByDays(now, 3);
  if (Number.isNaN(dueAt.getTime()) || dueAt.getTime() <= now.getTime()) throw badRequest('Hạn làm lại phải ở tương lai.', { newDueAt: 'Hạn làm lại phải ở tương lai.' });
  const closeAt = target.assignment.latePolicy === 'REJECT' ? dueAt : new Date(dueAt.getTime() + 7 * DAY_MS);
  await db.$transaction(async (tx) => {
    await tx.grade.upsert({
      where: { targetId_studentId: { targetId, studentId } },
      create: { targetId, studentId, status: 'REVISION_REQUESTED', feedback: input.reason, gradedById: user.id, gradedVersion: latest.version },
      update: { status: 'REVISION_REQUESTED', feedback: input.reason, gradedById: user.id, releasedAt: null }
    });
    await tx.extension.upsert({
      where: { targetId_studentId: { targetId, studentId } },
      create: { targetId, studentId, dueAt, closeAt, reason: input.reason },
      update: { dueAt, closeAt, reason: input.reason }
    });
    await writeAudit(tx, { actorId: user.id, action: 'grade.request_revision', entity: 'AssignmentTarget', entityId: targetId, reason: input.reason, after: { studentId, dueAt: dueAt.toISOString() } });
  });
  await notify(db, [{ userId: studentId, type: 'REVISION_REQUESTED', payload: { targetId, title: target.assignment.title, reason: input.reason, dueAt: dueAt.toISOString() }, dedupeKey: `rev:${targetId}:${studentId}:${now.getTime()}` }]);
}

export async function addComment(db: Db, user: AuthUser, submissionId: string, input: { body: string; fileId?: string | null; lineNo?: number | null }) {
  const sub = await db.submission.findUnique({ where: { id: submissionId }, include: { files: { select: { id: true } } } });
  if (!sub) throw notFound('Bài nộp');
  await staffTarget(db, user, sub.targetId);
  if (input.fileId && !sub.files.some((f) => f.id === input.fileId)) throw badRequest('File không thuộc bài nộp này.');
  const c = await db.comment.create({ data: { submissionId, authorId: user.id, body: input.body, fileId: input.fileId ?? null, lineNo: input.lineNo ?? null } });
  return { id: c.id };
}

export async function deleteComment(db: Db, user: AuthUser, commentId: string) {
  const c = await db.comment.findUnique({ where: { id: commentId }, include: { submission: { select: { targetId: true } } } });
  if (!c) throw notFound('Nhận xét');
  await staffTarget(db, user, c.submission.targetId);
  if (c.authorId !== user.id && !isAdmin(user)) throw forbidden();
  await db.comment.delete({ where: { id: commentId } });
}

export const listTemplates = (db: Db, userId: string) => db.commentTemplate.findMany({ where: { ownerId: userId }, orderBy: { createdAt: 'desc' }, select: { id: true, body: true, tags: true } });
export const createTemplate = (db: Db, userId: string, input: { body: string; tags: string[] }) => db.commentTemplate.create({ data: { ownerId: userId, ...input }, select: { id: true } });
export async function deleteTemplate(db: Db, userId: string, id: string) {
  const { count } = await db.commentTemplate.deleteMany({ where: { id, ownerId: userId } });
  if (count === 0) throw new AppError(404, 'NOT_FOUND', 'Câu nhận xét không tồn tại.');
}
