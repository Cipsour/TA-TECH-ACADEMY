import { z } from 'zod';

type PatchShape<T extends z.ZodRawShape> = {
  [K in keyof T]: z.ZodOptional<T[K] extends z.ZodDefault<infer Inner> ? Inner : T[K]>;
};

/**
 * Schema cho PATCH: mọi trường đều tùy chọn và KHÔNG điền giá trị mặc định.
 * Từ zod 4, `.partial()` vẫn chạy `.default()` của từng trường, nên trường không gửi lên
 * bị ghi đè (vd. lớp đã đóng tự mở lại, lớp lưu trữ quay về "active"). Dùng hàm này thay `.partial()`.
 */
export function patchOf<T extends z.ZodRawShape>(schema: z.ZodObject<T>): z.ZodObject<PatchShape<T>> {
  const shape: Record<string, z.ZodType> = {};
  for (const [key, field] of Object.entries(schema.shape)) {
    const inner = field instanceof z.ZodDefault ? (field.unwrap() as z.ZodType) : (field as z.ZodType);
    shape[key] = inner.optional();
  }
  return z.object(shape) as unknown as z.ZodObject<PatchShape<T>>;
}
