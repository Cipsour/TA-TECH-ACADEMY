import React, { useState } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { OFFERINGS } from '../../data/offerings';
import { GRADE_OPTIONS, validateLead, type LeadErrors, type LeadInput } from '../../lib/leadSchema';
import { track } from '../../lib/analytics';
import { openZalo } from '../../lib/zalo';
import { useSiteActions } from '../../context/SiteActions';
import { Modal } from '../ui/Modal';
import { buttonClass } from '../ui/Button';

const UNSURE = 'Chưa rõ – nhờ thầy tư vấn';

/** Form đăng ký học thử: 3 trường (tên, SĐT/Zalo, khối lớp) + khóa chọn sẵn. */
export const LeadFormDialog: React.FC<{ course?: string; source: string }> = ({ course, source }) => {
  const { closeDialog } = useSiteActions();
  const openCourses: string[] = OFFERINGS.map((o) => o.shortName);
  // Lộ trình "nhận dạy theo yêu cầu" không có trong OFFERINGS: thêm để thầy biết khách hỏi lộ trình nào.
  const courseOptions = [...(course && !openCourses.includes(course) ? [course] : []), ...openCourses, UNSURE];
  const [values, setValues] = useState<LeadInput>({
    name: '',
    phone: '',
    grade: '' as LeadInput['grade'],
    desiredCourse: course || UNSURE,
  });
  const [errors, setErrors] = useState<LeadErrors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  const set = <K extends keyof LeadInput>(key: K, v: LeadInput[K]) => {
    setValues((prev) => ({ ...prev, [key]: v }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return; // chống bấm 2 lần
    const r = validateLead(values);
    if (!r.ok) {
      setErrors(r.errors);
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...r.data, notes: `Nguồn: ${source}`, source: 'FORM' }),
      });
      const data: unknown = await res.json().catch(() => null);
      const ok = res.ok && typeof data === 'object' && data !== null && (data as { success?: unknown }).success === true;
      if (!ok) throw new Error('rejected');
      track('lead_submit', { form: 'lead', source, course: r.data.desiredCourse, grade: r.data.grade });
      setStatus('done');
    } catch {
      setStatus('error');
    }
  };

  const zaloFallback = () =>
    openZalo('lead_form', { intent: 'registration', course: values.desiredCourse === UNSURE ? undefined : values.desiredCourse, grade: values.grade || undefined });

  if (status === 'done') {
    return (
      <Modal open onClose={closeDialog} title="Đã nhận thông tin">
        <div className="space-y-4 text-center">
          <CheckCircle2 className="w-14 h-14 mx-auto text-success" />
          <p className="text-lg text-ink-soft">Thầy Tuấn Anh sẽ gọi hoặc nhắn Zalo cho anh/chị để hẹn buổi học thử miễn phí.</p>
          <button type="button" onClick={zaloFallback} className={buttonClass('zalo', 'md', true)}>
            <MessageCircle className="w-5 h-5" /> Nhắn Zalo cho thầy ngay
          </button>
          <button type="button" onClick={closeDialog} className={buttonClass('ghost', 'md', true)}>Đóng</button>
        </div>
      </Modal>
    );
  }

  const field = 'w-full min-h-12 rounded-xl border bg-card px-3 text-base text-ink focus:border-brand-600';
  const err = (k: keyof LeadInput) =>
    errors[k] ? <p id={`lead-${k}-err`} role="alert" className="mt-1.5 font-semibold text-danger">{errors[k]}</p> : null;
  const aria = (k: keyof LeadInput) => (errors[k] ? { 'aria-invalid': true, 'aria-describedby': `lead-${k}-err` } : {});

  return (
    <Modal open onClose={closeDialog} title="Đăng ký học thử miễn phí">
      <form onSubmit={submit} noValidate className="space-y-4">
        <p className="text-ink-soft">Điền 3 thông tin, thầy sẽ liên hệ để xếp buổi học thử qua Google Meet.</p>
        {status === 'error' && (
          <div role="alert" className="rounded-xl border border-danger/40 bg-danger/10 p-3 text-danger">
            Chưa gửi được (mạng hoặc máy chủ lỗi).{' '}
            <button type="button" onClick={zaloFallback} className="font-bold underline cursor-pointer">Nhắn Zalo cho thầy</button> để không bị lỡ.
          </div>
        )}
        <div>
          <label htmlFor="lead-name" className="block font-semibold mb-1.5">Họ tên phụ huynh</label>
          <input id="lead-name" autoComplete="name" value={values.name} onChange={(e) => set('name', e.target.value)} maxLength={60}
            className={`${field} ${errors.name ? 'border-danger' : 'border-control'}`} {...aria('name')} />
          {err('name')}
        </div>
        <div>
          <label htmlFor="lead-phone" className="block font-semibold mb-1.5">Số điện thoại / Zalo</label>
          <input id="lead-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0901 315 275" value={values.phone}
            onChange={(e) => set('phone', e.target.value)} maxLength={20}
            className={`${field} ${errors.phone ? 'border-danger' : 'border-control'}`} {...aria('phone')} />
          {err('phone')}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="lead-grade" className="block font-semibold mb-1.5">Khối lớp</label>
            <select id="lead-grade" value={values.grade} onChange={(e) => set('grade', e.target.value as LeadInput['grade'])}
              className={`${field} ${errors.grade ? 'border-danger' : 'border-control'}`} {...aria('grade')}>
              <option value="">— Chọn —</option>
              {GRADE_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            {err('grade')}
          </div>
          <div>
            <label htmlFor="lead-course" className="block font-semibold mb-1.5">Khóa quan tâm</label>
            <select id="lead-course" value={values.desiredCourse} onChange={(e) => set('desiredCourse', e.target.value)} className={`${field} border-control`}>
              {courseOptions.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <button type="submit" disabled={status === 'sending'} className={buttonClass('primary', 'lg', true)}>
          {status === 'sending' ? 'Đang gửi…' : 'Gửi đăng ký học thử'}
        </button>
        <p className="text-sm text-ink-muted text-center">Thông tin chỉ dùng để thầy liên hệ tư vấn.</p>
      </form>
    </Modal>
  );
};
