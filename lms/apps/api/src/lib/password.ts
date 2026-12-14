import { hash, verify } from '@node-rs/argon2';

/** argon2id, tham số theo khuyến nghị OWASP 2024 (m = 19 MiB, t = 2, p = 1). */
const OPTIONS = { memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

export function hashPassword(password: string): Promise<string> {
  return hash(password, OPTIONS);
}

export async function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  try {
    return await verify(passwordHash, password);
  } catch {
    return false;
  }
}

/** Hash giả để thời gian phản hồi khi username không tồn tại giống khi sai mật khẩu (chống dò tài khoản). */
let dummyHash: Promise<string> | null = null;
export function getDummyHash(): Promise<string> {
  dummyHash ??= hash('khong-ton-tai-tai-khoan', OPTIONS);
  return dummyHash;
}
