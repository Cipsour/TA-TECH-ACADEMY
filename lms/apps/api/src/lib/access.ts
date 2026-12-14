import { isPublished } from '@ta-lms/shared';
import type { Db } from './prisma';
import { forbidden, notFound } from './errors';
import { isAdmin } from '../middleware/session';
import type { AuthUser } from '../types/express';

/**
 * Quyền xem khóa học: admin và trợ giảng của lớp thuộc khóa là STAFF (thấy cả bản nháp);
 * HS đang học lớp thuộc khóa là STUDENT (chỉ thấy phần đã mở). Còn lại → 404, không lộ khóa tồn tại.
 */
export async function courseRole(db: Db, user: AuthUser, courseId: string): Promise<'STAFF' | 'STUDENT'> {
  const course = await db.course.findUnique({ where: { id: courseId }, select: { id: true } });
  if (!course) throw notFound('Khóa học');
  if (isAdmin(user)) return 'STAFF';
  const enrollment = await db.enrollment.findFirst({
    where: { userId: user.id, status: 'ACTIVE', class: { courseId, archivedAt: null } },
    select: { role: true }
  });
  if (!enrollment) throw notFound('Khóa học');
  return enrollment.role === 'TA' ? 'STAFF' : 'STUDENT';
}

export function requireAdmin(user: AuthUser): void {
  if (!isAdmin(user)) throw forbidden();
}

export const visibleNow = isPublished;
