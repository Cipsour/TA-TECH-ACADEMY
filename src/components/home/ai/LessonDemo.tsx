import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, Mic, Pause, Play, RotateCcw } from 'lucide-react';
import type { DemoScene, LessonDemoData } from '../../../data/ai/demos';

const MIN_STEP_MS = 4500;
/** Lời dẫn dài thì dừng lâu hơn để kịp đọc. */
const stepMs = (caption: string) => Math.max(MIN_STEP_MS, caption.length * 60);
const MOVE = 'transition-all duration-700 ease-soft';

const HeardWrong: React.FC<{ step: number }> = ({ step }) => {
  const fixed = step >= 3;
  const flag = fixed ? 'bg-success-soft text-success' : step === 2 ? 'bg-warn-soft text-warn' : '';
  return (
    <div className="grid gap-3">
      <p className="flex items-start gap-2 rounded-[12px] border border-rule bg-card p-3 text-ink">
        <Mic className="mt-1 w-5 h-5 shrink-0 text-accent-ink" />
        <span>Mai ba giờ họp, mang năm quyển vở, đừng mang máy tính nhé.</span>
      </p>
      <p className={`rounded-[12px] bg-paper-sunken p-3 text-ink ${MOVE} ${step >= 1 ? 'opacity-100' : 'translate-y-3 opacity-0'}`}>
        <span className="block text-sm text-ink-muted">Máy ghi</span>
        Mai <b className={`rounded px-1 ${MOVE} ${flag}`}>{fixed ? 'ba' : 'bảy'} giờ</b> họp, mang năm quyển vở,{' '}
        <b className={`rounded px-1 ${MOVE} ${flag}`}>{fixed ? 'đừng mang' : 'mang'}</b> máy tính nhé.
      </p>
    </div>
  );
};

const BOOKS = [
  { name: 'Dàn ý', when: 'khi sắp viết bài' },
  { name: 'Thuyết trình', when: 'khi phải nói trước lớp' },
  { name: 'Lịch học', when: 'khi chia giờ ôn' },
] as const;

const Shelf: React.FC<{ step: number }> = ({ step }) => (
  <div className="grid gap-4">
    <p className={`justify-self-start rounded-[12px] bg-accent-soft px-3 py-2 text-ink ${MOVE} ${step >= 1 ? 'opacity-100' : 'opacity-0'}`}>Mai mình thuyết trình 5 phút</p>
    <div className="grid grid-cols-3 gap-2 border-b-4 border-control pt-4">
      {BOOKS.map((b, i) => {
        const picked = i === 1 && step >= 2;
        return (
          <div
            key={b.name}
            className={`flex min-h-28 flex-col justify-between rounded-t-[8px] border border-b-0 p-2 ${MOVE} ${picked ? '-translate-y-4 border-accent bg-accent-soft' : `border-rule bg-card ${step >= 2 ? 'opacity-60' : ''}`}`}
          >
            <b className="text-ink">{b.name}</b>
            <span className="text-sm text-ink-soft">{b.when}</span>
          </div>
        );
      })}
    </div>
    <div className={`flex items-start gap-2 rounded-[12px] border border-rule bg-card p-3 text-ink ${MOVE} ${step >= 3 ? 'opacity-100' : 'translate-y-3 opacity-0'}`}>
      <BookOpen className="mt-1 w-5 h-5 shrink-0 text-accent-ink" />
      <span>1. Chốt một ý chính. 2. Viết 3 thẻ gợi nhớ. 3. Bấm giờ nói thử.</span>
    </div>
  </div>
);

const SCORES = [
  { name: 'Giải toán', x: 72, y: 60, step: 1 },
  { name: 'Viết đoạn văn', x: 55, y: 68, step: 2 },
  { name: 'Dịch (khác cách chấm)', x: 80, y: 75, step: 3 },
] as const;

const Scores: React.FC<{ step: number }> = ({ step }) => (
  <div className="grid gap-4">
    {SCORES.map((r) => {
      const dropped = r.step === 3 && step >= 3;
      const dim = dropped || (step > 0 && step < 4 && step !== r.step);
      return (
        <div key={r.name} className={`grid gap-1 ${MOVE} ${dim ? 'opacity-50' : ''}`}>
          <span className={`font-semibold text-ink ${dropped ? 'line-through' : ''}`}>{r.name}</span>
          {([['X', r.x, 'bg-accent'], ['Y', r.y, 'bg-control']] as const).map(([k, v, color]) => (
            <span key={k} className="flex items-center gap-2 text-ink">
              <span className="w-4">{k}</span>
              <span className="h-4 flex-1 rounded bg-paper-sunken">
                <span className={`block h-4 rounded ${color} ${MOVE}`} style={{ width: `${v}%` }} />
              </span>
              <b className="w-8 text-right">{v}</b>
            </span>
          ))}
        </div>
      );
    })}
  </div>
);

const GROUPS = [
  { group: 'Tự làm', task: 'Nhắc lịch họp' },
  { group: 'Soạn sẵn', task: 'Trả lời câu hỏi về lớp' },
  { group: 'Đưa cho người', task: 'Bạn nhắn đang buồn' },
  { group: 'Không được làm', task: 'Xóa album ảnh' },
] as const;

const Groups: React.FC<{ step: number }> = ({ step }) => (
  <div className="grid gap-3">
    <div className="flex min-h-24 flex-wrap content-start gap-2">
      {GROUPS.map((g, i) => (
        <span key={g.task} className={`h-fit rounded-full border border-control bg-card px-3 py-1 text-ink ${MOVE} ${step > i ? 'translate-y-6 opacity-0' : ''}`}>
          {g.task}
        </span>
      ))}
    </div>
    <div className="grid grid-cols-2 gap-2">
      {GROUPS.map((g, i) => (
        <div key={g.group} className={`min-h-24 rounded-[12px] border p-3 ${MOVE} ${step === i + 1 ? 'border-accent bg-accent-soft' : 'border-rule bg-card'}`}>
          <b className="text-ink">{g.group}</b>
          <span className={`block text-ink-soft ${MOVE} ${step > i ? 'opacity-100' : '-translate-y-3 opacity-0'}`}>{g.task}</span>
        </div>
      ))}
    </div>
  </div>
);

const SCENES: Readonly<Record<DemoScene, React.FC<{ step: number }>>> = {
  'nghe-nham': HeardWrong,
  'ke-sach': Shelf,
  'bang-diem': Scores,
  'bon-nhom': Groups,
};

const canAutoplay = () => typeof IntersectionObserver !== 'undefined' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const BTN = 'inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-rule bg-card px-4 font-semibold text-accent-ink hover:bg-paper-sunken cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';

/** Animation từng bước: tự chạy khi cuộn tới (trừ khi máy đặt giảm chuyển động), dừng, lùi, tiến được. */
export const LessonDemo: React.FC<{ demo: LessonDemoData; originalUrl?: string }> = ({ demo, originalUrl }) => {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const box = useRef<HTMLElement>(null);
  const last = demo.captions.length - 1;
  const Scene = SCENES[demo.scene];

  useEffect(() => {
    if (!box.current || !canAutoplay()) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setPlaying(true);
      },
      { threshold: 0.6 },
    );
    io.observe(box.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setStep(step + 1), stepMs(demo.captions[step] ?? ''));
    return () => window.clearTimeout(t);
  }, [playing, step, last, demo]);

  const go = (n: number) => {
    setPlaying(false);
    setStep(Math.min(Math.max(n, 0), last));
  };
  const toggle = () => {
    if (step >= last) setStep(0);
    setPlaying(!playing);
  };

  return (
    <section ref={box} aria-label={`Minh họa: ${demo.title}`} className="grid gap-4 rounded-[12px] border border-rule bg-paper p-4">
      <h4 className="text-lg font-semibold text-ink">{demo.title}</h4>
      <div aria-hidden="true" className="overflow-hidden">
        <Scene step={step} />
      </div>
      <p aria-live="polite" className="min-h-20 text-ink sm:min-h-12">
        <b>
          Bước {step + 1}/{last + 1}.
        </b>{' '}
        {demo.captions[step]}
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={BTN} onClick={() => go(step - 1)} disabled={step === 0}>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Lùi
        </button>
        <button type="button" className={BTN} onClick={() => go(step + 1)} disabled={step === last}>
          Tiếp <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
        <button type="button" className={BTN} onClick={toggle}>
          {playing ? <Pause className="w-4 h-4" aria-hidden="true" /> : step >= last ? <RotateCcw className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
          {playing ? 'Tạm dừng' : step >= last ? 'Xem lại' : 'Phát'}
        </button>
      </div>
      {originalUrl && (
        <a href={originalUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent-ink underline-offset-4 hover:underline">
          Xem bài gốc của Nhật Anh AI <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="sr-only"> (mở trang ngoài)</span>
        </a>
      )}
    </section>
  );
};
