/**
 * Rate limiter trong bộ nhớ (fixed window) – đủ cho 1 process Node.
 * Chạy PM2 nhiều instance thì mỗi instance đếm riêng → nên giữ instances = 1
 * hoặc chuyển sang Redis khi mở rộng.
 */
import type { Request, Response, NextFunction } from 'express';

interface Bucket {
  count: number;
  resetAt: number;
}

export class RateLimiter {
  private buckets = new Map<string, Bucket>();

  constructor(private readonly limit: number, private readonly windowMs: number) {
    // Dọn bucket hết hạn định kỳ để không rò bộ nhớ
    setInterval(() => this.sweep(), Math.min(windowMs, 60_000)).unref();
  }

  /** Số giây còn phải chờ nếu đã vượt ngưỡng, 0 nếu còn được phép. */
  retryAfter(key: string): number {
    const b = this.buckets.get(key);
    if (!b || b.resetAt <= Date.now() || b.count < this.limit) return 0;
    return Math.ceil((b.resetAt - Date.now()) / 1000);
  }

  hit(key: string): void {
    const now = Date.now();
    const b = this.buckets.get(key);
    if (!b || b.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + this.windowMs });
    } else {
      b.count += 1;
    }
  }

  reset(key: string): void {
    this.buckets.delete(key);
  }

  private sweep(): void {
    const now = Date.now();
    for (const [key, b] of this.buckets) if (b.resetAt <= now) this.buckets.delete(key);
  }
}

export function clientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

/** Middleware: mỗi request đều tính 1 lượt (dùng cho form công khai). */
export function rateLimit(limiter: RateLimiter, message: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = clientIp(req);
    const wait = limiter.retryAfter(key);
    if (wait > 0) {
      res.setHeader('Retry-After', String(wait));
      res.status(429).json({ success: false, error: message });
      return;
    }
    limiter.hit(key);
    next();
  };
}
