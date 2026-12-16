import React from 'react';
import { CASE_STUDY_PATH, GRADES, SESSION_COUNT, SESSION_MINUTES } from '../../content/game-course';
import { WORSE_AND_WORSE } from '../../content/case-studies/worse-and-worse';
import { LEARNING_MODE } from '../../data/offerings';
import { GRID_PAPER_STYLE } from '../layout/PageShell';
import { Link } from '../ui/Link';
import { ZaloButton } from '../ui/ZaloButton';

/** 3 bước: sổ vẽ chì → ảnh làm sạch → nhân vật trong game. Minh họa tự vẽ, không phải ảnh học sinh. */
const HeroArt: React.FC = () => (
  <svg viewBox="0 0 360 120" role="img" aria-label="Ba bước: tranh vẽ chì trên giấy, ảnh đã làm sạch, nhân vật đi trong game" className="w-full max-w-[420px] text-ink">
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${i * 124 + 4} 8)`}>
        <rect width="104" height="104" rx="10" fill="var(--color-card)" stroke="var(--color-control)" strokeWidth="1.5" />
        <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" transform="translate(52 50)">
          <circle cy="-16" r="10" />
          <path d="M0 -6v26M0 6l-14 10M0 6l14 10M0 20l-10 18M0 20l10 18" opacity={i === 0 ? 1 : 0.9} />
        </g>
        {i === 0 && <path d="M8 96h88" stroke="var(--color-rule)" strokeWidth="1" />}
        {i === 2 && <path d="M8 90h88M20 82v8M84 82v8" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" />}
      </g>
    ))}
    <path d="M112 60h12M236 60h12" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

export const CourseHero: React.FC = () => (
  <section className="relative border-b border-rule bg-paper" style={GRID_PAPER_STYLE}>
    <div className="absolute inset-0 bg-paper/85" aria-hidden="true" />
    <div className="relative mx-auto max-w-[1160px] px-4 sm:px-6 py-10 sm:py-20 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
      <div>
        <p className="eyebrow">Lập trình game 2D · Lớp {GRADES}</p>
        <h1 className="mt-3 font-display text-[2.1rem] leading-[1.1] sm:text-[3.25rem] font-semibold tracking-[-0.015em] text-ink text-balance">
          Con tự làm game từ <span className="mark">chính tranh vẽ</span> của mình
        </h1>
        <p className="mt-4 text-lg sm:text-xl leading-relaxed text-ink-soft max-w-[560px]">
          {SESSION_COUNT} buổi × {SESSION_MINUTES} phút · học online nhóm tối đa {LEARNING_MODE.maxClassSize} bạn · tự vẽ, tự code, không dùng AI làm hộ.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-start">
          <ZaloButton location="hero" />
        </div>
        {WORSE_AND_WORSE.published && (
          <p className="mt-3">
            <Link to={CASE_STUDY_PATH} className="inline-flex min-h-11 items-center font-semibold text-accent-ink underline-offset-4 hover:underline">
              Xem hành trình làm game của một bạn lớp 6 →
            </Link>
          </p>
        )}
        <p className="mt-4 text-base text-ink-muted">
          Học thử 1 buổi miễn phí · Học qua {LEARNING_MODE.platform} · Thầy Nguyễn Tuấn Anh – kỹ sư phần mềm, giáo viên Tin học
        </p>
      </div>
      <div className="hidden sm:block lg:justify-self-end">
        <HeroArt />
        <p className="mt-3 text-sm text-ink-muted">Vẽ chì → làm sạch → nhân vật đi trong game.</p>
      </div>
    </div>
  </section>
);
