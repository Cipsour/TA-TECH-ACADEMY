import fs from 'fs/promises';
import path from 'path';
import type { Assignment, Certificate, ClassSession, LmsClass, Submission } from '../../src/lib/lms/contract';
import { createQueue, readRecords, writeRecords } from './jsonFile';

/** Mã phụ huynh: chỉ lưu hash, mỗi học viên tối đa 1 mã. */
export interface ParentAccess { /** = id học viên */ id: string; codeHash: string; createdAt: string }

export interface LmsData {
  classes: LmsClass[];
  sessions: ClassSession[];
  assignments: Assignment[];
  submissions: Submission[];
  parentAccess: ParentAccess[];
  certificates: Certificate[];
}

export interface LmsStore {
  uploadsDir: string;
  read(): Promise<LmsData>;
  /** Đọc-sửa-ghi trong hàng đợi. Ném lỗi trong fn thì không ghi gì. */
  mutate<T>(fn: (data: LmsData) => T | Promise<T>): Promise<T>;
  uploadPath(fileId: string): string;
  removeUploads(fileIds: readonly string[]): Promise<void>;
}

const COLLECTIONS = ['classes', 'sessions', 'assignments', 'submissions', 'parentAccess', 'certificates'] as const;

export function createLmsStore(dataDir: string): LmsStore {
  const root = path.resolve(dataDir);
  const uploadsDir = path.join(root, 'uploads');
  const fileOf = (name: (typeof COLLECTIONS)[number]) => path.join(root, 'lms', `${name}.json`);
  const enqueue = createQueue();

  const read = async (): Promise<LmsData> => {
    const [classes, sessions, assignments, submissions, parentAccess, certificates] = await Promise.all([
      readRecords<LmsClass>(fileOf('classes')),
      readRecords<ClassSession>(fileOf('sessions')),
      readRecords<Assignment>(fileOf('assignments')),
      readRecords<Submission>(fileOf('submissions')),
      readRecords<ParentAccess>(fileOf('parentAccess')),
      readRecords<Certificate>(fileOf('certificates')),
    ]);
    return { classes: classes ?? [], sessions: sessions ?? [], assignments: assignments ?? [], submissions: submissions ?? [], parentAccess: parentAccess ?? [], certificates: certificates ?? [] };
  };

  const uploadPath = (fileId: string) => path.join(uploadsDir, path.basename(fileId));

  return {
    uploadsDir,
    read,
    uploadPath,
    mutate: (fn) =>
      enqueue(async () => {
        const data = await read();
        const before = COLLECTIONS.map((name) => JSON.stringify(data[name]));
        const result = await fn(data);
        for (const [i, name] of COLLECTIONS.entries()) {
          if (JSON.stringify(data[name]) !== before[i]) await writeRecords(fileOf(name), data[name]);
        }
        return result;
      }),
    async removeUploads(fileIds) {
      const results = await Promise.allSettled(fileIds.map((id) => fs.rm(uploadPath(id), { force: true })));
      for (const r of results) if (r.status === 'rejected') console.error('[LMS] Không xóa được file đã tải lên:', r.reason);
    },
  };
}
