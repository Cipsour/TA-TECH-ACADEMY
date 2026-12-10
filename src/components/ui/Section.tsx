import React from 'react';

interface SectionProps {
  id?: string;
  eyebrow?: string;
  title: string;
  intro?: React.ReactNode;
  tone?: 'white' | 'muted';
  children: React.ReactNode;
}

/** Khung section thống nhất: cùng lề, cùng nhịp chữ, cùng khoảng cách. */
export const Section: React.FC<SectionProps> = ({ id, eyebrow, title, intro, tone = 'white', children }) => (
  <section id={id} className={`${tone === 'muted' ? 'bg-surface-muted' : 'bg-white'} py-14 sm:py-20`}>
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <header className="mb-8 sm:mb-10 max-w-2xl">
        {eyebrow && <p className="text-sm font-bold uppercase tracking-wide text-brand-600">{eyebrow}</p>}
        <h2 className="mt-1 text-2xl sm:text-4xl font-extrabold leading-tight text-ink">{title}</h2>
        {intro && <p className="mt-3 text-base sm:text-lg text-ink-soft">{intro}</p>}
      </header>
      {children}
    </div>
  </section>
);
