/**
 * Lớp mở đăng ký: thầy tạo, sửa, đóng trong trang quản trị; trang công khai lấy lịch và số chỗ từ đây.
 * Chưa tải được từ máy chủ thì các trang dùng lịch ghi sẵn trong `src/data/offerings.ts`.
 */
import { useSyncExternalStore } from 'react';
import { z } from 'zod';
import { OFFERINGS, formatDayMonth, type CourseId, type Offering } from '../data/offerings';
import { leadSchema } from './leadSchema';

const COURSE_IDS = OFFERINGS.map((o) => o.courseId) as [CourseId, ...CourseId[]];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Thông tin thầy nhập khi mở lớp. */
export const openingSchema = z.object({
  courseId: z.enum(COURSE_IDS, { errorMap: () => ({ message: 'Chọn khóa học.' }) }),
  /** Trống = tự ghi "Khai giảng dd/mm" */
  label: z.string().trim().max(60, 'Tên đợt tối đa 60 ký tự.').default(''),
  startDate: z.string({ required_error: 'Chọn ngày khai giảng.' }).regex(DATE, 'Chọn ngày khai giảng.'),
  endDate: z.string().regex(DATE, 'Ngày kết thúc chưa đúng.').nullable().default(null),
  schedule: z.string({ required_error: 'Nhập lịch học.' }).trim().min(3, 'Nhập lịch học, ví dụ T7 & CN · 14:00–15:30.').max(80, 'Lịch học tối đa 80 ký tự.'),
  note: z.string().trim().max(120, 'Ghi chú tối đa 120 ký tự.').default(''),
  capacity: z.number({ invalid_type_error: 'Nhập số chỗ từ 1 đến 100.' }).int('Số chỗ phải là số nguyên.').min(1, 'Nhập số chỗ từ 1 đến 100.').max(100, 'Nhập số chỗ từ 1 đến 100.'),
  open: z.boolean().default(true),
});
export type OpeningFields = z.output<typeof openingSchema>;

export const holdSchema = z.object({
  name: z.string({ required_error: 'Nhập họ tên học viên.' }).trim().min(2, 'Nhập họ tên học viên.').max(60, 'Họ tên tối đa 60 ký tự.'),
  phone: leadSchema.shape.phone,
  grade: leadSchema.shape.grade,
  /** Khóa chống gửi trùng: gửi lại cùng khóa thì không giữ thêm chỗ */
  requestKey: z.string().min(8).max(64),
  /** Khách đã biết lớp hết chỗ và đồng ý vào danh sách chờ */
  wait: z.boolean().default(false),
});
export type HoldInput = z.input<typeof holdSchema>;
export type HoldFields = z.output<typeof holdSchema>;

export const HOLD_STATES = ['HELD', 'WAIT', 'ENROLLED', 'RELEASED'] as const;
export type HoldState = (typeof HOLD_STATES)[number];
export const HOLD_LABEL: Record<HoldState, string> = {
  HELD: 'Đang giữ chỗ', WAIT: 'Đang chờ', ENROLLED: 'Đã xếp lớp', RELEASED: 'Đã nhả chỗ',
};

export interface Hold {
  id: string; name: string; phone: string; grade: string; state: HoldState; requestKey: string; createdAt: string;
}
export interface Opening extends OpeningFields { id: string; createdAt: string; holds: Hold[] }

/** Phần công khai: không có tên hay số điện thoại của ai. */
const publicOpeningSchema = z.object({
  id: z.string(), courseId: z.enum(COURSE_IDS), label: z.string(), startDate: z.string().regex(DATE), endDate: z.string().nullable(),
  schedule: z.string(), note: z.string(), seatsLeft: z.number().int().min(0),
});
export type PublicOpening = z.output<typeof publicOpeningSchema>;

type Seats = Pick<Opening, 'capacity' | 'holds'>;
const count = (o: Seats, ...states: HoldState[]) => o.holds.filter((h) => states.includes(h.state)).length;
export const seatsTaken = (o: Seats): number => count(o, 'HELD', 'ENROLLED');
export const seatsFree = (o: Seats): number => Math.max(0, o.capacity - seatsTaken(o));
export const waiting = (o: Seats): number => count(o, 'WAIT');
/** Còn người chờ thì chỗ trống dành cho họ, người mới xếp sau. */
export const seatsForNewcomers = (o: Seats): number => (waiting(o) > 0 ? 0 : seatsFree(o));

export const openingLabel = (o: Pick<OpeningFields, 'label' | 'startDate'>): string => o.label || `Khai giảng ${formatDayMonth(o.startDate)}`;

export const toPublic = (o: Opening): PublicOpening => ({
  id: o.id, courseId: o.courseId, label: openingLabel(o), startDate: o.startDate, endDate: o.endDate,
  schedule: o.schedule, note: o.note, seatsLeft: seatsForNewcomers(o),
});

/** Thay lịch ghi sẵn trong mã bằng lịch lấy từ máy chủ. */
export function withOpenings(offerings: Offering[], openings: readonly PublicOpening[]): Offering[] {
  return offerings.map((o) => ({
    ...o,
    intakes: openings
      .filter((x) => x.courseId === o.courseId)
      .map(({ id, label, startDate, endDate, schedule, note, seatsLeft }) => ({ id, label, startDate, endDate, schedule, seatsLeft, ...(note ? { note } : {}) })),
  }));
}

/* ---------- Nơi giữ lịch hiện hành (dùng chung cho trình duyệt và phần dựng HTML ở máy chủ) ---------- */

let current: Offering[] = OFFERINGS;
let signature = '';
const listeners = new Set<() => void>();

export function setOpenings(openings: readonly PublicOpening[] | null): void {
  const next = openings === null ? '' : JSON.stringify(openings);
  if (next === signature) return;
  signature = next;
  current = openings === null ? OFFERINGS : withOpenings(OFFERINGS, openings);
  listeners.forEach((fn) => fn());
}
export const currentOfferings = (): Offering[] => current;
/** Đổi mỗi khi lịch đổi: dùng làm khóa cache trang. */
export const offeringsSignature = (): string => signature;

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};
export const useOfferings = (): Offering[] => useSyncExternalStore(subscribe, currentOfferings, currentOfferings);
export const useOffering = (courseId: string): Offering | undefined => useOfferings().find((o) => o.courseId === courseId);

/** Tải lịch và số chỗ mới nhất. Lỗi thì giữ nguyên lịch đang hiện. */
export async function loadOpenings(): Promise<void> {
  try {
    const res = await fetch('/api/openings', { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return;
    const body = z.object({ openings: z.array(publicOpeningSchema) }).safeParse(await res.json());
    if (body.success) setOpenings(body.data.openings);
  } catch {
    // mất mạng: trang vẫn dùng lịch đang có
  }
}

export type HoldResult = { ok: true; state: HoldState } | { ok: false; full: boolean; error: string };

export async function requestHold(openingId: string, input: HoldInput): Promise<HoldResult> {
  const failed = { ok: false, full: false, error: 'Chưa gửi được. Kiểm tra mạng rồi bấm gửi lại.' } as const;
  try {
    const res = await fetch(`/api/openings/${encodeURIComponent(openingId)}/hold`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(20_000),
    });
    const body = (await res.json().catch(() => null)) as { state?: HoldState; error?: string } | null;
    if (res.ok && body?.state) return { ok: true, state: body.state };
    return body?.error ? { ok: false, full: res.status === 409, error: body.error } : failed;
  } catch {
    return failed;
  }
}
