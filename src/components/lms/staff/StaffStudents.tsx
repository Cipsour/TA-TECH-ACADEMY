import React, { useState } from 'react';
import { createStudentSchema, type LmsClass, type LmsStudent } from '../../../lib/lms/contract';
import { copyText } from '../../../lib/lms/clipboard';
import { accountMessage, formatDate, parentCodeMessage, vnToday } from '../../../lib/lms/logic';
import { PATHS } from '../../../lib/router';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import { useAction, useLms, useLoad } from '../context';
import { EditStudent } from './EditStudent';
import { Badge, CheckList, Confirm, Empty, H2, LiveMessage, LoadError, Loading, Notice, PageTitle, Panel, TextField } from '../parts';

interface NewPassword {
  student: LmsStudent;
  password: string;
  kind: 'new' | 'reset' | 'parent';
}

/** Mật khẩu tạm hoặc mã phụ huynh: chỉ hiện ở đây một lần, không lưu lại đâu cả. */
const PasswordCard: React.FC<{ value: NewPassword; onClose: () => void }> = ({ value, onClose }) => {
  const [copied, setCopied] = useState<'' | 'ok' | 'failed'>('');
  const isParent = value.kind === 'parent';
  const { origin } = window.location;
  const message = isParent
    ? parentCodeMessage(value.student.name, value.password, `${origin}${PATHS.parent}`)
    : accountMessage(value.student, value.password, `${origin}${PATHS.student}`);
  const secret = isParent ? 'Mã phụ huynh' : 'Mật khẩu tạm';
  return (
    <Panel className="mb-6 max-w-2xl border-2 !border-accent" role="region" aria-label={secret}>
      <div role="status">
        <H2>{{ new: 'Đã tạo tài khoản', reset: 'Đã đặt lại mật khẩu cho', parent: 'Mã phụ huynh của' }[value.kind]} {value.student.name}</H2>
        <p className="mt-3">{secret}: <code className="rounded-lg bg-paper-sunken px-2 py-1 font-mono text-lg font-semibold break-all select-all">{value.password}</code></p>
      </div>
      <p className="mt-3 text-ink-muted">{isParent
          ? 'Mã chỉ hiện một lần. Gửi cho phụ huynh trước khi đóng khung này; mất thì cấp mã mới. Học viên đã đủ 18 tuổi thì hỏi ý bạn ấy trước khi gửi.'
          : 'Mật khẩu này chỉ hiện một lần. Gửi cho học viên trước khi đóng khung này; quên thì đặt lại được.'}</p>
      <pre className="mt-3 whitespace-pre-wrap break-words rounded-[14px] bg-paper-sunken p-3 font-sans">{message}</pre>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <Button onClick={() => void copyText(message).then((ok) => setCopied(ok ? 'ok' : 'failed'))}>Sao chép tin nhắn gửi Zalo</Button>
        <Button variant="outline" onClick={onClose}>Đã gửi, đóng lại</Button>
      </div>
      <p aria-live="polite" className="mt-2 font-medium">
        {copied === 'ok' && 'Đã sao chép. Mở Zalo rồi dán vào tin nhắn.'}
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
    if (result) onCreated({ student: result.value.student, password: result.value.temporaryPassword, kind: 'new' });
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
  const parentAction = useAction();
  const [parentFor, setParentFor] = useState<LmsStudent>();
  const [password, setPassword] = useState<NewPassword>();
  const [editing, setEditing] = useState<LmsStudent>();
  const [message, setMessage] = useState('');
  const [query, setQuery] = useState('');

  const showPassword = (value: NewPassword) => {
    setPassword(value);
    window.scrollTo({ top: 0 });
  };
  const confirmReset = async () => {
    if (!resetting) return;
    const result = await reset.run(() => api.resetPassword(resetting.id));
    if (!result) return;
    showPassword({ student: resetting, password: result.value, kind: 'reset' });
    setResetting(undefined);
  };

  const issueParentCode = async (student: LmsStudent) => {
    const result = await parentAction.run(() => api.createParentCode(student.id));
    if (!result) return;
    showPassword({ student, password: result.value, kind: 'parent' });
    setParentFor(undefined);
    reload();
  };
  const revokeParentCode = async (student: LmsStudent) => {
    if (!(await parentAction.run(() => api.revokeParentCode(student.id)))) return;
    setParentFor(undefined);
    reload();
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
      <LiveMessage message={message} />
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
                  <p className="font-semibold break-words">{s.name}{s.lockedAt && <> <Badge tone="danger">Đã khóa</Badge></>}</p>
                  <p className="text-ink-muted break-all">{s.email}{s.phone && ` · ${s.phone}`}</p>
                  <p className="break-words">{classNames(s) || 'Chưa vào lớp nào'}</p>
                  {s.parentCodeAt && <p className="text-ink-muted">Đã cấp mã phụ huynh ngày {formatDate(vnToday(new Date(s.parentCodeAt)))}</p>}
                </div>
                <Button variant="outline" onClick={() => { setMessage(''); setEditing(s); }} aria-label={`Sửa ${s.name}`}>Sửa</Button>
                <Button variant="outline" onClick={() => { parentAction.setError(''); setParentFor(s); }} aria-label={`Mã phụ huynh của ${s.name}`}>Mã phụ huynh</Button>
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
      <Modal open={!!editing} onClose={() => setEditing(undefined)} title="Sửa tài khoản học viên">
        {editing && <EditStudent key={editing.id} student={editing} onDone={(text) => { setEditing(undefined); setMessage(text); reload(); }} />}
      </Modal>
      <Modal open={!!parentFor} onClose={() => setParentFor(undefined)} title="Mã phụ huynh">
        {parentFor && (
          <div className="space-y-4">
            <p className="text-ink-muted">
              Người có mã xem được điểm danh, điểm và nhận xét của {parentFor.name}, không cần đăng nhập.
              {parentFor.parentCodeAt && ' Cấp mã mới thì mã đang dùng hết hiệu lực ngay.'}
            </p>
            {parentAction.error && <Notice tone="error">{parentAction.error}</Notice>}
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button disabled={parentAction.busy} onClick={() => void issueParentCode(parentFor)}>{parentFor.parentCodeAt ? 'Cấp mã mới' : 'Tạo mã'}</Button>
              {parentFor.parentCodeAt && <Button variant="outline" disabled={parentAction.busy} onClick={() => void revokeParentCode(parentFor)}>Thu hồi mã</Button>}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};
