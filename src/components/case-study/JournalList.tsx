import React from 'react';
import type { JournalEntry } from '../../content/schema';
import { formatDate, sortJournal } from '../../lib/progress';
import { Section } from '../ui/Section';
import { MediaGrid } from './MediaFigure';

export const JournalList: React.FC<{ entries: readonly JournalEntry[] }> = ({ entries }) => {
  if (entries.length === 0) return null;
  return (
    <Section id="nhat-ky" eyebrow="Nhật ký" title="Nhật ký dự án" highlight="dự án">
      <ol className="grid max-w-[820px] gap-4">
        {sortJournal<JournalEntry>(entries).map((e) => (
          <li key={`${e.date}-${e.title}`} className="rounded-[14px] border border-rule bg-card p-5">
            <p className="meta">{formatDate(e.date)}</p>
            <h3 className="mt-1 text-lg font-semibold text-ink">{e.title}</h3>
            <p className="mt-1 text-ink-soft">{e.body}</p>
            <MediaGrid items={e.media} />
          </li>
        ))}
      </ol>
    </Section>
  );
};
