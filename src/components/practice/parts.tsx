import React, { useState } from 'react';
import { ArrowRight, Lightbulb, Sparkles } from 'lucide-react';
import { INTERACTIVE_LESSONS, type InteractiveLesson } from '../../content/practice/lessons';
import { SHARE_COPY } from '../../content/share';
import { playableClusters } from '../../lib/practice';
import { usePracticeProgress } from '../../lib/practiceProgress';
import { ShareResult } from '../share/ShareResult';
import { useSiteActions } from '../../context/SiteActions';
import { PATHS } from '../../lib/router';
import { trackTrial } from '../../lib/trialAnalytics';
import { Button, buttonClass } from '../ui/Button';
import { Link } from '../ui/Link';

/** Hiện chữ có đoạn `code` (dấu backtick trong dữ liệu bài) thành <code>. */
export const RichText: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/`([^`]+)`/).map((part, i) =>
      i % 2 === 1 ? <code key={i} className="rounded bg-paper-sunken px-1.5 py-0.5 font-mono text-[0.92em] text-ink">{part}</code> : part,
    )}
  </>
);

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <section className={`grid gap-4 rounded-[20px] border border-rule bg-card p-5 sm:p-6 ${className}`}>{children}</section>
);

export const Feedback: React.FC<{ ok: boolean; children: React.ReactNode }> = ({ ok, children }) => (
  <p className={`rounded-[14px] p-4 text-ink ${ok ? 'bg-success-soft' : 'bg-warn-soft'}`}>
    <strong>{ok ? 'Đúng rồi. ' : 'Chưa đúng. '}</strong>
    {children}
  </p>
);

/** Gợi ý mở dần từng bước; có thể kèm lời giải mẫu. */
export const HintDrawer: React.FC<{ hints: readonly string[]; solutionCode?: string }> = ({ hints, solutionCode }) => {
  const [revealed, setRevealed] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  return (
    <Card className="bg-paper-sunken">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
          <Lightbulb className="h-5 w-5 text-accent" aria-hidden="true" /> Gợi ý từng bước ({revealed}/{hints.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          {revealed < hints.length && (
            <Button variant="outline" onClick={() => setRevealed((n) => Math.min(hints.length, n + 1))}>
              Mở gợi ý bước {revealed + 1}
            </Button>
          )}
          {solutionCode && (
            <Button variant="outline" aria-expanded={showSolution} onClick={() => setShowSolution((v) => !v)}>
              {showSolution ? 'Ẩn lời giải mẫu' : 'Xem lời giải mẫu'}
            </Button>
          )}
        </div>
      </div>
      {revealed > 0 && (
        <ol className="grid list-decimal gap-2 pl-6 text-ink-soft">
          {hints.slice(0, revealed).map((h) => (
            <li key={h}><RichText text={h} /></li>
          ))}
        </ol>
      )}
      {showSolution && solutionCode && (
        <pre className="overflow-x-auto rounded-[12px] bg-ink p-4 font-mono text-sm leading-relaxed text-paper" aria-label="Lời giải mẫu">
          <code>{solutionCode}</code>
        </pre>
      )}
    </Card>
  );
};

/** Hiện khi em làm xong bài: bài tiếp theo, lộ trình phù hợp, tư vấn; ảnh kết quả; lời mời nhận giấy chứng nhận nếu vừa xong cụm. */
export const Completion: React.FC<{ lesson: InteractiveLesson; summary: string }> = ({ lesson, summary }) => {
  const { openLeadForm } = useSiteActions();
  const { done } = usePracticeProgress();
  const next = lesson.nextLessonId ? INTERACTIVE_LESSONS[lesson.nextLessonId] : undefined;
  const finishedClusters = playableClusters().filter((c) => c.lessons.some((l) => l.id === lesson.id) && c.lessons.every((l) => l.id === lesson.id || done.includes(l.id)));
  return (
    <>
      <section role="status" className="grid gap-4 rounded-[20px] border-2 border-success bg-success-soft p-5 sm:p-6 text-ink">
        <p className="flex items-center gap-2 text-xl font-semibold">
          <Sparkles className="h-6 w-6 shrink-0 text-success" aria-hidden="true" /> {lesson.completionBadge}
        </p>
        <p className="text-ink-soft">Em có thể làm bài tiếp theo, xem lộ trình học phù hợp hoặc nhờ thầy tư vấn.</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {next && (
            <Link href={PATHS.practiceLesson(next.id)} className={buttonClass('primary')}>
              Bài tiếp: {next.shortTitle} <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
            </Link>
          )}
          <Link href={PATHS.track(lesson.trackSlug)} className={buttonClass('outline')} onClick={() => trackTrial(lesson.id, 'view_track')}>
            Xem lộ trình: {lesson.recommendedProgramLabel}
          </Link>
          <Button variant="outline" onClick={() => {
            trackTrial(lesson.id, 'lead');
            openLeadForm(`hoc-thu:${lesson.id}`, `${lesson.recommendedProgramLabel} (${summary})`);
          }}>
            Nhờ thầy tư vấn
          </Button>
        </div>
        {finishedClusters.map((c) => (
          <Link key={c.id} href={`${PATHS.practice}#cum-${c.id}`} className="font-semibold text-accent-ink underline underline-offset-4">
            Em đã xong trọn {c.title.replace(/^Cụm /, 'cụm ')}: nhận giấy chứng nhận →
          </Link>
        ))}
      </section>
      <ShareResult
        slug={lesson.id}
        shareText={`Em vừa hoàn thành "${lesson.title}" tại ${SHARE_COPY.brand}. Thử sức tại:`}
        input={{
          variant: 'card',
          eyebrow: SHARE_COPY.lessonEyebrow,
          title: lesson.title,
          resultLine: summary,
          noteLine: `Lộ trình phù hợp: ${lesson.recommendedProgramLabel}`,
          sharePath: PATHS.practiceLesson(lesson.id),
          qrCaption: SHARE_COPY.qrLesson,
        }}
      />
    </>
  );
};
