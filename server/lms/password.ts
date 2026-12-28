import crypto from 'crypto';

// Khoảng 32 MB RAM mỗi lần băm (khuyến nghị OWASP cho scrypt)
const PARAMS = { N: 2 ** 15, r: 8, p: 3 } as const;
const KEY_LENGTH = 32;
/** Bỏ 0/O, 1/l/i để dễ đọc và nhắn qua Zalo. */
const READABLE = 'abcdefghjkmnpqrstuvwxyz23456789';

function scrypt(password: string, salt: Buffer, N: number, r: number, p: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, KEY_LENGTH, { N, r, p, maxmem: 256 * N * r }, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

function safeEqual(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Định dạng: scrypt$N$r$p$salt$key */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt, PARAMS.N, PARAMS.r, PARAMS.p);
  return ['scrypt', PARAMS.N, PARAMS.r, PARAMS.p, salt.toString('base64url'), key.toString('base64url')].join('$');
}

/** Hash cũ: HMAC-SHA256 với AUTH_SALT chung. Chỉ còn dùng để xác minh rồi nâng cấp. */
export function legacyHash(password: string): string {
  return crypto.createHmac('sha256', process.env.AUTH_SALT || 'dev-only-auth-salt').update(password).digest('hex');
}

export function isLegacyHash(hash: string): boolean {
  return !hash.startsWith('scrypt$');
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (isLegacyHash(hash)) return safeEqual(Buffer.from(legacyHash(password)), Buffer.from(hash));
  const [, n, r, p, salt, key] = hash.split('$');
  if (!n || !r || !p || !salt || !key) return false;
  const actual = await scrypt(password, Buffer.from(salt, 'base64url'), Number(n), Number(r), Number(p));
  return safeEqual(actual, Buffer.from(key, 'base64url'));
}

let dummyHash: Promise<string> | null = null;
/** Tốn thời gian như một lần kiểm tra thật, để không lộ email nào có tài khoản. */
export async function verifyAgainstDummy(password: string): Promise<void> {
  dummyHash ??= hashPassword(crypto.randomUUID());
  await verifyPassword(password, await dummyHash);
}

/** Ví dụ: k7mp-x3qa-9wte (12 ký tự ngẫu nhiên, ~59 bit) */
export function generateTemporaryPassword(): string {
  const pick = () => READABLE[crypto.randomInt(READABLE.length)];
  return Array.from({ length: 3 }, () => Array.from({ length: 4 }, pick).join('')).join('-');
}
