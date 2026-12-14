import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../lib/errors';

const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * CORS có credentials chỉ cho origin trong danh sách (SPA LMS + web chính đọc /auth/me).
 * Không dùng "*" vì cookie phiên đi kèm.
 */
export function cors(allowed: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;
    if (origin && allowed.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Vary', 'Origin');
      if (req.method === 'OPTIONS') {
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
        res.setHeader('Access-Control-Max-Age', '600');
        res.status(204).end();
        return;
      }
    }
    next();
  };
}

/**
 * Chống CSRF: cookie SameSite=Lax + mọi request ghi phải có Origin (hoặc Referer) thuộc danh sách cho phép.
 */
export function originCheck(allowed: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!UNSAFE_METHODS.has(req.method)) return next();
    const origin = req.headers.origin ?? refererOrigin(req.headers.referer);
    if (!origin || !allowed.includes(origin)) {
      throw new AppError(403, 'BAD_ORIGIN', 'Yêu cầu không hợp lệ. Em tải lại trang rồi thử lại nhé.');
    }
    next();
  };
}

function refererOrigin(referer: string | undefined): string | undefined {
  if (!referer) return undefined;
  try {
    return new URL(referer).origin;
  } catch {
    return undefined;
  }
}
