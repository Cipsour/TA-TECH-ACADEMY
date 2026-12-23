import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { changePasswordSchema } from '../../lib/lms/contract';
import { Button } from '../ui/Button';
import { useAction, useLms } from './context';
import { Notice, PageTitle, Panel, TextField } from './parts';

export const PasswordForm: React.FC = () => {
  const { api, user } = useLms();
  const { replaceToken } = useAuth();
  const { busy, error, run } = useAction();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDone(false);
    const found: Record<string, string> = {};
    const parsed = changePasswordSchema.safeParse({ currentPassword: current, newPassword: next });
    if (!parsed.success) for (const i of parsed.error.issues) found[String(i.path[0])] ??= i.message;
    if (!found.newPassword && next === current) found.newPassword = 'Mật khẩu mới phải khác mật khẩu hiện tại.';
    if (!found.newPassword && repeat !== next) found.repeat = 'Hai lần nhập chưa giống nhau.';
    setErrors(found);
    if (Object.keys(found).length) return;
    const ok = await run(() => api.changePassword({ currentPassword: current, newPassword: next }));
    if (!ok) return;
    // Token cũ hết hiệu lực ngay khi đổi mật khẩu
    if (ok.value.token) replaceToken(ok.value.token);
    setDone(true);
    setCurrent('');
    setNext('');
    setRepeat('');
  };

  const type = show ? 'text' : 'password';
  return (
    <div className="max-w-lg">
      <PageTitle>Đổi mật khẩu</PageTitle>
      <Panel className="mt-6">
        <form noValidate onSubmit={submit} className="space-y-5">
          <input type="email" autoComplete="username" value={user.email} readOnly hidden />
          {done && <Notice tone="success">Đã đổi mật khẩu. Lần sau bạn đăng nhập bằng mật khẩu mới.</Notice>}
          {error && <Notice tone="error">{error}</Notice>}
          <TextField label="Mật khẩu hiện tại" type={type} autoComplete="current-password" value={current} onValue={setCurrent} error={errors.currentPassword} />
          <TextField label="Mật khẩu mới" hint="Ít nhất 10 ký tự." type={type} autoComplete="new-password" value={next} onValue={setNext} error={errors.newPassword} />
          <TextField label="Nhập lại mật khẩu mới" type={type} autoComplete="new-password" value={repeat} onValue={setRepeat} error={errors.repeat} />
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="checkbox" className="h-5 w-5 accent-accent" checked={show} onChange={(e) => setShow(e.target.checked)} /> Hiện mật khẩu
          </label>
          <Button type="submit" full disabled={busy}>{busy ? 'Đang đổi…' : 'Đổi mật khẩu'}</Button>
        </form>
      </Panel>
    </div>
  );
};
