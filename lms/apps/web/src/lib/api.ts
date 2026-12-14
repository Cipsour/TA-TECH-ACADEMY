import type { ApiError } from '@ta-lms/shared';
import { t } from '../i18n';

/** Lỗi từ API (đã có message tiếng Việt) hoặc lỗi mạng. */
export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly fields: Record<string, string> = {}
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

const BASE = '/api/v1';

function isApiError(value: unknown): value is ApiError {
  return typeof value === 'object' && value !== null && 'code' in value && 'message' in value;
}

/**
 * Gọi API cùng origin, kèm cookie phiên. Body là object → JSON; Blob/File → gửi nguyên file.
 * Không tự thử lại request ghi (tránh tạo trùng khi người dùng bấm 2 lần đã có chặn ở nút).
 */
export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  let body: BodyInit | undefined;
  if (init.body instanceof Blob) {
    body = init.body;
    headers['Content-Type'] = init.body.type || 'application/octet-stream';
  } else if (init.body !== undefined) {
    body = JSON.stringify(init.body);
    headers['Content-Type'] = 'application/json';
  }

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, { method: init.method ?? 'GET', headers, body, credentials: 'same-origin' });
  } catch {
    throw new ApiRequestError(0, 'NETWORK', t('common.offline'));
  }
  if (res.status === 204) return undefined as T;
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    if (isApiError(data)) throw new ApiRequestError(res.status, data.code, data.message, data.fields);
    throw new ApiRequestError(res.status, 'UNKNOWN', t('common.error'));
  }
  return data as T;
}

export const errorMessage = (err: unknown): string => (err instanceof Error ? err.message : t('common.error'));
