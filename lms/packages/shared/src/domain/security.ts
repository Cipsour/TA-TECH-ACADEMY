/** Quy tắc mật khẩu, chuyển hướng an toàn, nhận diện trình duyệt nhúng. */

export interface PasswordPolicyInput {
  password: string;
  /** HS lớp 6–7 được phép 6 ký tự (Q-15). */
  isYoungLearner: boolean;
  /** Username/họ tên để chặn mật khẩu trùng thông tin cá nhân. */
  username?: string | null;
}

const COMMON_PASSWORDS = new Set([
  '123456',
  '1234567',
  '12345678',
  '123456789',
  '1234567890',
  '111111',
  '000000',
  'abcdef',
  'abc123',
  'password',
  'matkhau',
  'matkhau123',
  'qwerty',
  'iloveyou',
  'admin123'
]);

/** Trả danh sách lỗi tiếng Việt; mảng rỗng = hợp lệ. */
export function checkPasswordPolicy(input: PasswordPolicyInput): string[] {
  const errors: string[] = [];
  const min = input.isYoungLearner ? 6 : 8;
  const pw = input.password;
  if (pw.length < min) errors.push(`Mật khẩu cần ít nhất ${min} ký tự.`);
  if (pw.length > 128) errors.push('Mật khẩu tối đa 128 ký tự.');
  if (COMMON_PASSWORDS.has(pw.toLowerCase())) errors.push('Mật khẩu này quá dễ đoán, em chọn mật khẩu khác nhé.');
  if (/^(.)\1+$/.test(pw)) errors.push('Mật khẩu không được lặp một ký tự.');
  const username = input.username?.toLowerCase();
  if (username && username.length >= 3 && pw.toLowerCase().includes(username)) {
    errors.push('Mật khẩu không được chứa tên đăng nhập.');
  }
  return errors;
}

/**
 * Chỉ nhận đường dẫn nội bộ cho tham số `next` (chặn open redirect).
 * Từ chối: URL tuyệt đối, "//evil.com", "/\\evil.com", ký tự điều khiển.
 */
export function safeNextPath(next: unknown, fallback = '/dashboard'): string {
  if (typeof next !== 'string' || next.length === 0 || next.length > 512) return fallback;
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\\]/.test(next)) return fallback;
  return next;
}

/** Trình duyệt nhúng của Zalo/Facebook: Google OAuth bị chặn (lỗi disallowed_useragent). */
export function isEmbeddedBrowser(userAgent: string): boolean {
  return /\bZalo\b|FBAN|FBAV|FB_IAB|Instagram|Line\//i.test(userAgent);
}
