/**
 * Đo lường funnel tuyển sinh. Chỉ gửi tham số mô tả hành vi (khóa, khối lớp, vị trí nút),
 * KHÔNG gửi họ tên, SĐT, email.
 *
 * Bật GA4: đặt VITE_GA4_ID=G-XXXXXXX trong .env lúc build. Không có ID → chỉ log khi dev.
 */

export type FunnelEvent = 'test_start' | 'test_complete' | 'zalo_click' | 'lead_submit' | 'case_study_open' | 'faq_open' | 'scroll_depth';

export type EventParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const PII_KEYS = ['name', 'phone', 'email', 'ho_ten', 'sdt'] as const;

/** Bỏ tham số rỗng và mọi khóa có thể là thông tin cá nhân. */
export function sanitizeParams(params: EventParams = {}): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue;
    if ((PII_KEYS as readonly string[]).includes(key.toLowerCase())) continue;
    out[key] = typeof value === 'string' ? value.slice(0, 100) : value;
  }
  return out;
}

let initialized = false;

export function initAnalytics(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  const id = import.meta.env?.VITE_GA4_ID;
  if (!id || !/^G-[A-Z0-9]+$/.test(id)) return;

  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', id, { anonymize_ip: true });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}

export function track(event: FunnelEvent, params?: EventParams): void {
  const clean = sanitizeParams(params);
  if (typeof window === 'undefined') return;
  if (import.meta.env?.DEV) console.info('[track]', event, clean);
  window.gtag?.('event', event, clean);
}
