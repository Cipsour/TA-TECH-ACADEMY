import { pino } from 'pino';

/** Log JSON; ẩn cookie, mật khẩu, header xác thực. */
export function createLogger(level: string) {
  return pino({
    level,
    redact: {
      paths: [
        'req.headers.cookie',
        'req.headers.authorization',
        'res.headers["set-cookie"]',
        '*.password',
        '*.newPassword',
        '*.currentPassword',
        '*.tempPassword'
      ],
      censor: '[ẩn]'
    }
  });
}

export type Logger = ReturnType<typeof createLogger>;
