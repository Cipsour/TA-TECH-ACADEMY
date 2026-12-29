import React, { useState } from 'react';
import { DOCS, TRACKS } from '../../content/learn';
import { CAREERS, CAREER_LEVELS, type Career, type CareerLevel } from '../../content/careers';
import { PATHS } from '../../lib/router';
import { buttonClass } from '../ui/Button';
import { Link } from '../ui/Link';
import { usePage } from './head';
import { CAREERS_META } from './meta';
import { Breadcrumb, Container, CtaPanel, DocRow, H2, PageTitle, TrackCard } from './PageParts';

const UNSURE = 'chua-ro';

const Choices: React.FC<{ legend: string; options: readonly { id: string; label: string }[]; value: string; onChange: (id: string) => void }> = ({ legend, options, value, onChange }) => (
  <fieldset>
    <legend className="text-lg font-semibold text-ink">{legend}</legend>
    <div className="mt-3 flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={`min-h-12 cursor-pointer rounded-full border px-4 text-base font-semibold transition-colors ${value === o.id ? 'border-accent bg-highlight text-ink' : 'border-rule bg-card text-ink-soft hover:border-control'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  </fieldset>
);

const Quiz: React.FC<{ quiz: Career['quiz'] }> = ({ quiz }) => {
  const [picked, setPicked] = useState<number>();
  return (
    <div className="mt-6 rounded-[14px] bg-paper-sunken p-5">
      <Choices legend={quiz.question} options={quiz.options.map((label, i) => ({ id: String(i), label }))} value={String(picked ?? '')} onChange={(id) => setPicked(Number(id))} />
      <p aria-live="polite" className="mt-3 min-h-7 font-medium text-ink">
        {picked !== undefined && (picked === quiz.correct ? `Đúng rồi. ${quiz.explain}` : 'Chưa đúng, em thử chọn lại.')}
      </p>
    </div>
  );
};

/** Giữ thứ tự đã xếp trong nội dung. */
const pick = <T extends { slug: string }>(all: readonly T[], slugs: readonly string[]): T[] =>
  slugs.flatMap((slug) => all.filter((x) => x.slug === slug));

const CareerDetail: React.FC<{ career: Career; level: CareerLevel }> = ({ career: c, level }) => (
  <>
    <section className="mt-10 rounded-[20px] border border-rule bg-card p-6 sm:p-10">
      <H2>{c.name}</H2>
      <p className="mt-3 max-w-[720px] text-lg text-ink-soft">{c.work}</p>
      <h3 className="mt-6 text-xl font-semibold text-ink">Vì sao em có thể hợp</h3>
      <p className="mt-1.5 text-ink-soft">{c.why}</p>
      <h3 className="mt-6 text-xl font-semibold text-ink">Thử ở nhà</h3>
      <p className="mt-1.5 text-ink-soft">{c.tryIt} {CAREER_LEVELS.find((l) => l.id === level)?.tip}</p>
      <Quiz key={c.id} quiz={c.quiz} />
    </section>
    <section className="mt-14">
      <H2>Lộ trình nên xem</H2>
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{pick(TRACKS, c.tracks[level]).map((t) => <TrackCard key={t.slug} track={t} />)}</div>
    </section>
    <section className="mt-14">
      <H2>Đọc thử miễn phí</H2>
      <div className="mt-6 grid gap-4 md:grid-cols-2">{pick(DOCS, c.docs).map((d) => <DocRow key={d.slug} doc={d} />)}</div>
    </section>
  </>
);

export const CareersPage: React.FC = () => {
  usePage(CAREERS_META);
  const [level, setLevel] = useState<CareerLevel | ''>('');
  const [interest, setInterest] = useState('');
  const career = CAREERS.find((c) => c.id === interest);

  return (
    <Container className="pt-6 pb-16 sm:pb-24">
      <Breadcrumb items={[{ label: 'Hướng nghiệp' }]} />
      <div className="mt-6 sm:mt-10">
        <PageTitle title="Em hợp với ngành công nghệ nào" highlight="ngành công nghệ" intro="Chọn việc em thích để xem một hướng ngành, làm thử một việc nhỏ và biết nên học gì trước." />
      </div>
      <div className="mt-8 grid gap-7">
        <Choices legend="Em đang học cấp nào?" options={CAREER_LEVELS} value={level} onChange={(id) => setLevel(CAREER_LEVELS.find((l) => l.id === id)?.id ?? '')} />
        <Choices legend="Em thích làm việc gì?" options={[...CAREERS.map((c) => ({ id: c.id, label: c.interest })), { id: UNSURE, label: 'Em chưa rõ' }]} value={interest} onChange={setInterest} />
      </div>
      <p aria-live="polite" className="mt-6 text-lg text-ink-soft">
        {career && level && `Gợi ý cho em: ${career.name}.`}
        {career && !level && 'Chọn thêm cấp học để xem gợi ý.'}
        {interest === UNSURE && 'Chưa rõ cũng không sao. Em làm thử hai việc ở dưới rồi so xem việc nào khiến em muốn làm tiếp.'}
      </p>

      {career && level ? (
        <CareerDetail career={career} level={level} />
      ) : (
        <section className="mt-10">
          <H2>Bốn hướng để bắt đầu</H2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {CAREERS.map((c) => (
              <article key={c.id} className="rounded-[20px] border border-rule bg-card p-6">
                <h3 className="font-display text-2xl font-semibold leading-tight text-ink">{c.name}</h3>
                <p className="mt-2 text-ink-soft">{c.work}</p>
                <p className="mt-3 text-ink-soft"><strong className="text-ink">Thử ở nhà: </strong>{c.tryIt}</p>
              </article>
            ))}
          </div>
          <p className="mt-6"><Link href={PATHS.tracks} className={buttonClass('outline')}>Xem tất cả lộ trình</Link></p>
        </section>
      )}

      <p className="mt-10 max-w-[720px] text-ink-muted">Đây là gợi ý để em thử, không phải bài trắc nghiệm hướng nghiệp. Sở thích có thể đổi, em cứ quay lại chọn hướng khác.</p>
      <div className="mt-10">
        <CtaPanel source="huong_nghiep" title="Hỏi thầy nên bắt đầu từ đâu" text="Phụ huynh hoặc em để lại số điện thoại, thầy hỏi thêm về sở thích và sức học rồi gợi ý lộ trình." />
      </div>
    </Container>
  );
};
