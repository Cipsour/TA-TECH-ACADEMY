import React from 'react';
import { ArrowRight, MessageCircle, Video, Users, Gift, ChevronRight } from 'lucide-react';
import { HERO_VARIANTS, ACTIVE_HERO } from '../../content/copy';
import { LEARNING_MODE, AUDIENCE_LABEL, offeringsFor, type Audience } from '../../data/offerings';
import { openZalo } from '../../lib/zalo';
import { useSiteActions } from '../../context/SiteActions';
import { buttonClass } from '../ui/Button';

const AUDIENCES: Audience[] = ['primary', 'thcs', 'thpt', 'adult'];

export const HeroSection: React.FC = () => {
  const { startTest, pickAudience } = useSiteActions();
  const copy = HERO_VARIANTS[ACTIVE_HERO];

  const facts = [
    { icon: <Video className="w-5 h-5" />, text: `Online qua ${LEARNING_MODE.platform}` },
    { icon: <Users className="w-5 h-5" />, text: `Tối đa ${LEARNING_MODE.maxClassSize} bạn/lớp` },
    { icon: <Gift className="w-5 h-5" />, text: 'Học thử 1 buổi miễn phí' },
  ];

  return (
    <section id="top" className="bg-gradient-to-b from-brand-50 to-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 pb-12 sm:pt-14 sm:pb-16 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:items-center">
        <div>
          <h1 className="text-[2rem] leading-[1.2] sm:text-5xl sm:leading-[1.15] font-extrabold text-ink">
            {copy.headline} <span className="text-brand-700">{copy.highlight}</span>
          </h1>
          <p className="mt-4 text-lg text-ink-soft max-w-xl">{copy.sub}</p>

          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <button type="button" onClick={() => startTest('hero')} className={buttonClass('primary', 'lg')}>
              {copy.primaryCta} <ArrowRight className="w-5 h-5" />
            </button>
            <button type="button" onClick={() => openZalo('hero', { intent: 'ask' })} className={buttonClass('outline', 'lg')}>
              <MessageCircle className="w-5 h-5" /> {copy.secondaryCta}
            </button>
          </div>
          <p className="mt-3 text-sm text-ink-muted">Test miễn phí, không cần để lại số điện thoại.</p>

          <ul className="mt-7 flex flex-wrap gap-2">
            {facts.map((f) => (
              <li key={f.text} className="inline-flex items-center gap-2 rounded-full bg-white border border-line px-3.5 py-2 text-[15px] font-semibold text-ink-soft">
                <span className="text-brand-600">{f.icon}</span>
                {f.text}
              </li>
            ))}
          </ul>
        </div>

        {/* Chọn theo đối tượng: rút ngắn đường tới khóa phù hợp */}
        <div className="rounded-3xl bg-white border border-line shadow-lg p-5 sm:p-6">
          <p className="text-lg font-extrabold text-ink">Con đang học lớp mấy?</p>
          <p className="text-ink-muted">Chọn để xem khóa học, học phí và lịch phù hợp.</p>
          <ul className="mt-4 grid gap-2">
            {AUDIENCES.map((a) => {
              const names = offeringsFor(a).map((o) => o.shortName).join(' · ');
              return (
                <li key={a}>
                  <button
                    type="button"
                    onClick={() => pickAudience(a, true)}
                    className="w-full min-h-16 flex items-center gap-3 rounded-2xl border border-line hover:border-brand-600 hover:bg-brand-50 px-4 py-3 text-left cursor-pointer"
                  >
                    <span className="flex-1">
                      <span className="block font-bold text-ink">{AUDIENCE_LABEL[a]}</span>
                      <span className="block text-sm text-ink-muted">{names}</span>
                    </span>
                    <ChevronRight className="w-5 h-5 text-brand-600 shrink-0" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};
