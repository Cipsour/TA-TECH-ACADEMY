import type { z } from 'zod';
import { zodFieldErrors } from '@ta-lms/shared';
import { AppError } from '../lib/errors';

/** Kiểm tra dữ liệu vào bằng Zod; sai → 400 kèm lỗi theo từng ô. */
export function parseBody<T extends z.ZodTypeAny>(schema: T, data: unknown): z.output<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const fields = zodFieldErrors(result.error);
    const first = Object.values(fields)[0] ?? 'Dữ liệu không hợp lệ.';
    throw new AppError(400, 'VALIDATION_ERROR', first, fields);
  }
  return result.data;
}
