import React, { useState } from 'react';
import { forgotPasswordSchema } from '../lib/lms/contract';
import { requestPasswordReset } from '../lib/passwordReset';
import { Button } from './ui/Button';
import { Notice, TextField } from './lms/parts';

/** Nằm trong hộp đăng nhập. Không báo email có tài khoản hay không. */
export const ForgotPassword: React.FC<{ initialEmail: string; onBack: () => void }> = ({ initialEmail, onBack }) => {
  const [email, setEmail] = useState(initialEmail);
  const [fieldError, setFieldError] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const parsed = forgotPasswordSchema.safeParse({ email });
    setFieldError(parsed.success ? '' : (parsed.error.issues[0]?.message ?? ''));
    if (!parsed.success) return;
    setBusy(true);
    setError('');
    const result = await requestPasswordReset(parsed.data.email);
    setBusy(false);
    if (result.ok) setSentTo(parsed.data.email);
    else setError(result.error);
  };

  if (sentTo) {
    return (
      <div className="space-y-4">
        <Notice tone="success">Nếu {sentTo} là email của một tài khoản học viên, liên kết đặt lại mật khẩu sẽ tới trong vài phút.</Notice>
        <p className="text-ink-muted">Liên kết dùng được trong 30 phút. Không thấy email thì xem mục Thư rác, hoặc nhắn Zalo cho thầy để đặt lại.</p>
        <Button full onClick={onBack}>Quay lại đăng nhập</Button>
      </div>
    );
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <p className="text-ink-muted">Nhập email thầy đã dùng để tạo tài khoản. Web gửi liên kết để bạn tự đặt mật khẩu mới.</p>
      {error && <Notice tone="error">{error}</Notice>}
      <TextField label="Email" type="email" autoComplete="username" value={email} onValue={(v) => { setEmail(v); setFieldError(''); }} error={fieldError} />
      <Button type="submit" full disabled={busy}>{busy ? 'Đang gửi…' : 'Gửi liên kết'}</Button>
      <Button variant="ghost" full onClick={onBack}>Quay lại đăng nhập</Button>
    </form>
  );
};
