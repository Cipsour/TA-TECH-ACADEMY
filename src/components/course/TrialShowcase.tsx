import React from 'react';
import { TRIAL_MEDIA } from '../../content/game-course';
import { Section } from '../ui/Section';
import { MediaGrid } from '../case-study/MediaFigure';

/** "Xem con học": video dạy thử / màn hình học sinh đã được đồng ý. Không có media → ẩn hẳn. */
export const TrialShowcase: React.FC = () => {
  if (TRIAL_MEDIA.length === 0) return null;
  return (
    <Section id="xem-con-hoc" eyebrow="Xem con học" title="Một buổi học thử trông như thế nào" highlight="học thử">
      <MediaGrid items={TRIAL_MEDIA} />
    </Section>
  );
};
