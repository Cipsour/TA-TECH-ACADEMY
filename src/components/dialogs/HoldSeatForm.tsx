import React, { useRef, useState } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { formatShortDate, type Intake, type Offering } from '../../data/offerings';
import { holdSchema, loadOpenings, requestHold, type HoldState } from '../../lib/openings';
import { track } from '../../lib/analytics';
import { openZalo } from '../../lib/zalo';
import { buttonClass } from '../ui/Button';
import { SeatsLeft } from '../SeatsLeft';

type Errors = Partial<Record<'name' | 'phone' | 'grade', string>>;
const FIELD = 'w-full min-h-12 rounded-xl border border-control bg-card px-3 text-base text-ink focus:border-brand-600 aria-[invalid=true]:border-danger';
// randomUUID không có khi mở bằng http thường
const newKey = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

/** Giữ chỗ ngay trên web: 3 ô, có danh sách chờ khi lớp đầy. */
export const HoldSeatForm: React.FC<{ offering: Offering; intake: Intake; onClose: () => void }> = ({ offering, intake, onClose }) => {
  const [values, setValues] = useState({ name: '', phone: '', grade: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<HoldState | null>(null);
  const requestKey = useRef(newKey());
  const full = intake.seatsLeft === 0;

  const zalo = () =>
    openZalo('hold_seat', { intent: 'hold_seat', course: offering.shortName, grade: values.grade || undefined, intakeLabel: intake.label });
  const set = (patch: Partial<typeof values>) => {
    setValues((v) => ({ ...v, ...patch }));
    setErrors({});
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return; // chống bấm 2 lần
    const parsed = holdSchema.safeParse({ ...values, requestKey: requestKey.current, wait: full });
    if (!parsed.success) {
      const next: Errors = {};
      for (const i of parsed.error.issues) next[i.path[0] as keyof Errors] ??= i.message;
      setErrors(next);
      return;
    }
    setSending(true);
    setFailure('');
    const result = await requestHold(intake.id, parsed.data);
    setSending(false);
    if (result.ok) {
      track('lead_submit', { form: 'hold', course: offering.shortName, grade: values.grade });
      setDone(result.state);
    } else {
      setFailure(result.error);
    }
    // Cập nhật số chỗ: lớp vừa đầy thì nút đổi thành "Vào danh sách chờ"
    if (result.ok || result.full) void loadOpenings();
  };

  if (done) {
    return (
      <div className="space-y-4 text-center" role="status">
        <CheckCircle2 className="w-14 h-14 mx-auto text-success" />
        <p className="text-xl font-bold text-ink">{done === 'WAIT' ? 'Đã vào danh sách chờ' : 'Đã giữ chỗ'}</p>
        <p className="text-lg text-ink-soft">
          {done === 'WAIT'
            ? 'Có chỗ trống, thầy sẽ gọi hoặc nhắn Zalo cho anh/chị.'
            : 'Thầy sẽ gọi hoặc nhắn Zalo để xác nhận lớp và hẹn buổi học thử miễn phí.'}
        </p>
        <button type="button" onClick={zalo} className={buttonClass('zalo', 'md', true)}>
          <MessageCircle className="w-5 h-5" /> Nhắn Zalo cho thầy ngay
        </button>
        <button type="button" onClick={onClose} className={buttonClass('ghost', 'md', true)}>Đóng</button>
      </div>
    );
  }

  const aria = (k: keyof Errors) => (errors[k] ? { 'aria-invalid': true, 'aria-describedby': `hold-${k}-err` } : {});
  const err = (k: keyof Errors) => errors[k] && <p id={`hold-${k}-err`} role="alert" className="mt-1.5 font-semibold text-danger">{errors[k]}</p>;

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="text-ink-soft">
        Khai giảng <strong className="text-ink">{formatShortDate(intake.startDate)}</strong> · {intake.schedule}
        <SeatsLeft intake={intake} />
      </div>
      {failure && <div role="alert" className="rounded-xl border border-danger/40 bg-danger/10 p-3 text-danger">{failure}</div>}
      <div>
        <label htmlFor="hold-name" className="block font-semibold mb-1.5">Họ tên học viên</label>
        <input id="hold-name" autoComplete="off" maxLength={60} value={values.name} onChange={(e) => set({ name: e.target.value })} className={FIELD} {...aria('name')} />
        {err('name')}
      </div>
      <div>
        <label htmlFor="hold-phone" className="block font-semibold mb-1.5">Số điện thoại / Zalo của phụ huynh</label>
        <input id="hold-phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={values.phone} onChange={(e) => set({ phone: e.target.value })} className={FIELD} {...aria('phone')} />
        {err('phone')}
      </div>
      <div>
        <label htmlFor="hold-grade" className="block font-semibold mb-1.5">Con học lớp mấy?</label>
        <select id="hold-grade" value={values.grade} onChange={(e) => set({ grade: e.target.value })} className={FIELD} {...aria('grade')}>
          <option value="">— Chọn khối lớp —</option>
          {offering.grades.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        {err('grade')}
      </div>
      <button type="submit" disabled={sending} className={buttonClass('primary', 'lg', true)}>
        {sending ? 'Đang gửi…' : full ? 'Vào danh sách chờ' : 'Giữ chỗ'}
      </button>
      <button type="button" onClick={zalo} className="w-full min-h-11 text-brand-700 font-semibold underline cursor-pointer">
        Nhắn Zalo cho thầy
      </button>
      <p className="text-sm text-ink-muted text-center">Thông tin chỉ dùng để thầy liên hệ.</p>
    </form>
  );
};
