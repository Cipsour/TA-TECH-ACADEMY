import React, { useEffect, useId, useRef, useState } from 'react';
import { WORK_STATE_LABEL, formatScore, type WorkState } from '../../lib/lms/logic';
import { Button } from '../ui/Button';
import { Markdown } from '../ui/Markdown';
import { Modal } from '../ui/Modal';

/** Các mảnh giao diện dùng chung trong LMS. */

export const Shell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <main className="mx-auto w-full max-w-[1160px] px-4 pb-16 pt-3 text-base sm:px-6 sm:pt-4">{children}</main>
);

/** Đổi màn hình trong LMS thì đưa focus về tiêu đề; lần đầu mở trang thì không. */
let firstTitle = true;
export const PageTitle: React.FC<{ eyebrow?: string; children: React.ReactNode }> = ({ eyebrow, children }) => {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!firstTitle) ref.current?.focus({ preventScroll: true });
    firstTitle = false;
  }, []);
  return (
    <div className="min-w-0">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 ref={ref} tabIndex={-1} className="mt-1 font-display text-[1.75rem] font-semibold leading-tight text-balance break-words outline-none sm:text-4xl">
        {children}
      </h1>
    </div>
  );
};

export const H2: React.FC<{ children: React.ReactNode; id?: string }> = ({ children, id }) => (
  <h2 id={id} className="font-display text-xl font-semibold leading-snug sm:text-2xl">{children}</h2>
);

/** Markdown trong khung LMS: không thừa lề đầu/cuối, code dài tự cuộn trong khung. */
export const Md: React.FC<{ children: string }> = ({ children }) => (
  <div className="overflow-x-auto"><Markdown className="[&>:first-child]:!mt-0 [&>:last-child]:!mb-0">{children}</Markdown></div>
);

export const Panel: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className = '', ...rest }) => (
  <div className={`min-w-0 rounded-[20px] border border-rule bg-card p-4 sm:p-6 ${className}`} {...rest} />
);

export const Loading: React.FC<{ label?: string }> = ({ label = 'Đang tải…' }) => (
  <p role="status" className="px-4 py-12 text-center text-ink-muted">{label}</p>
);

export const LoadError: React.FC<{ message: string; onRetry: () => void }> = ({ message, onRetry }) => (
  <div role="alert" className="flex flex-wrap items-center gap-3 rounded-[14px] border border-danger/40 bg-danger/10 p-4">
    <p className="min-w-0 flex-1 basis-56">{message}</p>
    <Button variant="outline" onClick={onRetry}>Thử lại</Button>
  </div>
);

export const Empty: React.FC<{ title: string; children?: React.ReactNode }> = ({ title, children }) => (
  <div className="rounded-[20px] border border-dashed border-control p-6">
    <p className="font-semibold">{title}</p>
    {children && <div className="mt-2 max-w-[60ch] text-ink-muted">{children}</div>}
  </div>
);

const NOTICE = {
  error: 'border-danger/40 bg-danger/10',
  success: 'border-success/40 bg-success-soft',
  info: 'border-rule bg-accent-soft',
};
export const Notice: React.FC<{ tone: keyof typeof NOTICE; children: React.ReactNode }> = ({ tone, children }) => (
  <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-[14px] border p-4 text-ink break-words ${NOTICE[tone]}`}>
    {children}
  </div>
);

/** Vùng aria-live luôn có mặt để trình đọc màn hình bắt được thông báo xuất hiện sau. */
export const LiveMessage: React.FC<{ message: string }> = ({ message }) => (
  <div aria-live="polite">
    {message && <p className="mb-5 rounded-[14px] border border-success/40 bg-success-soft p-4 text-ink break-words">{message}</p>}
  </div>
);

/* ---------- Nhãn trạng thái ---------- */

type Tone = 'neutral' | 'accent' | 'success' | 'warn' | 'danger';
const BADGE: Record<Tone, string> = {
  neutral: 'bg-paper-sunken text-ink-soft',
  accent: 'bg-accent-soft text-accent-ink',
  success: 'bg-success-soft text-success',
  warn: 'bg-warn-soft text-warn',
  danger: 'bg-danger/10 text-danger',
};
export const Badge: React.FC<{ tone?: Tone; children: React.ReactNode }> = ({ tone = 'neutral', children }) => (
  <span className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold ${BADGE[tone]}`}>{children}</span>
);

const STATE_TONE: Record<WorkState, Tone> = { todo: 'neutral', overdue: 'danger', submitted: 'accent', returned: 'warn', graded: 'success' };
export const StateBadge: React.FC<{ state: WorkState; score?: number | null; maxScore?: number }> = ({ state, score, maxScore }) => (
  <Badge tone={STATE_TONE[state]}>
    {state === 'graded' && score != null ? `${formatScore(score)}/${formatScore(maxScore ?? 10)} điểm` : WORK_STATE_LABEL[state]}
  </Badge>
);

/* ---------- Điều hướng con ---------- */

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}
export const Tabs: React.FC<{ label: string; items: TabItem[]; current: string; onSelect: (id: string) => void }> = ({ label, items, current, onSelect }) => {
  const navRef = useRef<HTMLElement>(null);
  // Màn hẹp: kéo mục đang chọn vào tầm nhìn (chỉ cuộn ngang trong thanh này)
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current]');
    if (!nav || !active) return;
    const a = active.getBoundingClientRect();
    const n = nav.getBoundingClientRect();
    if (a.right > n.right || a.left < n.left) nav.scrollLeft += a.left - n.left - (n.width - a.width) / 2;
  }, [current]);
  return (
  <nav ref={navRef} aria-label={label} className="-mx-4 mb-6 overflow-x-auto border-b border-rule px-4 sm:mx-0 sm:px-0">
    <ul className="flex w-max gap-1">
      {items.map((t) => (
        <li key={t.id}>
          <button
            type="button"
            aria-current={t.id === current ? 'page' : undefined}
            onClick={() => onSelect(t.id)}
            className={`min-h-12 cursor-pointer whitespace-nowrap border-b-[3px] px-3 font-semibold -outline-offset-2 ${t.id === current ? 'border-accent text-ink' : 'border-transparent text-ink-muted hover:text-ink'}`}
          >
            {t.label}
            {t.count !== undefined && <> <span className="meta">({t.count})</span></>}
          </button>
        </li>
      ))}
    </ul>
  </nav>
  );
};

export const BackButton: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
  <button type="button" onClick={onClick} className="mb-2 inline-flex min-h-11 max-w-full cursor-pointer items-center gap-2 text-left font-semibold text-accent-ink hover:underline underline-offset-4">
    <span aria-hidden="true">←</span> {children}
  </button>
);

/* ---------- Ô nhập ---------- */

export const INPUT = 'w-full min-w-0 min-h-12 rounded-[10px] border border-control bg-card px-3 py-2.5 text-base text-ink aria-[invalid=true]:border-danger';

interface FieldShellProps {
  label: string;
  hint?: React.ReactNode;
  error?: string;
}
type FieldIds = { id: string; 'aria-describedby': string | undefined; 'aria-invalid': true | undefined };

export const Field: React.FC<FieldShellProps & { children: (ids: FieldIds) => React.ReactNode }> = ({ label, hint, error, children }) => {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block font-semibold">{label}</label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-ink-muted">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 font-medium text-danger">{error}</p>}
    </div>
  );
};

type TextFieldProps = FieldShellProps & { value: string; onValue: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>;
export const TextField: React.FC<TextFieldProps> = ({ label, hint, error, value, onValue, className = '', ...rest }) => (
  <Field label={label} hint={hint} error={error}>
    {(ids) => <input {...rest} {...ids} value={value} onChange={(e) => onValue(e.target.value)} className={`${INPUT} ${className}`} />}
  </Field>
);

type SelectFieldProps = FieldShellProps & { value: string; onValue: (v: string) => void; children: React.ReactNode };
export const SelectField: React.FC<SelectFieldProps> = ({ label, hint, error, value, onValue, children }) => (
  <Field label={label} hint={hint} error={error}>
    {(ids) => (
      <select {...ids} value={value} onChange={(e) => onValue(e.target.value)} className={INPUT}>
        {children}
      </select>
    )}
  </Field>
);

type AreaFieldProps = FieldShellProps & { value: string; onValue: (v: string) => void; rows?: number; preview?: boolean };
/** Ô nhiều dòng; `preview` thêm nút xem trước Markdown. */
export const AreaField: React.FC<AreaFieldProps> = ({ label, hint, error, value, onValue, rows = 5, preview = false }) => {
  const [showing, setShowing] = useState(false);
  return (
    <div>
      <Field label={label} hint={hint} error={error}>
        {(ids) => <textarea {...ids} rows={rows} value={value} onChange={(e) => onValue(e.target.value)} className={`${INPUT} leading-relaxed`} />}
      </Field>
      {preview && value.trim() && (
        <>
          <button type="button" aria-expanded={showing} onClick={() => setShowing(!showing)} className="min-h-11 cursor-pointer font-semibold text-accent-ink hover:underline underline-offset-4">
            {showing ? 'Ẩn bản xem trước' : 'Xem trước'}
          </button>
          {showing && <div className="rounded-[14px] border border-rule p-4"><Md>{value}</Md></div>}
        </>
      )}
    </div>
  );
};

export const CheckList: React.FC<{ legend: string; options: { id: string; label: string; note?: string }[]; selected: string[]; onChange: (ids: string[]) => void; empty: string }> = ({ legend, options, selected, onChange, empty }) => (
  <fieldset className="min-w-0">
    <legend className="mb-1.5 font-semibold">{legend}</legend>
    {options.length === 0 ? (
      <p className="text-ink-muted">{empty}</p>
    ) : (
      <div className="max-h-72 overflow-y-auto rounded-[14px] border border-rule">
        {options.map((o) => (
          <label key={o.id} className="flex min-h-12 cursor-pointer items-center gap-3 border-b border-rule px-3 py-2 last:border-b-0 hover:bg-accent-soft">
            <input
              type="checkbox"
              className="h-5 w-5 shrink-0 accent-accent"
              checked={selected.includes(o.id)}
              onChange={(e) => onChange(e.target.checked ? [...selected, o.id] : selected.filter((x) => x !== o.id))}
            />
            <span className="min-w-0 break-words">
              {o.label}
              {o.note && <span className="block text-ink-muted break-all">{o.note}</span>}
            </span>
          </label>
        ))}
      </div>
    )}
  </fieldset>
);

/* ---------- Xác nhận ---------- */

interface ConfirmProps {
  open: boolean;
  title: string;
  confirmLabel: string;
  busy?: boolean;
  error?: string;
  onConfirm: () => void;
  onClose: () => void;
  children: React.ReactNode;
}
export const Confirm: React.FC<ConfirmProps> = ({ open, title, confirmLabel, busy, error, onConfirm, onClose, children }) => (
  <Modal open={open} onClose={onClose} title={title}>
    <div className="space-y-4">
      <div className="text-ink-muted">{children}</div>
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onClose}>Không, giữ nguyên</Button>
        <button type="button" disabled={busy} onClick={onConfirm} className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-[10px] border-2 border-danger px-5 font-semibold text-danger hover:bg-danger/10 disabled:opacity-60">
          {busy ? 'Đang làm…' : confirmLabel}
        </button>
      </div>
    </div>
  </Modal>
);
