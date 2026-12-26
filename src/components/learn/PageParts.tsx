import React from 'react';
import { ArrowRight, Check, Clock, MessageCircle } from 'lucide-react';
import { useSiteActions } from '../../context/SiteActions';
import { DOC_GROUP_LABEL, TRACK_GROUP_LABEL, type DocMeta, type Track } from '../../content/learn/types';
import { getOffering } from '../../data/offerings';
import { PATHS } from '../../lib/router';
import { openZalo } from '../../lib/zalo';
import { buttonClass } from '../ui/Button';
import { Link } from '../ui/Link';
import { Marked } from '../ui/Mark';
import { KIND_LABEL } from './search';

export const Container: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => (
  <div className={`mx-auto max-w-[1160px] px-4 sm:px-6 ${className}`}>{children}</div>
);

export const Breadcrumb: React.FC<{ items: { label: string; href?: string }[] }> = ({ items }) => (
  <nav aria-label="Vị trí trang" className="no-print">
    <ol className="flex flex-wrap items-center gap-x-2 text-base text-ink-muted">
      {[{ label: 'Trang chủ', href: PATHS.home }, ...items].map((it, i) => (
        <li key={it.label} className="flex items-center gap-2 min-w-0">
          {i > 0 && <span aria-hidden="true">/</span>}
          {it.href ? (
            <Link href={it.href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline hover:text-ink">{it.label}</Link>
          ) : (
            <span aria-current="page" className="text-ink">{it.label}</span>
          )}
        </li>
      ))}
    </ol>
  </nav>
);

export const PageTitle: React.FC<{ eyebrow?: string; title: string; highlight?: string; intro?: React.ReactNode }> = ({ eyebrow, title, highlight, intro }) => (
  <header className="max-w-[760px]">
    {eyebrow && <p className="text-base font-semibold text-accent-ink">{eyebrow}</p>}
    <h1 className="mt-2 font-display text-[2.125rem] leading-[1.12] sm:text-[3rem] font-semibold tracking-[-0.015em] text-ink text-balance">
      <Marked text={title} highlight={highlight} />
    </h1>
    {intro && <p className="mt-4 text-lg sm:text-xl leading-relaxed text-ink-muted">{intro}</p>}
  </header>
);

export const H2: React.FC<{ id?: string; children: React.ReactNode }> = ({ id, children }) => (
  <h2 id={id} className="font-display text-[1.75rem] sm:text-[2.125rem] leading-[1.15] font-semibold tracking-[-0.01em] text-ink">{children}</h2>
);

export const FilterChips = <T extends string>({ label, options, value, onChange }: {
  label: string;
  options: readonly { id: T; label: string }[];
  value: T | null;
  onChange: (v: T | null) => void;
}) => (
  <div role="group" aria-label={label} className="-mx-4 px-4 py-1 sm:mx-0 sm:px-0 flex sm:flex-wrap gap-2 overflow-x-auto">
    {[{ id: null, label: 'Tất cả' }, ...options].map((o) => {
      const active = value === o.id;
      return (
        <button
          key={o.id ?? 'all'}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(o.id)}
          className={`shrink-0 min-h-11 rounded-full px-4 text-base font-semibold border cursor-pointer transition-colors ${
            active ? 'bg-highlight border-accent text-ink' : 'bg-card border-rule text-ink-soft hover:border-control'
          }`}
        >
          {o.label}
        </button>
      );
    })}
  </div>
);

export const StatusLine: React.FC<{ status: Track['status'] }> = ({ status }) => (
  <span className={`inline-flex items-center gap-2 text-base font-semibold ${status === 'open' ? 'text-success' : 'text-ink-muted'}`}>
    <span aria-hidden="true" className={`w-2 h-2 rounded-full ${status === 'open' ? 'bg-success' : 'bg-control'}`} />
    {status === 'open' ? 'Đang tuyển sinh' : 'Nhận dạy theo yêu cầu'}
  </span>
);

export const TrackCard: React.FC<{ track: Track; level?: 'h2' | 'h3' }> = ({ track: t, level: H = 'h3' }) => (
  <article className="relative h-full flex flex-col rounded-[20px] border border-rule bg-card p-5 sm:p-6 hover:border-control transition-colors">
    <StatusLine status={t.status} />
    <H className="mt-2 font-display text-2xl leading-tight font-semibold text-ink">
      <Link href={PATHS.track(t.slug)} className="after:absolute after:inset-0 after:rounded-[20px] underline-offset-4 hover:underline">{t.title}</Link>
    </H>
    <p className="mt-2 text-ink-soft">{t.tagline}</p>
    <dl className="mt-4 pt-4 border-t border-rule space-y-2 text-ink-soft">
      <div><dt className="inline font-semibold text-ink">Dành cho: </dt><dd className="inline">{t.forWhom}</dd></div>
      <div><dt className="inline font-semibold text-ink">Làm ra: </dt><dd className="inline">{t.finalProduct}</dd></div>
    </dl>
    <p className="mt-auto pt-5 flex items-center justify-between gap-3">
      <span className="meta !text-base">{t.totalSessions} buổi · {t.sessionMinutes} phút/buổi</span>
      <ArrowRight className="w-5 h-5 text-accent-ink" aria-hidden="true" />
    </p>
  </article>
);

export const DocRow: React.FC<{ doc: DocMeta; showGroup?: boolean; level?: 'h2' | 'h3' }> = ({ doc: d, showGroup = false, level: H = 'h3' }) => (
  <article className="relative h-full rounded-[14px] border border-rule bg-card p-5 hover:border-control transition-colors">
    <p className="text-base text-ink-muted">{[showGroup ? DOC_GROUP_LABEL[d.group] : null, KIND_LABEL[d.kind], d.level].filter(Boolean).join(' · ')}</p>
    <H className="mt-1 text-xl leading-snug font-semibold text-ink">
      <Link href={PATHS.doc(d.slug)} className="after:absolute after:inset-0 after:rounded-[14px] underline-offset-4 hover:underline">{d.title}</Link>
    </H>
    <p className="mt-2 text-ink-soft line-clamp-2 sm:line-clamp-none">{d.description}</p>
    <p className="mt-3 flex items-center gap-2 text-base text-ink-muted"><Clock className="w-4 h-4" aria-hidden="true" /> Đọc {d.readMinutes} phút</p>
  </article>
);

export const CheckList: React.FC<{ items: readonly string[] }> = ({ items }) => (
  <ul className="grid gap-2.5">
    {items.map((x) => (
      <li key={x} className="flex gap-3 text-ink-soft">
        <Check className="w-5 h-5 mt-1 shrink-0 text-accent-ink" aria-hidden="true" />
        <span>{x}</span>
      </li>
    ))}
  </ul>
);

export const FaqList: React.FC<{ items: readonly { q: string; a: string }[] }> = ({ items }) => (
  <div className="grid gap-3">
    {items.map((f) => (
      <details key={f.q} className="group rounded-[14px] border border-rule bg-card">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-lg font-semibold text-ink [&::-webkit-details-marker]:hidden">
          {f.q}
          <span aria-hidden="true" className="text-2xl leading-none text-accent-ink transition-transform group-open:rotate-45 no-print">+</span>
        </summary>
        <p className="px-5 pb-5 text-ink-soft">{f.a}</p>
      </details>
    ))}
  </div>
);

/** Hai cách liên hệ có sẵn của trang: form để lại SĐT và Zalo. */
export const ContactButtons: React.FC<{ source: string; track?: Track }> = ({ source, track: t }) => {
  const { openLeadForm } = useSiteActions();
  const course = (t?.courseId ? getOffering(t.courseId)?.shortName : undefined) ?? t?.shortName;
  return (
    <div className="flex flex-col sm:flex-row gap-3 no-print">
      <button type="button" onClick={() => openLeadForm(source, course)} className={buttonClass('primary', 'lg')}>
        {t?.status === 'on-demand' ? 'Đăng ký trao đổi với thầy' : 'Đăng ký học thử miễn phí'}
      </button>
      <button type="button" onClick={() => openZalo(source, { intent: 'ask', course })} className={buttonClass('outline', 'lg')}>
        <MessageCircle className="w-5 h-5 text-zalo-500" aria-hidden="true" /> Hỏi thầy qua Zalo
      </button>
    </div>
  );
};

export const CtaPanel: React.FC<{ title: string; text: string; source: string; track?: Track }> = ({ title, text, source, track }) => (
  <section className="rounded-[20px] border border-rule bg-card p-6 sm:p-10 no-print">
    <H2>{title}</H2>
    <p className="mt-3 mb-6 max-w-[640px] text-lg text-ink-muted">{text}</p>
    <ContactButtons source={source} track={track} />
  </section>
);

export const groupOptions = (Object.keys(TRACK_GROUP_LABEL) as (keyof typeof TRACK_GROUP_LABEL)[]).map((id) => ({ id, label: TRACK_GROUP_LABEL[id] }));
export const docGroupOptions = (Object.keys(DOC_GROUP_LABEL) as (keyof typeof DOC_GROUP_LABEL)[]).map((id) => ({ id, label: DOC_GROUP_LABEL[id] }));
