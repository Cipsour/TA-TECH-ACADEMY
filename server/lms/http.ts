import type { ErrorRequestHandler, NextFunction, Request, RequestHandler, Response } from 'express';
import multer from 'multer';
import { ZodError, type ZodTypeAny, type output } from 'zod';
import { LMS_LIMITS } from '../../src/lib/lms/contract';

/** Lỗi có chủ đích: message tiếng Việt được phép trả ra client. */
export class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
    this.name = 'HttpError';
  }
}

export const wrap =
  (handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    handler(req, res, next).catch(next);
  };

export function parse<S extends ZodTypeAny>(schema: S, input: unknown): output<S> {
  const r = schema.safeParse(input ?? {});
  if (r.success) return r.data as output<S>;
  throw r.error;
}

/** '2026-02-31' đúng định dạng nhưng không có thật. */
export function isRealDate(date: string): boolean {
  const d = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === date;
}

function multerError(err: multer.MulterError): { status: number; error: string } {
  switch (err.code) {
    case 'LIMIT_FILE_SIZE':
      return { status: 413, error: `Mỗi file tối đa ${LMS_LIMITS.maxFileBytes / 1024 / 1024} MB.` };
    case 'LIMIT_FILE_COUNT':
    case 'LIMIT_UNEXPECTED_FILE':
      return { status: 400, error: `Chỉ gửi tối đa ${LMS_LIMITS.maxFiles} file mỗi lần nộp.` };
    case 'LIMIT_FIELD_VALUE':
      return { status: 413, error: `Nội dung tối đa ${LMS_LIMITS.maxTextLength} ký tự.` };
    default:
      return { status: 400, error: 'Dữ liệu gửi lên không hợp lệ.' };
  }
}

/** Thông báo mặc định của zod là tiếng Anh: chỉ dùng message tự viết (tiếng Việt). */
function zodMessage(err: ZodError): string {
  const issue = err.issues[0];
  const field = issue?.path.join('.');
  const issues = issue?.code === 'invalid_union' ? issue.unionErrors.flatMap((e) => e.issues) : err.issues;
  const vietnamese = issues.find((i) => /[À-ỹ]/.test(i.message));
  return vietnamese?.message ?? (field ? `Dữ liệu chưa hợp lệ (${field}).` : 'Dữ liệu chưa hợp lệ.');
}

function describe(err: unknown): { status: number; error: string } | null {
  if (err instanceof HttpError) return { status: err.status, error: err.message };
  if (err instanceof ZodError) return { status: 400, error: zodMessage(err) };
  if (err instanceof multer.MulterError) return multerError(err);
  // Lỗi của express.json / decode URL có sẵn status 4xx
  const status = typeof err === 'object' && err !== null ? (err as { status?: unknown }).status : undefined;
  if (status === 413) return { status, error: 'Dữ liệu gửi lên quá lớn.' };
  if (typeof status === 'number' && status >= 400 && status < 500) return { status, error: 'Yêu cầu không hợp lệ.' };
  return null;
}

export const apiErrorHandler: ErrorRequestHandler = (err: unknown, req, res, next) => {
  if (res.headersSent) return next(err);
  const known = describe(err);
  if (!known) console.error(`[API] ${req.method} ${req.baseUrl}${req.path}:`, err);
  const { status, error } = known ?? { status: 500, error: 'Máy chủ đang gặp lỗi, vui lòng thử lại sau.' };
  res.status(status).json({ success: false, error });
};
