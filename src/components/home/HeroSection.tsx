import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { HERO_VARIANTS, ACTIVE_HERO } from '../../content/copy';
import { LEARNING_MODE, OFFERINGS, formatDayMonth, formatMillions, minFee, upcomingSchedule, formatShortDate } from '../../data/offerings';
import { useOfferings } from '../../lib/openings';
import { openZalo } from '../../lib/zalo';
import { useSiteActions, scrollToId } from '../../context/SiteActions';
import { buttonClass, TextLink } from '../ui/Button';
import { Marked } from '../ui/Mark';

/** Số liệu dưới hero: chỉ dùng dữ kiện có thật trong data/offerings.ts */
function heroStats(): { value: string; label: string }[] {
  const cheapest = OFFERINGS.find((o) => o.fee === minFee());
  return [
    { value: String(LEARNING_MODE.maxClassSize), label: 'bạn tối đa mỗi lớp' },
    { value: '1 buổi', label: 'học thử miễn phí' },
    ...(cheapest ? [{ value: formatMillions(cheapest.fee), label: `học phí từ / ${cheapest.feeUnit}` }] : []),
  ];
}

export const HeroSection: React.FC = () => {
  const { startTest, holdSeat } = useSiteActions();
  const copy = HERO_VARIANTS[ACTIVE_HERO];
  const schedule = upcomingSchedule(useOfferings()).slice(0, 3);

  return (
    <section id="top" className="bg-paper">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 pt-10 pb-16 sm:pt-20 sm:pb-24 grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:items-center">
        <div className="min-w-0">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1 className="mt-4 font-display text-[2.5rem] leading-[1.05] sm:text-[4rem] font-semibold tracking-[-0.02em] text-ink text-balance">
            <Marked text={copy.title} highlight={copy.highlight} />
          </h1>
          <p className="mt-6 max-w-[600px] text-lg sm:text-xl leading-relaxed text-ink-muted">{copy.sub}</p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button type="button" onClick={() => startTest('hero')} className={buttonClass('primary', 'lg')}>
              {copy.primaryCta} <ArrowRight className="w-5 h-5" />
            </button>
            <button type="button" onClick={() => openZalo('hero', { intent: 'ask' })} className={buttonClass('outline', 'lg')}>
              <MessageCircle className="w-5 h-5 text-zalo-500" /> {copy.secondaryCta}
            </button>
          </div>
          <p className="mt-3 text-[15px] text-ink-muted">Test miễn phí, không cần để lại số điện thoại.</p>

          <dl className="mt-10 pt-8 border-t border-rule grid grid-cols-3 gap-3 sm:gap-8 max-w-[600px] items-start">
            {heroStats().map((s) => (
              <div key={s.label} className="flex flex-col">
                <dt className="order-2 mt-2 text-sm sm:text-[15px] leading-snug text-ink-muted">{s.label}</dt>
                <dd className="order-1 font-display text-[1.625rem] sm:text-[2.5rem] leading-none font-semibold text-accent-ink whitespace-nowrap">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Lịch gần nhất: thông tin phụ huynh cần nhất, đặt ngay màn hình đầu */}
        <aside aria-labelledby="hero-schedule" className="min-w-0 rounded-[20px] border border-rule bg-card p-5 sm:p-7 shadow-[0_30px_60px_-38px_rgb(15_27_45/0.35)]">
          <p id="hero-schedule" className="eyebrow">Đợt khai giảng gần nhất</p>
          {schedule.length > 0 ? (
            <ul className="mt-4 divide-y divide-rule">
              {schedule.map(({ offering, intake }) => (
                <li key={intake.id}>
                  <button
                    type="button"
                    onClick={() => holdSeat(offering.courseId, intake.id)}
                    aria-label={`${intake.seatsLeft === 0 ? 'Vào danh sách chờ' : 'Giữ chỗ'} ${offering.shortName}, khai giảng ${formatShortDate(intake.startDate)}`}
                    className="group w-full min-h-16 py-3.5 flex items-center gap-4 text-left cursor-pointer"
                  >
                    <span className="w-16 shrink-0 font-mono text-xl font-medium text-accent-ink tabular-nums">{formatDayMonth(intake.startDate)}</span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-display text-lg font-semibold text-ink">{offering.shortName}</span>
                      <span className="block text-[15px] text-ink-muted truncate">{offering.forWhom}</span>
                    </span>
                    <span className="shrink-0 text-[15px] font-semibold text-accent-ink group-hover:underline underline-offset-4">
                      {intake.seatsLeft === 0 ? 'Chờ chỗ' : 'Giữ chỗ'} <span aria-hidden="true">→</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-ink-soft">Đang xếp lớp đợt mới. Nhắn Zalo để thầy báo lịch sớm nhất.</p>
          )}
          <div className="mt-3 pt-3 border-t border-rule">
            <TextLink onClick={() => scrollToId('lich-khai-giang')}>Xem toàn bộ lịch</TextLink>
          </div>
        </aside>
      </div>
    </section>
  );
};
