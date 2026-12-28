import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronRight, Search } from 'lucide-react';
import { AI_LESSONS } from '../../data/ai/lessons';
import { chapterOf, chapters, levelName, library, searchLessons } from '../../content/ai/library';
import { useAiLibraryProgress } from '../../lib/aiLibraryProgress';
import { PATHS } from '../../lib/router';
import { usePage } from '../learn/head';
import { AI_LIBRARY_META } from '../learn/meta';
import { Breadcrumb, Container, FilterChips, H2, PageTitle } from '../learn/PageParts';
import { Button, buttonClass } from '../ui/Button';
import { Link } from '../ui/Link';

const LEVELS = ['6', '8', '10', 'SV'].map((id) => ({ id, label: levelName(id) }));

export const AiLibraryPage: React.FC = () => {
  usePage(AI_LIBRARY_META);
  const { done } = useAiLibraryProgress();
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const found = searchLessons(query, level ?? '', '').filter((l) => !pending || !done.includes(l.id));
  const next = library.find((l) => !done.includes(l.id));
  const reset = () => {
    setQuery('');
    setLevel(null);
    setPending(false);
  };

  return (
    <Container className="pt-6 pb-16 sm:pb-24">
      <Breadcrumb items={[{ label: 'Học cùng AI' }]} />
      <div className="mt-6 sm:mt-10">
        <PageTitle
          eyebrow={`${library.length} bài miễn phí, từ lớp 6 đến đại học`}
          title="Học cùng AI, tự kiểm tra câu trả lời"
          highlight="tự kiểm tra"
          intro="Mỗi bài 5–10 phút: xem một tình huống, tìm câu AI nói sai, tự làm rồi đối chiếu với thầy. Không cần tài khoản AI."
        />
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
        <Link href={PATHS.aiLesson(next?.id ?? 1)} className={buttonClass('primary', 'lg')}>
          {!next ? 'Ôn lại từ đầu' : done.length > 0 ? `Học tiếp bài ${next.id}` : 'Bắt đầu bài 1'} <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </Link>
        <Link href="/#hoc-cung-ai" className="inline-flex min-h-11 items-center font-semibold text-accent-ink underline underline-offset-4">Mới bắt đầu? Xem lộ trình {AI_LESSONS.length} bài</Link>
        {done.length > 0 && (
          <div className="min-w-0 basis-64">
            <p id="tien-do-ai" className="text-ink-soft">Đã xong {done.length}/{library.length} bài trên trình duyệt này</p>
            <progress aria-labelledby="tien-do-ai" value={done.length} max={library.length} className="mt-1 h-2 w-full accent-accent" />
          </div>
        )}
      </div>

      <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-10 grid grid-cols-1 gap-5">
        <div className="relative max-w-[560px]">
          <label htmlFor="ai-search" className="block mb-1.5 font-semibold text-ink">Tìm bài</label>
          <Search className="absolute left-4 bottom-3.5 w-5 h-5 text-ink-muted" aria-hidden="true" />
          <input
            id="ai-search" type="search" maxLength={80} value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Ví dụ: bieu do, python, nguon"
            className="w-full min-h-12 rounded-[10px] border border-control bg-card pl-12 pr-4 text-[17px] text-ink placeholder:text-ink-muted"
          />
        </div>
        <div>
          <p className="mb-2 font-semibold text-ink">Trình độ bắt đầu</p>
          <FilterChips label="Trình độ bắt đầu" options={LEVELS} value={level} onChange={setLevel} />
        </div>
        {done.length > 0 && (
          <label className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-3 text-ink">
            <input type="checkbox" className="h-5 w-5 accent-accent" checked={pending} onChange={(e) => setPending(e.target.checked)} /> Chỉ hiện bài chưa xong
          </label>
        )}
      </form>

      <p role="status" className="mt-8 text-ink-muted">{found.length} bài</p>
      {found.length === 0 && (
        <div className="mt-4 rounded-[20px] border border-dashed border-control p-6 sm:p-8">
          <p className="mb-5 text-xl font-semibold text-ink">{pending && !next ? 'Bạn đã hoàn thành tất cả các bài.' : 'Không có bài khớp với bộ lọc này'}</p>
          <Button variant="outline" onClick={reset}>Xóa bộ lọc</Button>
        </div>
      )}
      {chapters.map((name, i) => {
        const items = found.filter((l) => chapterOf(l.id) === i);
        if (items.length === 0) return null;
        return (
          <section key={name} className="mt-8 mb-12">
            <p className="font-semibold text-accent-ink">Chủ đề {i + 1}</p>
            <H2>{name}</H2>
            <ul className="mt-5 grid gap-3 md:grid-cols-2">
              {items.map((l) => {
                const finished = done.includes(l.id);
                return (
                  <li key={l.id}>
                    <Link href={PATHS.aiLesson(l.id)} className="flex h-full items-center gap-4 rounded-[14px] border border-rule bg-card p-4 hover:border-control transition-colors">
                      <span className="meta !text-lg shrink-0">{String(l.id).padStart(2, '0')}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-lg leading-snug font-semibold text-ink">{l.title}</span>
                        <span className="mt-1 block text-ink-muted">{levelName(l.level)}{finished && ' · Đã hoàn thành'}</span>
                      </span>
                      {finished ? <CheckCircle2 className="w-6 h-6 shrink-0 text-success" aria-hidden="true" /> : <ChevronRight className="w-5 h-5 shrink-0 text-ink-muted" aria-hidden="true" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </Container>
  );
};
