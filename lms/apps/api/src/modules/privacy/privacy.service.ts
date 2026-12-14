import type { Db } from '../../lib/prisma';
import type { Storage } from '../../lib/storage';
import { writeAudit } from '../../lib/audit';
import { badRequest, notFound } from '../../lib/errors';
import type { AuthUser } from '../../types/express';

/** Xuất toàn bộ dữ liệu cá nhân của 1 người dùng (quyền truy cập dữ liệu, Q-47). Không gồm hash mật khẩu. */
export async function exportUserData(db: Db, actor: AuthUser, userId: string) {
  const u = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true, username: true, email: true, fullName: true, dob: true, roles: true, status: true, consentMethod: true, guardianConsentAt: true, note: true, createdAt: true, lastLoginAt: true,
      enrollments: { select: { role: true, status: true, joinedAt: true, class: { select: { name: true } } } },
      submissions: { select: { version: true, state: true, submittedAt: true, isLate: true, receiptCode: true, textContent: true, links: true, files: { select: { originalName: true, sizeBytes: true } }, target: { select: { assignment: { select: { title: true } } } } } },
      grades: { select: { status: true, finalScore: true, feedback: true, releasedAt: true, target: { select: { assignment: { select: { title: true } } } } } },
      notifications: { select: { type: true, payload: true, createdAt: true } }
    }
  });
  if (!u) throw notFound('Người dùng');
  await writeAudit(db, { actorId: actor.id, action: 'privacy.export', entity: 'User', entityId: userId });
  return { exportedAt: new Date().toISOString(), user: u };
}

/**
 * Xoá dữ liệu cá nhân theo yêu cầu: xoá file bài nộp trong storage, xoá nội dung bài viết/liên kết, ẩn danh hồ sơ.
 * Giữ lại bản ghi điểm ẩn danh để bảng điểm lớp không vỡ. Không hoàn tác được.
 */
export async function anonymizeUser(db: Db, storage: Storage, actor: AuthUser, userId: string) {
  if (actor.id === userId) throw badRequest('Không thể tự xoá chính mình.');
  const u = await db.user.findUnique({ where: { id: userId }, select: { id: true, roles: true } });
  if (!u) throw notFound('Người dùng');
  if (u.roles.includes('ADMIN')) throw badRequest('Không xoá được tài khoản quản trị viên.');

  const files = await db.submissionFile.findMany({ where: { ownerId: userId }, select: { id: true, storageKey: true } });
  for (const f of files) await storage.delete(f.storageKey);
  await db.$transaction([
    db.submissionFile.deleteMany({ where: { ownerId: userId } }),
    db.submission.updateMany({ where: { studentId: userId }, data: { textContent: null, links: [] } }),
    db.comment.deleteMany({ where: { authorId: userId } }),
    db.notification.deleteMany({ where: { userId } }),
    db.session.deleteMany({ where: { userId } }),
    db.user.update({
      where: { id: userId },
      data: { fullName: 'Người dùng đã xoá', username: null, email: null, googleId: null, passwordHash: null, dob: null, note: null, status: 'DISABLED', notifyPrefs: {} }
    })
  ]);
  await writeAudit(db, { actorId: actor.id, action: 'privacy.anonymize', entity: 'User', entityId: userId, after: { filesDeleted: files.length } });
  return { filesDeleted: files.length };
}
