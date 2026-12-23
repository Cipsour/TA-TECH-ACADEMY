import React, { useState } from 'react';
import { createStudentSchema, type LmsClass, type LmsStudent } from '../../../lib/lms/contract';
import { copyText } from '../../../lib/lms/clipboard';
import { accountMessage } from '../../../lib/lms/logic';
import { PATHS } from '../../../lib/router';
import { Button } from '../../ui/Button';
import { useAction, useLms, useLoad } from '../context';
import { CheckList, Confirm, Empty, H2, LoadError, Loading, Notice, PageTitle, Panel, TextField } from '../parts';

interface NewPassword {
  student: LmsStudent;
  password: string;
  reset: boolean;
}

/** Mật khẩu tạm chỉ hiện ở đây một lần, không lưu lại đâu cả. */
const PasswordCard: React.FC<{ value: NewPassword; onClose: () => void }> = ({ value, onClose }) => {
  const [copied, setCopied] = useState<'' | 'ok' | 'failed'>('');
  const message = accountMessage(value.student, value.password, `${window.location.origin}${PATHS.student}`);
  return (
    <Panel className="mb-6 max-w-2xl border-2 !border-accent" role="region" aria-label="Mật khẩu tạm">
      <div role="status">
        <H2>{value.reset ? 'Đã đặt lại mật khẩu cho' : 'Đã tạo tài khoản'} {value.student.name}</H2>
        <p className="mt-3">Mật khẩu tạm: <code className="rounded-lg bg-paper-sunken px-2 py-1 font-mono text-lg font-semibold break-all select-all">{value.password}</code></p>
      </div>
      <p className="mt-3 text-ink-muted">Mật khẩu này chỉ hiện một lần. Gửi cho học viên trước khi đóng khung này; quên thì đặt lại được.</p>
      <pre className="mt-3 whitespace-pre-wrap break-words rounded-[14px] bg-paper-sunken p-3 font-sans">{message}</pre>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <Button onClick={() => void copyText(message).then((ok) => setCopied(ok ? 'ok' : 'failed'))}>Sao chép tin nhắn gửi Zalo</Button>
        <Button variant="outline" onClick={onClose}>Đã gửi, đóng lại</Button>
      </div>
      <p aria-live="polite" className="mt-2 font-medium">
        {copied === 'ok' && 'Đã sao chép. Mở Zalo của học viên rồi dán.'}
        {copied === 'failed' && 'Trình duyệt không cho sao chép. Bôi đen tin nhắn ở trên rồi chép tay.'}
      </p>
    </Panel>
  );
};

const CreateForm: React.FC<{ classes: LmsClass[]; onCreated: (v: NewPassword) => void; onCancel: () => void }> = ({ classes, onCreated, onCancel }) => {
  const { api } = useLms();
  const { busy, error, run } = useAction();
  const [form, setForm] = useState({ name: '', email: '', phone: '', classIds: [] as string[] });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (patch: Partial<typeof form>) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors({});
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = createStudentSchema.safeParse({ ...form, phone: form.phone.trim() || undefined });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    const result = await run(() => api.createStudent(parsed.data));
    if (result) onCreated({ student: result.value.student, password: result.value.temporaryPassword, reset: false });
  };

  return (
    <Panel className="mb-6 max-w-2xl">
      <div className="mb-5"><H2>Tạo tài khoản học viên</H2></div>
      <form noValidate onSubmit={submit} className="space-y-5">
        <TextField label="Họ tên học viên" autoComplete="off" maxLength={60} value={form.name} onValue={(name) => set({ name })} error={errors.name} />
        <TextField label="Email đăng nhập" type="email" autoComplete="off" value={form.email} onValue={(email) => set({ email })} error={errors.email} />
        <TextField label="Số điện thoại / Zalo (nếu có)" type="tel" autoComplete="off" maxLength={20} value={form.phone} onValue={(phone) => set({ phone })} error={errors.phone} />
        <CheckList legend="Thêm vào lớp" empty="Chưa có lớp đang học. Có thể thêm vào lớp sau." options={classes.filter((c) => c.status === 'active').map((c) => ({ id: c.id, label: c.name, note: c.schedule }))} selected={form.classIds} onChange={(classIds) => set({ classIds })} />
        {error && <Notice tone="error">{error}</Notice>}
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button type="submit" disabled={busy}>{busy ? 'Đang tạo…' : 'Tạo tài khoản'}</Button>
          <Button variant="outline" onClick={onCancel}>Hủy</Button>
        </div>
      </form>
    </Panel>
  );
};

const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase();

export const StaffStudents: React.FC = () => {
  const { api } = useLms();
  const reset = useAction();
  const { data, error, reload } = useLoad('students', async () => {
    const [students, classes] = await Promise.all([api.students(), api.classes()]);
    return { students, classes };
  });
  const [creating, setCreating] = useState(false);
  const [resetting, setResetting] = useState<LmsStudent>();
  const [password, setPassword] = useState<NewPassword>();
  const [query, setQuery] = useState('');

  const showPassword = (value: NewPassword) => {
    setPassword(value);
    window.scrollTo({ top: 0 });
  };
  const confirmReset = async () => {
    if (!resetting) return;
    const result = await reset.run(() => api.resetPassword(resetting.id));
    if (!result) return;
    showPassword({ student: resetting, password: result.value, reset: true });
    setResetting(undefined);
  };

  const q = normalize(query.trim());
  const found = data?.students.filter((s) => normalize(`${s.name} ${s.email} ${s.phone ?? ''}`).includes(q)) ?? [];
  const classNames = (s: LmsStudent) => data?.classes.filter((c) => s.classIds.includes(c.id)).map((c) => c.name).join(', ');

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <PageTitle>Học viên</PageTitle>
        {!creating && !password && <Button disabled={!data} onClick={() => setCreating(true)}>Tạo tài khoản</Button>}
      </div>
      {password && <PasswordCard key={password.password} value={password} onClose={() => setPassword(undefined)} />}
      {creating && data && (
        <CreateForm classes={data.classes} onCancel={() => setCreating(false)} onCreated={(v) => { setCreating(false); showPassword(v); reload(); }} />
      )}
      {error && <LoadError message={error} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data?.students.length === 0 && !creating && <Empty title="Chưa có học viên nào">Tạo tài khoản rồi gửi mật khẩu tạm cho học viên qua Zalo.</Empty>}
      {data && data.students.length > 0 && (
        <div className="max-w-3xl">
          {data.students.length > 8 && <div className="mb-4"><TextField label="Tìm học viên" type="search" value={query} onValue={setQuery} /></div>}
          <ul className="divide-y divide-rule rounded-[20px] border border-rule bg-card">
            {found.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
                <div className="min-w-0 flex-1 basis-56">
                  <p className="font-semibold break-words">{s.name}</p>
                  <p className="text-ink-muted break-all">{s.email}{s.phone && ` · ${s.phone}`}</p>
                  <p className="break-words">{classNames(s) || 'Chưa vào lớp nào'}</p>
                </div>
                <Button variant="outline" onClick={() => { reset.setError(''); setResetting(s); }} aria-label={`Đặt lại mật khẩu của ${s.name}`}>Đặt lại mật khẩu</Button>
              </li>
            ))}
            {found.length === 0 && <li className="p-4 text-ink-muted">Không có học viên nào khớp "{query}".</li>}
          </ul>
        </div>
      )}
      <Confirm open={!!resetting} title="Đặt lại mật khẩu?" confirmLabel="Đặt lại mật khẩu" busy={reset.busy} error={reset.error} onConfirm={() => void confirmReset()} onClose={() => setResetting(undefined)}>
        Mật khẩu cũ của {resetting?.name} sẽ hết hiệu lực ngay. Thầy cần gửi mật khẩu tạm mới cho học viên.
      </Confirm>
    </>
  );
};
