import { DAY_MS, HOUR_MS } from '@ta-lms/shared';
import type { Prisma } from '@prisma/client';
import type { Db } from '../../lib/prisma';
import { notFound } from '../../lib/errors';
import { staffIdsOfTarget, studentIdsOfTarget } from '../../lib/targets';

export type NotificationType = 'ASSIGNMENT_NEW' | 'DUE_SOON' | 'OVERDUE' | 'GRADE_RELEASED' | 'REVISION_REQUESTED' | 'ANNOUNCEMENT' | 'SUBMISSION_BATCH';

export interface NewNotification {
  userId: string;
  type: NotificationType;
  payload: Record<string, string | number | boolean | null>;
  /** Cùng khoá → chỉ tạo 1 lần (nhắc hạn, bài mới). */
  dedupeKey?: string;
}

/** Loại thông báo HS được phép tắt (SRS mục 8). Thông báo cho GV không tắt được ở GD1. */
export const USER_CONTROLLED: NotificationType[] = ['ASSIGNMENT_NEW', 'DUE_SOON', 'OVERDUE', 'GRADE_RELEASED', 'REVISION_REQUESTED', 'ANNOUNCEMENT'];

export async function notify(db: Db, items: NewNotification[]): Promise<number> {
  if (items.length === 0) return 0;
  const users = await db.user.findMany({ where: { id: { in: [...new Set(items.map((i) => i.userId))] } }, select: { id: true, notifyPrefs: true } });
  const prefs = new Map(users.map((u) => [u.id, (u.notifyPrefs ?? {}) as Record<string, boolean>]));
  const allowed = items.filter((i) => prefs.has(i.userId) && prefs.get(i.userId)?.[i.type] !== false);
  const { count } = await db.notification.createMany({
    data: allowed.map((i) => ({ userId: i.userId, type: i.type, payload: i.payload as Prisma.InputJsonValue, dedupeKey: i.dedupeKey ?? null })),
    skipDuplicates: true
  });
  return count;
}

/** HS nộp bài → GV nhận 1 tin gộp mỗi 30 phút cho mỗi bài giao (SRS mục 8). */
export async function notifySubmission(db: Db, target: { id: string; classId: string | null }, title: string, now = new Date()): Promise<void> {
  const staff = await staffIdsOfTarget(db, target);
  const since = new Date(now.getTime() - 30 * 60_000);
  for (const userId of staff) {
    const open = await db.notification.findFirst({
      where: { userId, type: 'SUBMISSION_BATCH', readAt: null, createdAt: { gte: since }, payload: { path: ['targetId'], equals: target.id } }
    });
    if (open) {
      const count = Number((open.payload as { count?: number }).count ?? 1) + 1;
      await db.notification.update({ where: { id: open.id }, data: { payload: { targetId: target.id, title, count } } });
    } else {
      await db.notification.create({ data: { userId, type: 'SUBMISSION_BATCH', payload: { targetId: target.id, title, count: 1 } } });
    }
  }
}

/** Thông báo bài mới cho HS trong phạm vi (idempotent theo dedupeKey). */
export async function announceTarget(db: Db, targetId: string): Promise<number> {
  const t = await db.assignmentTarget.findUnique({ where: { id: targetId }, include: { assignment: { select: { title: true } } } });
  if (!t || t.status === 'DRAFT') return 0;
  const ids = await studentIdsOfTarget(db, t);
  return notify(db, ids.map((userId) => ({ userId, type: 'ASSIGNMENT_NEW' as const, payload: { targetId, title: t.assignment.title, dueAt: t.dueAt.toISOString() }, dedupeKey: `new:${targetId}:${userId}` })));
}

/**
 * Chạy định kỳ (5 phút/lần): bài mới tới giờ mở, nhắc còn 24 giờ / 2 giờ, quá hạn chưa nộp.
 * Idempotent nhờ dedupeKey nên chạy lại hay chạy trùng giữa 2 tiến trình không gửi lặp.
 */
export async function runScheduled(db: Db, now = new Date()): Promise<{ created: number }> {
  let created = 0;

  const opened = await db.assignmentTarget.findMany({
    where: { status: { not: 'DRAFT' }, openAt: { lte: now, gte: new Date(now.getTime() - 7 * DAY_MS) }, scope: { in: ['CLASS', 'STUDENTS'] } },
    select: { id: true }
  });
  for (const t of opened) created += await announceTarget(db, t.id);

  const targets = await db.assignmentTarget.findMany({
    where: { status: { not: 'DRAFT' }, openAt: { lte: now }, dueAt: { gte: new Date(now.getTime() - 3 * DAY_MS), lte: new Date(now.getTime() + DAY_MS) }, scope: { in: ['CLASS', 'STUDENTS', 'CODE'] } },
    include: { assignment: { select: { title: true } }, extensions: true }
  });
  for (const t of targets) {
    const students = await studentIdsOfTarget(db, t);
    if (students.length === 0) continue;
    const submitted = new Set(
      (await db.submission.findMany({ where: { targetId: t.id, state: 'SUBMITTED' }, select: { studentId: true } })).map((s) => s.studentId)
    );
    const ext = new Map(t.extensions.map((e) => [e.studentId, e.dueAt]));
    const items: NewNotification[] = [];
    for (const userId of students) {
      if (submitted.has(userId)) continue;
      const due = ext.get(userId) ?? t.dueAt;
      const left = due.getTime() - now.getTime();
      const base = { targetId: t.id, title: t.assignment.title, dueAt: due.toISOString() };
      if (left < 0) items.push({ userId, type: 'OVERDUE', payload: base, dedupeKey: `over:${t.id}:${userId}` });
      else {
        if (left <= 24 * HOUR_MS) items.push({ userId, type: 'DUE_SOON', payload: { ...base, hours: 24 }, dedupeKey: `due24:${t.id}:${userId}` });
        if (left <= 2 * HOUR_MS) items.push({ userId, type: 'DUE_SOON', payload: { ...base, hours: 2 }, dedupeKey: `due2:${t.id}:${userId}` });
      }
    }
    created += await notify(db, items);
  }
  return { created };
}

export async function listNotifications(db: Db, userId: string, limit = 30) {
  const [items, unread] = await Promise.all([
    db.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: Math.min(limit, 100), select: { id: true, type: true, payload: true, readAt: true, createdAt: true } }),
    db.notification.count({ where: { userId, readAt: null } })
  ]);
  return { items, unread };
}

export async function markRead(db: Db, userId: string, id: string) {
  const { count } = await db.notification.updateMany({ where: { id, userId, readAt: null }, data: { readAt: new Date() } });
  if (!count && !(await db.notification.count({ where: { id, userId } }))) throw notFound('Thông báo');
}

export const markAllRead = (db: Db, userId: string) => db.notification.updateMany({ where: { userId, readAt: null }, data: { readAt: new Date() } });

export async function getPrefs(db: Db, userId: string): Promise<Record<string, boolean>> {
  const u = await db.user.findUniqueOrThrow({ where: { id: userId }, select: { notifyPrefs: true } });
  const stored = (u.notifyPrefs ?? {}) as Record<string, boolean>;
  return Object.fromEntries(USER_CONTROLLED.map((t) => [t, stored[t] !== false]));
}

export async function setPrefs(db: Db, userId: string, types: Record<string, boolean>) {
  const merged = { ...(await getPrefs(db, userId)), ...types };
  await db.user.update({ where: { id: userId }, data: { notifyPrefs: merged } });
}
