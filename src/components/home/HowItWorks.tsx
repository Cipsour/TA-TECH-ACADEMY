import React from 'react';
import { ArrowRight } from 'lucide-react';
import { LEARNING_MODE } from '../../data/offerings';
import { useSiteActions } from '../../context/SiteActions';
import { Section } from '../ui/Section';
import { buttonClass } from '../ui/Button';

const STEPS = [
  { title: 'Làm test 3 phút', text: '6 câu hỏi ngắn, có gợi ý khóa và điểm bắt đầu ngay khi làm xong.' },
  { title: 'Học thử miễn phí', text: `1 buổi qua ${LEARNING_MODE.platform} để con làm quen thầy và cách học.` },
  { title: 'Chọn lớp & đóng phí', text: 'Đóng theo khóa, học phần hoặc tháng – không phải đóng trước cả lộ trình.' },
  { title: 'Học và làm sản phẩm', text: `Lớp tối đa ${LEARNING_MODE.maxClassSize} bạn, cuối mỗi học phần con có sản phẩm hoặc bài thi thử.` },
];

export const HowItWorks: React.FC = () => {
  const { startTest } = useSiteActions();
  return (
    <Section id="cach-dang-ky" eyebrow="Cách đăng ký" title="4 bước, bắt đầu miễn phí">
      <ol className="grid gap-4 md:grid-cols-4">
        {STEPS.map((s, i) => (
          <li key={s.title} className="rounded-3xl border border-line p-5">
            <span className="w-10 h-10 rounded-full bg-brand-700 text-white font-extrabold flex items-center justify-center" aria-hidden="true">
              {i + 1}
            </span>
            <p className="mt-3 text-lg font-extrabold text-ink">{s.title}</p>
            <p className="text-ink-soft">{s.text}</p>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => startTest('how_it_works')} className={`${buttonClass('primary', 'lg')} mt-8 w-full sm:w-auto`}>
        Bắt đầu bước 1: làm test <ArrowRight className="w-5 h-5" />
      </button>
    </Section>
  );
};
