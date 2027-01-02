import React, { useState } from 'react';
import { GRADE_OPTIONS } from '../../../lib/leadSchema';
import { LEARNING_MODE, OFFERINGS, formatShortDate, getOffering, todayVN, type CourseId } from '../../../data/offerings';
import {
  HOLD_LABEL, holdSchema, openingLabel, openingSchema, seatsFree, seatsTaken, waiting,
  type Hold, type HoldState, type Opening,
} from '../../../lib/openings';
import { Button } from '../../ui/Button';
import { useAction, useLms, useLoad } from '../context';
import { AreaField, Badge, Confirm, Empty, LoadError, Loading, Notice, PageTitle, Panel, SelectField, TextField } from '../parts';

type Errors = Record<string, string>;
const toErrors = (issues: readonly { path: readonly PropertyKey[]; message: string }[]): Errors =>
  Object.fromEntries([...issues].reverse().map((i) => [String(i.path[0]), i.message]));

/* ---------- Tạo / sửa lớp mở ---------- */

const OpeningForm: React.FC<{ initial?: Opening; onSaved: () => void; onCancel: () => void }> = ({ initial, onSaved, onCancel }) => {
  const { api } = useLms();
  const { busy, error, run } = useAction();
  const [errors, setErrors] = useState<Errors>({});
  const [form, setForm] = useState({
    courseId: (initial?.courseId ?? '') as CourseId | '',
    label: initial?.label ?? '',
    startDate: initial?.startDate ?? '',
    endDate: initial?.endDate ?? '',
    schedule: initial?.schedule ?? '',
    note: initial?.note ?? '',
    capacity: String(initial?.capacity ?? LEARNING_MODE.maxClassSize),
  });
  const set = (patch: Partial<typeof form>) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors({});
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = openingSchema.safeParse({
      ...form, endDate: form.endDate || null, capacity: form.capacity.trim() ? Number(form.capacity) : undefined, open: initial?.open ?? true,
    });
    if (!parsed.success) return setErrors(toErrors(parsed.error.issues));
    const { open: _open, ...patch } = parsed.data;
    if (await run(() => (initial ? api.updateOpening(initial.id, patch) : api.createOpening(parsed.data)))) onSaved();
  };
  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <SelectField label="Khóa học" hint="Học phí lấy theo khóa đã công bố." value={form.courseId} onValue={(v) => set({ courseId: v as CourseId })} error={errors.courseId}>
        <option value="">Chọn khóa</option>
        {OFFERINGS.map((o) => <option key={o.courseId} value={o.courseId}>{o.shortName}</option>)}
      </SelectField>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Ngày khai giảng" type="date" value={form.startDate} onValue={(startDate) => set({ startDate })} error={errors.startDate} />
        <TextField label="Ngày kết thúc (nếu có)" type="date" value={form.endDate} onValue={(endDate) => set({ endDate })} error={errors.endDate} />
      </div>
      <TextField label="Lịch học" placeholder="T7 & CN · 14:00–15:30" maxLength={80} value={form.schedule} onValue={(schedule) => set({ schedule })} error={errors.schedule} />
      <TextField label="Số chỗ" type="number" inputMode="numeric" min={1} max={100} hint={`Trang chủ đang ghi tối đa ${LEARNING_MODE.maxClassSize} bạn mỗi lớp.`} value={form.capacity} onValue={(capacity) => set({ capacity })} error={errors.capacity} />
      <TextField label="Tên đợt (nếu cần)" hint='Để trống thì ghi "Khai giảng" kèm ngày.' placeholder="Học phần 1 – 02/01" maxLength={60} value={form.label} onValue={(label) => set({ label })} error={errors.label} />
      <AreaField label="Ghi chú cho phụ huynh (nếu cần)" rows={2} value={form.note} onValue={(note) => set({ note })} error={errors.note} />
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" disabled={busy}>{busy ? 'Đang lưu…' : initial ? 'Lưu thay đổi' : 'Mở lớp'}</Button>
        <Button variant="outline" onClick={onCancel}>Hủy</Button>
      </div>
    </form>
  );
};

/* ---------- Người đăng ký ---------- */

const ACTIONS: Record<HoldState, { to: HoldState; label: string }[]> = {
  HELD: [{ to: 'ENROLLED', label: 'Đã xếp lớp' }, { to: 'RELEASED', label: 'Nhả chỗ' }],
  WAIT: [{ to: 'HELD', label: 'Cho giữ chỗ' }, { to: 'RELEASED', label: 'Bỏ khỏi danh sách' }],
  ENROLLED: [{ to: 'RELEASED', label: 'Nhả chỗ' }],
  RELEASED: [{ to: 'HELD', label: 'Giữ chỗ lại' }],
};
const TONE = { HELD: 'accent', WAIT: 'warn', ENROLLED: 'success', RELEASED: 'neutral' } as const;

const HoldRow: React.FC<{ hold: Hold; busy: boolean; onMove: (to: HoldState) => void }> = ({ hold: h, busy, onMove }) => (
  <li className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule py-3">
    <div className="min-w-0 flex-1 basis-52">
      <p className="font-semibold break-words">{h.name} <Badge tone={TONE[h.state]}>{HOLD_LABEL[h.state]}</Badge></p>
      <p className="text-ink-muted">{h.grade} · <a href={`tel:${h.phone}`} className="font-semibold text-accent-ink underline underline-offset-4">{h.phone}</a></p>
    </div>
    <div className="flex flex-wrap gap-2">
      {ACTIONS[h.state].map((a) => (
        <Button key={a.to} variant="outline" disabled={busy} aria-label={`${a.label}: ${h.name}`} onClick={() => onMove(a.to)}>{a.label}</Button>
      ))}
    </div>
  </li>
);

const AddHold: React.FC<{ opening: Opening; onAdded: () => void }> = ({ opening, onAdded }) => {
  const { api } = useLms();
  const { busy, error, run } = useAction();
  const blank = { name: '', phone: '', grade: '' };
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState<Errors>({});
  const set = (patch: Partial<typeof form>) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors({});
  };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = holdSchema.safeParse({ ...form, requestKey: `staff-${Date.now()}` });
    if (!parsed.success) return setErrors(toErrors(parsed.error.issues));
    if (!(await run(() => api.addHold(opening.id, parsed.data)))) return;
    setForm(blank);
    onAdded();
  };
  return (
    <form noValidate onSubmit={submit} className="mt-4 space-y-4 rounded-[14px] bg-paper-sunken p-4">
      <p className="font-semibold">Thêm người đăng ký qua Zalo hoặc điện thoại</p>
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField label="Họ tên học viên" maxLength={60} value={form.name} onValue={(name) => set({ name })} error={errors.name} />
        <TextField label="Số điện thoại" type="tel" maxLength={20} value={form.phone} onValue={(phone) => set({ phone })} error={errors.phone} />
        <SelectField label="Khối lớp" value={form.grade} onValue={(grade) => set({ grade })} error={errors.grade}>
          <option value="">Chọn</option>
          {GRADE_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
        </SelectField>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <Button type="submit" variant="outline" disabled={busy}>{busy ? 'Đang lưu…' : 'Thêm vào lớp'}</Button>
    </form>
  );
};

/* ---------- Một lớp ---------- */

const OpeningCard: React.FC<{ opening: Opening; onEdit: () => void; onChanged: () => void }> = ({ opening: o, onEdit, onChanged }) => {
  const { api } = useLms();
  const { busy, error, setError, run } = useAction();
  const [showing, setShowing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const started = o.startDate <= todayVN();
  const act = async (fn: () => Promise<unknown>) => {
    const ok = await run(fn);
    if (ok) onChanged();
    return ok;
  };
  const name = `${getOffering(o.courseId)?.shortName ?? o.courseId}, ${openingLabel(o)}`;
  return (
    <li>
      <Panel>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold break-words">{getOffering(o.courseId)?.shortName ?? o.courseId}</h2>
          <Badge tone={o.open && !started ? 'success' : 'neutral'}>{started ? 'Đã khai giảng' : o.open ? 'Đang nhận đăng ký' : 'Đã đóng đăng ký'}</Badge>
          {o.open && !started && seatsFree(o) === 0 && <Badge tone="warn">Hết chỗ</Badge>}
        </div>
        <p className="mt-1">{o.label ? `${o.label} · khai giảng` : 'Khai giảng'} {formatShortDate(o.startDate)} · {o.schedule}</p>
        {o.note && <p className="text-ink-muted">{o.note}</p>}
        <p className="mt-2 font-semibold">
          {seatsTaken(o)}/{o.capacity} chỗ đã giữ{waiting(o) > 0 ? ` · ${waiting(o)} người đang chờ` : ''}
        </p>
        {waiting(o) > 0 && seatsFree(o) > 0 && (
          <p className="mt-1 text-warn font-semibold">Còn {seatsFree(o)} chỗ trống dành cho người đang chờ. Bấm “Cho giữ chỗ” để chuyển.</p>
        )}
        {error && !removing && <div className="mt-3"><Notice tone="error">{error}</Notice></div>}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="outline" aria-expanded={showing} aria-label={`${showing ? 'Ẩn' : 'Xem'} người đăng ký: ${name}`} onClick={() => setShowing(!showing)}>{showing ? 'Ẩn' : 'Xem'} người đăng ký ({o.holds.length})</Button>
          <Button variant="outline" aria-label={`Sửa lớp: ${name}`} onClick={onEdit}>Sửa</Button>
          <Button variant="outline" disabled={busy} aria-label={`${o.open ? 'Đóng đăng ký' : 'Mở lại'}: ${name}`} onClick={() => void act(() => api.updateOpening(o.id, { open: !o.open }))}>{o.open ? 'Đóng đăng ký' : 'Mở lại'}</Button>
          {o.holds.length === 0 && <Button variant="outline" aria-label={`Xóa lớp: ${name}`} onClick={() => { setError(''); setRemoving(true); }}>Xóa</Button>}
        </div>
        {showing && (
          <div className="mt-4">
            {o.holds.length === 0 ? <p className="text-ink-muted">Chưa có ai đăng ký.</p> : (
              <ul>{o.holds.map((h) => <HoldRow key={h.id} hold={h} busy={busy} onMove={(to) => void act(() => api.setHold(o.id, h.id, to))} />)}</ul>
            )}
            <AddHold opening={o} onAdded={onChanged} />
          </div>
        )}
      </Panel>
      <Confirm open={removing} title="Xóa lớp này?" confirmLabel="Xóa lớp" busy={busy} error={error} onClose={() => setRemoving(false)}
        onConfirm={async () => { if (await act(() => api.deleteOpening(o.id))) setRemoving(false); }}>
        {name} sẽ biến mất khỏi trang chủ và danh sách này.
      </Confirm>
    </li>
  );
};

export const StaffOpenings: React.FC = () => {
  const { api } = useLms();
  const { data, error, reload } = useLoad('openings', api.openings);
  const [editing, setEditing] = useState<Opening | 'new' | null>(null);

  if (editing) {
    return (
      <div className="max-w-2xl">
        <PageTitle key="form">{editing === 'new' ? 'Mở lớp mới' : 'Sửa lớp mở'}</PageTitle>
        <Panel className="mt-5">
          <OpeningForm initial={editing === 'new' ? undefined : editing} onSaved={() => { setEditing(null); reload(); }} onCancel={() => setEditing(null)} />
        </Panel>
      </div>
    );
  }
  return (
    <>
      <div className="mb-2 flex flex-wrap items-end justify-between gap-4">
        <PageTitle>Lớp mở đăng ký</PageTitle>
        <Button onClick={() => setEditing('new')}>Mở lớp mới</Button>
      </div>
      <p className="mb-6 max-w-[65ch] text-ink-muted">Lớp đang nhận đăng ký hiện ở lịch khai giảng trên trang chủ. Qua ngày khai giảng, lớp tự ẩn.</p>
      {error && <LoadError message={error} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data?.length === 0 && <Empty title="Chưa mở lớp nào">Trang chủ đang ghi “đang xếp đợt mới”. Mở lớp để phụ huynh giữ chỗ.</Empty>}
      {data && data.length > 0 && (
        <ul className="grid gap-4">
          {data.map((o) => <OpeningCard key={o.id} opening={o} onEdit={() => setEditing(o)} onChanged={reload} />)}
        </ul>
      )}
    </>
  );
};
