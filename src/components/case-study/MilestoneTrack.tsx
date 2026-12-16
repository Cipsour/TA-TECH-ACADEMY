import React from 'react';
import type { CaseStudy, MilestoneStatus } from '../../content/schema';
import { formatDate } from '../../lib/progress';
import { Section } from '../ui/Section';
import { DemoEmbed } from './DemoEmbed';
import { MediaGrid } from './MediaFigure';

const STATUS: Record<MilestoneStatus, { label: string; cls: string }> = {
  'hoan-thanh': { label: 'Hoàn thành', cls: 'bg-success-soft text-success' },
  'dang-lam': { label: 'Đang làm', cls: 'bg-accent-soft text-accent-ink' },
  'chua-bat-dau': { label: 'Sắp tới', cls: 'bg-paper-sunken text-ink-muted' },
};

export const MilestoneTrack: React.FC<{ cs: CaseStudy }> = ({ cs }) => (
  <Section id="tien-do" eyebrow="Tiến độ" title="Bốn mốc, mỗi mốc một thứ chơi được" highlight="bốn mốc" tone="sunken">
    <ol className="grid gap-4">
      {cs.milestones.map((m) => {
        const st = STATUS[m.status];
        const demo = m.media.find((x) => x.kind === 'demo');
        return (
          <li key={m.id} className="rounded-[14px] border border-rule bg-card p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-semibold text-ink">{m.name}</h3>
              <span className={`rounded-full px-3 py-0.5 text-sm font-bold ${st.cls}`}>{st.label}</span>
              <span className="meta">Buổi {m.sessionRange[0]}–{m.sessionRange[1]}</span>
              {m.doneDate && <span className="meta">Xong {formatDate(m.doneDate)}</span>}
            </div>
            <p className="mt-2 text-ink-soft">{m.goal}</p>
            {m.note && <p className="mt-2 rounded-lg bg-paper-sunken p-3 text-ink-soft">{m.note}</p>}
            {m.status !== 'chua-bat-dau' && <MediaGrid items={m.media} />}
            {m.status !== 'chua-bat-dau' && demo && <DemoEmbed demo={demo} />}
          </li>
        );
      })}
    </ol>
  </Section>
);
