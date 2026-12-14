/**
 * Múi giờ Việt Nam: UTC+7, không có giờ mùa hè → tính bằng cộng/trừ offset cố định,
 * không phụ thuộc dữ liệu múi giờ của máy chạy (Windows, Docker alpine…).
 */
export const VN_TIMEZONE = 'Asia/Ho_Chi_Minh';
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
export const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;

const LOCAL_DATETIME = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/;

/**
 * Chuyển chuỗi giờ Việt Nam "YYYY-MM-DDTHH:mm[:ss]" (từ ô nhập datetime-local) sang Date (UTC).
 * Trả null nếu chuỗi sai định dạng hoặc ngày không tồn tại (31/02…).
 */
export function parseVnLocalDateTime(value: string): Date | null {
  const m = LOCAL_DATETIME.exec(value.trim());
  if (!m) return null;
  const [year, month, day, hour, minute, second] = m.slice(1).map((part) => Number(part ?? 0)) as [
    number,
    number,
    number,
    number,
    number,
    number
  ];
  if (month < 1 || month > 12 || hour > 23 || minute > 59 || second > 59) return null;
  const utcMs = Date.UTC(year, month - 1, day, hour, minute, second) - VN_OFFSET_MS;
  const check = new Date(utcMs + VN_OFFSET_MS);
  if (check.getUTCDate() !== day || check.getUTCMonth() !== month - 1) return null;
  return new Date(utcMs);
}

/** Định dạng Date theo giờ Việt Nam cho ô datetime-local: "YYYY-MM-DDTHH:mm". */
export function toVnLocalInput(date: Date): string {
  const d = new Date(date.getTime() + VN_OFFSET_MS);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(
    d.getUTCMinutes()
  )}`;
}

/** Hiển thị "21:00 · 15/01/2027" theo giờ Việt Nam. */
export function formatVnDateTime(date: Date): string {
  const [datePart, timePart] = toVnLocalInput(date).split('T') as [string, string];
  const [y, mo, d] = datePart.split('-');
  return `${timePart} · ${d}/${mo}/${y}`;
}

/** Dời một mốc thời gian theo số ngày (dùng khi nhân bản khóa sang đợt mới, giữ nguyên giờ). */
export function shiftByDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

/** Số ngày lệch nguyên giữa 2 ngày khai giảng (theo lịch Việt Nam). */
export function dayOffset(from: Date, to: Date): number {
  const startOfVnDay = (d: Date) => Math.floor((d.getTime() + VN_OFFSET_MS) / DAY_MS);
  return startOfVnDay(to) - startOfVnDay(from);
}

/** Nháp/Lên lịch/Đã mở (SRS mục 4): "Lên lịch" tự trở thành đã mở khi tới giờ; "Đã mở" luôn hiển thị. */
export function isPublished(status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED', publishAt: Date | null, now: Date): boolean {
  if (status === 'PUBLISHED') return true;
  if (status === 'SCHEDULED') return publishAt !== null && publishAt.getTime() <= now.getTime();
  return false;
}
