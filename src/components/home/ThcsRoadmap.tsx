import React from 'react';
import { Check } from 'lucide-react';
import { ROADMAP_DATA } from '../../data/roadmapData';
import { getOffering, formatVnd } from '../../data/offerings';
import { useSiteActions } from '../../context/SiteActions';
import { Section } from '../ui/Section';
import { buttonClass } from '../ui/Button';

const sessionsOf = (duration: string): number => Number(duration.match(/\d+/)?.[0] ?? 0);

/** Lộ trình 7 học phần dạng checklist – đóng phí theo từng học phần. */
export const ThcsRoadmap: React.FC = () => {
  const { openCourse, startTest } = useSiteActions();
  const thcs = getOffering('course-middle-school-roadmap');
  const total = ROADMAP_DATA.reduce((s, st) => s + sessionsOf(st.duration), 0);

  return (
    <Section
      id="lo-trinh"
      eyebrow="Lộ trình lập trình THCS"
      title="7 học phần, mỗi phần ra 1 sản phẩm"
      highlight="1 sản phẩm"
      intro={
        thcs
          ? `Đóng phí theo từng học phần (${formatVnd(thcs.fee)}/10 buổi). Con chưa biết gì bắt đầu từ học phần 1; đã biết Scratch hoặc Python thì làm test để vào đúng chỗ.`
          : undefined
      }
      tone="sunken"
    >
      <div className="rounded-[20px] border border-rule bg-card p-5 sm:p-8">
        <ol className="grid gap-2.5">
          {ROADMAP_DATA.map((st) => (
            <li key={st.id} className="rounded-[14px] border border-rule bg-paper px-4 py-3.5 sm:px-5 grid grid-cols-[auto_1fr] sm:grid-cols-[auto_1fr_auto] items-start gap-x-3 gap-y-1">
              <Check className="w-5 h-5 mt-0.5 text-accent-ink" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-semibold text-ink">{st.title.replace(/^HP\d+:\s*/, '')}</p>
                <p className="text-[15px] text-ink-muted">{st.skillsLearned.slice(0, 3).join(' · ')}</p>
              </div>
              <p className="meta col-start-2 sm:col-start-auto whitespace-nowrap">
                HP{st.stageNumber} · {sessionsOf(st.duration)} buổi
              </p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
          <button type="button" onClick={() => openCourse('course-middle-school-roadmap')} className={buttonClass('outline', 'md')}>
            Xem chi tiết từng học phần
          </button>
          <button type="button" onClick={() => startTest('roadmap')} className="min-h-11 text-left font-semibold text-accent-ink underline-offset-4 hover:underline cursor-pointer">
            Không biết con bắt đầu từ đâu? Làm test <span aria-hidden="true">→</span>
          </button>
          <p className="meta sm:ml-auto">
            {total} buổi · {ROADMAP_DATA.length} học phần · 90 phút/buổi
          </p>
        </div>
      </div>
    </Section>
  );
};
