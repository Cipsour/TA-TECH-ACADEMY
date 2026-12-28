import React from 'react';
import type { CaseStudy, Milestone } from '../../content/schema';
import { currentMilestone, formatDate, lastUpdated, progressPercent } from '../../lib/progress';
import { GRID_PAPER_STYLE } from '../ui/gridPaper';
import { ZaloButton } from '../ui/ZaloButton';

export const CaseHero: React.FC<{ cs: CaseStudy }> = ({ cs }) => {
  const pct = progressPercent(cs.milestones);
  const current = currentMilestone<Milestone>(cs.milestones);
  const updated = lastUpdated(cs.journal);
  return (
    <section className="relative border-b border-rule" style={GRID_PAPER_STYLE}>
      <div className="absolute inset-0 bg-paper/85" aria-hidden="true" />
      <div className="relative mx-auto max-w-[1160px] px-4 sm:px-6 py-10 sm:py-16">
        <p className="eyebrow">Case study</p>
        <h1 className="mt-3 max-w-[820px] font-display text-[2rem] leading-[1.12] sm:text-[3rem] font-semibold tracking-[-0.015em] text-ink text-balance">
          {cs.gameName}: từ 5 trang <span className="mark">sổ vẽ tay</span> đến game chơi được
        </h1>
        <p className="mt-4 max-w-[640px] text-lg sm:text-xl text-ink-soft">
          Dự án của {cs.penName ? <strong>{cs.penName}</strong> : 'một học sinh lớp 6'} trong khóa Lập trình game 2D. Trang này cập nhật sau mỗi mốc học.
        </p>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Trạng thái dự án">
          <li className="rounded-full border border-rule bg-card px-3 py-1 text-base font-semibold text-ink">{current ? `Mốc hiện tại: ${current.name}` : 'Đã xong mọi mốc'}</li>
          <li className="rounded-full border border-rule bg-card px-3 py-1 text-base font-semibold text-ink">Tiến độ {pct}%</li>
          {updated && <li className="rounded-full border border-rule bg-card px-3 py-1 text-base text-ink-soft">Cập nhật lần cuối {formatDate(updated)}</li>}
        </ul>
        <div className="mt-6">
          <ZaloButton location="case-hero" label="Đăng ký học thử cho con" />
        </div>
      </div>
    </section>
  );
};
