import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { resetPasswordSchema } from '../../lib/lms/contract';
import { resetPassword } from '../../lib/passwordReset';
import { clearResetToken, takeResetToken } from '../../lib/resetToken';
import { PATHS } from '../../lib/router';
import { usePage } from '../learn/head';
import { RESET_PASSWORD_META } from '../learn/meta';
import { Container, PageTitle } from '../learn/PageParts';
import { Button, buttonClass } from '../ui/Button';
import { Link } from '../ui/Link';
import { Notice, TextField } from './parts';

export const ResetPasswordPage: React.FC = () => {
  usePage(RESET_PASSWORD_META);
  const { logout } = useAuth();
  // Máy chủ dựng sẵn HTML không có token: chỉ đọc sau khi trang chạy trên trình duyệt
  const [token, setToken] = useState<string>();
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ next?: string; repeat?: string }>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const read = () => setToken(takeResetToken());
    read();
    // Dán liên kết mới vào đúng tab đang mở trang này: trình duyệt chỉ đổi hash, không tải lại
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !token) return;
    const parsed = resetPasswordSchema.safeParse({ token, newPassword: next });
    const found = {
      next: parsed.success ? undefined : parsed.error.issues[0]?.message,
      repeat: parsed.success && repeat !== next ? 'Hai lần nhập chưa giống nhau.' : undefined,
    };
    setErrors(found);
    if (found.next || found.repeat) return;
    setBusy(true);
    setError('');
    const result = await resetPassword(token, next);
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    clearResetToken();
    logout(); // phiên cũ trên máy này đã hết hiệu lực
    setDone(true);
  };

  const type = show ? 'text' : 'password';
  return (
    <Container className="pt-10 pb-16 sm:pb-24">
      <PageTitle title="Đặt mật khẩu mới" />
      <div className="mt-8 max-w-[460px]">
        {done && (
          <div className="space-y-5">
            <Notice tone="success">Đã đổi mật khẩu. Các thiết bị đang đăng nhập bằng mật khẩu cũ đều bị đăng xuất.</Notice>
            <Link href={PATHS.student} className={buttonClass('primary', 'lg', true)}>Đăng nhập khu học viên</Link>
          </div>
        )}
        {!done && token === '' && (
          <div className="space-y-5">
            <Notice tone="info">Trang này cần mở từ liên kết trong email. Nếu vừa tải lại trang, hãy bấm lại liên kết trong email.</Notice>
            <Link href={PATHS.student} className={buttonClass('outline', 'lg', true)}>Nhận liên kết mới ở khu học viên</Link>
          </div>
        )}
        {!done && token && (
          <form noValidate onSubmit={submit} className="space-y-5">
            {error && <Notice tone="error">{error}</Notice>}
            <TextField label="Mật khẩu mới" hint="Ít nhất 10 ký tự." type={type} autoComplete="new-password" value={next} onValue={setNext} error={errors.next} />
            <TextField label="Nhập lại mật khẩu mới" type={type} autoComplete="new-password" value={repeat} onValue={setRepeat} error={errors.repeat} />
            <label className="flex min-h-11 cursor-pointer items-center gap-3">
              <input type="checkbox" className="h-5 w-5 accent-accent" checked={show} onChange={(e) => setShow(e.target.checked)} /> Hiện mật khẩu
            </label>
            <Button type="submit" full disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu mật khẩu mới'}</Button>
          </form>
        )}
      </div>
    </Container>
  );
};
