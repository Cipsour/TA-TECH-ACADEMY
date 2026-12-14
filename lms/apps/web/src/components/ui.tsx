import { forwardRef, useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';

/** Thành phần giao diện cơ bản: chữ ≥ 16px, vùng bấm ≥ 44px (nút cao 48px), tương phản AA. */

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const VARIANT: Record<Variant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover disabled:opacity-60',
  secondary: 'border border-control bg-card text-ink hover:bg-paper-sunken disabled:opacity-60',
  ghost: 'text-accent-ink hover:bg-accent-soft disabled:opacity-60',
  danger: 'border border-danger text-danger hover:bg-danger-soft disabled:opacity-60'
};

export function Button({
  variant = 'primary',
  loading = false,
  className = '',
  children,
  disabled,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-btn)] px-5 py-3 text-base font-semibold transition-colors ${VARIANT[variant]} ${className}`}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <span role={label ? 'status' : undefined} className="inline-flex items-center gap-2">
      <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      {label && <span>{label}</span>}
    </span>
  );
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

export const TextField = forwardRef<HTMLInputElement, FieldProps>(function TextField({ label, hint, error, className = '', ...rest }, ref) {
  const id = useId();
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-err` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <input
        id={id}
        ref={ref}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`min-h-12 rounded-[var(--radius-btn)] border bg-card px-4 text-base text-ink placeholder:text-ink-muted ${error ? 'border-danger' : 'border-control'}`}
        {...rest}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="text-sm font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
});

export const SelectField = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string; children: ReactNode }>(
  function SelectField({ label, error, children, className = '', ...rest }, ref) {
    const id = useId();
    return (
      <div className={`flex flex-col gap-1.5 ${className}`}>
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        <select
          id={id}
          ref={ref}
          aria-invalid={error ? true : undefined}
          className="min-h-12 rounded-[var(--radius-btn)] border border-control bg-card px-4 text-base text-ink"
          {...rest}
        >
          {children}
        </select>
        {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      </div>
    );
  }
);

export const Checkbox = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }>(
  function Checkbox({ label, error, ...rest }, ref) {
    const id = useId();
    return (
      <div>
        <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 py-2">
          <input id={id} ref={ref} type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-accent)]" {...rest} />
          <span>{label}</span>
        </label>
        {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      </div>
    );
  }
);

export function Alert({ tone = 'info', children }: { tone?: 'info' | 'success' | 'warn' | 'danger'; children: ReactNode }) {
  const styles = {
    info: 'bg-accent-soft text-ink',
    success: 'bg-success-soft text-ink border-l-4 border-success',
    warn: 'bg-warn-soft text-ink border-l-4 border-warn',
    danger: 'bg-danger-soft text-ink border-l-4 border-danger'
  }[tone];
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={`rounded-[var(--radius-row)] px-4 py-3 ${styles}`}>
      {children}
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-[var(--radius-card)] border border-rule bg-card p-5 sm:p-6 ${className}`}>{children}</section>;
}

export function PageHeader({ eyebrow, title, lead, actions }: { eyebrow?: string; title: string; lead?: string; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="font-display text-[2rem] leading-tight font-semibold sm:text-[2.5rem]">{title}</h1>
        {lead && <p className="mt-2 max-w-[40rem] text-ink-soft">{lead}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="rounded-[var(--radius-row)] border border-dashed border-rule px-4 py-6 text-center text-ink-muted">{children}</p>;
}
