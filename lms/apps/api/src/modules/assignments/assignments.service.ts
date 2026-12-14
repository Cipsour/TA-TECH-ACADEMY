import { SUBMISSION_STATUS_LABEL, defaultCloseAt, generateAccessCode, rubricMax, scaleMax, type AssignmentInput, type RubricCriterion, type RubricInput } from '@ta-lms/shared';
import { Prisma, type AssignmentTarget } from '@prisma/client';
import type { z } from 'zod';
import type { extensionSchema, targetInputSchema, targetPatchSchema } from '@ta-lms/shared';
import type { Db } from '../../lib/prisma';
import { badRequest, conflict, forbidden, notFound } from '../../lib/errors';
import { writeAudit } from '../../lib/audit';
import { studentStates } from '../../lib/status';
import { studentIdsOfTarget, targetAccess, targetVisibleToStudent } from '../../lib/targets';
import { isAdmin } from '../../middleware/session';
import type { AuthUser } from '../../types/express';
import { announceTarget } from '../notifications/notifications.service';

export async function createRubric(db: Db, actorId: string, input: RubricInput) {
  const r = await db.rubric.create({ data: { title: input.title, criteria: input.criteria as unknown as Prisma.InputJsonValue, ownerId: actorId } });
  await writeAudit(db, { actorId, action: 'rubric.create', entity: 'Rubric', entityId: r.id });
  return r;
}

export const listRubrics = (db: Db) =>
  db.rubric.findMany({ orderBy: { createdAt: 'desc' }, select: { id: true, title: true, criteria: true } });

export async function createAssignment(db: Db, actorId: string, input: AssignmentInput) {
  if (input.rubricId) {
    const rubric = await db.rubric.findUnique({ where: { id: input.rubricId } });
    if (!rubric) throw notFound('Rubric');
    if (rubricMax(rubric.criteria as unknown as RubricCriterion[]) !== scaleMax(input.gradingScale)) {
      throw badRequest(`Tổng điểm rubric phải bằng điểm tối đa của thang (${scaleMax(input.gradingScale)}).`, { rubricId: 'Tổng điểm rubric không khớp thang điểm.' });
    }
  }
  if (input.courseId && !(await db.course.count({ where: { id: input.courseId } }))) throw notFound('Khóa học');
  const a = await db.assignment.create({
    data: {
      title: input.title,
      instructions: input.instructions,
      courseId: input.courseId ?? null,
      submissionTypes: input.submissionTypes,
      allowedExt: input.allowedExt,
      maxFiles: input.maxFiles,
      maxFileSizeMb: input.maxFileSizeMb,
      maxTotalSizeMb: input.maxTotalSizeMb,
      gradingScale: input.gradingScale,
      rubricId: input.rubricId ?? null,
      latePolicy: input.latePolicy,
      latePenaltyPerDay: input.latePolicy === 'PENALTY' ? input.latePenaltyPerDay : 0,
      latePenaltyMax: input.latePolicy === 'PENALTY' ? input.latePenaltyMax : 0,
      missingAsZero: input.missingAsZero,
      shareExemplars: input.shareExemplars,
      createdById: actorId
    }
  });
  await writeAudit(db, { actorId, action: 'assignment.create', entity: 'Assignment', entityId: a.id });
  return a;
}

type TargetInput = z.output<typeof targetInputSchema>;

/** Giao 1 bài gốc cho 1 lớp / nhóm HS / mã / công khai, với mốc thời gian riêng (SRS mục 4). */
export async function addTarget(db: Db, actorId: string, assignmentId: string, input: TargetInput, now = new Date()) {
  const assignment = await db.assignment.findUnique({ where: { id: assignmentId } });
  if (!assignment) throw notFound('Bài tập');
  const closeAt = input.closeAt ?? defaultCloseAt(input.dueAt, assignment.latePolicy);

  let categoryId: string | null = null;
  if (input.scope === 'CLASS') {
    const cls = await db.class.findUnique({ where: { id: input.classId as string }, include: { categories: { orderBy: { order: 'asc' } } } });
    if (!cls || cls.archivedAt) throw notFound('Lớp');
    if (cls.gradesLockedAt) throw conflict('Lớp đã chốt điểm, không giao thêm bài được.');
    categoryId = input.categoryId ?? cls.categories[0]?.id ?? null;
    if (input.categoryId && !cls.categories.some((c) => c.id === input.categoryId)) throw badRequest('Nhóm điểm không thuộc lớp này.', { categoryId: 'Nhóm điểm không thuộc lớp này.' });
  }
  let studentIds: string[] = [];
  if (input.scope === 'STUDENTS') {
    studentIds = [...new Set(input.studentIds ?? [])];
    const found = await db.user.count({ where: { id: { in: studentIds }, roles: { has: 'STUDENT' } } });
    if (found !== studentIds.length) throw badRequest('Có học sinh không tồn tại trong danh sách.', { studentIds: 'Danh sách học sinh không hợp lệ.' });
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const t = await db.assignmentTarget.create({
        data: {
          assignmentId,
          scope: input.scope,
          classId: input.scope === 'CLASS' ? (input.classId as string) : null,
          categoryId,
          accessCode: input.scope === 'CODE' ? generateAccessCode() : null,
          openAt: input.openAt,
          dueAt: input.dueAt,
          closeAt,
          status: input.status,
          ...(input.scope === 'STUDENTS' ? { students: { create: studentIds.map((userId) => ({ userId })) } } : {})
        }
      });
      await writeAudit(db, { actorId, action: 'target.create', entity: 'AssignmentTarget', entityId: t.id, after: { scope: t.scope, classId: t.classId } });
      if (t.status !== 'DRAFT' && t.openAt.getTime() <= now.getTime()) await announceTarget(db, t.id);
      return t;
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') continue; // trùng accessCode
      throw err;
    }
  }
  throw conflict('Không tạo được mã bài, thầy/cô thử lại nhé.');
}

export async function updateTarget(db: Db, actorId: string, id: string, patch: z.output<typeof targetPatchSchema>, now = new Date()) {
  const t = await db.assignmentTarget.findUnique({ where: { id } });
  if (!t) throw notFound('Bài giao');
  const next = { openAt: patch.openAt ?? t.openAt, dueAt: patch.dueAt ?? t.dueAt, closeAt: patch.closeAt ?? t.closeAt };
  if (next.dueAt < next.openAt || next.closeAt < next.dueAt) throw badRequest('Thứ tự thời gian phải là: mở bài ≤ hạn nộp ≤ đóng bài.');
  const updated = await db.assignmentTarget.update({
    where: { id },
    data: { ...next, ...(patch.status ? { status: patch.status } : {}), ...(patch.categoryId !== undefined ? { categoryId: patch.categoryId } : {}) }
  });
  await writeAudit(db, {
    actorId, action: 'target.update', entity: 'AssignmentTarget', entityId: id,
    before: { dueAt: t.dueAt.toISOString(), status: t.status }, after: { dueAt: updated.dueAt.toISOString(), status: updated.status }
  });
  if (updated.status !== 'DRAFT' && updated.openAt <= now) await announceTarget(db, id);
  return updated;
}

export async function deleteTarget(db: Db, actorId: string, id: string) {
  if (await db.submission.count({ where: { targetId: id } })) throw conflict('Bài giao đã có học sinh nộp, không xoá được. Hãy chuyển về Nháp để ẩn.');
  const { count } = await db.assignmentTarget.deleteMany({ where: { id } });
  if (!count) throw notFound('Bài giao');
  await writeAudit(db, { actorId, action: 'target.delete', entity: 'AssignmentTarget', entityId: id });
}

export async function addExtension(db: Db, user: AuthUser, targetId: string, input: z.output<typeof extensionSchema>) {
  const { target, role } = await targetAccess(db, user, targetId);
  if (role !== 'STAFF') throw forbidden();
  const closeAt = new Date(Math.max(target.closeAt.getTime(), input.dueAt.getTime()) + (target.closeAt.getTime() - target.dueAt.getTime()));
  await db.extension.upsert({
    where: { targetId_studentId: { targetId, studentId: input.studentId } },
    update: { dueAt: input.dueAt, closeAt, reason: input.reason },
    create: { targetId, studentId: input.studentId, dueAt: input.dueAt, closeAt, reason: input.reason }
  });
  await writeAudit(db, { actorId: user.id, action: 'extension.set', entity: 'AssignmentTarget', entityId: targetId, after: { studentId: input.studentId, dueAt: input.dueAt.toISOString() }, reason: input.reason });
}

const label = (s: keyof typeof SUBMISSION_STATUS_LABEL) => SUBMISSION_STATUS_LABEL[s];

/** Chi tiết bài giao. HS không bao giờ thấy điểm nháp. */
export async function targetDetail(db: Db, user: AuthUser, targetId: string, now = new Date()) {
  const { target, role } = await targetAccess(db, user, targetId, now);
  const a = target.assignment;
  const rubric = a.rubricId ? await db.rubric.findUnique({ where: { id: a.rubricId } }) : null;
  const cls = target.classId ? await db.class.findUnique({ where: { id: target.classId }, select: { id: true, name: true, gradesLockedAt: true } }) : null;
  const base = {
    id: target.id,
    scope: target.scope,
    role,
    status: target.status,
    class: cls ? { id: cls.id, name: cls.name } : null,
    accessCode: role === 'STAFF' ? target.accessCode : null,
    assignment: {
      id: a.id, title: a.title, instructions: a.instructions, submissionTypes: a.submissionTypes, allowedExt: a.allowedExt,
      maxFiles: a.maxFiles, maxFileSizeMb: a.maxFileSizeMb, maxTotalSizeMb: a.maxTotalSizeMb, gradingScale: a.gradingScale,
      latePolicy: a.latePolicy, latePenaltyPerDay: a.latePenaltyPerDay, latePenaltyMax: a.latePenaltyMax, missingAsZero: a.missingAsZero,
      rubric: rubric ? { id: rubric.id, title: rubric.title, criteria: rubric.criteria } : null
    },
    openAt: target.openAt
  };
  if (role === 'STAFF') {
    return { ...base, dueAt: target.dueAt, closeAt: target.closeAt, gradesLocked: !!cls?.gradesLockedAt, me: null };
  }
  const state = (await studentStates(db, user.id, [target], 'STUDENT', now)).get(target.id);
  if (!state) throw notFound('Bài tập');
  const versions = await db.submission.findMany({
    where: { targetId, studentId: user.id }, orderBy: { version: 'desc' },
    include: { files: { select: { id: true, originalName: true, mime: true, sizeBytes: true } } }
  });
  const g = state.grade && state.grade.status !== 'DRAFT' ? state.grade : null;
  return {
    ...base,
    dueAt: state.dueAt,
    closeAt: state.closeAt,
    gradesLocked: false,
    me: {
      status: state.status,
      statusLabel: label(state.status),
      versions: versions.map((v) => ({ id: v.id, version: v.version, state: v.state, submittedAt: v.submittedAt, isLate: v.isLate, lateDays: v.lateDays, receiptCode: v.receiptCode, text: v.textContent, links: v.links, files: v.files })),
      grade: g ? {
        status: g.status, finalScore: g.finalScore === null ? null : Number(g.finalScore), rawScore: g.rawScore === null ? null : Number(g.rawScore),
        rubricPicks: g.rubricPicks, feedback: g.feedback, releasedAt: g.releasedAt, gradedVersion: g.gradedVersion
      } : null
    }
  };
}

export interface AssignmentRow {
  targetId: string;
  title: string;
  className: string | null;
  scope: AssignmentTarget['scope'];
  dueAt: Date;
  status: keyof typeof SUBMISSION_STATUS_LABEL;
  statusLabel: string;
  score: number | null;
  scale: 'TEN' | 'HUNDRED' | 'PASS_FAIL';
}

/** Mọi bài của HS: bài trong lớp đang học, bài giao riêng, bài mở đã tham gia/đã nộp. */
export async function myAssignments(db: Db, user: AuthUser, filter: 'all' | 'todo' | 'submitted' | 'graded' | 'overdue', now = new Date()): Promise<AssignmentRow[]> {
  const targets = await db.assignmentTarget.findMany({
    where: {
      status: { not: 'DRAFT' },
      openAt: { lte: now },
      OR: [
        { scope: 'CLASS', class: { archivedAt: null, enrollments: { some: { userId: user.id, status: 'ACTIVE', role: 'STUDENT' } } } },
        { scope: { in: ['STUDENTS', 'CODE'] }, students: { some: { userId: user.id } } },
        { scope: 'PUBLIC', submissions: { some: { studentId: user.id } } }
      ]
    },
    include: { assignment: { select: { title: true, gradingScale: true } }, class: { select: { name: true } } },
    orderBy: { dueAt: 'asc' },
    take: 500
  });
  const states = await studentStates(db, user.id, targets, 'STUDENT', now);
  const rows = targets.map((t): AssignmentRow => {
    const s = states.get(t.id)!;
    const released = s.grade?.status === 'RELEASED' && s.grade.finalScore !== null;
    return {
      targetId: t.id, title: t.assignment.title, className: t.class?.name ?? null, scope: t.scope, dueAt: s.dueAt,
      status: s.status, statusLabel: label(s.status), score: released ? Number(s.grade!.finalScore) : null, scale: t.assignment.gradingScale
    };
  });
  const todo = new Set(['NOT_SUBMITTED', 'REVISION_REQUESTED']);
  return rows.filter((r) => {
    if (filter === 'todo') return todo.has(r.status) && r.dueAt.getTime() >= now.getTime();
    if (filter === 'submitted') return ['SUBMITTED', 'SUBMITTED_LATE', 'RESUBMITTED', 'GRADING'].includes(r.status);
    if (filter === 'graded') return r.status === 'RETURNED';
    if (filter === 'overdue') return r.status === 'MISSING' || (todo.has(r.status) && r.dueAt.getTime() < now.getTime());
    return true;
  });
}

export async function classTargets(db: Db, user: AuthUser, classId: string, now = new Date()) {
  const staff = isAdmin(user) || !!(await db.enrollment.findFirst({ where: { classId, userId: user.id, role: 'TA', status: 'ACTIVE' } }));
  if (!staff) {
    const e = await db.enrollment.findUnique({ where: { classId_userId: { classId, userId: user.id } } });
    if (e?.status !== 'ACTIVE') throw notFound('Lớp');
  }
  const targets = await db.assignmentTarget.findMany({
    where: { classId, ...(staff ? {} : { scope: 'CLASS', status: { not: 'DRAFT' }, openAt: { lte: now } }) },
    include: { assignment: { select: { title: true, gradingScale: true } }, category: { select: { name: true } } },
    orderBy: { dueAt: 'asc' }
  });
  if (staff) {
    const counts = await db.submission.groupBy({ by: ['targetId'], where: { targetId: { in: targets.map((t) => t.id) }, state: 'SUBMITTED' }, _count: { studentId: true } });
    const graded = await db.grade.groupBy({ by: ['targetId'], where: { targetId: { in: targets.map((t) => t.id) }, status: { in: ['RELEASED', 'REVISION_REQUESTED'] } }, _count: true });
    const submitted = new Map(counts.map((c) => [c.targetId, c._count.studentId]));
    const gradedMap = new Map(graded.map((g) => [g.targetId, g._count]));
    return targets.map((t) => ({
      targetId: t.id, title: t.assignment.title, category: t.category?.name ?? null, status: t.status,
      openAt: t.openAt, dueAt: t.dueAt, submittedCount: submitted.get(t.id) ?? 0, returnedCount: gradedMap.get(t.id) ?? 0
    }));
  }
  const states = await studentStates(db, user.id, targets, 'STUDENT', now);
  return targets.map((t) => {
    const s = states.get(t.id)!;
    return { targetId: t.id, title: t.assignment.title, category: t.category?.name ?? null, status: t.status, openAt: t.openAt, dueAt: s.dueAt, myStatus: s.status, myStatusLabel: label(s.status) };
  });
}

/** Không gian mở (HS-09): bài công khai + nhập mã để mở bài ẩn. */
export async function openSpace(db: Db, user: AuthUser, now = new Date()) {
  const targets = await db.assignmentTarget.findMany({
    where: { scope: 'PUBLIC', status: { not: 'DRAFT' }, openAt: { lte: now }, closeAt: { gte: now } },
    include: { assignment: { select: { title: true } } }, orderBy: { dueAt: 'asc' }, take: 100
  });
  const states = await studentStates(db, user.id, targets, 'STUDENT', now);
  return targets.map((t) => ({ targetId: t.id, title: t.assignment.title, dueAt: t.dueAt, myStatus: states.get(t.id)!.status, myStatusLabel: label(states.get(t.id)!.status) }));
}

export async function joinByCode(db: Db, user: AuthUser, code: string, now = new Date()) {
  const t = await db.assignmentTarget.findUnique({ where: { accessCode: code }, include: { assignment: { select: { title: true } } } });
  if (!t || !targetVisibleToStudent(t, now) || t.closeAt < now) throw notFound('Mã bài');
  await db.assignmentTargetStudent.upsert({ where: { targetId_userId: { targetId: t.id, userId: user.id } }, update: {}, create: { targetId: t.id, userId: user.id } });
  return { targetId: t.id, title: t.assignment.title };
}

/** Dashboard HS-01. */
export async function dashboardData(db: Db, user: AuthUser, now = new Date()) {
  const rows = await myAssignments(db, user, 'all', now);
  const dueSoon = rows
    .filter((r) => (r.status === 'NOT_SUBMITTED' || r.status === 'REVISION_REQUESTED') && r.dueAt.getTime() >= now.getTime() - 24 * 3600_000)
    .sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime())
    .slice(0, 8)
    .map((r) => ({ ...r, urgent: r.dueAt.getTime() - now.getTime() < 24 * 3600_000 }));
  const graded = await db.grade.findMany({
    where: { studentId: user.id, status: 'RELEASED' }, orderBy: { releasedAt: 'desc' }, take: 5,
    include: { target: { include: { assignment: { select: { title: true, gradingScale: true } } } } }
  });
  return {
    dueSoon,
    recentlyGraded: graded.map((g) => ({ targetId: g.targetId, title: g.target.assignment.title, score: g.finalScore === null ? null : Number(g.finalScore), scale: g.target.assignment.gradingScale, releasedAt: g.releasedAt }))
  };
}

export { studentIdsOfTarget };
