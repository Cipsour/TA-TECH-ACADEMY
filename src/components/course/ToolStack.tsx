import React from 'react';
import { COURSE_PENDING, SUPPLIES, TOOLS } from '../../content/game-course';
import { PendingValue } from '../PendingValue';
import { Section } from '../ui/Section';

export const ToolStack: React.FC = () => (
  <Section id="cong-cu" eyebrow="Công cụ" title="Cần chuẩn bị gì" highlight="chuẩn bị gì">
    <div className="grid gap-6 lg:grid-cols-2">
      <ul className="grid gap-3">
        {TOOLS.map((t) => (
          <li key={t.name} className="flex items-center justify-between gap-3 rounded-[14px] border border-rule bg-card p-4">
            <div>
              <p className="font-semibold text-ink">{t.name}</p>
              <p className="text-ink-soft">{t.use}</p>
            </div>
            {t.free && <span className="shrink-0 rounded-full bg-success-soft px-3 py-1 text-sm font-bold text-success">Miễn phí</span>}
          </li>
        ))}
      </ul>
      <div>
        <ul className="grid gap-2 text-lg text-ink-soft list-disc pl-5">
          {SUPPLIES.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <p className="mt-3 text-ink-muted">
          Cấu hình tối thiểu: {COURSE_PENDING.minSpec ?? <PendingValue field="Cấu hình máy tối thiểu" fallback="thầy xác nhận khi con học thử." />}
        </p>
      </div>
    </div>
  </Section>
);
