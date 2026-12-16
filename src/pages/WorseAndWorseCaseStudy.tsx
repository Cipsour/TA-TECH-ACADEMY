import React, { useEffect } from 'react';
import { WORSE_AND_WORSE as cs } from '../content/case-studies/worse-and-worse';
import { useScrollDepth } from '../hooks/useScrollDepth';
import { useSeo } from '../hooks/useSeo';
import { track } from '../lib/analytics';
import { COURSE_PATH } from '../content/game-course';
import { getPageMeta } from '../lib/seo';
import { FloatingZalo } from '../components/FloatingZalo';
import { PageShell } from '../components/layout/PageShell';
import { ArtPipeline } from '../components/case-study/ArtPipeline';
import { CaseHero } from '../components/case-study/CaseHero';
import { JournalList } from '../components/case-study/JournalList';
import { MilestoneTrack } from '../components/case-study/MilestoneTrack';
import { ScopeTable } from '../components/case-study/ScopeTable';
import { StartingPoint } from '../components/case-study/StartingPoint';
import { buttonClass } from '../components/ui/Button';
import { Link } from '../components/ui/Link';
import { ZaloButton } from '../components/ui/ZaloButton';

const META = getPageMeta('case-study');

/** Xem trước khi chưa published: chỉ khi chạy dev và có ?preview=1. */
const previewOn = (): boolean => import.meta.env.DEV && new URLSearchParams(window.location.search).get('preview') === '1';

export const WorseAndWorseCaseStudy: React.FC = () => {
  useSeo(META);
  useScrollDepth('case-study');
  const visible = cs.published || previewOn();
  useEffect(() => {
    if (visible) track('case_study_open', { from: 'direct' });
  }, [visible]);

  if (!visible) {
    return (
      <PageShell>
        <section className="mx-auto max-w-[720px] px-4 sm:px-6 py-20">
          <h1 className="font-display text-3xl font-semibold text-ink">Case study đang tạm ẩn</h1>
          <p className="mt-3 text-lg text-ink-soft">Trang này sẽ quay lại khi dự án được cập nhật. Trong lúc chờ, mời xem khóa học lập trình game 2D.</p>
          <Link to={COURSE_PATH} className={`${buttonClass('primary', 'lg')} mt-6`}>
            Xem khóa học
          </Link>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      {!cs.published && <p className="bg-warn-soft px-4 py-2 text-center font-bold text-warn">Bản xem trước – chưa published, chưa được phụ huynh đồng ý.</p>}
      <CaseHero cs={cs} />
      <StartingPoint cs={cs} />
      <ScopeTable cs={cs} />
      <ArtPipeline />
      <MilestoneTrack cs={cs} />
      <JournalList entries={cs.journal} />
      <section className="bg-accent-soft py-14 sm:py-20">
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
          <h2 className="max-w-[700px] font-display text-[1.75rem] sm:text-[2.5rem] leading-tight font-semibold text-ink text-balance">
            Con bạn cũng có một cuốn sổ đầy ý tưởng? Cho con học thử 1 buổi.
          </h2>
          <div className="mt-6 flex flex-col gap-3">
            <ZaloButton location="case-bottom" />
            <Link to={COURSE_PATH} className="inline-flex min-h-11 items-center font-semibold text-accent-ink underline-offset-4 hover:underline">
              Xem lộ trình khóa học →
            </Link>
          </div>
        </div>
      </section>
      <FloatingZalo hidden={false} location="sticky" />
    </PageShell>
  );
};

