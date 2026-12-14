import { randomBytes } from 'node:crypto';
import type { Env } from '../../config/env';
import { LocalStorage } from './local';
import { S3Storage } from './s3';
import type { Storage } from './types';

export * from './types';
export { LocalStorage } from './local';

export function createStorage(env: Env): Storage {
  if (env.STORAGE_DRIVER === 's3') {
    return new S3Storage({
      endpoint: env.S3_ENDPOINT,
      bucket: env.S3_BUCKET as string,
      region: env.S3_REGION,
      accessKeyId: env.S3_ACCESS_KEY_ID as string,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY as string
    });
  }
  // Dev/test: khoá ngẫu nhiên mỗi lần chạy nếu không đặt (URL cũ hết hiệu lực khi khởi động lại).
  return new LocalStorage(env.STORAGE_DIR, env.STORAGE_SIGNING_SECRET ?? randomBytes(32).toString('hex'));
}
