import React from 'react';
import { Check } from 'lucide-react';
import { OUTCOMES } from '../../content/game-course';
import { Section } from '../ui/Section';

export const OutcomeList: React.FC = () => (
  <Section id="ket-qua" eyebrow="Kết quả" title="Sau khóa học con có gì" highlight="con có gì">
    <ul className="grid gap-3 max-w-[820px]">
      {OUTCOMES.map((o) => (
        <li key={o} className="flex gap-3 rounded-[14px] border border-rule bg-card p-4 text-lg text-ink-soft">
          <Check className="mt-1 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
          {o}
        </li>
      ))}
    </ul>
  </Section>
);
