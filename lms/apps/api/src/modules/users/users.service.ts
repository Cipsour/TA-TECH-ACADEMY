import {
  baseUsername,
  generateTempPassword,
  uniqueUsername,
  validateStudentTable,
  type CreateStudentInput,
  type ImportCommitInput,
  type LoginSlip,
  type StudentImportResult
} from '@ta-lms/shared';
import type { Prisma } from '@prisma/client';
import type { Db } from '../../lib/prisma';
import { hashPassword } from '../../lib/password';
import { writeAudit } from '../../lib/audit';
import { badRequest, notFound } from '../../lib/errors';

/** Tập username đã có bắt đầu bằng các gốc cần dùng, để sinh username không trùng. */
async function takenUsernames(db: Db | Prisma.TransactionClient, bases: string[]): Promise<Set<string>> {
  const unique = [...new Set(bases.map((b) => b || 'hocsinh'))];
  const existing = await db.user.findMany({
    where: { OR: unique.map((b) => ({ username: { startsWith: b } })) },
    select: { username: true }
  });
  return new Set(existing.map((u) => u.username).filter((u): u is string => u !== null));
}

export interface ImportPreview extends StudentImportResult {
  /** Username dự kiến theo thứ tự rows (có thể đổi nếu có người khác tạo trùng trước khi xác nhận). */
  usernames: string[];
}

export async function previewImport(db: Db, table: string[][]): Promise<ImportPreview> {
  const result = validateStudentTable(table);
  const bases = result.rows.map((r) => baseUsername(r.fullName));
  const taken = await takenUsernames(db, bases);
  return { ...result, usernames: bases.map((b) => uniqueUsername(b, taken)) };
}

interface NewStudent {
  fullName: string;
  dob: string | null;
  note: string | null;
}

/**
 * Tạo hàng loạt tài khoản HS trong 1 transaction (lỗi 1 dòng → không tạo dòng nào).
 * Mật khẩu tạm chỉ trả về 1 lần để in phiếu; DB chỉ giữ hash.
 */
export async function createStudents(
  db: Db,
  actorId: string,
  students: NewStudent[],
  options: { classId?: string; isYoungLearner: boolean },
  now = new Date()
): Promise<LoginSlip[]> {
  if (options.classId) {
    const cls = await db.class.findUnique({ where: { id: options.classId } });
    if (!cls || cls.archivedAt) throw notFound('Lớp');
  }
  // Băm mật khẩu ngoài transaction (argon2 tốn ~50 ms/lần) để transaction ngắn.
  const prepared = await Promise.all(
    students.map(async (s) => {
      const temp = generateTempPassword();
      return { ...s, temp, passwordHash: await hashPassword(temp.value) };
    })
  );

  return db.$transaction(
    async (tx) => {
      const taken = await takenUsernames(tx, prepared.map((p) => baseUsername(p.fullName)));
      let nextNo = 1;
      if (options.classId) {
        const max = await tx.enrollment.aggregate({ where: { classId: options.classId }, _max: { studentNo: true } });
        nextNo = (max._max.studentNo ?? 0) + 1;
      }
      const slips: LoginSlip[] = [];
      for (const p of prepared) {
        const username = uniqueUsername(baseUsername(p.fullName), taken);
        const user = await tx.user.create({
          data: {
            username,
            fullName: p.fullName,
            dob: p.dob ? new Date(`${p.dob}T00:00:00Z`) : null,
            note: p.note,
            roles: ['STUDENT'],
            passwordHash: p.passwordHash,
            mustChangePassword: true,
            isYoungLearner: options.isYoungLearner,
            guardianConsentAt: now,
            consentMethod: 'PAPER',
            createdById: actorId
          }
        });
        if (options.classId) {
          await tx.enrollment.create({
            data: { classId: options.classId, userId: user.id, role: 'STUDENT', status: 'ACTIVE', studentNo: nextNo }
          });
          nextNo += 1;
        }
        slips.push({ userId: user.id, fullName: user.fullName, username, tempPassword: p.temp.printable, note: p.note });
      }
      await writeAudit(tx, {
        actorId,
        action: 'user.bulk_create',
        entity: 'User',
        entityId: slips.map((s) => s.userId).join(',').slice(0, 2000),
        after: { count: slips.length, classId: options.classId ?? null }
      });
      return slips;
    },
    { timeout: 60_000 }
  );
}

export function createStudent(db: Db, actorId: string, input: CreateStudentInput): Promise<LoginSlip[]> {
  return createStudents(db, actorId, [{ fullName: input.fullName, dob: input.dob ?? null, note: null }], {
    classId: input.classId,
    isYoungLearner: input.isYoungLearner
  });
}

export function commitImport(db: Db, actorId: string, input: ImportCommitInput): Promise<LoginSlip[]> {
  return createStudents(db, actorId, input.rows, { classId: input.classId, isYoungLearner: input.isYoungLearner });
}

/**
 * Đặt lại mật khẩu tạm cho 1 hoặc nhiều HS (quên mật khẩu, in lại phiếu cả lớp).
 * Bắt đổi lần đăng nhập sau, mở khoá, đăng xuất mọi thiết bị.
 */
export async function resetPasswords(db: Db, actorId: string, userIds: string[]): Promise<LoginSlip[]> {
  const users = await db.user.findMany({ where: { id: { in: userIds }, roles: { has: 'STUDENT' } } });
  if (users.length !== new Set(userIds).size) throw notFound('Học sinh');
  if (users.some((u) => !u.username)) throw badRequest('Tài khoản đăng nhập bằng Google không đặt lại mật khẩu được.');

  const prepared = await Promise.all(
    users.map(async (u) => {
      const temp = generateTempPassword();
      return { user: u, temp, passwordHash: await hashPassword(temp.value) };
    })
  );
  await db.$transaction(async (tx) => {
    for (const p of prepared) {
      await tx.user.update({
        where: { id: p.user.id },
        data: { passwordHash: p.passwordHash, mustChangePassword: true, failedLoginCount: 0, lockedUntil: null }
      });
      await tx.session.deleteMany({ where: { userId: p.user.id } });
      await writeAudit(tx, { actorId, action: 'user.password_reset', entity: 'User', entityId: p.user.id });
    }
  });
  return prepared.map((p) => ({
    userId: p.user.id,
    fullName: p.user.fullName,
    username: p.user.username as string,
    tempPassword: p.temp.printable,
    note: p.user.note
  }));
}

export async function setUserStatus(db: Db, actorId: string, userId: string, status: 'ACTIVE' | 'DISABLED', reason: string): Promise<void> {
  if (actorId === userId) throw badRequest('Không thể tự khoá tài khoản của mình.');
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user) throw notFound('Tài khoản');
  await db.$transaction(async (tx) => {
    await tx.user.update({ where: { id: userId }, data: { status } });
    if (status === 'DISABLED') await tx.session.deleteMany({ where: { userId } });
    await writeAudit(tx, { actorId, action: 'user.status', entity: 'User', entityId: userId, before: { status: user.status }, after: { status }, reason });
  });
}

export async function unlockUser(db: Db, actorId: string, userId: string): Promise<void> {
  const { count } = await db.user.updateMany({ where: { id: userId }, data: { lockedUntil: null, failedLoginCount: 0 } });
  if (count === 0) throw notFound('Tài khoản');
  await writeAudit(db, { actorId, action: 'user.unlock', entity: 'User', entityId: userId });
}

export async function listUsers(db: Db, q: { search?: string; role?: 'ADMIN' | 'ASSISTANT' | 'STUDENT' | 'PARENT'; page: number }) {
  const PAGE = 50;
  const where: Prisma.UserWhereInput = {
    ...(q.role ? { roles: { has: q.role } } : {}),
    ...(q.search
      ? {
          OR: [
            { fullName: { contains: q.search, mode: 'insensitive' } },
            { username: { contains: q.search.toLowerCase() } },
            { email: { contains: q.search.toLowerCase() } }
          ]
        }
      : {})
  };
  const [items, total] = await Promise.all([
    db.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (q.page - 1) * PAGE,
      take: PAGE,
      select: { id: true, fullName: true, username: true, email: true, roles: true, status: true, lockedUntil: true, lastLoginAt: true, mustChangePassword: true }
    }),
    db.user.count({ where })
  ]);
  return { items, total, page: q.page, pageSize: PAGE };
}
