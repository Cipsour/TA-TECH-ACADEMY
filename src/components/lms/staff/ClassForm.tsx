import React, { useState } from 'react';
import { TRACK_GROUP_LABEL, TRACKS, type TrackGroup } from '../../../content/learn';
import { classSchema, type LmsClass } from '../../../lib/lms/contract';
import { Button } from '../../ui/Button';
import { useAction, useLms, useLoad } from '../context';
import { CheckList, LoadError, Notice, SelectField, TextField } from '../parts';

const GROUPS = Object.keys(TRACK_GROUP_LABEL) as TrackGroup[];

export const ClassForm: React.FC<{ initial?: LmsClass; onSaved: (c: LmsClass) => void; onCancel: () => void }> = ({ initial, onSaved, onCancel }) => {
  const { api } = useLms();
  const students = useLoad('students', api.students);
  const { busy, error, run } = useAction();
  const [form, setForm] = useState({
    name: initial?.name ?? '',
    trackSlug: initial?.trackSlug ?? '',
    meetUrl: initial?.meetUrl ?? '',
    schedule: initial?.schedule ?? '',
    status: initial?.status ?? ('active' as const),
    studentIds: initial?.studentIds ?? [],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (patch: Partial<typeof form>) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors({});
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = classSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    // Sửa lớp: chỉ gửi trường đã đổi, để form mở từ trước không ghi đè học viên vừa thêm ở nơi khác
    const changed = initial
      ? Object.fromEntries(Object.entries(parsed.data).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(initial[k as keyof LmsClass] ?? '')))
      : {};
    const result = await run(() => (initial ? api.updateClass(initial.id, changed) : api.createClass(parsed.data)));
    if (result) onSaved(result.value);
  };

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <TextField label="Tên lớp" placeholder="Ví dụ: Python cơ bản, tối T3-T6" maxLength={100} value={form.name} onValue={(name) => set({ name })} error={errors.name} />
      <SelectField label="Lộ trình" hint="Chọn lộ trình để theo dõi tiến độ và điền sẵn bài học, bài tập." value={form.trackSlug} onValue={(trackSlug) => set({ trackSlug })} error={errors.trackSlug}>
        <option value="">Không theo lộ trình có sẵn</option>
        {GROUPS.map((g) => {
          const tracks = TRACKS.filter((t) => t.group === g);
          return tracks.length > 0 && <optgroup key={g} label={TRACK_GROUP_LABEL[g]}>{tracks.map((t) => <option key={t.slug} value={t.slug}>{t.title} ({t.totalSessions} buổi)</option>)}</optgroup>;
        })}
      </SelectField>
      <TextField label="Lịch học" placeholder="Ví dụ: T3, T6 lúc 19:30" maxLength={120} value={form.schedule} onValue={(schedule) => set({ schedule })} error={errors.schedule} />
      <TextField label="Link Google Meet" type="url" inputMode="url" placeholder="https://meet.google.com/…" value={form.meetUrl} onValue={(meetUrl) => set({ meetUrl: meetUrl.trim() })} error={errors.meetUrl} />
      {students.data ? (
        <CheckList legend={`Học viên trong lớp (${form.studentIds.length})`} empty='Chưa có tài khoản học viên. Tạo ở mục "Học viên", có thể thêm vào lớp ngay lúc tạo.' options={students.data.map((s) => ({ id: s.id, label: s.name, note: s.email }))} selected={form.studentIds} onChange={(studentIds) => set({ studentIds })} />
      ) : students.error ? <LoadError message={students.error} onRetry={students.reload} /> : <p className="text-ink-muted">Đang tải danh sách học viên…</p>}
      {initial && (
        <SelectField label="Trạng thái" hint="Lớp đã kết thúc không nhận bài nộp nữa, học viên vẫn xem lại được." value={form.status} onValue={(v) => set({ status: v === 'archived' ? 'archived' : 'active' })}>
          <option value="active">Đang học</option>
          <option value="archived">Đã kết thúc</option>
        </SelectField>
      )}
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" disabled={busy}>{busy ? 'Đang lưu…' : initial ? 'Lưu lớp' : 'Tạo lớp'}</Button>
        <Button variant="outline" onClick={onCancel}>Hủy</Button>
      </div>
    </form>
  );
};
