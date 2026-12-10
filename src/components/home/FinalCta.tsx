import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { useSiteActions } from '../../context/SiteActions';
import { openZalo } from '../../lib/zalo';
import { buttonClass } from '../ui/Button';

export const FinalCta: React.FC = () => {
  const { startTest } = useSiteActions();
  return (
    <section className="bg-brand-700 text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14 text-center">
        <h2 className="text-2xl sm:text-4xl font-extrabold">Chưa chắc con hợp khóa nào?</h2>
        <p className="mt-3 text-lg text-brand-100">Làm test 3 phút để có gợi ý, hoặc nhắn thầy qua Zalo.</p>
        <div className="mt-7 flex flex-col sm:flex-row justify-center gap-3">
          <button type="button" onClick={() => startTest('final_cta')} className={buttonClass('primary', 'lg')}>
            Cho con làm test 3 phút <ArrowRight className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => openZalo('final_cta', { intent: 'ask' })}
            className={buttonClass('outlineInverse', 'lg')}
          >
            <MessageCircle className="w-5 h-5" /> Hỏi qua Zalo
          </button>
        </div>
      </div>
    </section>
  );
};
