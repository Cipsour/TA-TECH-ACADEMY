import React from 'react';
import type { Milestone } from '../../content/schema';
import { CASE_STUDY_PATH } from '../../content/game-course';
import { WORSE_AND_WORSE as cs } from '../../content/case-studies/worse-and-worse';
import { track } from '../../lib/analytics';
import { currentMilestone, progressPercent } from '../../lib/progress';
import { buttonClass } from '../ui/Button';
import { Link } from '../ui/Link';
import { Section } from '../ui/Section';

/** Thẻ case study nổi bật. Chỉ hiện khi đã published (đã có đồng ý của phụ huynh). */
export const FeaturedCaseStudy: React.FC = () => {
  if (!cs.published) return null;
  const pct = progressPercent(cs.milestones);
  const current = currentMilestone<Milestone>(cs.milestones);
  return (
    <Section id="case-study" eyebrow="Case study" title="Hành trình làm game của một bạn lớp 6" highlight="một bạn lớp 6" intro="Nhật ký thật, cập nhật sau từng mốc học.">
      <div className="max-w-[720px] rounded-[20px] border border-rule bg-card p-5 sm:p-6">
        {cs.cover && <img src={cs.cover.src} alt={cs.cover.alt} width={cs.cover.width} height={cs.cover.height} loading="lazy" className="mb-4 w-full rounded-[12px]" />}
        <h3 className="font-display text-2xl font-semibold text-ink">{cs.gameName}</h3>
        <div className="mt-3" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Tiến độ dự án">
          <div className="h-3 overflow-hidden rounded-full bg-paper-sunken">
            <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-1 meta">{pct}% · {current ? `Đang ở: ${current.name}` : 'Đã xong mọi mốc'}</p>
        </div>
        <Link to={CASE_STUDY_PATH} onNavigate={() => track('case_study_open', { from: 'course' })} className={`${buttonClass('primary', 'md')} mt-5`}>
          Xem hành trình
        </Link>
      </div>
    </Section>
  );
};
