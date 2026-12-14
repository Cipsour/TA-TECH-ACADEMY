import { createHmac, timingSafeEqual } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, open, rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { Router, type Request, type Response } from 'express';
import { SIGNED_URL_TTL_SECONDS, type Storage } from './types';
import { AppError } from '../errors';

const KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9/_.-]{0,300}$/;

/** Driver lưu trên ổ đĩa (dev, test, hoặc VPS không dùng R2). URL ký bằng HMAC, có hạn. */
export class LocalStorage implements Storage {
  private readonly root: string;

  constructor(
    root: string,
    private readonly secret: string,
    private readonly baseUrl: string = '/api/v1/storage'
  ) {
    this.root = path.resolve(root);
  }

  private pathOf(key: string): string {
    if (!KEY_PATTERN.test(key) || key.includes('..')) throw new Error('Khoá file không hợp lệ');
    const full = path.resolve(this.root, key);
    if (!full.startsWith(this.root + path.sep)) throw new Error('Khoá file không hợp lệ');
    return full;
  }

  sign(method: string, key: string, exp: number, extra = ''): string {
    return createHmac('sha256', this.secret).update(`${method}\n${key}\n${exp}\n${extra}`).digest('base64url');
  }

  verify(method: string, key: string, exp: number, extra: string, sig: string): boolean {
    if (!Number.isFinite(exp) || exp < Date.now() / 1000) return false;
    const a = Buffer.from(this.sign(method, key, exp, extra));
    const b = Buffer.from(sig);
    return a.length === b.length && timingSafeEqual(a, b);
  }

  async createUploadUrl(key: string, opts: { mime: string; size: number }) {
    this.pathOf(key);
    const exp = Math.floor(Date.now() / 1000) + SIGNED_URL_TTL_SECONDS;
    const sig = this.sign('PUT', key, exp, String(opts.size));
    const q = new URLSearchParams({ exp: String(exp), size: String(opts.size), sig });
    return { url: `${this.baseUrl}/${encodeURIComponent(key)}?${q}`, method: 'PUT' as const, headers: {} };
  }

  async createDownloadUrl(key: string, opts: { filename: string; mime: string; inline: boolean }) {
    this.pathOf(key);
    const exp = Math.floor(Date.now() / 1000) + SIGNED_URL_TTL_SECONDS;
    const extra = `${opts.inline ? 'i' : 'a'}|${opts.mime}|${opts.filename}`;
    const sig = this.sign('GET', key, exp, extra);
    const q = new URLSearchParams({ exp: String(exp), d: opts.inline ? 'i' : 'a', m: opts.mime, n: opts.filename, sig });
    return `${this.baseUrl}/${encodeURIComponent(key)}?${q}`;
  }

  async head(key: string) {
    try {
      const s = await stat(this.pathOf(key));
      return { size: s.size };
    } catch {
      return null;
    }
  }

  async readHead(key: string, bytes: number) {
    const fh = await open(this.pathOf(key), 'r');
    try {
      const buf = Buffer.alloc(bytes);
      const { bytesRead } = await fh.read(buf, 0, bytes, 0);
      return new Uint8Array(buf.subarray(0, bytesRead));
    } finally {
      await fh.close();
    }
  }

  async getStream(key: string) {
    return createReadStream(this.pathOf(key));
  }

  async delete(key: string) {
    await rm(this.pathOf(key), { force: true });
  }

  /** Ghi file vào đích tạm rồi đổi tên → không bao giờ để lại file dở dang dưới đúng khoá. */
  async writeFromRequest(key: string, req: Request, maxBytes: number): Promise<number> {
    const target = this.pathOf(key);
    await mkdir(path.dirname(target), { recursive: true });
    const tmp = `${target}.part`;
    let received = 0;
    await new Promise<void>((resolve, reject) => {
      const out = createWriteStream(tmp);
      req.on('data', (chunk: Buffer) => {
        received += chunk.length;
        if (received > maxBytes) {
          req.unpipe(out);
          out.destroy();
          reject(new AppError(413, 'PAYLOAD_TOO_LARGE', 'File lớn hơn dung lượng đã khai báo.'));
        }
      });
      req.on('error', reject);
      out.on('error', reject);
      out.on('finish', resolve);
      req.pipe(out);
    }).catch(async (err: unknown) => {
      await rm(tmp, { force: true });
      throw err;
    });
    await rename(tmp, target);
    return received;
  }

  /** Route nhận PUT/GET theo URL ký. Gắn TRƯỚC middleware kiểm tra Origin/phiên: quyền nằm ở chữ ký. */
  router(): Router {
    const r = Router();
    r.put('/:key', async (req: Request, res: Response) => {
      const key = decodeURIComponent(String(req.params.key));
      const exp = Number(req.query.exp);
      const size = Number(req.query.size);
      if (!this.verify('PUT', key, exp, String(size), String(req.query.sig ?? ''))) {
        throw new AppError(403, 'BAD_SIGNATURE', 'Liên kết tải lên đã hết hạn. Em thử nộp lại nhé.');
      }
      const written = await this.writeFromRequest(key, req, size);
      res.status(200).json({ size: written });
    });
    r.get('/:key', async (req: Request, res: Response) => {
      const key = decodeURIComponent(String(req.params.key));
      const exp = Number(req.query.exp);
      const inline = req.query.d === 'i';
      const mime = String(req.query.m ?? 'application/octet-stream');
      const name = String(req.query.n ?? 'file');
      if (!this.verify('GET', key, exp, `${inline ? 'i' : 'a'}|${mime}|${name}`, String(req.query.sig ?? ''))) {
        throw new AppError(403, 'BAD_SIGNATURE', 'Liên kết đã hết hạn. Em mở lại từ trang bài nộp nhé.');
      }
      if (!(await this.head(key))) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy file.');
      // Chỉ cho hiển thị trực tiếp các định dạng an toàn; mọi thứ khác (html, svg…) buộc tải về.
      const safeInline = inline && /^(application\/pdf|image\/(png|jpeg|gif|webp)|video\/mp4|text\/plain)$/.test(mime);
      res.setHeader('Content-Type', safeInline ? mime : 'application/octet-stream');
      res.setHeader('Content-Disposition', `${safeInline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(name)}`);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      // PDF hiển thị inline: CSP sandbox làm trình xem PDF của Chrome không chạy. Loại khác luôn bị sandbox.
      if (!(safeInline && mime === 'application/pdf')) res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
      res.setHeader('Cache-Control', 'private, max-age=0, no-store');
      const stream = await this.getStream(key);
      stream.on('error', () => res.destroy());
      stream.pipe(res);
    });
    return r;
  }
}
