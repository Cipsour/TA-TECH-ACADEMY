import React from 'react';
import { ArrowRight } from 'lucide-react';
import { LEARNING_MODE } from '../../data/offerings';
import { useSiteActions } from '../../context/SiteActions';
import { Section } from '../ui/Section';
import { buttonClass } from '../ui/Button';

export const STEPS = [
  { title: 'Làm test 4 phút', text: '12 câu ngắn: hồ sơ và thử thách hình ảnh kiểu Scratch, Python. Có gợi ý khóa và điểm bắt đầu ngay khi làm xong.' },
  { title: 'Học thử miễn phí', text: `1 buổi qua ${LEARNING_MODE.platform} để con làm quen thầy và cách học trước khi quyết định.` },
  { title: 'Chọn lớp & bắt đầu', text: `Đóng phí theo khóa, học phần hoặc tháng. Lớp tối đa ${LEARNING_MODE.maxClassSize} bạn, mỗi học phần có sản phẩm cụ thể.` },
] as const;

export const HowItWorks: React.FC = () => {
  const { startTest } = useSiteActions();
  return (
    <Section id="cach-dang-ky" eyebrow="Cách đăng ký" title="3 bước, không cần đến trung tâm" highlight="3 bước">
      <ol className="grid gap-5 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.title} className="rounded-[20px] border border-rule bg-card p-6">
            <p className="eyebrow text-accent-ink">Bước {i + 1}</p>
            <p className="mt-2 font-display text-2xl font-semibold text-ink">{s.title}</p>
            <p className="mt-2 text-ink-muted">{s.text}</p>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => startTest('how_it_works')} className={`${buttonClass('primary', 'lg')} mt-8 w-full sm:w-auto`}>
        Bắt đầu bước 1: làm test <ArrowRight className="w-5 h-5" />
      </button>
    </Section>
  );
};
