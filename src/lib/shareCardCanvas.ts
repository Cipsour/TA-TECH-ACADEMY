/**
 * Vẽ ảnh PNG thẻ kết quả (1200×630, đúng tỉ lệ ảnh xem trước của Zalo/Facebook)
 * và giấy chứng nhận (1600×1131, tỉ lệ A4 ngang để in). Chỉ chạy trên trình duyệt.
 */
import { SHARE_COPY } from '../content/share';
import { ZALO_PHONE_DISPLAY } from './zalo';
import { generateQrMatrix } from './qrMatrix';
import { formatIssueDate, sanitizeName, shareUrl, wrapLines, type ShareImageInput } from './shareCard';

/** Màu lấy từ giao diện sáng của site (src/index.css) – ảnh luôn nền sáng để in và xem trên mọi máy. */
const C = {
  paper: '#f6f3ec',
  card: '#fffdf8',
  ink: '#0f1b2d',
  inkSoft: '#334155',
  inkMuted: '#4a5568',
  rule: '#ddd5c4',
  accent: '#1d4ed8',
  accentInk: '#1e40af',
  accentSoft: '#e6edfb',
  highlight: '#bfdbfe',
} as const;

const SANS = '"Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const DISPLAY = 'Fraunces, Georgia, "Times New Roman", serif';

/** Chờ font web có đủ dấu tiếng Việt; tối đa 2 giây rồi vẽ bằng font dự phòng. */
async function loadFonts(): Promise<void> {
  const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
  if (!fonts?.load) return;
  const sample = 'Chứng nhận Nguyễn Tuấn Anh ỹ';
  const wanted = Promise.all([
    fonts.load(`600 40px ${DISPLAY}`, sample),
    fonts.load(`700 24px ${SANS}`, sample),
    fonts.load(`500 18px ${SANS}`, sample),
  ]).then(() => undefined);
  await Promise.race([wanted.catch(() => undefined), new Promise<void>((r) => window.setTimeout(r, 2000))]);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = 'left'): void {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
}

function lines(ctx: CanvasRenderingContext2D, s: string, font: string, maxWidth: number, maxLines: number): string[] {
  ctx.font = font;
  return wrapLines((t) => ctx.measureText(t).width, s, maxWidth, maxLines);
}

/** Mã QR trong ô trắng, có vùng trống 4 ô theo chuẩn để điện thoại quét được. */
function drawQr(ctx: CanvasRenderingContext2D, url: string, x: number, y: number, size: number): void {
  const m = generateQrMatrix(url);
  const quiet = 4;
  const cell = Math.floor(size / (m.length + quiet * 2));
  const real = cell * (m.length + quiet * 2);
  const ox = x + Math.floor((size - real) / 2);
  const oy = y + Math.floor((size - real) / 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = C.ink;
  m.forEach((row, r) => row.forEach((on, c) => {
    if (on) ctx.fillRect(ox + (c + quiet) * cell, oy + (r + quiet) * cell, cell, cell);
  }));
}

function brand(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1): void {
  roundRect(ctx, x, y, 56 * scale, 56 * scale, 12 * scale);
  ctx.fillStyle = C.accent;
  ctx.fill();
  text(ctx, 'TA', x + 28 * scale, y + 38 * scale, `700 ${26 * scale}px ${DISPLAY}`, '#ffffff', 'center');
  text(ctx, SHARE_COPY.brand, x + 72 * scale, y + 26 * scale, `700 ${26 * scale}px ${SANS}`, C.ink);
  text(ctx, SHARE_COPY.tagline, x + 72 * scale, y + 52 * scale, `500 ${17 * scale}px ${SANS}`, C.inkMuted);
}

function drawCard(ctx: CanvasRenderingContext2D, input: ShareImageInput, url: string): void {
  const W = 1200;
  const H = 630;
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.accent;
  ctx.fillRect(0, 0, W, 10);
  brand(ctx, 56, 44);

  const name = sanitizeName(input.studentName) || SHARE_COPY.defaultName;
  const left = 56;
  const maxW = 700;
  text(ctx, input.eyebrow, left, 168, `700 18px ${SANS}`, C.accentInk);
  const nameFont = `600 48px ${DISPLAY}`;
  text(ctx, lines(ctx, name, nameFont, maxW, 1)[0] ?? name, left, 228, nameFont, C.ink);
  const titleFont = `700 28px ${SANS}`;
  let y = 282;
  for (const l of lines(ctx, input.title, titleFont, maxW, 2)) {
    text(ctx, l, left, y, titleFont, C.inkSoft);
    y += 38;
  }
  // khối kết quả
  const boxY = y + 4;
  roundRect(ctx, left, boxY, maxW, 128, 16);
  ctx.fillStyle = C.accentSoft;
  ctx.fill();
  ctx.fillStyle = C.accent;
  ctx.fillRect(left, boxY + 16, 6, 96);
  const resultFont = `700 30px ${SANS}`;
  text(ctx, lines(ctx, input.resultLine, resultFont, maxW - 56, 1)[0] ?? '', left + 30, boxY + 50, resultFont, C.ink);
  const noteFont = `500 19px ${SANS}`;
  lines(ctx, input.noteLine, noteFont, maxW - 56, 2).forEach((l, i) => text(ctx, l, left + 30, boxY + 84 + i * 26, noteFont, C.inkSoft));

  text(ctx, `${SHARE_COPY.issuedPrefix} ${formatIssueDate(input.issuedAt)} · ${SHARE_COPY.selfCheckNote}`, left, H - 40, `500 16px ${SANS}`, C.inkMuted);

  // QR bên phải
  const qx = 852;
  const qy = 140;
  const qw = 292;
  roundRect(ctx, qx, qy, qw, 400, 20);
  ctx.fillStyle = C.card;
  ctx.fill();
  ctx.strokeStyle = C.rule;
  ctx.lineWidth = 2;
  ctx.stroke();
  drawQr(ctx, url, qx + 26, qy + 22, 240);
  text(ctx, input.qrCaption, qx + qw / 2, qy + 300, `700 20px ${SANS}`, C.ink, 'center');
  text(ctx, SHARE_COPY.qrSub, qx + qw / 2, qy + 328, `500 16px ${SANS}`, C.inkMuted, 'center');
  text(ctx, `Zalo thầy: ${ZALO_PHONE_DISPLAY}`, qx + qw / 2, qy + 364, `600 16px ${SANS}`, C.accentInk, 'center');
}

function drawCertificate(ctx: CanvasRenderingContext2D, input: ShareImageInput, url: string): void {
  const W = 1600;
  const H = 1131;
  ctx.fillStyle = C.card;
  ctx.fillRect(0, 0, W, H);
  // viền đôi
  ctx.strokeStyle = C.accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.strokeStyle = C.highlight;
  ctx.lineWidth = 3;
  ctx.strokeRect(62, 62, W - 124, H - 124);

  brand(ctx, 120, 112, 1.1);
  const cx = W / 2;
  text(ctx, SHARE_COPY.certificateTitle, cx, 330, `600 84px ${DISPLAY}`, C.accentInk, 'center');
  text(ctx, input.eyebrow, cx, 382, `700 22px ${SANS}`, C.inkMuted, 'center');
  text(ctx, SHARE_COPY.certificateLead, cx, 470, `500 28px ${SANS}`, C.inkSoft, 'center');

  const name = sanitizeName(input.studentName) || SHARE_COPY.defaultName;
  const nameFont = `600 76px ${DISPLAY}`;
  const nameLine = lines(ctx, name, nameFont, 1100, 1)[0] ?? name;
  text(ctx, nameLine, cx, 572, nameFont, C.ink, 'center');
  ctx.font = nameFont;
  const nw = Math.min(1100, ctx.measureText(nameLine).width + 80);
  ctx.fillStyle = C.highlight;
  ctx.fillRect(cx - nw / 2, 596, nw, 4);

  text(ctx, SHARE_COPY.certificateBody, cx, 668, `500 28px ${SANS}`, C.inkSoft, 'center');
  const titleFont = `700 40px ${SANS}`;
  let y = 734;
  for (const l of lines(ctx, input.title, titleFont, 1100, 2)) {
    text(ctx, l, cx, y, titleFont, C.accentInk, 'center');
    y += 52;
  }
  const resultFont = `600 26px ${SANS}`;
  lines(ctx, `${input.resultLine} · ${input.noteLine}`, resultFont, 1100, 2).forEach((l, i) => text(ctx, l, cx, y + 8 + i * 36, resultFont, C.inkSoft, 'center'));

  // chân giấy: ngày cấp, ghi chú cách chấm, QR
  const foot = H - 150;
  text(ctx, `${SHARE_COPY.issuedPrefix} ${formatIssueDate(input.issuedAt)}`, 140, foot, `600 26px ${SANS}`, C.ink);
  text(ctx, SHARE_COPY.selfCheckNote, 140, foot + 40, `500 20px ${SANS}`, C.inkMuted);
  drawQr(ctx, url, W - 140 - 170, foot - 110, 170);
  text(ctx, input.qrCaption, W - 140 - 85, foot + 82, `600 18px ${SANS}`, C.inkSoft, 'center');
}

/** Vẽ ảnh và trả về PNG. Lỗi (trình duyệt không có canvas) ném Error để giao diện báo cho em. */
export async function renderShareImage(input: ShareImageInput): Promise<Blob> {
  await loadFonts();
  const cert = input.variant === 'certificate';
  const canvas = document.createElement('canvas');
  canvas.width = cert ? 1600 : 1200;
  canvas.height = cert ? 1131 : 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  ctx.textBaseline = 'alphabetic';
  const url = shareUrl(input.sharePath);
  if (cert) drawCertificate(ctx, input, url);
  else drawCard(ctx, input, url);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob'))), 'image/png');
  });
}
