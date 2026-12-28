import React from 'react';
import { ZaloButton } from '../ui/ZaloButton';

export const CtaBand: React.FC = () => (
  <section className="bg-accent-soft py-14 sm:py-20">
    <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
      <h2 className="max-w-[700px] font-display text-[1.75rem] leading-tight sm:text-[2.5rem] font-semibold text-ink text-balance">
        Cho con học thử 1 buổi: con đưa tranh của mình vào máy và cho nhân vật đi được ngay buổi đầu.
      </h2>
      <div className="mt-6">
        <ZaloButton location="cta-bottom" label="Đăng ký học thử qua Zalo" />
      </div>
    </div>
  </section>
);
