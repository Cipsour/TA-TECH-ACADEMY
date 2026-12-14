import { randomUUID } from 'node:crypto';
import { DAY_MS, BLOCKED_EXTENSIONS, canStudentSubmit, canWithdraw, checkSubmission, fileExtension, generateReceiptCode, parseHttpsUrl, verifyUploadedFile, type GradeRecord } from '@ta-lms/shared';
import type { z } from 'zod';
import type { submissionCreateSchema, uploadInitSchema } from '@ta-lms/shared';
import { Prisma } from '@prisma/client';
import type { Db } from '../../lib/prisma';
import type { Storage } from '../../lib/storage';
import { safeKeyName } from '../../lib/storage';
import { AppError, badRequest, conflict, forbidden, notFound } from '../../lib/errors';
import { targetAccess, type TargetWithAssignment } from '../../lib/targets';
import { notifySubmission } from '../notifications/notifications.service';
import type { AuthUser } from '../../types/express';

const HEAD_BYTES = 4096;
const MB = 1024 * 1024;
const DUPLICATE_WINDOW_MS = 15_000;
const OPEN_DAILY_LIMIT = 5; // Q-31

const REASONS: Record<'NOT_OPEN' | 'CLOSED' | 'LATE_REJECTED', string> = {
  NOT_OPEN: 'Bài tập chưa mở nộp.',
  CLOSED: 'Bài tập đã đóng, không nhận bài nữa.',
  LATE_REJECTED: 'Đã quá hạn và bài này không nhận nộp muộn.'
};

async function studentContext(db: Db, user: AuthUser, targetId: string, now: Date) {
  const { target, role } = await targetAccess(db, user, targetId, now);
  if (role !== 'STUDENT') throw forbidden('Chỉ học sinh mới nộp bài.');
  const [ext, grade] = await Promise.all([
    db.extension.findUnique({ where: { targetId_studentId: { targetId, studentId: user.id } } }),
    db.grade.findUnique({ where: { targetId_studentId: { targetId, studentId: user.id } } })
  ]);
  const gradeRecord: GradeRecord | null = grade ? { status: grade.status, gradedVersion: grade.gradedVersion, updatedAt: grade.updatedAt } : null;
  if (!canStudentSubmit(gradeRecord)) throw new AppError(409, 'ALREADY_RETURNED', 'Bài đã được trả. Nếu cần sửa, em nhờ thầy/cô yêu cầu làm lại.');
  const check = checkSubmission(now, target, target.assignment.latePolicy, ext);
  if (!check.ok) throw new AppError(403, check.reason, REASONS[check.reason]);
  return { target, check, ext, grade: gradeRecord };
}

/** Bước 1 của nộp file: xin URL ký để trình duyệt tải thẳng lên storage (API không nhận file). */
export async function initUpload(db: Db, storage: Storage, user: AuthUser, targetId: string, input: z.output<typeof uploadInitSchema>, now = new Date()) {
  const { target } = await studentContext(db, user, targetId, now);
  const a = target.assignment;
  if (!a.submissionTypes.includes('FILE')) throw badRequest('Bài này không nhận file.');
  const ext = fileExtension(input.name);
  if (!ext) throw badRequest('File cần có phần mở rộng (ví dụ .pdf, .jpg).');
  if (BLOCKED_EXTENSIONS.has(ext)) throw badRequest(`Không nhận file .${ext} vì lý do an toàn.`);
  if (a.allowedExt.length > 0 && !a.allowedExt.includes(ext)) throw badRequest(`Bài này chỉ nhận: ${a.allowedExt.map((e) => `.${e}`).join(', ')}.`);
  if (input.size > a.maxFileSizeMb * MB) throw badRequest(`File lớn hơn ${a.maxFileSizeMb} MB.`);
  const pending = await db.submissionFile.count({ where: { ownerId: user.id, targetId, submissionId: null, createdAt: { gte: new Date(now.getTime() - DAY_MS) } } });
  if (pending >= a.maxFiles * 3) throw badRequest('Em đã tải lên quá nhiều file chưa nộp. Hãy bấm Nộp bài hoặc đợi ít phút.');

  const key = `submissions/${targetId}/${user.id}/${randomUUID()}-${safeKeyName(input.name)}`;
  const file = await db.submissionFile.create({
    data: { targetId, ownerId: user.id, storageKey: key, originalName: input.name.slice(0, 200), mime: input.mime, sizeBytes: input.size }
  });
  const up = await storage.createUploadUrl(key, { mime: input.mime, size: input.size });
  return { fileId: file.id, uploadUrl: up.url, method: up.method, headers: up.headers };
}

type CreateInput = z.output<typeof submissionCreateSchema>;

/** Bước 2: HS bấm Nộp. Chỉ báo thành công khi server đã xác nhận mọi file có thật trong storage và đúng định dạng. */
export async function createSubmission(db: Db, storage: Storage, user: AuthUser, targetId: string, input: CreateInput, now = new Date()) {
  const { target, check } = await studentContext(db, user, targetId, now);
  const a = target.assignment;
  const text = input.text?.trim() ? input.text : null;
  const links = input.links.filter(Boolean);

  if (input.fileIds.length > 0 && !a.submissionTypes.includes('FILE')) throw badRequest('Bài này không nhận file.');
  if (text && !a.submissionTypes.includes('TEXT')) throw badRequest('Bài này không nhận bài viết trực tiếp.');
  if (links.length > 0 && !a.submissionTypes.includes('LINK')) throw badRequest('Bài này không nhận đường dẫn.');
  if (input.fileIds.length === 0 && !text && links.length === 0) throw badRequest('Em chưa đính kèm gì để nộp.');
  for (const l of links) if (!parseHttpsUrl(l)) throw badRequest(`Đường dẫn "${l}" phải bắt đầu bằng https://`, { links: 'Đường dẫn phải bắt đầu bằng https://' });
  if (input.fileIds.length > a.maxFiles) throw badRequest(`Tối đa ${a.maxFiles} file mỗi lần nộp.`);

  if (target.scope === 'PUBLIC') {
    const since = new Date(now.getTime() - DAY_MS);
    if ((await db.submission.count({ where: { targetId, studentId: user.id, submittedAt: { gte: since } } })) >= OPEN_DAILY_LIMIT) {
      throw new AppError(429, 'DAILY_LIMIT', `Mỗi bài mở chỉ nộp tối đa ${OPEN_DAILY_LIMIT} lần mỗi ngày.`);
    }
  }

  const latest = await db.submission.findFirst({ where: { targetId, studentId: user.id }, orderBy: { version: 'desc' } });
  // Bấm Nộp 2 lần liên tiếp với cùng nội dung → trả lại bản vừa nộp thay vì tạo thêm phiên bản.
  if (latest && latest.state === 'SUBMITTED' && input.fileIds.length === 0 && now.getTime() - latest.submittedAt.getTime() < DUPLICATE_WINDOW_MS
    && (latest.textContent ?? null) === text && JSON.stringify(latest.links) === JSON.stringify(links)) {
    return { id: latest.id, version: latest.version, receiptCode: latest.receiptCode, submittedAt: latest.submittedAt, isLate: latest.isLate, duplicate: true };
  }

  const files = await db.submissionFile.findMany({ where: { id: { in: input.fileIds }, ownerId: user.id, targetId, submissionId: null } });
  if (files.length !== new Set(input.fileIds).size) throw conflict('Có file đã được nộp hoặc không còn hợp lệ. Em tải lại file rồi nộp lại nhé.');
  await verifyFiles(db, storage, target, files);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const sub = await db.$transaction(async (tx) => {
        const max = await tx.submission.aggregate({ where: { targetId, studentId: user.id }, _max: { version: true } });
        const s = await tx.submission.create({
          data: {
            targetId, studentId: user.id, version: (max._max.version ?? 0) + 1, state: 'SUBMITTED', submittedAt: now,
            isLate: check.isLate, lateDays: check.lateDays, receiptCode: generateReceiptCode(), textContent: text, links
          }
        });
        if (files.length) await tx.submissionFile.updateMany({ where: { id: { in: files.map((f) => f.id) } }, data: { submissionId: s.id, scan: 'OK' } });
        return s;
      });
      await notifySubmission(db, target, a.title, now);
      return { id: sub.id, version: sub.version, receiptCode: sub.receiptCode, submittedAt: sub.submittedAt, isLate: sub.isLate, duplicate: false };
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        // Trùng (targetId, studentId, version) khi 2 yêu cầu song song, hoặc trùng mã biên nhận: thử lại với số mới.
        continue;
      }
      throw err;
    }
  }
  throw conflict('Hệ thống đang bận, em bấm Nộp lại sau vài giây nhé.');
}

/** Xác nhận từng file đã lên storage, đúng dung lượng khai báo và đúng định dạng thật (magic bytes). */
async function verifyFiles(db: Db, storage: Storage, target: TargetWithAssignment, files: Array<{ id: string; storageKey: string; originalName: string; sizeBytes: number }>) {
  const a = target.assignment;
  let total = 0;
  for (const f of files) {
    const info = await storage.head(f.storageKey);
    if (!info) throw badRequest(`File "${f.originalName}" chưa tải lên xong. Em đợi thanh tiến trình chạy hết rồi bấm Nộp.`);
    if (info.size !== f.sizeBytes) {
      await rejectFile(db, storage, f, 'Dung lượng file không khớp.');
      throw badRequest(`File "${f.originalName}" tải lên chưa đủ. Em chọn lại file nhé.`);
    }
    total += info.size;
    const verdict = verifyUploadedFile(f.originalName, await storage.readHead(f.storageKey, HEAD_BYTES), a.allowedExt);
    if (!verdict.ok) {
      await rejectFile(db, storage, f, verdict.reason);
      throw badRequest(`"${f.originalName}": ${verdict.reason}`);
    }
  }
  if (total > a.maxTotalSizeMb * MB) throw badRequest(`Tổng dung lượng vượt ${a.maxTotalSizeMb} MB.`);
}

async function rejectFile(db: Db, storage: Storage, f: { id: string; storageKey: string }, reason: string) {
  await db.submissionFile.update({ where: { id: f.id }, data: { scan: 'REJECTED', scanReason: reason } });
  await storage.delete(f.storageKey);
}

export async function withdrawSubmission(db: Db, user: AuthUser, submissionId: string, now = new Date()) {
  const sub = await db.submission.findUnique({ where: { id: submissionId } });
  if (!sub || sub.studentId !== user.id) throw notFound('Bài nộp');
  const { target } = await targetAccess(db, user, sub.targetId, now);
  const [latest, grade, ext] = await Promise.all([
    db.submission.findFirst({ where: { targetId: sub.targetId, studentId: user.id }, orderBy: { version: 'desc' } }),
    db.grade.findUnique({ where: { targetId_studentId: { targetId: sub.targetId, studentId: user.id } } }),
    db.extension.findUnique({ where: { targetId_studentId: { targetId: sub.targetId, studentId: user.id } } })
  ]);
  if (!latest || latest.id !== sub.id) throw badRequest('Chỉ rút được lần nộp mới nhất.');
  const ok = canWithdraw(
    now, ext?.dueAt ?? target.dueAt,
    { version: latest.version, isLate: latest.isLate, submittedAt: latest.submittedAt, withdrawn: latest.state === 'WITHDRAWN' },
    grade ? { status: grade.status, gradedVersion: grade.gradedVersion, updatedAt: grade.updatedAt } : null
  );
  if (!ok) throw new AppError(409, 'CANNOT_WITHDRAW', 'Chỉ rút bài được trước hạn nộp và khi thầy/cô chưa chấm.');
  await db.submission.update({ where: { id: sub.id }, data: { state: 'WITHDRAWN' } });
}

/** URL tải/xem file (10 phút): chủ file hoặc người chấm của bài; người khác → 404. */
export async function fileAccess(db: Db, user: AuthUser, fileId: string) {
  const file = await db.submissionFile.findUnique({ where: { id: fileId } });
  if (!file || file.scan === 'REJECTED') throw notFound('File');
  if (file.ownerId !== user.id) {
    const { role } = await targetAccess(db, user, file.targetId);
    if (role !== 'STAFF') throw notFound('File');
  }
  return file;
}

export async function fileUrl(db: Db, storage: Storage, user: AuthUser, fileId: string, inline: boolean) {
  const f = await fileAccess(db, user, fileId);
  const url = await storage.createDownloadUrl(f.storageKey, { filename: f.originalName, mime: f.mime, inline });
  return { url, name: f.originalName, mime: f.mime, size: f.sizeBytes };
}

const TEXT_PREVIEW_BYTES = 200 * 1024;

/** Xem file code/văn bản ngay trên web: trả tối đa 200 KB đầu, giải mã UTF-8. */
export async function fileText(db: Db, storage: Storage, user: AuthUser, fileId: string) {
  const f = await fileAccess(db, user, fileId);
  const bytes = await storage.readHead(f.storageKey, TEXT_PREVIEW_BYTES);
  return { name: f.originalName, text: new TextDecoder('utf-8', { fatal: false }).decode(bytes), truncated: f.sizeBytes > TEXT_PREVIEW_BYTES };
}
