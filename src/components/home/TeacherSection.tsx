import React from 'react';
import { TEACHER } from '../../data/teacher';
import { openZalo } from '../../lib/zalo';
import { scrollToId } from '../../context/SiteActions';
import { TextLink } from '../ui/Button';

export const TeacherSection: React.FC = () => (
  <section id="ve-thay" className="bg-paper py-16 sm:py-24">
    <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
      <div className="grid gap-8 md:grid-cols-[auto_1fr] md:gap-14 md:items-center">
        <div className="mx-auto md:mx-0 w-44 h-44 sm:w-64 sm:h-64 rounded-full p-1.5 ring-[3px] ring-accent">
          {TEACHER.photo ? (
            <img src={TEACHER.photo} alt={TEACHER.name} className="w-full h-full rounded-full object-cover" loading="lazy" />
          ) : (
            <div className="w-full h-full rounded-full bg-accent-soft flex items-center justify-center" role="img" aria-label={`${TEACHER.name} (chưa có ảnh)`}>
              <span className="font-display text-5xl sm:text-7xl font-semibold text-accent-ink">TA</span>
            </div>
          )}
        </div>
        <div className="max-w-[640px]">
          <p className="eyebrow">Về thầy</p>
          <h2 className="mt-3 font-display text-[2rem] leading-[1.12] sm:text-[2.5rem] font-semibold tracking-[-0.015em] text-ink text-balance">
            Thầy <span className="mark">{TEACHER.shortName}</span> dạy trực tiếp mọi lớp
          </h2>
          {TEACHER.bio.map((p) => (
            <p key={p} className="mt-4 text-lg leading-relaxed text-ink-soft">
              {p}
            </p>
          ))}
          <div className="mt-4 flex flex-wrap gap-x-6">
            <TextLink onClick={() => openZalo('teacher', { intent: 'ask' })}>Nhắn thầy qua Zalo</TextLink>
            <TextLink onClick={() => scrollToId('lo-trinh')}>Xem lộ trình học</TextLink>
          </div>
        </div>
      </div>

      <p className="eyebrow mt-14">Một vài con số</p>
      <ul className="mt-4 grid gap-4 sm:grid-cols-3">
        {TEACHER.facts.map((f) => (
          <li key={f.label} className="rounded-[20px] border border-rule bg-card p-6">
            <p className="font-display text-[2.25rem] leading-none font-semibold text-accent-ink">{f.value}</p>
            <p className="mt-2 text-ink-muted">{f.label}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
