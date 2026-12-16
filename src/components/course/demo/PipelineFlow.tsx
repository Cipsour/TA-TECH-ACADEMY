import React, { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../anim/hooks';
import { WalkCycle } from '../anim/Figure';

const STATIONS = [
  { title: 'Vẽ chì', body: 'Vẽ nhân vật 4 hướng trên giấy trắng, cao 8–10 cm.' },
  { title: 'Chụp ảnh', body: 'Chụp bằng điện thoại, để thẳng và đủ sáng.' },
  { title: 'Làm sạch nền', body: 'Bỏ nền giấy, giữ nét chì. Ảnh gọn hơn thì game nhẹ hơn.' },
  { title: 'Đưa vào Godot', body: 'Gắn vào Sprite2D hoặc AnimatedSprite2D, rồi cho nhân vật đi.' },
];

const TICK_MS = 2000;

/** Quy trình: tranh vẽ tay đi qua 4 trạm đến nhân vật chạy trong game. Trạm đang chạy được tô sáng. */
export const PipelineFlow: React.FC = () => {
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % STATIONS.length), TICK_MS);
    return () => window.clearInterval(id);
  }, [reduced]);

  return (
    <div>
      <ol className="grid gap-3 md:grid-cols-4" aria-label="Quy trình từ tranh vẽ đến nhân vật trong game">
        {STATIONS.map((s, i) => {
          const on = i === active;
          return (
            <li key={s.title} className="relative">
              <div
                className={`h-full rounded-[14px] border p-4 transition-colors duration-500 ${
                  on ? 'border-accent bg-accent-soft shadow-sm' : 'border-rule bg-card'
                }`}
              >
                <p className="meta">Trạm {i + 1}</p>
                {i === STATIONS.length - 1 ? (
                  <WalkCycle className="mt-2 h-16 w-12 text-accent" title="Nhân vật đang đi" />
                ) : (
                  <div className="mt-2 flex h-16 items-center" aria-hidden="true">
                    <span className={`block h-10 w-10 rounded-[8px] border-2 border-dashed ${on ? 'border-accent' : 'border-control'} ${i === 1 ? 'rotate-[-4deg]' : ''}`} />
                  </div>
                )}
                <h3 className="mt-2 text-lg font-semibold text-ink">{s.title}</h3>
                <p className="mt-1 text-sm text-ink-soft">{s.body}</p>
              </div>
              {i < STATIONS.length - 1 && (
                <span aria-hidden="true" className="gc-arrow absolute -right-3 top-1/2 hidden -translate-y-1/2 text-xl font-bold text-accent md:block">
                  ›
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-rule" aria-hidden="true">
        <div
          key={active}
          className="gc-progress h-full rounded-full bg-accent"
          style={{ animationDuration: `${TICK_MS}ms`, animationPlayState: reduced ? 'paused' : 'running' }}
        />
      </div>
    </div>
  );
};
