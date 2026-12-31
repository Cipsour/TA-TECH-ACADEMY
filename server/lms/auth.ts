import crypto from 'crypto';
import type { Request, RequestHandler } from 'express';
import { findUserById, type User, type UserRole } from '../db';
import { HttpError, wrap } from './http';

const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const sessions = new WeakMap<Request, User>();

interface TokenPayload {
  userId: string;
  exp: number;
  /** Dấu vân tay của hash mật khẩu: đổi mật khẩu là token cũ hết hiệu lực. */
  pv: string;
}

/** Đọc env khi gọi (không phải lúc import) vì dotenv nạp sau khi import. */
function secret(): string {
  return process.env.JWT_SECRET || 'dev-only-jwt-secret-do-not-use-in-production';
}

export function assertAuthConfig(): void {
  if (process.env.NODE_ENV !== 'production') return;
  if ((process.env.JWT_SECRET ?? '').length < 32) throw new Error('JWT_SECRET phải có ít nhất 32 ký tự khi NODE_ENV=production');
  if ((process.env.AUTH_SALT ?? '').length < 16) throw new Error('AUTH_SALT phải có ít nhất 16 ký tự khi NODE_ENV=production');
}

const hmac = (data: string) => crypto.createHmac('sha256', secret()).update(data).digest();
const passwordFingerprint = (user: User) => hmac(`pv:${user.passwordHash}`).toString('base64url').slice(0, 22);

export function issueToken(user: User): string {
  const payload: TokenPayload & { email: string; role: UserRole; name: string } = {
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    pv: passwordFingerprint(user),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${data}.${hmac(data).toString('base64url')}`;
}

function verifyToken(token: string): TokenPayload | null {
  const [data, signature, ...rest] = token.split('.');
  if (!data || !signature || rest.length > 0) return null;
  const actual = Buffer.from(signature, 'base64url');
  const expected = hmac(data);
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
  try {
    const p = JSON.parse(Buffer.from(data, 'base64url').toString('utf-8')) as Partial<TokenPayload>;
    if (typeof p.userId !== 'string' || typeof p.pv !== 'string' || typeof p.exp !== 'number' || p.exp < Date.now()) return null;
    return { userId: p.userId, pv: p.pv, exp: p.exp };
  } catch {
    return null;
  }
}

export const LOCKED_MESSAGE = 'Tài khoản đang tạm khóa. Nhắn Zalo cho thầy để được hỗ trợ.';

/* Đặt lại mật khẩu: không lưu gì trên máy chủ. Đổi mật khẩu hoặc đổi email xong thì chữ ký không còn khớp, nên link chỉ dùng được một lần. */

export const RESET_TTL_MINUTES = 30;
/** Tiền tố riêng để token này không bao giờ dùng thay token đăng nhập, và ngược lại. */
const resetSignature = (user: User, exp: number) => hmac(`reset:${user.id}:${exp}:${user.email.toLowerCase()}:${user.passwordHash}`);

export function issueResetToken(user: User): string {
  const exp = Date.now() + RESET_TTL_MINUTES * 60_000;
  return `${Buffer.from(user.id).toString('base64url')}.${exp}.${resetSignature(user, exp).toString('base64url')}`;
}

/** Trả tài khoản nếu link còn dùng được; mọi lý do hỏng đều trả null như nhau. */
export async function userFromResetToken(token: string): Promise<User | null> {
  const [id, expText, signature, ...rest] = token.split('.');
  if (!id || !expText || !signature || rest.length > 0 || !/^\d{13}$/.test(expText)) return null;
  const exp = Number(expText);
  if (exp < Date.now()) return null;
  const user = await findUserById(Buffer.from(id, 'base64url').toString('utf-8'));
  if (user?.role !== 'STUDENT' || user.lockedAt) return null;
  const actual = Buffer.from(signature, 'base64url');
  const expected = resetSignature(user, exp);
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected) ? user : null;
}

/** Vai trò lấy từ dữ liệu hiện tại, không tin vai trò ghi trong token. */
/** Token chỉ nhận qua header Authorization: token trên URL dễ lọt vào log Nginx và lịch sử trình duyệt. */
export function requireAuth(allowedRoles?: readonly UserRole[]): RequestHandler {
  return wrap(async (req, _res, next) => {
    const header = req.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token) throw new HttpError(401, 'Vui lòng đăng nhập để tiếp tục.');

    const payload = verifyToken(token);
    const user = payload ? await findUserById(payload.userId) : null;
    if (!payload || !user || payload.pv !== passwordFingerprint(user)) {
      throw new HttpError(401, 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
    }
    if (user.lockedAt) throw new HttpError(401, LOCKED_MESSAGE);
    if (allowedRoles && !allowedRoles.includes(user.role)) throw new HttpError(403, 'Bạn không có quyền dùng chức năng này.');
    sessions.set(req, user);
    next();
  });
}

/** Người dùng của request đã qua requireAuth. */
export function currentUser(req: Request): User {
  const user = sessions.get(req);
  if (!user) throw new HttpError(401, 'Vui lòng đăng nhập để tiếp tục.');
  return user;
}
