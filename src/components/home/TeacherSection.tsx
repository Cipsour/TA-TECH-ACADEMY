import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Section } from '../ui/Section';
import { PendingValue } from '../PendingValue';

const CREDENTIALS = [
  'Kỹ sư phần mềm, giáo viên Tin học – Khoa học máy tính & STEM lớp 6–12',
  'Giáo viên Tin học trường Quốc tế Á Châu',
  'Dạy theo chương trình GDPT 2018, AP CSP, IGCSE, A Level',
  'Tự xây game giáo dục và web ôn tập cho học sinh bằng AI',
];

export const TeacherSection: React.FC = () => (
  <Section id="ve-thay" eyebrow="Ai dạy con?" title="Thầy Nguyễn Tuấn Anh dạy trực tiếp mọi lớp">
    <div className="grid gap-8 md:grid-cols-[auto_1fr] md:items-start">
      <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-3xl bg-brand-700 text-white flex flex-col items-center justify-center text-5xl font-extrabold">
        TA
        <span className="mt-2 text-sm font-normal">
          <PendingValue field="ảnh thầy" />
        </span>
      </div>
      <div>
        <ul className="space-y-3">
          {CREDENTIALS.map((c) => (
            <li key={c} className="flex gap-3 text-lg text-ink-soft">
              <CheckCircle2 className="w-6 h-6 text-brand-600 shrink-0 mt-0.5" />
              <span>{c}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-ink-soft max-w-2xl">
          Lớp nhỏ để thầy xem màn hình và sửa bài cho từng bạn ngay trong buổi. Học sinh học bằng cách làm: game Scratch, chương trình Python,
          bài luyện thi chứng chỉ.
        </p>
      </div>
    </div>
  </Section>
);
