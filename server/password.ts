import crypto from 'crypto';

/**
 * Băm mật khẩu bằng scrypt (salt ngẫu nhiên riêng từng user).
 * Định dạng lưu: `scrypt$N$r$p$saltB64$hashB64`.
 *
 * Hash cũ (HMAC-SHA256 hex 64 ký tự, salt chung) vẫn đăng nhập được để không khoá tài khoản,
 * nhưng `needsRehash = true` → server tự nâng cấp sang scrypt ngay khi đăng nhập thành công.
 */

const SCRYPT = { N: 16384, r: 8, p: 1, keyLen: 64 } as const;
const PREFIX = 'scrypt';

/** Mật khẩu từng xuất hiện trong mã nguồn/lịch sử git → coi như đã lộ, không cho dùng. */
const LEAKED_DEFAULT_PASSWORDS = new Set(['Admin@123456', 'Hocvien@123456']);

export const MIN_PASSWORD_LENGTH = 10;

export function isLeakedDefaultPassword(password: string): boolean {
  return LEAKED_DEFAULT_PASSWORDS.has(password);
}

/** Trả về thông báo lỗi nếu mật khẩu yếu, `null` nếu đạt. */
export function checkPasswordStrength(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) return `Mật khẩu tối thiểu ${MIN_PASSWORD_LENGTH} ký tự.`;
  if (password.length > 200) return 'Mật khẩu tối đa 200 ký tự.';
  if (isLeakedDefaultPassword(password)) return 'Mật khẩu này đã bị lộ trong mã nguồn, hãy chọn mật khẩu khác.';
  return null;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, SCRYPT.keyLen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p });
  return [PREFIX, SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString('base64'), hash.toString('base64')].join('$');
}

function safeEqual(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function legacyHash(password: string): string {
  // Salt mặc định chỉ còn dùng để xác minh hash cũ được tạo trước khi chuyển sang scrypt.
  const salt = process.env.AUTH_SALT || 'ta_tech_academy_auth_salt_2026';
  return crypto.createHmac('sha256', salt).update(password).digest('hex');
}

export interface VerifyResult {
  valid: boolean;
  needsRehash: boolean;
}

export function verifyPassword(password: string, stored: string | undefined | null): VerifyResult {
  if (!stored || typeof password !== 'string') return { valid: false, needsRehash: false };

  if (stored.startsWith(`${PREFIX}$`)) {
    const parts = stored.split('$');
    if (parts.length !== 6) return { valid: false, needsRehash: false };
    const [, nStr, rStr, pStr, saltB64, hashB64] = parts;
    const N = Number(nStr), r = Number(rStr), p = Number(pStr);
    if (![N, r, p].every(Number.isInteger)) return { valid: false, needsRehash: false };
    const expected = Buffer.from(hashB64, 'base64');
    const actual = crypto.scryptSync(password, Buffer.from(saltB64, 'base64'), expected.length, { N, r, p });
    const valid = safeEqual(actual, expected);
    return { valid, needsRehash: valid && (N !== SCRYPT.N || r !== SCRYPT.r || p !== SCRYPT.p) };
  }

  if (/^[0-9a-f]{64}$/i.test(stored)) {
    const valid = safeEqual(Buffer.from(legacyHash(password), 'hex'), Buffer.from(stored, 'hex'));
    return { valid, needsRehash: valid };
  }

  return { valid: false, needsRehash: false };
}
