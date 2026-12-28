import React, { useEffect } from 'react';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { INTRO_VIDEO as V } from '../../content/introVideo';
import { useSiteActions } from '../../context/SiteActions';
import { openZalo } from '../../lib/zalo';
import { Button } from '../ui/Button';

/** Cờ trên <html>: video đang phát thì nút Zalo nổi (mobile) tạm ẩn để không che thanh điều khiển. */
const setPlaying = (on: boolean): void => {
  document.documentElement.toggleAttribute('data-video-playing', on);
};

export const IntroVideoSection: React.FC = () => {
  const { startTest } = useSiteActions();
  useEffect(() => () => setPlaying(false), []);
  return (
    <section id="video-gioi-thieu" aria-labelledby="intro-video-title" className="bg-paper py-16 sm:py-24">
      <div className="mx-auto grid max-w-[1160px] items-center gap-8 px-4 sm:px-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-14">
        <div className="mx-auto w-full max-w-[300px] rounded-[24px] bg-[#0f1b2d] p-2 shadow-xl shadow-black/15 md:order-2 md:max-w-[340px]">
          <video
            src={V.src}
            poster={V.poster}
            controls
            playsInline
            preload="metadata"
            aria-label={V.videoLabel}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            className="block aspect-[9/16] w-full rounded-[18px] bg-black object-cover"
          >
            {V.fallback} <a href={V.src}>{V.download}</a>.
          </video>
        </div>
        <div className="max-w-[640px]">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-sm font-semibold text-accent-ink">
            <PlayCircle className="h-4 w-4" aria-hidden="true" /> {V.badge}
          </p>
          <h2 id="intro-video-title" className="mt-3 font-display text-[2rem] font-semibold leading-[1.12] tracking-[-0.015em] text-balance text-ink sm:text-[2.5rem]">
            {V.title.before}<span className="mark">{V.title.mark}</span>{V.title.after}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-ink-soft">{V.intro}</p>
          <ol className="mt-6 grid gap-3">
            {V.tracks.map((t) => (
              <li key={t.title} className="grid border-l-[3px] border-accent pl-3">
                <strong className="text-ink">{t.title}</strong>
                <span className="text-ink-muted">{t.copy}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button onClick={() => startTest('intro_video')}>
              {V.testCta} <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
            </Button>
            <Button variant="outline" onClick={() => openZalo('intro_video', { intent: 'ask' })}>{V.zaloCta}</Button>
          </div>
        </div>
      </div>
    </section>
  );
};
