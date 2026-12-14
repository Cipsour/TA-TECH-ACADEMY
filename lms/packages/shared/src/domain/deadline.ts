import { DAY_MS } from './time';

export type LatePolicy = 'REJECT' | 'ACCEPT_FLAG' | 'PENALTY';

export interface DeadlineWindow {
  openAt: Date;
  dueAt: Date;
  /** Sau mốc này không nhận bài nữa, kể cả nộp muộn. */
  closeAt: Date;
}

export type SubmitCheck =
  | { ok: true; isLate: boolean; lateDays: number }
  | { ok: false; reason: 'NOT_OPEN' | 'CLOSED' | 'LATE_REJECTED' };

/**
 * Số ngày muộn: làm tròn lên theo từng 24 giờ kể từ hạn (quyết định Q-41).
 * Nộp đúng hạn hoặc sớm → 0. Muộn 1 ms → 1 ngày.
 */
export function countLateDays(submittedAt: Date, dueAt: Date): number {
  const diff = submittedAt.getTime() - dueAt.getTime();
  return diff <= 0 ? 0 : Math.ceil(diff / DAY_MS);
}

/**
 * Kiểm tra một lần nộp tại thời điểm `now` (giờ server) có được nhận không.
 * Hạn được hiểu là "trước dueAt": nộp đúng tại dueAt vẫn đúng hạn, sau dueAt 1 ms là muộn.
 * `extension` (gia hạn riêng cho 1 HS) thay thế dueAt/closeAt nếu có.
 */
export function checkSubmission(
  now: Date,
  window: DeadlineWindow,
  policy: LatePolicy,
  extension?: { dueAt: Date; closeAt: Date } | null
): SubmitCheck {
  const dueAt = extension?.dueAt ?? window.dueAt;
  const closeAt = extension?.closeAt ?? window.closeAt;
  if (now.getTime() < window.openAt.getTime()) return { ok: false, reason: 'NOT_OPEN' };
  const lateDays = countLateDays(now, dueAt);
  if (lateDays === 0) return { ok: true, isLate: false, lateDays: 0 };
  if (policy === 'REJECT') return { ok: false, reason: 'LATE_REJECTED' };
  if (now.getTime() > closeAt.getTime()) return { ok: false, reason: 'CLOSED' };
  return { ok: true, isLate: true, lateDays };
}

/** closeAt mặc định (Q-26): không nhận muộn → bằng hạn; còn lại → hạn + 7 ngày. */
export function defaultCloseAt(dueAt: Date, policy: LatePolicy): Date {
  return policy === 'REJECT' ? new Date(dueAt.getTime()) : new Date(dueAt.getTime() + 7 * DAY_MS);
}

/** Kiểm tra thứ tự 3 mốc: openAt ≤ dueAt ≤ closeAt. */
export function isValidWindow(window: DeadlineWindow): boolean {
  return (
    window.openAt.getTime() <= window.dueAt.getTime() && window.dueAt.getTime() <= window.closeAt.getTime()
  );
}

/** Mức khẩn của hạn nộp cho dashboard HS: đỏ nếu còn < 24 giờ (HS-01). */
export function dueUrgency(now: Date, dueAt: Date): 'OVERDUE' | 'URGENT' | 'NORMAL' {
  const left = dueAt.getTime() - now.getTime();
  if (left < 0) return 'OVERDUE';
  if (left < DAY_MS) return 'URGENT';
  return 'NORMAL';
}
