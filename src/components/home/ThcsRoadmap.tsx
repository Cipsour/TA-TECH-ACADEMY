import React from 'react';
import { ROADMAP_DATA } from '../../data/roadmapData';
import { getOffering, formatVnd } from '../../data/offerings';
import { useSiteActions } from '../../context/SiteActions';
import { Section } from '../ui/Section';

/** Lộ trình 7 học phần – mỗi mốc ngắn, có sản phẩm, đóng phí theo học phần. */
export const ThcsRoadmap: React.FC = () => {
  const { openCourse } = useSiteActions();
  const thcs = getOffering('course-middle-school-roadmap');
  return (
    <Section
      id="lo-trinh"
      eyebrow="Lộ trình Lập trình THCS · 72 buổi"
      title="7 học phần, mỗi học phần một bước tiến rõ ràng"
      intro={thcs ? `Đóng phí theo từng học phần (${formatVnd(thcs.fee)}/10 buổi). Con chưa biết gì bắt đầu từ học phần 1; đã biết thì làm test để vào đúng chỗ.` : undefined}
      tone="muted"
    >
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ROADMAP_DATA.map((st) => (
          <li key={st.id} className="rounded-2xl bg-white border border-line p-4">
            <p className="text-sm font-bold text-brand-700">Học phần {st.stageNumber} · {st.duration.replace(' (90 phút/buổi)', '')}</p>
            <p className="mt-1 font-extrabold text-ink">{st.title.replace(/^HP\d+:\s*/, '')}</p>
            <p className="mt-1 text-[15px] text-ink-soft">{st.skillsLearned.slice(0, 3).join(' · ')}</p>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => openCourse('course-middle-school-roadmap')} className="mt-6 min-h-11 font-bold text-brand-700 underline cursor-pointer">
        Xem nội dung chi tiết từng học phần
      </button>
    </Section>
  );
};
