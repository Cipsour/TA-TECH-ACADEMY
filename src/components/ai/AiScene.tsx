import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import type { AiScene as Scene, SceneFrame } from '../../content/ai/scenes';
import { Button } from '../ui/Button';

const FRAME_MS = 2600;
/** Không có trình duyệt (HTML tĩnh), giảm chuyển động hoặc không có IntersectionObserver: hiện đủ khung. */
const showAllAtOnce = () =>
  typeof window === 'undefined' || typeof IntersectionObserver === 'undefined' || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const frameClass = (f: SceneFrame) => {
  if (f.tone === 'warn') return 'border-warn bg-warn-soft';
  if (f.tone === 'ok') return 'border-success bg-success-soft';
  return f.who === 'ai' ? 'border-rule bg-accent-soft' : 'border-rule bg-card';
};

/** Truyện tranh ngắn: các khung hiện lần lượt khi cuộn tới; tạm dừng và xem lại được. */
export const AiScene: React.FC<{ scene: Scene }> = ({ scene }) => {
  const total = scene.frames.length;
  const [still] = useState(showAllAtOnce);
  const [shown, setShown] = useState(still ? total : 1);
  const [playing, setPlaying] = useState(false);
  const box = useRef<HTMLElement>(null);
  const done = shown >= total;

  useEffect(() => {
    if (still || !box.current) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      io.disconnect();
      setPlaying(true);
    }, { threshold: 0.3 });
    io.observe(box.current);
    return () => io.disconnect();
  }, [still]);

  useEffect(() => {
    if (!playing || done) return;
    const timer = window.setTimeout(() => setShown((n) => Math.min(n + 1, total)), FRAME_MS);
    return () => window.clearTimeout(timer);
  }, [playing, shown, done, total]);

  return (
    <section ref={box} aria-labelledby="minh-hoa" className="rounded-[20px] border border-rule bg-paper-sunken p-4 sm:p-6">
      <h2 id="minh-hoa" className="text-xl font-semibold text-ink">{scene.title}</h2>
      <ol aria-live="polite" className="mt-4 grid gap-3">
        {scene.frames.slice(0, shown).map((f) => (
          <li key={f.text} className={`flex gap-3 rounded-[14px] border p-4 motion-safe:animate-[ta-frame-in_.45s_ease-out] ${frameClass(f)} ${f.who === 'em' ? 'sm:ml-10' : 'sm:mr-10'}`}>
            <span aria-hidden="true" className="text-2xl leading-tight">{f.icon}</span>
            <p className="min-w-0 text-ink">
              {f.who && <strong className="block">{f.who === 'em' ? 'Em' : 'Trợ lý AI'}</strong>}
              {f.text}
            </p>
          </li>
        ))}
      </ol>
      {!still && (
        <div className="mt-4 flex flex-wrap items-center gap-3 no-print">
          {done ? (
            <Button variant="outline" onClick={() => { setShown(1); setPlaying(true); }}><RotateCcw className="w-5 h-5" aria-hidden="true" /> Xem lại</Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => setPlaying(!playing)}>
                {playing ? <Pause className="w-5 h-5" aria-hidden="true" /> : <Play className="w-5 h-5" aria-hidden="true" />} {playing ? 'Tạm dừng' : 'Phát'}
              </Button>
              <Button variant="ghost" onClick={() => { setPlaying(false); setShown((n) => Math.min(n + 1, total)); }}>
                <SkipForward className="w-5 h-5" aria-hidden="true" /> Khung tiếp
              </Button>
            </>
          )}
          <span className="text-ink-muted">{shown}/{total}</span>
        </div>
      )}
    </section>
  );
};
