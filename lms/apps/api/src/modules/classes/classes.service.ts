import { generateJoinCode, type CreateClassInput } from '@ta-lms/shared';
import { Prisma } from '@prisma/client';
import type { Db } from '../../lib/prisma';
import { badRequest, conflict, forbidden, notFound } from '../../lib/errors';
import { writeAudit } from '../../lib/audit';
import { isAdmin } from '../../middleware/session';
import type { AuthUser } from '../../types/express';

const DEFAULT_CATEGORIES = [
  { name: 'Bài tập', weight: 40, order: 0 },
  { name: 'Kiểm tra', weight: 60, order: 1 }
];

export async function createClass(db: Db, actorId: string, input: CreateClassInput) {
  if (input.courseId) {
    const course = await db.course.findUnique({ where: { id: input.courseId } });
    if (!course || course.archivedAt) throw notFound('Khóa học');
  }
  // Q-24: lớp trường tự duyệt; lớp khóa trả phí/ôn thi duyệt tay.
  const joinApproval = input.joinApproval ?? (input.type === 'SCHOOL' ? 'AUTO' : 'MANUAL');
  // Mã lớp ngẫu nhiên; trùng (rất hiếm) thì thử lại.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const cls = await db.class.create({
        data: {
          name: input.name,
          type: input.type,
          courseId: input.courseId ?? null,
          schoolYear: input.schoolYear ?? null,
          startDate: input.startDate ? new Date(`${input.startDate}T00:00:00Z`) : null,
          joinApproval,
          joinCode: generateJoinCode(),
          categories: { create: DEFAULT_CATEGORIES }
        }
      });
      await writeAudit(db, { actorId, action: 'class.create', entity: 'Class', entityId: cls.id, after: { name: cls.name } });
      return cls;
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') continue;
      throw err;
    }
  }
  throw conflict('Không tạo được mã lớp, thầy/cô thử lại nhé.');
}

/** Lớp em đang học/đang dạy. Admin thấy mọi lớp chưa lưu trữ. */
export async function listClasses(db: Db, user: AuthUser) {
  if (isAdmin(user)) {
    const classes = await db.class.findMany({
      where: { archivedAt: null },
      orderBy: { createdAt: 'desc' },
      include: {
        course: { select: { slug: true, title: true } },
        _count: { select: { enrollments: { where: { status: 'ACTIVE', role: 'STUDENT' } } } }
      }
    });
    const pending = await db.enrollment.groupBy({ by: ['classId'], where: { status: 'PENDING' }, _count: true });
    const pendingMap = new Map(pending.map((p) => [p.classId, p._count]));
    return classes.map((c) => ({
      id: c.id,
      name: c.name,
      type: c.type,
      joinCode: c.joinCode,
      course: c.course,
      myRole: 'ADMIN' as const,
      enrollmentStatus: 'ACTIVE' as const,
      studentCount: c._count.enrollments,
      pendingCount: pendingMap.get(c.id) ?? 0
    }));
  }
  const enrollments = await db.enrollment.findMany({
    where: { userId: user.id, status: { in: ['ACTIVE', 'PENDING'] }, class: { archivedAt: null } },
    include: { class: { include: { course: { select: { slug: true, title: true } } } } },
    orderBy: { joinedAt: 'desc' }
  });
  return enrollments.map((e) => ({
    id: e.class.id,
    name: e.class.name,
    type: e.class.type,
    // HS không cần mã lớp; trợ giảng cần để chia sẻ.
    joinCode: e.role === 'TA' ? e.class.joinCode : null,
    course: e.class.course,
    myRole: e.role,
    enrollmentStatus: e.status,
    studentCount: null,
    pendingCount: null
  }));
}

/** Quyền trong lớp: admin, trợ giảng của lớp, HS của lớp; còn lại → 404 (không lộ lớp tồn tại). */
export async function classRole(db: Db, user: AuthUser, classId: string): Promise<'ADMIN' | 'TA' | 'STUDENT'> {
  if (isAdmin(user)) {
    const exists = await db.class.count({ where: { id: classId } });
    if (!exists) throw notFound('Lớp');
    return 'ADMIN';
  }
  const e = await db.enrollment.findUnique({ where: { classId_userId: { classId, userId: user.id } } });
  if (!e || e.status !== 'ACTIVE') throw notFound('Lớp');
  return e.role;
}

export async function getClass(db: Db, user: AuthUser, classId: string) {
  const role = await classRole(db, user, classId);
  const cls = await db.class.findUniqueOrThrow({
    where: { id: classId },
    include: { course: { select: { id: true, slug: true, title: true } }, categories: { orderBy: { order: 'asc' } } }
  });
  const base = {
    id: cls.id,
    name: cls.name,
    type: cls.type,
    course: cls.course,
    schoolYear: cls.schoolYear,
    startDate: cls.startDate,
    myRole: role,
    categories: cls.categories.map((c) => ({ id: c.id, name: c.name, weight: c.weight }))
  };
  if (role === 'STUDENT') return { ...base, joinCode: null, joinApproval: null, members: null };

  const members = await db.enrollment.findMany({
    where: { classId, status: { in: ['ACTIVE', 'PENDING'] } },
    include: { user: { select: { id: true, fullName: true, username: true, email: true, lastLoginAt: true, mustChangePassword: true, lockedUntil: true } } },
    orderBy: [{ role: 'asc' }, { studentNo: 'asc' }, { joinedAt: 'asc' }]
  });
  return {
    ...base,
    joinCode: cls.joinCode,
    joinApproval: cls.joinApproval,
    members: members.map((m) => ({ ...m.user, role: m.role, status: m.status, studentNo: m.studentNo }))
  };
}

/** HS tham gia lớp bằng mã (HS-02). Gọi lại nhiều lần không tạo trùng. */
export async function joinClass(db: Db, user: AuthUser, code: string) {
  const cls = await db.class.findUnique({ where: { joinCode: code } });
  if (!cls || cls.archivedAt) throw notFound('Mã lớp');
  const existing = await db.enrollment.findUnique({ where: { classId_userId: { classId: cls.id, userId: user.id } } });
  if (existing?.status === 'ACTIVE') return { classId: cls.id, name: cls.name, status: 'ACTIVE' as const, alreadyMember: true };
  if (existing?.status === 'PENDING') return { classId: cls.id, name: cls.name, status: 'PENDING' as const, alreadyMember: true };
  const status = cls.joinApproval === 'AUTO' ? 'ACTIVE' : 'PENDING';
  await db.enrollment.upsert({
    where: { classId_userId: { classId: cls.id, userId: user.id } },
    update: { status, role: 'STUDENT', joinedAt: new Date() },
    create: { classId: cls.id, userId: user.id, role: 'STUDENT', status }
  });
  return { classId: cls.id, name: cls.name, status, alreadyMember: false };
}

export async function decideEnrollments(db: Db, actorId: string, classId: string, userIds: string[], decision: 'APPROVE' | 'REJECT') {
  return db.$transaction(async (tx) => {
    let nextNo = ((await tx.enrollment.aggregate({ where: { classId }, _max: { studentNo: true } }))._max.studentNo ?? 0) + 1;
    const pending = await tx.enrollment.findMany({ where: { classId, userId: { in: userIds }, status: 'PENDING' }, orderBy: { joinedAt: 'asc' } });
    for (const e of pending) {
      await tx.enrollment.update({
        where: { classId_userId: { classId, userId: e.userId } },
        data: decision === 'APPROVE' ? { status: 'ACTIVE', studentNo: nextNo++ } : { status: 'REMOVED' }
      });
    }
    await writeAudit(tx, { actorId, action: `enrollment.${decision.toLowerCase()}`, entity: 'Class', entityId: classId, after: { userIds: pending.map((p) => p.userId) } });
    return pending.length;
  });
}

/** Thêm HS hoặc trợ giảng có sẵn vào lớp. Trợ giảng cần vai trò hệ thống ASSISTANT. */
export async function addMembers(db: Db, actorId: string, classId: string, userIds: string[], role: 'STUDENT' | 'TA') {
  const users = await db.user.findMany({ where: { id: { in: userIds } }, select: { id: true, roles: true } });
  if (users.length !== new Set(userIds).size) throw notFound('Tài khoản');
  if (role === 'TA' && users.some((u) => !u.roles.includes('ASSISTANT') && !u.roles.includes('ADMIN'))) {
    throw badRequest('Tài khoản chưa có vai trò Trợ giảng.');
  }
  return db.$transaction(async (tx) => {
    let nextNo = ((await tx.enrollment.aggregate({ where: { classId }, _max: { studentNo: true } }))._max.studentNo ?? 0) + 1;
    for (const u of users) {
      await tx.enrollment.upsert({
        where: { classId_userId: { classId, userId: u.id } },
        update: { status: 'ACTIVE', role },
        create: { classId, userId: u.id, role, status: 'ACTIVE', studentNo: role === 'STUDENT' ? nextNo++ : null }
      });
    }
    await writeAudit(tx, { actorId, action: 'enrollment.add', entity: 'Class', entityId: classId, after: { userIds, role } });
    return users.length;
  });
}

export async function archiveClass(db: Db, actorId: string, classId: string) {
  const { count } = await db.class.updateMany({ where: { id: classId, archivedAt: null }, data: { archivedAt: new Date() } });
  if (count === 0) throw notFound('Lớp');
  await writeAudit(db, { actorId, action: 'class.archive', entity: 'Class', entityId: classId });
}

export async function studentIdsOfClass(db: Db, classId: string): Promise<string[]> {
  const rows = await db.enrollment.findMany({ where: { classId, role: 'STUDENT', status: 'ACTIVE' }, select: { userId: true } });
  return rows.map((r) => r.userId);
}

export function assertStaffRole(role: 'ADMIN' | 'TA' | 'STUDENT') {
  if (role === 'STUDENT') throw forbidden();
}
