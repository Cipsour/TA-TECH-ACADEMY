import { NETWORK_MESSAGE } from './lms/api';

export type ResetResult = { ok: true } | { ok: false; error: string };

async function post(path: string, body: object): Promise<ResetResult> {
  try {
    const res = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(30_000) });
    if (res.ok) return { ok: true };
    const data = (await res.json().catch(() => null)) as { error?: unknown } | null;
    return { ok: false, error: typeof data?.error === 'string' && data.error ? data.error : 'Máy chủ đang gặp lỗi. Thử lại sau ít phút.' };
  } catch {
    return { ok: false, error: NETWORK_MESSAGE };
  }
}

export const requestPasswordReset = (email: string) => post('/api/auth/forgot-password', { email });
export const resetPassword = (token: string, newPassword: string) => post('/api/auth/reset-password', { token, newPassword });
