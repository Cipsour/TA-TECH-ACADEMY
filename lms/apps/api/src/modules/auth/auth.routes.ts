import { Router, type CookieOptions, type Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import { changePasswordSchema, loginSchema, type MeUser } from '@ta-lms/shared';
import type { Db } from '../../lib/prisma';
import type { Env } from '../../config/env';
import { parseBody } from '../../middleware/validate';
import { currentUser, requireAuth, SESSION_COOKIE, toAuthUser } from '../../middleware/session';
import { changePassword, login, logout, logoutAll } from './auth.service';
import type { AuthUser } from '../../types/express';

export function toMeUser(u: AuthUser): MeUser {
  return { ...u };
}

export function authRouter(db: Db, env: Env): Router {
  const r = Router();

  // 60 lần/phút/IP: đủ cho cả phòng máy dùng chung 1 IP NAT (Q-16); khoá chính theo tài khoản.
  const loginLimiter = rateLimit({
    windowMs: 60_000,
    limit: env.NODE_ENV === 'test' ? 1000 : 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { code: 'RATE_LIMITED', message: 'Có quá nhiều lượt đăng nhập. Em đợi 1 phút rồi thử lại nhé.' }
  });

  const cookieBase: CookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {})
  };

  const clearCookie = (res: Response) => res.clearCookie(SESSION_COOKIE, cookieBase);

  r.post('/login', loginLimiter, async (req, res) => {
    const input = parseBody(loginSchema, req.body);
    const result = await login(db, input, { userAgent: req.headers['user-agent'], ip: req.ip });
    // Không "Ghi nhớ" → cookie phiên (mất khi đóng trình duyệt), server vẫn giới hạn 12 giờ.
    res.cookie(SESSION_COOKIE, result.token, result.remember ? { ...cookieBase, expires: result.expiresAt } : cookieBase);
    res.json({ user: toMeUser(toAuthUser(result.user)) });
  });

  r.post('/logout', async (req, res) => {
    if (req.auth) await logout(db, req.auth.sessionId);
    clearCookie(res);
    res.status(204).end();
  });

  r.post('/logout-all', requireAuth({ allowPasswordChange: true }), async (req, res) => {
    await logoutAll(db, currentUser(req).id);
    clearCookie(res);
    res.status(204).end();
  });

  /** Web chính gọi kèm credentials để hiện avatar + "Vào lớp học". 200 + user: null khi chưa đăng nhập. */
  r.get('/me', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ user: req.auth ? toMeUser(req.auth.user) : null });
  });

  r.post('/change-password', requireAuth({ allowPasswordChange: true }), async (req, res) => {
    const input = parseBody(changePasswordSchema, req.body);
    const auth = req.auth;
    if (!auth) return;
    await changePassword(db, auth.user.id, auth.sessionId, input);
    res.json({ ok: true });
  });

  return r;
}
