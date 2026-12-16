import React from 'react';
import { quickAnswers } from '../../content/game-course';

export const QuickAnswers: React.FC = () => (
  <section aria-label="Học phí, lịch học, hình thức học" className="bg-paper-sunken border-b border-rule">
    <dl className="mx-auto max-w-[1160px] px-4 sm:px-6 py-6 grid gap-4 sm:grid-cols-3">
      {quickAnswers().map((a) => (
        <div key={a.label} className="rounded-[14px] border border-rule bg-card p-4">
          <dt className="eyebrow">{a.label}</dt>
          <dd className="mt-1 text-lg font-semibold text-ink">{a.value}</dd>
        </div>
      ))}
    </dl>
  </section>
);
