import type { NextFunction, Request, Response } from 'express';
import type { ApiError } from '@ta-lms/shared';
import { AppError } from '../lib/errors';
import type { Logger } from '../lib/logger';

/** Mọi lỗi → { code, message, fields? }. Lỗi không lường trước: log chi tiết, trả thông báo chung. */
export function errorHandler(logger: Logger) {
  return (err: unknown, req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
      const body: ApiError = { code: err.code, message: err.message, ...(err.fields ? { fields: err.fields } : {}) };
      res.status(err.status).json(body);
      return;
    }
    if (isBodyParserError(err)) {
      const tooLarge = err.type === 'entity.too.large';
      res.status(tooLarge ? 413 : 400).json({
        code: tooLarge ? 'PAYLOAD_TOO_LARGE' : 'BAD_JSON',
        message: tooLarge ? 'Dữ liệu gửi lên quá lớn.' : 'Dữ liệu gửi lên không đúng định dạng.'
      } satisfies ApiError);
      return;
    }
    logger.error({ err, reqId: req.id }, 'Lỗi không xử lý được');
    res.status(500).json({ code: 'INTERNAL', message: 'Hệ thống đang gặp lỗi, em thử lại sau ít phút nhé.' } satisfies ApiError);
  };
}

function isBodyParserError(err: unknown): err is { type: string } {
  return typeof err === 'object' && err !== null && 'type' in err && typeof (err as { type: unknown }).type === 'string';
}
