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

/** Vai trò lấy từ dữ liệu hiện tại, không tin vai trò ghi trong token. */
export function requireAuth(allowedRoles?: readonly UserRole[], options: { allowQueryToken?: boolean } = {}): RequestHandler {
  return wrap(async (req, _res, next) => {
    const header = req.headers.authorization;
    const query = options.allowQueryToken && typeof req.query.token === 'string' ? req.query.token : '';
    const token = header?.startsWith('Bearer ') ? header.slice(7) : query;
    if (!token) throw new HttpError(401, 'Vui lòng đăng nhập để tiếp tục.');

    const payload = verifyToken(token);
    const user = payload ? await findUserById(payload.userId) : null;
    if (!payload || !user || payload.pv !== passwordFingerprint(user)) {
      throw new HttpError(401, 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
    }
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
