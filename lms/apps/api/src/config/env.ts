import { z } from 'zod';

/** Đọc và kiểm tra biến môi trường một lần lúc khởi động; thiếu biến bắt buộc → dừng ngay. */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().url(),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:5173')
    .transform((v) =>
      v
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    ),
  COOKIE_DOMAIN: z
    .string()
    .optional()
    .transform((v) => (v ? v : undefined)),
  TRUST_PROXY: z.coerce.number().int().min(0).default(1),
  /** Địa chỉ công khai của LMS (dùng cho redirect Google, link trong thông báo). */
  PUBLIC_URL: z.string().url().default('http://localhost:5173'),
  STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
  STORAGE_DIR: z.string().default('./storage'),
  /** Khoá ký URL tải lên/tải xuống của driver local (>= 32 ký tự ở production). */
  STORAGE_SIGNING_SECRET: z.string().optional(),
  S3_ENDPOINT: z.string().url().optional(),
  S3_BUCKET: z.string().optional(),
  S3_REGION: z.string().default('auto'),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info')
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  // docker compose truyền biến chưa đặt dưới dạng chuỗi rỗng → coi như không đặt.
  const cleaned = Object.fromEntries(Object.entries(source).filter(([, v]) => v !== ''));
  const parsed = envSchema.safeParse(cleaned);
  if (!parsed.success) {
    const detail = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Cấu hình .env không hợp lệ – ${detail}`);
  }
  if (parsed.data.NODE_ENV === 'production' && !parsed.data.COOKIE_DOMAIN) {
    throw new Error('Production cần COOKIE_DOMAIN (ví dụ .tuananhtinhoc.info.vn).');
  }
  const d = parsed.data;
  if (d.STORAGE_DRIVER === 's3' && !(d.S3_BUCKET && d.S3_ACCESS_KEY_ID && d.S3_SECRET_ACCESS_KEY)) {
    throw new Error('STORAGE_DRIVER=s3 cần S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY.');
  }
  if (d.NODE_ENV === 'production' && d.STORAGE_DRIVER === 'local' && (d.STORAGE_SIGNING_SECRET?.length ?? 0) < 32) {
    throw new Error('Production dùng driver local cần STORAGE_SIGNING_SECRET (>= 32 ký tự).');
  }
  if (Boolean(d.GOOGLE_CLIENT_ID) !== Boolean(d.GOOGLE_CLIENT_SECRET)) {
    throw new Error('Cần đặt cả GOOGLE_CLIENT_ID và GOOGLE_CLIENT_SECRET (hoặc bỏ cả hai).');
  }
  return d;
}
