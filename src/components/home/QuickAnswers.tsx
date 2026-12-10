import React from 'react';
import { Wallet, CalendarDays, MonitorSmartphone } from 'lucide-react';
import {
  LEARNING_MODE,
  OFFERINGS,
  earliestUpcoming,
  formatShortDate,
  formatVnd,
  minFee,
  perSessionFee,
} from '../../data/offerings';

/** Trả lời ngay 3 câu phụ huynh hỏi đầu tiên: học phí – lịch – học ở đâu. */
export const QuickAnswers: React.FC = () => {
  const cheapest = OFFERINGS.find((o) => o.fee === minFee());
  const next = earliestUpcoming();

  const items = [
    {
      icon: <Wallet className="w-6 h-6" />,
      q: 'Học phí bao nhiêu?',
      a: cheapest
        ? `Từ ${formatVnd(cheapest.fee)}/${cheapest.feeUnit} (≈ ${formatVnd(perSessionFee(cheapest))}/buổi 90 phút). Đóng theo khóa hoặc học phần.`
        : 'Nhắn Zalo để nhận bảng học phí.',
    },
    {
      icon: <CalendarDays className="w-6 h-6" />,
      q: 'Khi nào học?',
      a: next
        ? `Lớp gần nhất khai giảng ${formatShortDate(next)}. Học buổi tối trong tuần hoặc cuối tuần, 2 buổi/tuần.`
        : 'Đang xếp lớp đợt mới – nhắn Zalo để được báo lịch.',
    },
    {
      icon: <MonitorSmartphone className="w-6 h-6" />,
      q: 'Học ở đâu?',
      a: `Online qua ${LEARNING_MODE.platform}, học ở nhà bằng máy tính. Tối đa ${LEARNING_MODE.maxClassSize} bạn/lớp, học thử miễn phí.`,
    },
  ];

  return (
    <section aria-label="Thông tin nhanh" className="bg-white border-y border-line">
      <ul className="mx-auto max-w-6xl px-4 sm:px-6 py-8 grid gap-4 md:grid-cols-3">
        {items.map((it) => (
          <li key={it.q} className="flex gap-4">
            <span className="w-12 h-12 shrink-0 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center">{it.icon}</span>
            <div>
              <p className="font-extrabold text-ink text-lg">{it.q}</p>
              <p className="text-ink-soft">{it.a}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};
