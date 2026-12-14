import { checkPasswordPolicy, type LoginInput, type ChangePasswordInput } from '@ta-lms/shared';
import type { User } from '@prisma/client';
import type { Db } from '../../lib/prisma';
import { AppError, badRequest } from '../../lib/errors';
import { getDummyHash, hashPassword, verifyPassword } from '../../lib/password';
import { newSessionToken } from '../../lib/tokens';
import { writeAudit } from '../../lib/audit';

export const MAX_FAILED_LOGINS = 5;
export const LOCK_MINUTES = 15;
export const SESSION_HOURS = 12;
export const REMEMBER_DAYS = 30;

const INVALID = () => new AppError(401, 'INVALID_CREDENTIALS', 'Tên đăng nhập hoặc mật khẩu chưa đúng.');

export interface LoginResult {
  token: string;
  expiresAt: Date;
  remember: boolean;
  user: User;
}

/**
 * Đăng nhập bằng username hoặc email.
 * - Khoá 15 phút sau 5 lần sai liên tiếp (theo tài khoản, không theo IP – Q-16).
 * - Username không tồn tại vẫn chạy argon2 trên hash giả để thời gian phản hồi như nhau.
 * - HS chưa có đồng ý của phụ huynh không đăng nhập được (Q-47).
 */
export async function login(db: Db, input: LoginInput, meta: { userAgent?: string; ip?: string }, now = new Date()): Promise<LoginResult> {
  const where = input.identifier.includes('@') ? { email: input.identifier } : { username: input.identifier };
  const user = await db.user.findUnique({ where });

  if (!user || !user.passwordHash) {
    await verifyPassword(await getDummyHash(), input.password);
    throw INVALID();
  }
  if (user.lockedUntil && user.lockedUntil.getTime() > now.getTime()) {
    const minutes = Math.ceil((user.lockedUntil.getTime() - now.getTime()) / 60000);
    throw new AppError(423, 'ACCOUNT_LOCKED', `Em nhập sai quá ${MAX_FAILED_LOGINS} lần. Thử lại sau ${minutes} phút hoặc nhờ thầy/cô mở khoá.`);
  }

  // Mật khẩu tạm in dạng "kx7m-p4qa": cho phép gõ có hoặc không có dấu gạch.
  const ok =
    (await verifyPassword(user.passwordHash, input.password)) ||
    (user.mustChangePassword && /^[a-z2-9]{4}-[a-z2-9]{4}$/.test(input.password) && (await verifyPassword(user.passwordHash, input.password.replace('-', ''))));

  if (!ok) {
    const failed = user.failedLoginCount + 1;
    const lock = failed >= MAX_FAILED_LOGINS;
    await db.user.update({
      where: { id: user.id },
      data: {
        failedLoginCount: lock ? 0 : failed,
        lockedUntil: lock ? new Date(now.getTime() + LOCK_MINUTES * 60000) : user.lockedUntil
      }
    });
    if (lock) {
      await writeAudit(db, { actorId: null, action: 'auth.locked', entity: 'User', entityId: user.id, ip: meta.ip });
      throw new AppError(423, 'ACCOUNT_LOCKED', `Em nhập sai quá ${MAX_FAILED_LOGINS} lần. Thử lại sau ${LOCK_MINUTES} phút hoặc nhờ thầy/cô mở khoá.`);
    }
    throw INVALID();
  }

  if (user.status !== 'ACTIVE') {
    throw new AppError(403, 'ACCOUNT_DISABLED', 'Tài khoản đang bị khoá. Em liên hệ thầy/cô để được hỗ trợ.');
  }
  const onlyStudent = user.roles.length > 0 && user.roles.every((r) => r === 'STUDENT');
  if (onlyStudent && !user.consentMethod) {
    throw new AppError(403, 'CONSENT_REQUIRED', 'Tài khoản chưa có xác nhận đồng ý của phụ huynh. Em báo thầy/cô nhé.');
  }

  return startSession(db, user, input.remember, meta, now);
}

/** Tạo phiên đăng nhập (DB chỉ lưu SHA-256 của token) và xoá bộ đếm đăng nhập sai. */
export async function startSession(db: Db, user: User, remember: boolean, meta: { userAgent?: string }, now = new Date()): Promise<LoginResult> {
  const { token, id } = newSessionToken();
  const expiresAt = new Date(now.getTime() + (remember ? REMEMBER_DAYS * 24 : SESSION_HOURS) * 3600_000);
  await db.$transaction([
    db.session.create({ data: { id, userId: user.id, expiresAt, remember, userAgent: meta.userAgent?.slice(0, 300) ?? null } }),
    db.user.update({ where: { id: user.id }, data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: now } })
  ]);
  return { token, expiresAt, remember, user };
}

export async function logout(db: Db, sessionId: string): Promise<void> {
  await db.session.deleteMany({ where: { id: sessionId } });
}

/** "Đăng xuất mọi thiết bị" (Q-22). */
export async function logoutAll(db: Db, userId: string): Promise<number> {
  const { count } = await db.session.deleteMany({ where: { userId } });
  return count;
}

/** Đổi mật khẩu; xoá mọi phiên khác để thiết bị lạ (nếu có) bị đăng xuất. */
export async function changePassword(db: Db, userId: string, sessionId: string, input: ChangePasswordInput): Promise<void> {
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  if (!user.passwordHash || !(await verifyPassword(user.passwordHash, input.currentPassword.replace(/^([a-z2-9]{4})-([a-z2-9]{4})$/, '$1$2')))) {
    throw badRequest('Mật khẩu hiện tại chưa đúng.', { currentPassword: 'Mật khẩu hiện tại chưa đúng.' });
  }
  const problems = checkPasswordPolicy({ password: input.newPassword, isYoungLearner: user.isYoungLearner, username: user.username });
  if (problems.length > 0) throw badRequest(problems[0] as string, { newPassword: problems[0] as string });

  const passwordHash = await hashPassword(input.newPassword);
  await db.$transaction([
    db.user.update({ where: { id: userId }, data: { passwordHash, mustChangePassword: false } }),
    db.session.deleteMany({ where: { userId, id: { not: sessionId } } }),
    db.auditLog.create({ data: { actorId: userId, action: 'auth.password_changed', entity: 'User', entityId: userId } })
  ]);
}

/** Dọn phiên hết hạn (gọi định kỳ). */
export async function purgeExpiredSessions(db: Db, now = new Date()): Promise<number> {
  const { count } = await db.session.deleteMany({ where: { expiresAt: { lt: now } } });
  return count;
}
