import React from 'react';
import { COURSE_PENDING, METHODS, SESSION_MINUTES, SESSION_RHYTHM } from '../../content/game-course';
import { PendingValue } from '../PendingValue';
import { Section } from '../ui/Section';

export const MethodGrid: React.FC = () => (
  <Section id="cach-day" eyebrow="Cách thầy dạy" title="Thầy dạy thế nào" highlight="dạy thế nào">
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {METHODS.map((m, i) => (
        <li key={m.title} className="rounded-[14px] border border-rule bg-card p-5">
          <p className="meta">{String(i + 1).padStart(2, '0')}</p>
          <h3 className="mt-1 text-lg font-semibold text-ink">{m.title}</h3>
          <p className="mt-1 text-ink-soft">{m.body}</p>
        </li>
      ))}
    </ul>

    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <div>
        <h3 className="font-display text-2xl font-semibold text-ink">Một buổi {SESSION_MINUTES} phút</h3>
        <ol className="mt-3 grid gap-2">
          {SESSION_RHYTHM.map((r) => (
            <li key={r.label} className="flex gap-3 text-ink-soft">
              <span className="meta w-14 shrink-0">{r.minutes} phút</span>
              {r.label}
            </li>
          ))}
        </ol>
      </div>
      <div>
        <h3 className="font-display text-2xl font-semibold text-ink">Phụ huynh theo dõi thế nào</h3>
        <p className="mt-3 text-ink-soft">
          {COURSE_PENDING.parentReport ?? <PendingValue field="Báo cáo tiến độ cho phụ huynh" fallback="Phụ huynh xem được nhật ký dev của con sau mỗi buổi." />}
        </p>
      </div>
    </div>
  </Section>
);
