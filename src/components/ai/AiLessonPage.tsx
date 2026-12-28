import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Copy, Download } from 'lucide-react';
import { cases } from '../../content/ai/cases';
import { lessons } from '../../content/ai/lessons';
import { chapterOf, chapters, lessonBySlug, levelName, library, type LessonInfo } from '../../content/ai/library';
import { scenes } from '../../content/ai/scenes';
import { sources } from '../../content/ai/sources';
import { useAiLibraryProgress } from '../../lib/aiLibraryProgress';
import { copyText } from '../../lib/lms/clipboard';
import { PATHS, aiLessonSlug } from '../../lib/router';
import { usePage } from '../learn/head';
import { aiLessonMeta } from '../learn/meta';
import { NotFoundPage } from '../learn/NotFoundPage';
import { Breadcrumb, Container, PageTitle } from '../learn/PageParts';
import { Button, buttonClass } from '../ui/Button';
import { Link } from '../ui/Link';
import { AiModel } from './AiModels';
import { AiScene } from './AiScene';

const Heading: React.FC<{ children: React.ReactNode }> = ({ children }) => <h2 className="font-display text-2xl font-semibold text-ink">{children}</h2>;
const Card: React.FC<{ children: React.ReactNode }> = ({ children }) => <section className="grid gap-4 rounded-[20px] border border-rule bg-card p-5 sm:p-6">{children}</section>;
const Feedback: React.FC<{ ok: boolean; children: React.ReactNode }> = ({ ok, children }) => (
  <p className={`rounded-[14px] p-4 text-ink ${ok ? 'bg-success-soft' : 'bg-warn-soft'}`}><strong>{ok ? 'Đúng rồi. ' : 'Em thử lại nhé. '}</strong>{children}</p>
);

/** Tìm câu AI viết sai trong 2 câu. */
const SpotMistake: React.FC<{ id: number }> = ({ id }) => {
  const item = cases[id - 1]!;
  const [pick, setPick] = useState<number | null>(null);
  return (
    <Card>
      <Heading>Chạm vào câu AI cần sửa</Heading>
      <p className="text-ink-muted">{item.title}</p>
      {item.lines.map((line, i) => (
        <button
          key={line} type="button" aria-pressed={pick === i} onClick={() => setPick(i)}
          className={`min-h-12 cursor-pointer rounded-[14px] border-2 p-4 text-left text-ink ${pick === i ? 'border-accent bg-accent-soft' : 'border-rule hover:border-control'}`}
        >{line}</button>
      ))}
      <div role="status">{pick !== null && <Feedback ok={pick === item.wrong}>{pick === item.wrong ? item.reason : 'Câu này phù hợp với tình huống. Em kiểm tra câu còn lại.'}</Feedback>}</div>
    </Card>
  );
};

const Lesson: React.FC<{ info: LessonInfo }> = ({ info }) => {
  usePage(aiLessonMeta(info));
  const { id } = info;
  const a = lessons[id]!;
  const scene = scenes[id];
  const { done, saved, complete } = useAiLibraryProgress();
  const [choice, setChoice] = useState<number | null>(null);
  const [draft, setDraft] = useState('');
  const [reveal, setReveal] = useState(false);
  const [copied, setCopied] = useState('');
  const correct = choice === a.answer;
  const finished = done.includes(id);
  const prev = library.find((l) => l.id === id - 1);
  const next = library.find((l) => l.id === id + 1);

  const download = () => {
    const text = [info.title, a.exercise, 'Bài làm của em', draft, 'Gợi ý tự kiểm tra', a.check, window.location.href].join('\n\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `hoc-cung-ai-${aiLessonSlug(id)}.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <Container className="pt-6 pb-16 sm:pb-24">
      <Breadcrumb items={[{ label: 'Học cùng AI', href: PATHS.aiLibrary }, { label: `Bài ${id}` }]} />
      <article className="mt-6 sm:mt-10 grid max-w-[760px] grid-cols-1 gap-8 text-lg leading-relaxed text-ink-soft">
        <div>
          <PageTitle eyebrow={`Bài ${id}/${library.length} · ${levelName(info.level)} · 5–10 phút`} title={info.title} intro={info.hook} />
          <p className="mt-5">{a.story}</p>
        </div>
        {scene && <AiScene scene={scene} />}
        <SpotMistake id={id} />
        <AiModel id={id} />

        <Card>
          <Heading>Em chọn cách nào?</Heading>
          <fieldset className="grid gap-3">
            <legend className="mb-3 text-ink">{a.question}</legend>
            {a.choices.map((option, i) => (
              <label key={option} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-[14px] border-2 px-4 py-3 text-ink ${choice === i ? 'border-accent bg-accent-soft' : 'border-rule hover:border-control'}`}>
                <input type="radio" name="answer" checked={choice === i} onChange={() => setChoice(i)} className="h-5 w-5 shrink-0 accent-accent" />
                {option}
              </label>
            ))}
          </fieldset>
          <div role="status">{choice !== null && <Feedback ok={correct}>{correct ? a.reason : a.check}</Feedback>}</div>
        </Card>

        <section className="grid gap-4">
          <Heading>Thử hỏi AI</Heading>
          <p>Nhờ một bạn đóng vai trợ lý và trả lời yêu cầu dưới đây. Nếu lớp cho phép dùng AI, chọn công cụ phù hợp với độ tuổi và chỉ dùng dữ liệu mẫu.</p>
          <blockquote className="rounded-[14px] bg-paper-sunken p-4 text-ink select-all">{a.prompt}</blockquote>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" onClick={() => void copyText(a.prompt).then((ok) => setCopied(ok ? 'Đã chép.' : 'Chưa chép được. Chạm vào khung trên rồi chọn Sao chép.'))}>
              <Copy className="w-5 h-5" aria-hidden="true" /> Chép câu lệnh
            </Button>
            <span role="status" className="text-base">{copied}</span>
          </div>
          <p><strong className="text-ink">Tự kiểm tra:</strong> {a.check}</p>
        </section>

        <Card>
          <Heading>Đến lượt em</Heading>
          <p>{a.exercise}</p>
          <div>
            <label htmlFor="ai-draft" className="mb-1.5 block font-semibold text-ink">Bài làm của em</label>
            <textarea id="ai-draft" rows={5} maxLength={5000} value={draft} onChange={(e) => setDraft(e.target.value)} aria-describedby="ai-draft-note" className="w-full rounded-[10px] border border-control bg-paper p-3 text-ink" />
            <p id="ai-draft-note" className="mt-1 text-base text-ink-muted">Bản nháp không được lưu. Tải về trước khi rời trang nếu muốn giữ.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button aria-expanded={reveal} aria-controls="ai-solution" onClick={() => setReveal(!reveal)}>{reveal ? 'Ẩn gợi ý' : 'Đối chiếu với thầy'}</Button>
            <Button variant="outline" disabled={!draft.trim()} onClick={download}><Download className="w-5 h-5" aria-hidden="true" /> Tải bài làm</Button>
          </div>
          <div id="ai-solution" hidden={!reveal} className="space-y-3">
            <p className="rounded-[14px] bg-paper-sunken p-4 text-ink">{a.solution}</p>
            <p><strong className="text-ink">Sau bài này em có:</strong> {a.output}</p>
            {!finished && !correct && <p>Trả lời đúng câu hỏi trắc nghiệm phía trên để đánh dấu hoàn thành.</p>}
          </div>
          <div role="status">
            {finished ? (
              <p className="flex items-center gap-2 font-semibold text-success"><CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" /> {saved ? 'Đã hoàn thành bài này.' : 'Đã hoàn thành. Trình duyệt không cho lưu tiến độ.'}</p>
            ) : reveal && correct ? (
              <Button onClick={() => complete(id)}>Em đã đối chiếu, hoàn thành bài</Button>
            ) : null}
          </div>
        </Card>

        {scene && (
          <section className="grid gap-4">
            <Heading>Ngoài lớp học</Heading>
            <dl className="grid gap-4">
              {([['Tình huống thật', scene.realWorld.situation], ['Ai dùng kỹ năng này', scene.realWorld.people], ['Thử trong tuần này', scene.realWorld.challenge]] as const).map(([k, v]) => (
                <div key={k} className="border-l-4 border-accent pl-4"><dt className="font-semibold text-ink">{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </section>
        )}

        <details className="rounded-[14px] border border-rule bg-card px-5 py-3 text-base">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-ink">Nguồn tham khảo và lưu ý</summary>
          <p>Tình huống và số liệu minh họa do thầy biên soạn. Các tài liệu dưới đây gợi ý phương pháp học hoặc tính năng công cụ.</p>
          <ul className="my-3 grid gap-1">
            {a.sources.map((k) => {
              const [name, url, topic] = sources[k];
              return <li key={k}><a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-accent-ink underline underline-offset-4">{name}: {topic}</a></li>;
            })}
          </ul>
          <p className="pb-2">Mỗi công cụ AI có quy định độ tuổi riêng. Nếu chưa đủ tuổi, em làm ngay trên trang này hoặc xem giáo viên trình diễn.</p>
        </details>

        <nav aria-label="Chuyển bài" className="flex flex-col gap-3 sm:flex-row sm:justify-between no-print">
          <Link href={prev ? PATHS.aiLesson(prev.id) : PATHS.aiLibrary} className={buttonClass('outline')}><ArrowLeft className="w-5 h-5" aria-hidden="true" /> {prev ? 'Bài trước' : 'Mục lục'}</Link>
          <Link href={next ? PATHS.aiLesson(next.id) : PATHS.aiLibrary} className={buttonClass('primary')}>{next ? `Bài ${next.id}: ${next.title}` : 'Về mục lục'} <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" /></Link>
        </nav>
        <p className="text-base text-ink-muted">Chủ đề {chapterOf(id) + 1}: {chapters[chapterOf(id)]}</p>
      </article>
    </Container>
  );
};

export const AiLessonPage: React.FC<{ slug: string }> = ({ slug }) => {
  const info = lessonBySlug(slug);
  return info ? <Lesson key={info.id} info={info} /> : <NotFoundPage />;
};
