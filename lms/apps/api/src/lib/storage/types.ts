import type { Readable } from 'node:stream';

export interface StorageObjectInfo {
  size: number;
}

/**
 * Lưu file bài nộp. Trình duyệt tải thẳng lên storage bằng URL ký sẵn (API không phải gánh file),
 * mọi file đều private; tải xuống cũng qua URL ký hết hạn 10 phút sau khi API kiểm tra quyền.
 */
export interface Storage {
  createUploadUrl(key: string, opts: { mime: string; size: number }): Promise<{ url: string; method: 'PUT'; headers: Record<string, string> }>;
  createDownloadUrl(key: string, opts: { filename: string; mime: string; inline: boolean }): Promise<string>;
  head(key: string): Promise<StorageObjectInfo | null>;
  /** Đọc `bytes` byte đầu để kiểm tra magic bytes. */
  readHead(key: string, bytes: number): Promise<Uint8Array>;
  getStream(key: string): Promise<Readable>;
  delete(key: string): Promise<void>;
}

export const SIGNED_URL_TTL_SECONDS = 600;

/** Chuẩn hoá tên file đưa vào key: bỏ dấu, chỉ giữ [a-z0-9._-]. */
export function safeKeyName(name: string): string {
  const cleaned = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/^[._]+/, '')
    .slice(-80);
  return cleaned || 'file';
}
