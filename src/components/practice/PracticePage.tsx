import React from 'react';
import { CheckCircle2, ChevronRight, Clock } from 'lucide-react';
import { usePracticeProgress } from '../../lib/practiceProgress';
import { playableClusters, playableLessons } from '../../lib/practice';
import { PATHS } from '../../lib/router';
import { usePage } from '../learn/head';
import { PRACTICE_META } from '../learn/meta';
import { Breadcrumb, Container, CtaPanel, H2, PageTitle } from '../learn/PageParts';
import { Link } from '../ui/Link';
import { SHARE_COPY } from '../../content/share';
import { ShareResult } from '../share/ShareResult';

export const PracticePage: React.FC = () => {
  usePage(PRACTICE_META);
  const { done } = usePracticeProgress();
  const total = playableLessons().length;
  return (
    <Container className="pt-6 pb-16 sm:pb-24">
      <Breadcrumb items={[{ label: 'Học thử' }]} />
      <div className="mt-6 sm:mt-10">
        <PageTitle
          eyebrow={`${total} bài miễn phí · làm ngay trên trình duyệt`}
          title="Học thử: tự làm, chấm ngay"
          highlight="chấm ngay"
          intro="Viết code Python có chấm tự động, luyện tư duy thuật toán và thực hành tin học văn phòng. Không cần tài khoản, không cài đặt."
        />
      </div>
      <p className="mt-6 text-base text-ink-muted">{done.length}/{total} bài đã hoàn thành trên trình duyệt này.</p>
      {playableClusters().map((c) => (
        <section key={c.id} className="mt-10" aria-labelledby={`cum-${c.id}`}>
          <H2 id={`cum-${c.id}`}>{c.title}</H2>
          <p className="mt-2 max-w-[720px] text-ink-soft">{c.subtitle}</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {c.lessons.map((l) => (
              <li key={l.id}>
                <Link href={PATHS.practiceLesson(l.id)} className="flex h-full items-start gap-3 rounded-[16px] border border-rule bg-card p-4 hover:border-accent sm:p-5">
                  <span className="grid flex-1 gap-1">
                    <span className="text-sm font-semibold text-accent-ink">{l.clusterStep}</span>
                    <span className="text-lg font-semibold text-ink">{l.title}</span>
                    <span className="text-base text-ink-soft">{l.summary}</span>
                    <span className="mt-1 inline-flex items-center gap-1 text-sm text-ink-muted">
                      <Clock className="h-4 w-4" aria-hidden="true" /> {l.time} · {l.ages.join(', ')}
                      {done.includes(l.id) && ' · Đã hoàn thành'}
                    </span>
                  </span>
                  {done.includes(l.id)
                    ? <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-success" aria-label="Đã hoàn thành" />
                    : <ChevronRight className="mt-1 h-6 w-6 shrink-0 text-ink-muted" aria-hidden="true" />}
                </Link>
              </li>
            ))}
          </ul>
          {c.lessons.every((l) => done.includes(l.id)) && (
            <div className="mt-5">
              <ShareResult
                slug={`cum-${c.id}`}
                shareText={`Em vừa hoàn thành ${c.title} tại ${SHARE_COPY.brand}. Học thử miễn phí tại:`}
                input={{
                  variant: 'certificate',
                  eyebrow: `${c.lessons.length} BÀI HỌC THỬ TƯƠNG TÁC`,
                  title: c.title,
                  resultLine: `Hoàn thành ${c.lessons.length}/${c.lessons.length} bài`,
                  noteLine: `Lộ trình gợi ý: ${c.programLabel}`,
                  sharePath: PATHS.practice,
                  qrCaption: SHARE_COPY.qrCluster,
                }}
              />
            </div>
          )}
        </section>
      ))}
      <div className="mt-12">
        <CtaPanel title="Muốn học bài bản cùng thầy?" text="Làm test đầu vào 4 phút hoặc nhắn thầy để được gợi ý lộ trình phù hợp." source="hoc-thu" />
      </div>
    </Container>
  );
};
