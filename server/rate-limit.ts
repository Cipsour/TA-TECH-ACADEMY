import type { Request, RequestHandler } from "express";

export interface RateLimitOptions {
  /** Cửa sổ tính theo mili giây. */
  windowMs: number;
  /** Số request tối đa trong một cửa sổ. */
  max: number;
  /** Thông điệp trả về khi vượt hạn mức. */
  message?: string;
  /** Khoá đếm; mặc định theo IP. */
  key?: (req: Request) => string;
  /** Số khoá tối đa giữ trong bộ nhớ (chống phình khi bị quét). */
  maxKeys?: number;
}

interface Bucket {
  count: number;
  resetAt: number;
}

/**
 * Giới hạn tần suất theo cửa sổ cố định, lưu trong bộ nhớ tiến trình.
 * Phù hợp cho một instance Express sau Nginx; nhiều instance cần Redis.
 */
export function rateLimit(options: RateLimitOptions): RequestHandler {
  const windowMs = Math.max(1_000, options.windowMs);
  const max = Math.max(1, options.max);
  const maxKeys = options.maxKeys ?? 20_000;
  const message = options.message ?? "Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.";
  const buckets = new Map<string, Bucket>();
  const keyOf = options.key ?? ((req: Request) => req.ip || "unknown");

  function sweep(now: number) {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
    // Nếu vẫn quá lớn (bị quét bằng IP khác nhau), bỏ các khoá cũ nhất.
    while (buckets.size > maxKeys) {
      const oldest = buckets.keys().next();
      if (oldest.done) break;
      buckets.delete(oldest.value);
    }
  }

  return function rateLimiter(req, res, next) {
    const now = Date.now();
    const key = keyOf(req);
    let bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }

    bucket.count += 1;
    const remaining = Math.max(0, max - bucket.count);
    res.set({
      "X-RateLimit-Limit": String(max),
      "X-RateLimit-Remaining": String(remaining),
      "X-RateLimit-Reset": String(Math.ceil(bucket.resetAt / 1000)),
    });

    if (bucket.count > max) {
      const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.set("Retry-After", String(retryAfter));
      return res.status(429).json({
        success: false,
        error: message,
        retryAfter,
      });
    }

    if (buckets.size > maxKeys) sweep(now);
    next();
  };
}
