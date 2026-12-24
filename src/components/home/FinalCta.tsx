import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { useSiteActions } from '../../context/SiteActions';
import { openZalo } from '../../lib/zalo';
import { buttonClass } from '../ui/Button';

const PERKS = ['Miễn phí', 'Có gợi ý khóa ngay', 'Không cần tài khoản'] as const;

export const FinalCta: React.FC = () => {
  const { startTest } = useSiteActions();
  return (
    <section className="bg-paper py-16 sm:py-24">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
        <div className="rounded-[20px] border border-rule bg-card px-6 py-10 sm:px-14 sm:py-16 shadow-[0_30px_60px_-38px_rgb(15_27_45/0.35)]">
          <p className="eyebrow text-accent-ink">Chưa chắc con hợp khóa nào?</p>
          <h2 className="mt-3 max-w-[640px] font-display text-[2rem] leading-[1.12] sm:text-5xl font-semibold tracking-[-0.015em] text-ink text-balance">
            Cho con <span className="mark">làm test 4 phút</span>
          </h2>
          <p className="mt-4 max-w-[560px] text-lg leading-relaxed text-ink-muted">
            12 câu ngắn, có thử thách hình ảnh. Làm xong có gợi ý khóa học và điểm bắt đầu phù hợp, hoặc nhắn thầy qua Zalo nếu cần hỏi thêm.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {PERKS.map((p) => (
              <li key={p} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-rule px-4 text-[15px] font-semibold text-ink-soft">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-accent" />
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button type="button" onClick={() => startTest('final_cta')} className={buttonClass('primary', 'lg')}>
              Cho con làm test 4 phút <ArrowRight className="w-5 h-5" />
            </button>
            <button type="button" onClick={() => openZalo('final_cta', { intent: 'ask' })} className={buttonClass('outline', 'lg')}>
              <MessageCircle className="w-5 h-5 text-zalo-500" /> Hỏi qua Zalo
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
