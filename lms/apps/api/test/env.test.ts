import { describe, expect, it } from 'vitest';
import { loadEnv } from '../src/config/env';

const base = { DATABASE_URL: 'postgresql://x:y@localhost:5432/z', CORS_ORIGINS: 'http://a.test' };

describe('loadEnv', () => {
  it('chuỗi rỗng từ docker compose coi như không đặt', () => {
    const env = loadEnv({ ...base, S3_ENDPOINT: '', GOOGLE_CLIENT_ID: '', GOOGLE_CLIENT_SECRET: '', STORAGE_DRIVER: 'local' });
    expect(env.S3_ENDPOINT).toBeUndefined();
    expect(env.GOOGLE_CLIENT_ID).toBeUndefined();
  });
  it('production + local cần khoá ký ≥ 32 ký tự', () => {
    expect(() => loadEnv({ ...base, NODE_ENV: 'production', COOKIE_DOMAIN: '.a.test' })).toThrow(/STORAGE_SIGNING_SECRET/);
    expect(() => loadEnv({ ...base, NODE_ENV: 'production', COOKIE_DOMAIN: '.a.test', STORAGE_SIGNING_SECRET: 'x'.repeat(32) })).not.toThrow();
  });
  it('s3 thiếu khoá → lỗi; Google đặt thiếu một nửa → lỗi', () => {
    expect(() => loadEnv({ ...base, STORAGE_DRIVER: 's3' })).toThrow(/S3_BUCKET/);
    expect(() => loadEnv({ ...base, GOOGLE_CLIENT_ID: 'a' })).toThrow(/GOOGLE_CLIENT_SECRET/);
  });
});
