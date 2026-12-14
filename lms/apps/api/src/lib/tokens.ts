import { createHash, randomBytes } from 'node:crypto';

/** Token phiên 32 byte ngẫu nhiên (base64url); DB chỉ lưu SHA-256 để lộ DB không lộ phiên. */
export function newSessionToken(): { token: string; id: string } {
  const token = randomBytes(32).toString('base64url');
  return { token, id: sha256(token) };
}

export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}
