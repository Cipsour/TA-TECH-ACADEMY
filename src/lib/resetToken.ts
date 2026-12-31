/**
 * Token đặt lại mật khẩu nằm sau "#" trong link gửi qua email.
 * Lấy ra rồi xóa khỏi thanh địa chỉ TRƯỚC khi bật analytics, để không lọt vào lịch sử trình duyệt hay Google Analytics.
 */
import { PATHS } from './router';

let token = '';

/** Gọi lúc mở trang (main.tsx) và khi hash đổi; gọi lại nhiều lần vẫn trả token đã giữ. */
export function takeResetToken(): string {
  if (window.location.pathname.replace(/\/$/, '') === PATHS.resetPassword && window.location.hash.length > 1) {
    token = window.location.hash.slice(1);
    window.history.replaceState(null, '', PATHS.resetPassword);
  }
  return token;
}

export function clearResetToken(): void {
  token = '';
}
