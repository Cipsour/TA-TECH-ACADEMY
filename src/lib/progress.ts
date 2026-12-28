import type { JournalEntry, Milestone } from '../content/schema';

/** % tiến độ = số mốc hoàn thành / tổng mốc, làm tròn xuống; 0 mốc → 0. */
export function progressPercent(milestones: readonly Pick<Milestone, 'status'>[]): number {
  if (milestones.length === 0) return 0;
  const done = milestones.filter((m) => m.status === 'hoan-thanh').length;
  return Math.floor((done / milestones.length) * 100);
}

/** Mốc đang làm; nếu chưa có thì mốc đầu tiên chưa bắt đầu; xong hết → null. */
export function currentMilestone<T extends Pick<Milestone, 'status'>>(milestones: readonly T[]): T | null {
  return milestones.find((m) => m.status === 'dang-lam') ?? milestones.find((m) => m.status === 'chua-bat-dau') ?? null;
}

/** Parse YYYY-MM-DD theo giờ địa phương (new Date("YYYY-MM-DD") bị lệch UTC). */
export function parseLocalDate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(y, mo - 1, d);
  return date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d ? date : null;
}

/** YYYY-MM-DD → dd/MM/yyyy ('' nếu sai định dạng). */
export function formatDate(iso: string): string {
  const d = parseLocalDate(iso);
  if (!d) return '';
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

/** Mới nhất lên đầu (YYYY-MM-DD so sánh được theo chữ). Không sửa mảng gốc. */
export function sortJournal<T extends Pick<JournalEntry, 'date'>>(entries: readonly T[]): T[] {
  return [...entries].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** Ngày của mục nhật ký mới nhất; nhật ký rỗng → null. */
export function lastUpdated(entries: readonly Pick<JournalEntry, 'date'>[]): string | null {
  return sortJournal(entries)[0]?.date ?? null;
}
