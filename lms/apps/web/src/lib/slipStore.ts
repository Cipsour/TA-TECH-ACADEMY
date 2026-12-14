import type { LoginSlip } from '@ta-lms/shared';

/**
 * Giữ phiếu đăng nhập (có mật khẩu tạm) CHỈ trong bộ nhớ trang:
 * không đưa lên URL, history state hay localStorage. Tải lại trang là mất – đúng ý đồ.
 */
let current: { slips: LoginSlip[]; backTo: string } | null = null;

export const slipStore = {
  set(slips: LoginSlip[], backTo: string) {
    current = { slips, backTo };
  },
  get() {
    return current;
  },
  clear() {
    current = null;
  }
};

/** Chia phiếu thành trang A4, 8 phiếu/trang. */
export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}
