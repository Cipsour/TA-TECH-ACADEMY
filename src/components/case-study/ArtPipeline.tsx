import React from 'react';
import { Section } from '../ui/Section';

const STEPS = [
  { title: 'Vẽ trên giấy trắng', body: 'Chì 2B–4B, nét viền đậm, mỗi nhân vật vẽ riêng.' },
  { title: 'Chụp bằng điện thoại', body: 'Chụp thẳng từ trên, ánh sáng ban ngày, không có bóng tay.' },
  { title: 'Làm sạch trong Krita', body: 'Levels làm nền giấy trắng tinh, Color to Alpha để chỉ còn nét chì.' },
  { title: 'Nhân vật trong Godot', body: 'Kéo ảnh PNG vào game, giữ nguyên nét chì không bị răng cưa.' },
];

export const ArtPipeline: React.FC = () => (
  <Section id="tu-tranh-den-game" eyebrow="Quy trình" title="Từ tranh chì đến hình trong game" highlight="tranh chì">
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {STEPS.map((s, i) => (
        <li key={s.title} className="rounded-[14px] border border-rule bg-card p-4">
          <p className="meta">Bước {i + 1}</p>
          <h3 className="mt-1 text-lg font-semibold text-ink">{s.title}</h3>
          <p className="mt-1 text-ink-soft">{s.body}</p>
        </li>
      ))}
    </ol>
  </Section>
);
