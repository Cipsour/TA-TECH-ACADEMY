/** Logic thuần cho ảnh thẻ kết quả và giấy chứng nhận (không đụng DOM, có test). */
import { SITE_URL } from '../components/learn/meta';

export type ShareVariant = 'card' | 'certificate';

export interface ShareImageInput {
  variant: ShareVariant;
  /** Dòng nhỏ phía trên, ví dụ "HOÀN THÀNH BÀI HỌC THỬ" */
  eyebrow: string;
  title: string;
  /** Kết quả nổi bật, ví dụ "3/3 test đạt" */
  resultLine: string;
  noteLine: string;
  studentName: string;
  /** Đường dẫn trong site để mã QR mở, ví dụ "/hoc-thu/python" */
  sharePath: string;
  qrCaption: string;
  issuedAt: Date;
}

export const NAME_MAX = 40;
/** Giới hạn của bộ tạo QR (qrMatrix: Version 6, mức sửa lỗi L) */
const QR_MAX_BYTES = 134;

/** Tên em tự gõ: chuẩn hóa Unicode, bỏ ký tự điều khiển/vô hình, gộp khoảng trắng, tối đa 40 ký tự. */
export function sanitizeName(raw: string): string {
  const cleaned = raw
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .replace(/[\p{Cc}\p{Cf}]/gu, '')
    .replace(/ {2,}/g, ' ')
    .trim();
  return [...cleaned].slice(0, NAME_MAX).join('').trim();
}

/** Link đầy đủ cho mã QR; đường dẫn lạ hoặc quá dài thì về trang chủ. */
export function shareUrl(path: string): string {
  const safe = /^\/(?!\/)[a-z0-9\-/?=&]*$/.test(path) ? path : '/';
  const url = SITE_URL + safe;
  return new TextEncoder().encode(url).length <= QR_MAX_BYTES ? url : SITE_URL + '/';
}

/** Tên tệp: ta-tech-<loại>-<slug>.png, chỉ chữ thường không dấu, số và gạch nối. */
export function imageFilename(variant: ShareVariant, slug: string): string {
  const s = slug
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `ta-tech-${variant === 'certificate' ? 'chung-nhan' : 'ket-qua'}-${s || 'bai'}.png`;
}

/** Ngày cấp theo giờ Việt Nam: dd/mm/yyyy */
export function formatIssueDate(d: Date): string {
  return d.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' });
}

/**
 * Ngắt chữ theo bề rộng đo được; quá số dòng thì cắt và thêm "…".
 * `measure` là hàm đo bề rộng (canvas measureText) – truyền vào để test được không cần canvas.
 */
export function wrapLines(measure: (s: string) => number, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  let i = 0;
  for (; i < words.length; i++) {
    const w = words[i]!;
    const candidate = current ? `${current} ${w}` : w;
    if (measure(candidate) <= maxWidth || !current) {
      current = candidate;
      continue;
    }
    lines.push(current);
    current = w;
    if (lines.length === maxLines) break;
  }
  if (lines.length < maxLines && current) {
    lines.push(current);
    i = words.length;
  }
  if (i < words.length && lines.length > 0) {
    let last = lines[lines.length - 1]!;
    while (last.length > 1 && measure(`${last}…`) > maxWidth) last = last.slice(0, -1).trimEnd();
    lines[lines.length - 1] = `${last}…`;
  }
  // từ đơn quá dài (link, tên không cách): cắt bớt ký tự
  return lines.map((l) => {
    if (measure(l) <= maxWidth) return l;
    let cut = l;
    while (cut.length > 1 && measure(`${cut}…`) > maxWidth) cut = cut.slice(0, -1);
    return `${cut}…`;
  });
}
