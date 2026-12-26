import React from 'react';
import { Plus } from 'lucide-react';
import { FAQS } from '../../content/game-course';
import { track } from '../../lib/analytics';
import { Section } from '../ui/Section';

export const FaqList: React.FC = () => (
  <Section id="hoi-dap-game" eyebrow="Hỏi đáp" title="Phụ huynh hay hỏi" highlight="hay hỏi" tone="sunken">
    <div className="grid max-w-[820px] gap-3">
      {FAQS.map((f) => (
        <details
          key={f.q}
          className="group rounded-[14px] border border-rule bg-card"
          onToggle={(e) => e.currentTarget.open && track('faq_open', { q: f.q })}
        >
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-lg font-semibold text-ink [&::-webkit-details-marker]:hidden">
            {f.q}
            <Plus className="h-5 w-5 shrink-0 text-accent-ink transition-transform duration-300 group-open:rotate-45" aria-hidden="true" />
          </summary>
          <p className="-mt-1 px-5 pb-5 leading-relaxed text-ink-soft">{f.a}</p>
        </details>
      ))}
    </div>
  </Section>
);
