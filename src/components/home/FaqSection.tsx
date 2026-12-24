import React from 'react';
import { Plus } from 'lucide-react';
import { LEARNING_MODE, OFFERINGS, formatVnd } from '../../data/offerings';
import { Section } from '../ui/Section';

export function buildFaqs(): { q: string; a: string }[] {
  const feeLine = OFFERINGS.map((o) => `${o.shortName}: ${formatVnd(o.fee)}/${o.feeUnit}`).join('; ');
  return [
    { q: 'Học phí đóng thế nào?', a: `${feeLine}. Lệ phí thi chứng chỉ IIG (IC3, MOS) nộp riêng cho đơn vị tổ chức thi.` },
    {
      q: 'Học online cần chuẩn bị gì?',
      a: `Máy tính (laptop hoặc PC) có micro, nên có webcam, và Internet ổn định. ${LEARNING_MODE.platform} chạy trên trình duyệt, không cần cài phần mềm. Không nên học bằng điện thoại vì cần thực hành trên máy tính.`,
    },
    { q: 'Học thử như thế nào?', a: `1 buổi miễn phí qua ${LEARNING_MODE.platform}. Nhắn Zalo hoặc để lại số điện thoại, thầy sẽ hẹn giờ phù hợp.` },
    {
      q: 'Con chưa biết gì về lập trình có học được không?',
      a: 'Được. Lộ trình THCS bắt đầu từ học phần 1 (tư duy lập trình), không cần kiến thức trước. Nếu con đã học Scratch/Python, làm test để biết nên vào học phần nào.',
    },
    { q: 'Một lớp có bao nhiêu bạn?', a: `Tối đa ${LEARNING_MODE.maxClassSize} bạn để thầy theo sát từng em.` },
    { q: 'Ai trực tiếp dạy?', a: 'Thầy Nguyễn Tuấn Anh dạy trực tiếp tất cả các lớp.' },
  ];
}

export const FaqSection: React.FC = () => (
  <Section id="hoi-dap" eyebrow="Hỏi đáp" title="Phụ huynh hay hỏi" highlight="hay hỏi" tone="sunken">
    <div className="max-w-[820px] grid gap-3">
      {buildFaqs().map((f) => (
        <details key={f.q} className="group rounded-[14px] border border-rule bg-card">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-lg font-semibold text-ink [&::-webkit-details-marker]:hidden">
            {f.q}
            <Plus className="w-5 h-5 shrink-0 text-accent-ink transition-transform duration-300 group-open:rotate-45" aria-hidden="true" />
          </summary>
          <p className="px-5 pb-5 -mt-1 text-ink-soft leading-relaxed">{f.a}</p>
        </details>
      ))}
    </div>
  </Section>
);
