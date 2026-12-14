import type { Assignment, AssignmentTarget } from '@prisma/client';
import type { Db } from './prisma';
import { notFound } from './errors';
import { isAdmin } from '../middleware/session';
import type { AuthUser } from '../types/express';

export type TargetWithAssignment = AssignmentTarget & { assignment: Assignment };
export type TargetRole = 'STUDENT' | 'STAFF';

/** HS thấy bài khi đã "mở" (không phải Nháp và đã tới openAt). */
export function targetVisibleToStudent(t: Pick<AssignmentTarget, 'status' | 'openAt'>, now: Date): boolean {
  return t.status !== 'DRAFT' && t.openAt.getTime() <= now.getTime();
}

/**
 * Quyền trên 1 bài giao (SRS mục 2 + 4):
 * - Admin: toàn quyền; trợ giảng ACTIVE của lớp chứa bài: chấm/xem.
 * - HS: CLASS → đang học lớp đó; STUDENTS/CODE → có tên trong danh sách (CODE: đã nhập đúng mã); PUBLIC → mọi tài khoản.
 * Không đủ quyền → 404 (không lộ sự tồn tại của bài).
 */
export async function targetAccess(db: Db, user: AuthUser, targetId: string, now = new Date()): Promise<{ target: TargetWithAssignment; role: TargetRole }> {
  const target = await db.assignmentTarget.findUnique({ where: { id: targetId }, include: { assignment: true } });
  if (!target) throw notFound('Bài tập');
  if (isAdmin(user)) return { target, role: 'STAFF' };

  if (target.classId) {
    const e = await db.enrollment.findUnique({ where: { classId_userId: { classId: target.classId, userId: user.id } } });
    if (e?.status === 'ACTIVE' && e.role === 'TA') return { target, role: 'STAFF' };
    if (target.scope === 'CLASS') {
      if (e?.status === 'ACTIVE' && e.role === 'STUDENT' && targetVisibleToStudent(target, now)) return { target, role: 'STUDENT' };
      throw notFound('Bài tập');
    }
  }
  if (!targetVisibleToStudent(target, now)) throw notFound('Bài tập');
  if (target.scope === 'PUBLIC') return { target, role: 'STUDENT' };
  if (target.scope === 'STUDENTS' || target.scope === 'CODE') {
    const listed = await db.assignmentTargetStudent.findUnique({ where: { targetId_userId: { targetId, userId: user.id } } });
    if (listed) return { target, role: 'STUDENT' };
  }
  throw notFound('Bài tập');
}

/** HS thuộc phạm vi giao (để nhắc hạn, bảng chấm). PUBLIC không có danh sách cố định. */
export async function studentIdsOfTarget(db: Db, target: Pick<AssignmentTarget, 'id' | 'scope' | 'classId'>): Promise<string[]> {
  if (target.scope === 'CLASS' && target.classId) {
    const rows = await db.enrollment.findMany({ where: { classId: target.classId, role: 'STUDENT', status: 'ACTIVE' }, select: { userId: true } });
    return rows.map((r) => r.userId);
  }
  if (target.scope === 'STUDENTS' || target.scope === 'CODE') {
    const rows = await db.assignmentTargetStudent.findMany({ where: { targetId: target.id }, select: { userId: true } });
    return rows.map((r) => r.userId);
  }
  return [];
}

/** Người chấm bài: mọi admin + trợ giảng ACTIVE của lớp chứa bài. */
export async function staffIdsOfTarget(db: Db, target: Pick<AssignmentTarget, 'classId'>): Promise<string[]> {
  const admins = await db.user.findMany({ where: { roles: { has: 'ADMIN' }, status: 'ACTIVE' }, select: { id: true } });
  const tas = target.classId
    ? await db.enrollment.findMany({ where: { classId: target.classId, role: 'TA', status: 'ACTIVE' }, select: { userId: true } })
    : [];
  return [...new Set([...admins.map((a) => a.id), ...tas.map((t) => t.userId)])];
}
