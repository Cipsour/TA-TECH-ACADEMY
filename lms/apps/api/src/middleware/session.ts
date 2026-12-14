import type { NextFunction, Request, Response } from 'express';
import type { Role } from '@ta-lms/shared';
import type { Db } from '../lib/prisma';
import { forbidden, unauthorized, AppError } from '../lib/errors';
import { sha256 } from '../lib/tokens';
import type { AuthUser } from '../types/express';

export const SESSION_COOKIE = 'ta_sid';
const TOUCH_INTERVAL_MS = 5 * 60 * 1000;
const REMEMBER_MS = 30 * 24 * 60 * 60 * 1000;

/** Đọc cookie phiên → gắn req.auth. Phiên hết hạn hoặc tài khoản bị khoá → coi như chưa đăng nhập. */
export function loadSession(db: Db) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    const token: unknown = req.cookies?.[SESSION_COOKIE];
    if (typeof token !== 'string' || token.length < 20 || token.length > 100) return next();
    const id = sha256(token);
    const session = await db.session.findUnique({ where: { id }, include: { user: true } });
    const now = Date.now();
    if (!session || session.expiresAt.getTime() <= now || session.user.status !== 'ACTIVE') return next();

    // Cập nhật lastSeenAt tối đa 5 phút/lần; phiên "Ghi nhớ" được gia hạn trượt 30 ngày.
    if (now - session.lastSeenAt.getTime() > TOUCH_INTERVAL_MS) {
      await db.session.update({
        where: { id },
        data: {
          lastSeenAt: new Date(now),
          ...(session.remember ? { expiresAt: new Date(now + REMEMBER_MS) } : {})
        }
      });
    }
    req.auth = { user: toAuthUser(session.user), sessionId: id };
    next();
  };
}

export function toAuthUser(u: {
  id: string;
  fullName: string;
  username: string | null;
  email: string | null;
  roles: Role[];
  mustChangePassword: boolean;
  isYoungLearner: boolean;
}): AuthUser {
  return {
    id: u.id,
    fullName: u.fullName,
    username: u.username,
    email: u.email,
    roles: u.roles,
    mustChangePassword: u.mustChangePassword,
    isYoungLearner: u.isYoungLearner
  };
}

/** Bắt buộc đăng nhập; tài khoản phải đổi mật khẩu tạm thì chỉ được gọi các API đổi mật khẩu. */
export function requireAuth(options: { allowPasswordChange?: boolean } = {}) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) throw unauthorized();
    if (req.auth.user.mustChangePassword && !options.allowPasswordChange) {
      throw new AppError(403, 'PASSWORD_CHANGE_REQUIRED', 'Em cần đổi mật khẩu tạm trước khi tiếp tục.');
    }
    next();
  };
}

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) throw unauthorized();
    if (!req.auth.user.roles.some((r) => roles.includes(r))) throw forbidden();
    next();
  };
}

export function currentUser(req: Request): AuthUser {
  if (!req.auth) throw unauthorized();
  return req.auth.user;
}

export const isStaff = (u: AuthUser) => u.roles.includes('ADMIN') || u.roles.includes('ASSISTANT');
export const isAdmin = (u: AuthUser) => u.roles.includes('ADMIN');
