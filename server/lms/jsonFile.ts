import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

/** File dữ liệu hỏng: phải dừng lại để thầy khôi phục, không được ghi đè. */
export class StorageError extends Error {
  constructor(file: string, detail: string) {
    super(`File dữ liệu ${file} không đọc được: ${detail}. Không ghi đè; hãy khôi phục từ bản sao lưu.`);
    this.name = 'StorageError';
  }
}

export function isNotFound(err: unknown): boolean {
  return typeof err === 'object' && err !== null && (err as { code?: unknown }).code === 'ENOENT';
}

/** Đọc mảng bản ghi có id. File chưa có hoặc trống hoàn toàn → null. Sai định dạng → StorageError. */
export async function readRecords<T extends { id: string }>(file: string): Promise<T[] | null> {
  let raw: string;
  try {
    raw = await fs.readFile(file, 'utf-8');
  } catch (err) {
    if (isNotFound(err)) return null;
    throw err;
  }
  if (!raw.trim()) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new StorageError(file, 'JSON sai cú pháp');
  }
  const valid =
    Array.isArray(parsed) &&
    parsed.every((r: unknown) => typeof r === 'object' && r !== null && typeof (r as { id?: unknown }).id === 'string');
  if (!valid) throw new StorageError(file, 'không phải danh sách bản ghi');
  return parsed as T[];
}

/** Ghi atomic: file tạm cùng thư mục, fsync, rồi rename. */
export async function writeRecords(file: string, records: readonly unknown[]): Promise<void> {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const temp = `${file}.${crypto.randomUUID()}.tmp`;
  try {
    // 0600: dữ liệu cá nhân học viên, chỉ tiến trình server đọc
    const handle = await fs.open(temp, 'wx', 0o600);
    try {
      await handle.writeFile(JSON.stringify(records, null, 2), 'utf-8');
      await handle.sync();
    } finally {
      await handle.close();
    }
    await fs.rename(temp, file);
  } catch (err) {
    await fs.rm(temp, { force: true });
    throw err;
  }
}

export type Queue = <T>(task: () => Promise<T>) => Promise<T>;

/** Hàng đợi tuần tự trong tiến trình: thao tác sau chỉ chạy khi thao tác trước xong (kể cả khi lỗi). */
export function createQueue(): Queue {
  let tail: Promise<unknown> = Promise.resolve();
  return <T>(task: () => Promise<T>): Promise<T> => {
    const run = tail.then(task);
    tail = run.catch(() => undefined);
    return run;
  };
}
