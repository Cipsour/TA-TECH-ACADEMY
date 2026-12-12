import React from 'react';
import { Marked } from './Mark';

interface SectionProps {
  id?: string;
  eyebrow?: string;
  title: string;
  /** Cụm từ (nằm trong title) được tô nổi */
  highlight?: string;
  intro?: React.ReactNode;
  tone?: 'paper' | 'sunken';
  /** Nội dung bên phải phần đầu section (vd. link "Xem tất cả →") */
  aside?: React.ReactNode;
  children: React.ReactNode;
}

/** Khung section: eyebrow → tiêu đề serif → mô tả. Cùng lề, cùng nhịp khoảng cách. */
export const Section: React.FC<SectionProps> = ({ id, eyebrow, title, highlight, intro, tone = 'paper', aside, children }) => (
  <section id={id} className={`${tone === 'sunken' ? 'bg-paper-sunken' : 'bg-paper'} py-16 sm:py-24`}>
    <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
      <header className="mb-10 sm:mb-12 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-[640px]">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 className="mt-3 font-display text-[2rem] leading-[1.12] sm:text-[2.75rem] font-semibold tracking-[-0.015em] text-ink text-balance">
            <Marked text={title} highlight={highlight} />
          </h2>
          {intro && <p className="mt-4 text-lg sm:text-xl leading-relaxed text-ink-muted">{intro}</p>}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </header>
      {children}
    </div>
  </section>
);
