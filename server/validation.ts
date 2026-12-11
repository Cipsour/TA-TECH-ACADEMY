/**
 * Escape & validate dữ liệu người dùng nhập từ form công khai (leads, bookings).
 * Tách riêng khỏi server.ts để dễ test và tái sử dụng.
 */

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escape cho HTML (email) và Telegram `parse_mode: 'HTML'` (Telegram chấp nhận &amp; &lt; &gt; &quot;). */
export function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

/** Escape cho Telegram `parse_mode: 'MarkdownV2'` (giữ lại phòng khi cần dùng Markdown). */
export function escapeTelegramMarkdown(value: unknown): string {
  return String(value ?? '').replace(/[_*[\]()~`>#+\-=|{}.!\\]/g, '\\$&');
}

export const LIMITS = {
  name: 100,
  email: 254,
  grade: 100,
  desiredCourse: 200,
  notes: 1000,
  timeSlot: 50,
} as const;

/** SĐT di động VN: 10 số, đầu 03/05/07/08/09. Chấp nhận dấu cách, chấm, gạch và tiền tố +84/84. */
const VN_PHONE_REGEX = /^0[35789]\d{8}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
// Ký tự điều khiển (trừ \n, \t) – loại bỏ khỏi text tự do
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function normalizeVnPhone(raw: string): string | null {
  let digits = raw.replace(/[\s.\-()]/g, '');
  if (digits.startsWith('+84')) digits = '0' + digits.slice(3);
  else if (digits.startsWith('84') && digits.length === 11) digits = '0' + digits.slice(2);
  return VN_PHONE_REGEX.test(digits) ? digits : null;
}

export interface Invalid { ok: false; error: string }
type FieldResult = { ok: true; value: string } | Invalid;

/** Type guard – dùng thay cho `!r.ok` để narrow đúng kể cả khi tsconfig không bật strictNullChecks. */
export function isInvalid(r: { ok: boolean }): r is Invalid {
  return r.ok === false;
}

function readString(
  body: Record<string, unknown>,
  key: string,
  label: string,
  opts: { required: boolean; max: number; multiline?: boolean },
): FieldResult {
  const raw = body[key];
  if (raw === undefined || raw === null || raw === '') {
    return opts.required ? { ok: false, error: `Vui lòng nhập ${label}.` } : { ok: true, value: '' };
  }
  if (typeof raw !== 'string') return { ok: false, error: `${label} không hợp lệ.` };
  let value = raw.replace(CONTROL_CHARS, '').trim();
  if (!opts.multiline) value = value.replace(/\s+/g, ' ');
  if (opts.required && !value) return { ok: false, error: `Vui lòng nhập ${label}.` };
  if (value.length > opts.max) return { ok: false, error: `${label} tối đa ${opts.max} ký tự.` };
  return { ok: true, value };
}

export interface ContactInput {
  name: string;
  phone: string;
  email: string;
  grade: string;
  desiredCourse: string;
  notes: string;
}

export interface LeadInput extends ContactInput {
  source: 'FORM' | 'ZALO' | 'LANDING';
}

export interface BookingInput extends ContactInput {
  bookingDate: string;
  timeSlot: string;
  format: 'ONLINE' | 'OFFLINE';
}

export type ValidationResult<T> = { ok: true; data: T } | Invalid;

function validateContact(body: Record<string, unknown>): ValidationResult<ContactInput> {
  const name = readString(body, 'name', 'Họ tên', { required: true, max: LIMITS.name });
  if (isInvalid(name)) return name;

  const phoneRaw = readString(body, 'phone', 'Số điện thoại', { required: true, max: 20 });
  if (isInvalid(phoneRaw)) return phoneRaw;
  const phone = normalizeVnPhone(phoneRaw.value);
  if (!phone) {
    return { ok: false, error: 'Số điện thoại phải gồm 10 số, bắt đầu bằng 03, 05, 07, 08 hoặc 09.' };
  }

  const email = readString(body, 'email', 'Email', { required: false, max: LIMITS.email });
  if (isInvalid(email)) return email;
  if (email.value && !EMAIL_REGEX.test(email.value)) return { ok: false, error: 'Email không hợp lệ.' };

  const grade = readString(body, 'grade', 'Khối lớp', { required: false, max: LIMITS.grade });
  if (isInvalid(grade)) return grade;

  const desiredCourse = readString(body, 'desiredCourse', 'Khóa học', { required: true, max: LIMITS.desiredCourse });
  if (isInvalid(desiredCourse)) return desiredCourse;

  const notes = readString(body, 'notes', 'Ghi chú', { required: false, max: LIMITS.notes, multiline: true });
  if (isInvalid(notes)) return notes;

  return {
    ok: true,
    data: {
      name: name.value,
      phone,
      email: email.value.toLowerCase(),
      grade: grade.value,
      desiredCourse: desiredCourse.value,
      notes: notes.value,
    },
  };
}

const LEAD_SOURCES = ['FORM', 'ZALO', 'LANDING'] as const;

export function validateLeadInput(body: unknown): ValidationResult<LeadInput> {
  if (!body || typeof body !== 'object') return { ok: false, error: 'Dữ liệu gửi lên không hợp lệ.' };
  const b = body as Record<string, unknown>;
  const contact = validateContact(b);
  if (isInvalid(contact)) return contact;
  const source = LEAD_SOURCES.find((s) => s === b.source) ?? 'FORM';
  return { ok: true, data: { ...contact.data, source } };
}

export function validateBookingInput(body: unknown): ValidationResult<BookingInput> {
  if (!body || typeof body !== 'object') return { ok: false, error: 'Dữ liệu gửi lên không hợp lệ.' };
  const b = body as Record<string, unknown>;
  const contact = validateContact(b);
  if (isInvalid(contact)) return contact;

  const bookingDate = readString(b, 'bookingDate', 'Ngày hẹn', { required: true, max: 10 });
  if (isInvalid(bookingDate)) return bookingDate;
  const parsed = new Date(`${bookingDate.value}T00:00:00Z`);
  if (!DATE_REGEX.test(bookingDate.value) || Number.isNaN(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== bookingDate.value) {
    return { ok: false, error: 'Ngày hẹn không hợp lệ (định dạng YYYY-MM-DD).' };
  }

  const timeSlot = readString(b, 'timeSlot', 'Khung giờ', { required: true, max: LIMITS.timeSlot });
  if (isInvalid(timeSlot)) return timeSlot;

  const format = b.format === 'OFFLINE' ? 'OFFLINE' : 'ONLINE';

  return {
    ok: true,
    data: { ...contact.data, bookingDate: bookingDate.value, timeSlot: timeSlot.value, format },
  };
}

// ===== Cập nhật từ trang Admin (PATCH) =====

const LEAD_STATUSES = ['NEW', 'CONTACTED', 'CONVERTED'] as const;
const BOOKING_STATUSES = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as const;

export interface StatusUpdate<S extends string> {
  status?: S;
  notes?: string;
}

function validateStatusUpdate<S extends string>(
  body: unknown,
  allowed: readonly S[],
): ValidationResult<StatusUpdate<S>> {
  if (!body || typeof body !== 'object') return { ok: false, error: 'Dữ liệu gửi lên không hợp lệ.' };
  const b = body as Record<string, unknown>;
  const result: StatusUpdate<S> = {};

  if (b.status !== undefined) {
    const status = allowed.find((s) => s === b.status);
    if (!status) return { ok: false, error: `Trạng thái phải là một trong: ${allowed.join(', ')}.` };
    result.status = status;
  }
  if (b.notes !== undefined) {
    if (typeof b.notes !== 'string') return { ok: false, error: 'Ghi chú không hợp lệ.' };
    const notes = b.notes.replace(CONTROL_CHARS, '').trim();
    if (notes.length > LIMITS.notes) return { ok: false, error: `Ghi chú tối đa ${LIMITS.notes} ký tự.` };
    result.notes = notes;
  }
  if (result.status === undefined && result.notes === undefined) {
    return { ok: false, error: 'Không có gì để cập nhật (cần status hoặc notes).' };
  }
  return { ok: true, data: result };
}

export function validateLeadUpdate(body: unknown) {
  return validateStatusUpdate(body, LEAD_STATUSES);
}

export function validateBookingUpdate(body: unknown) {
  return validateStatusUpdate(body, BOOKING_STATUSES);
}

/** ID dạng `lead-...`, `book-...` hoặc UUID: chỉ chữ, số, gạch; tối đa 100 ký tự. */
export function isValidId(id: unknown): id is string {
  return typeof id === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(id);
}
