import React from 'react';
import { ChevronDown, FileText, Printer } from 'lucide-react';
import { TRACK_GROUP_LABEL, getDoc, getTrack, type Track, type TrackPhase, type TrackSession } from '../../content/learn';
import { LEARNING_MODE, formatShortDate, formatVnd, nextIntake, perSessionFee } from '../../data/offerings';
import { useOffering } from '../../lib/openings';
import { PATHS } from '../../lib/router';
import { buttonClass } from '../ui/Button';
import { Link } from '../ui/Link';
import { usePage } from './head';
import { trackMeta } from './meta';
import { NotFoundPage } from './NotFoundPage';
import { Breadcrumb, CheckList, Container, ContactButtons, CtaPanel, FaqList, H2, PageTitle, StatusLine } from './PageParts';
import { usePrintAll } from './usePrintAll';

export const TrackPage: React.FC<{ slug: string }> = ({ slug }) => {
  const track = getTrack(slug);
  return track ? <TrackView track={track} /> : <NotFoundPage />;
};

const Fact: React.FC<{ label: string; children: React.ReactNode; wide?: boolean }> = ({ label, children, wide }) => (
  <div className={`py-4 border-t border-rule ${wide ? 'sm:col-span-2' : ''}`}>
    <dt className="font-semibold text-ink-muted">{label}</dt>
    <dd className="mt-1 text-lg text-ink">{children}</dd>
  </div>
);

const Fee: React.FC<{ track: Track }> = ({ track: t }) => {
  const offering = useOffering(t.courseId ?? '');
  const o = t.status === 'open' ? offering : undefined;
  if (!o) return <>Báo học phí sau buổi trao đổi đầu</>;
  const intake = nextIntake(o);
  return (
    <>
      <strong>{formatVnd(o.fee)}</strong> / {o.feeUnit} (khoảng {formatVnd(perSessionFee(o))}/buổi)
      {(o.extraFeeLines ?? []).map((l) => <span key={l} className="block text-base text-ink-muted">{l}</span>)}
      <span className="block text-base text-ink-muted">
        {intake ? `Khai giảng gần nhất: ${formatShortDate(intake.startDate)} · ${intake.schedule}` : 'Đang xếp lớp mới, nhắn Zalo để được báo lịch'}
      </span>
    </>
  );
};

const TrackView: React.FC<{ track: Track }> = ({ track: t }) => {
  usePage(trackMeta(t));
  usePrintAll();
  const source = `lo_trinh:${t.slug}`;

  return (
    <Container className="pt-6 pb-16 sm:pb-24">
      <Breadcrumb items={[{ label: 'Lộ trình', href: PATHS.tracks }, { label: t.shortName }]} />
      <div className="mt-6 sm:mt-10 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:items-start">
        <div>
          <PageTitle eyebrow={TRACK_GROUP_LABEL[t.group]} title={t.title} intro={t.tagline} />
          <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-ink-muted"><StatusLine status={t.status} /> <span>{t.totalSessions} buổi × {t.sessionMinutes} phút</span></p>
          <div className="mt-6"><ContactButtons source={source} track={t} /></div>
        </div>
        <dl className="grid sm:grid-cols-2 gap-x-8 rounded-[20px] border border-rule bg-card px-5 sm:px-7 pb-2 [&>div:first-child]:border-t-0">
          <Fact label="Dành cho ai" wide>{t.forWhom}</Fact>
          <Fact label="Cần biết gì trước" wide>{t.prerequisites}</Fact>
          <Fact label="Thời lượng">{t.totalSessions} buổi × {t.sessionMinutes} phút</Fact>
          <Fact label="Hình thức">
            {t.status === 'open' ? `Online qua ${LEARNING_MODE.platform}, tối đa ${LEARNING_MODE.maxClassSize} bạn/lớp` : `Online qua ${LEARNING_MODE.platform}, kèm riêng hoặc nhóm nhỏ`}
          </Fact>
          <Fact label="Làm ra gì" wide>{t.finalProduct}</Fact>
          <Fact label="Học phí" wide><Fee track={t} /></Fact>
        </dl>
      </div>

      <section className="mt-14 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <H2>Học xong làm được gì</H2>
          <div className="mt-5"><CheckList items={t.outcomes} /></div>
        </div>
        <div>
          <H2>Công cụ dùng trong khóa</H2>
          <p className="mt-5 text-ink-soft">{t.tools.join(' · ')}</p>
          {t.pacing && t.pacing.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xl font-semibold text-ink">Chọn nhịp học</h3>
              <dl className="mt-3 grid gap-3">
                {t.pacing.map((p) => (
                  <div key={p.label} className="rounded-[14px] border border-rule bg-card px-5 py-4">
                    <dt className="font-semibold text-ink">{p.label}</dt>
                    <dd className="mt-1 text-ink-soft">{p.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </section>

      <section className="mt-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <H2>Nội dung {t.totalSessions} buổi</H2>
          <button type="button" onClick={() => window.print()} className={`${buttonClass('outline', 'md')} no-print`}>
            <Printer className="w-5 h-5" aria-hidden="true" /> In lộ trình
          </button>
        </div>
        <div className="mt-6 grid gap-4">
          {t.phases.map((p, i) => <Phase key={p.title} phase={p} index={i} />)}
        </div>
      </section>

      <section className="mt-16 max-w-[820px]">
        <H2>Đánh giá thế nào</H2>
        <div className="mt-5"><CheckList items={t.assessment} /></div>
      </section>

      {t.faq.length > 0 && (
        <section className="mt-16 max-w-[820px]">
          <H2>Hỏi đáp</H2>
          <div className="mt-5"><FaqList items={t.faq} /></div>
        </section>
      )}

      <div className="mt-16">
        <CtaPanel
          source={source}
          track={t}
          title="Muốn học lộ trình này?"
          text="Để lại số điện thoại hoặc nhắn Zalo. Thầy hỏi vài câu về trình độ và mục tiêu, rồi hẹn buổi học thử miễn phí."
        />
        <p className="mt-6 no-print">
          <Link href={PATHS.learnOnline} className="inline-flex min-h-11 items-center font-semibold text-accent-ink underline-offset-4 hover:underline">
            Học online và nộp bài với thầy như thế nào →
          </Link>
        </p>
      </div>
    </Container>
  );
};

const Phase: React.FC<{ phase: TrackPhase; index: number }> = ({ phase: p, index }) => {
  const first = p.sessions[0]?.n;
  const last = p.sessions[p.sessions.length - 1]?.n;
  return (
    <details open={index === 0} className="group rounded-[20px] border border-rule bg-card">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 p-5 sm:p-7 [&::-webkit-details-marker]:hidden">
        <div>
          <p className="meta !text-base">Giai đoạn {index + 1} · {first === last ? `buổi ${first}` : `buổi ${first}–${last}`}</p>
          <h3 className="mt-1 font-display text-[1.375rem] sm:text-2xl leading-tight font-semibold text-ink">{p.title.replace(/^(?:Chặng|Giai đoạn)\s*\d+\s*[.:–-]\s*/i, '')}</h3>
          <p className="mt-2 text-ink-soft">{p.goal}</p>
        </div>
        <ChevronDown className="w-6 h-6 mt-1 shrink-0 text-accent-ink transition-transform group-open:rotate-180 no-print" aria-hidden="true" />
      </summary>
      <ol className="px-5 sm:px-7">
        {p.sessions.map((s) => <Session key={s.n} session={s} />)}
      </ol>
      <p className="mx-5 sm:mx-7 mb-6 rounded-[14px] bg-accent-soft px-5 py-4 text-ink"><strong>Chốt giai đoạn:</strong> {p.milestone}</p>
    </details>
  );
};

const Session: React.FC<{ session: TrackSession }> = ({ session: s }) => {
  const docs = (s.docSlugs ?? []).map(getDoc).filter((d) => d !== undefined);
  return (
    <li className="track-session grid gap-x-6 gap-y-3 border-t border-rule py-5 md:grid-cols-[5.5rem_1fr]">
      <p className="meta !text-base md:pt-0.5">Buổi {s.n}</p>
      <div className="min-w-0">
        <h4 className="text-lg font-semibold leading-snug text-ink">{s.title}</h4>
        <ul className="mt-2 list-disc pl-5 text-ink-soft marker:text-control">
          {s.objectives.map((o) => <li key={o}>{o}</li>)}
        </ul>
        <p className="mt-3 text-ink-soft"><strong className="text-ink">Thực hành:</strong> {s.practice}</p>
        <p className="mt-2 text-ink-soft"><strong className="text-ink">Bài về nhà:</strong> {s.homework}</p>
        {docs.length > 0 && (
          <ul className="mt-2 grid">
            {docs.map((d) => (
              <li key={d.slug}>
                <Link href={PATHS.doc(d.slug)} className="inline-flex min-h-11 items-center gap-2 font-semibold text-accent-ink underline-offset-4 hover:underline">
                  <FileText className="w-5 h-5 shrink-0" aria-hidden="true" /> {d.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
};
