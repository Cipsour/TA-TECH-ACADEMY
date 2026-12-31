import React, { useState } from 'react';
import { updateStudentSchema, type LmsStudent } from '../../../lib/lms/contract';
import { formatDate, vnToday } from '../../../lib/lms/logic';
import { Button } from '../../ui/Button';
import { useAction, useLms } from '../context';
import { Notice, TextField } from '../parts';

/** Sửa thông tin và khóa/mở khóa. Hai việc gửi riêng: bấm khóa không lưu nhầm ô đang sửa dở. */
export const EditStudent: React.FC<{ student: LmsStudent; onDone: (message: string) => void }> = ({ student, onDone }) => {
  const { api } = useLms();
  const { busy, error, run } = useAction();
  const [form, setForm] = useState({ name: student.name, email: student.email, phone: student.phone ?? '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (patch: Partial<typeof form>) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors({});
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = updateStudentSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    if (await run(() => api.updateStudent(student.id, parsed.data))) onDone(`Đã lưu thông tin của ${parsed.data.name}.`);
  };
  const toggleLock = async () => {
    const locked = !student.lockedAt;
    if (await run(() => api.updateStudent(student.id, { locked }))) onDone(locked ? `Đã khóa tài khoản của ${student.name}.` : `Đã mở khóa tài khoản của ${student.name}.`);
  };

  return (
    <div className="space-y-6">
      {error && <Notice tone="error">{error}</Notice>}
      <form noValidate onSubmit={submit} className="space-y-5">
        <TextField label="Họ tên học viên" autoComplete="off" maxLength={60} value={form.name} onValue={(name) => set({ name })} error={errors.name} />
        <TextField label="Email đăng nhập" hint={form.email.trim().toLowerCase() !== student.email.toLowerCase() ? 'Lần sau học viên đăng nhập bằng email mới. Mật khẩu giữ nguyên.' : undefined} type="email" autoComplete="off" value={form.email} onValue={(email) => set({ email })} error={errors.email} />
        <TextField label="Số điện thoại / Zalo (nếu có)" type="tel" autoComplete="off" maxLength={20} value={form.phone} onValue={(phone) => set({ phone })} error={errors.phone} />
        <Button type="submit" full disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu thông tin'}</Button>
      </form>
      <section className="border-t border-rule pt-5">
        <h3 className="text-lg font-semibold">{student.lockedAt ? `Đang khóa từ ngày ${formatDate(vnToday(new Date(student.lockedAt)))}` : 'Khóa tài khoản'}</h3>
        <p className="mt-1.5 mb-4 text-ink-muted">
          {student.lockedAt
            ? 'Mở khóa thì học viên đăng nhập lại được bằng mật khẩu cũ.'
            : `Học viên bị đăng xuất ngay và không đăng nhập được nữa. Bài nộp, điểm vẫn giữ nguyên.${student.parentCodeAt ? ' Mã phụ huynh vẫn xem được, muốn chặn thì thu hồi mã.' : ''}`}
        </p>
        <Button variant="outline" full disabled={busy} onClick={() => void toggleLock()}>{student.lockedAt ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}</Button>
      </section>
    </div>
  );
};
