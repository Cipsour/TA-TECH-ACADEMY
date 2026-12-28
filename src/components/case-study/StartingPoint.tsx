import React from 'react';
import type { CaseStudy } from '../../content/schema';
import { Section } from '../ui/Section';
import { MediaGrid } from './MediaFigure';

export const StartingPoint: React.FC<{ cs: CaseStudy }> = ({ cs }) => (
  <Section id="diem-xuat-phat" eyebrow="Điểm xuất phát" title="Bạn mang đến những gì" highlight="mang đến">
    <ul className="grid max-w-[820px] gap-3">
      {cs.startingPoint.map((s) => (
        <li key={s} className="rounded-[14px] border border-rule bg-card p-4 text-lg text-ink-soft">{s}</li>
      ))}
    </ul>
    <p className="mt-4 max-w-[820px] text-ink-muted">Thể loại: game phiêu lưu kể chuyện, không khí bí ẩn lấy cảm hứng từ các game indie.</p>
    <MediaGrid items={cs.startingMedia} />
  </Section>
);
