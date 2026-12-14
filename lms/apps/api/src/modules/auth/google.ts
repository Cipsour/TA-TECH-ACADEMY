import { randomBytes } from 'node:crypto';
import type { User } from '@prisma/client';
import type { Db } from '../../lib/prisma';
import type { Env } from '../../config/env';
import { writeAudit } from '../../lib/audit';
import { AppError } from '../../lib/errors';
import { startSession, type LoginResult } from './auth.service';

const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const USERINFO_URL = 'https://openidconnect.googleapis.com/v1/userinfo';

export type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

export function googleEnabled(env: Pick<Env, 'GOOGLE_CLIENT_ID' | 'GOOGLE_CLIENT_SECRET'>): boolean {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
}

export const redirectUri = (env: Pick<Env, 'PUBLIC_URL'>) => `${env.PUBLIC_URL.replace(/\/$/, '')}/api/v1/auth/google/callback`;

export function newState(): string {
  return randomBytes(24).toString('base64url');
}

export function authorizeUrl(env: Pick<Env, 'GOOGLE_CLIENT_ID' | 'PUBLIC_URL'>, state: string): string {
  const q = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID ?? '', redirect_uri: redirectUri(env), response_type: 'code',
    scope: 'openid email profile', state, prompt: 'select_account', access_type: 'online'
  });
  return `${AUTH_URL}?${q.toString()}`;
}

interface GoogleProfile { sub: string; email: string; name: string }

/** Đổi code lấy hồ sơ Google. Chỉ chấp nhận email đã xác minh. */
export async function fetchProfile(env: Pick<Env, 'GOOGLE_CLIENT_ID' | 'GOOGLE_CLIENT_SECRET' | 'PUBLIC_URL'>, code: string, fetchImpl: FetchLike = fetch): Promise<GoogleProfile> {
  const tokenRes = await fetchImpl(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code, client_id: env.GOOGLE_CLIENT_ID ?? '', client_secret: env.GOOGLE_CLIENT_SECRET ?? '', redirect_uri: redirectUri(env), grant_type: 'authorization_code' }).toString(),
    signal: AbortSignal.timeout(10_000)
  });
  if (!tokenRes.ok) throw new AppError(401, 'GOOGLE_FAILED', 'Đăng nhập Google không thành công. Em thử lại nhé.');
  const token = (await tokenRes.json()) as { access_token?: string };
  if (!token.access_token) throw new AppError(401, 'GOOGLE_FAILED', 'Đăng nhập Google không thành công. Em thử lại nhé.');
  const infoRes = await fetchImpl(USERINFO_URL, { headers: { Authorization: `Bearer ${token.access_token}` }, signal: AbortSignal.timeout(10_000) });
  if (!infoRes.ok) throw new AppError(401, 'GOOGLE_FAILED', 'Không lấy được thông tin tài khoản Google.');
  const info = (await infoRes.json()) as { sub?: string; email?: string; email_verified?: boolean; name?: string };
  if (!info.sub || !info.email || info.email_verified !== true) throw new AppError(401, 'GOOGLE_EMAIL_UNVERIFIED', 'Email Google chưa được xác minh.');
  return { sub: info.sub, email: info.email.toLowerCase(), name: (info.name ?? info.email.split('@')[0] ?? 'Học sinh').trim().slice(0, 100) };
}

/**
 * Khớp tài khoản theo googleId, rồi theo email đã xác minh (liên kết vào tài khoản có sẵn).
 * Tài khoản mới là HS tự đăng ký: chỉ tạo khi đã tick đồng ý (consent) → consentMethod ONLINE.
 */
export async function loginWithGoogle(db: Db, profile: GoogleProfile, consent: boolean, meta: { userAgent?: string; ip?: string }): Promise<LoginResult> {
  let user: User | null = await db.user.findUnique({ where: { googleId: profile.sub } });
  if (!user) {
    const byEmail = await db.user.findUnique({ where: { email: profile.email } });
    if (byEmail) {
      user = await db.user.update({ where: { id: byEmail.id }, data: { googleId: profile.sub } });
      await writeAudit(db, { actorId: user.id, action: 'auth.google_link', entity: 'User', entityId: user.id, ip: meta.ip });
    }
  }
  if (!user) {
    if (!consent) throw new AppError(403, 'CONSENT_REQUIRED', 'Em cần tick đồng ý chính sách quyền riêng tư (và có phụ huynh đồng ý nếu dưới 18 tuổi) trước khi tạo tài khoản.');
    user = await db.user.create({
      data: { email: profile.email, googleId: profile.sub, fullName: profile.name, roles: ['STUDENT'], consentMethod: 'ONLINE', guardianConsentAt: new Date() }
    });
    await writeAudit(db, { actorId: user.id, action: 'auth.google_signup', entity: 'User', entityId: user.id, ip: meta.ip });
  }
  if (user.status !== 'ACTIVE') throw new AppError(403, 'ACCOUNT_DISABLED', 'Tài khoản đang bị khoá. Em liên hệ thầy/cô để được hỗ trợ.');
  const onlyStudent = user.roles.every((r) => r === 'STUDENT');
  if (onlyStudent && !user.consentMethod) throw new AppError(403, 'CONSENT_REQUIRED', 'Tài khoản chưa có xác nhận đồng ý của phụ huynh. Em báo thầy/cô nhé.');
  return startSession(db, user, true, meta);
}
