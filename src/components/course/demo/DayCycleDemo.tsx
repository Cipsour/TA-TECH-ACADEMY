import React, { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../anim/hooks';

/** Độ tối 0–0.75 theo giờ trong game (0–23). Ban ngày = 0, nửa đêm = 0.75. */
export function darkness(hour: number): number {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 8 && h < 17) return 0;
  if (h >= 6 && h < 8) return 0.35;
  if (h >= 17 && h < 19) return 0.4;
  if (h >= 19 && h < 21) return 0.6;
  return 0.75;
}

/** Vị trí mặt trời trên cung 6h–18h: x theo tuyến tính, y theo hình sin. Ngoài giờ đó → ẩn. */
export function sunPosition(hour: number): { x: number; y: number } | null {
  if (hour < 6 || hour > 18) return null;
  const t = (hour - 6) / 12;
  return { x: 8 + t * 84, y: 78 - Math.sin(t * Math.PI) * 62 };
}

const fmt = (hour: number) => `${String(hour).padStart(2, '0')}:00`;

/** Vòng ngày: kéo thanh trượt hoặc bấm "Chạy ngày" để thấy trời tối dần, như tween CanvasModulate. */
export const DayCycleDemo: React.FC = () => {
  const reduced = usePrefersReducedMotion();
  const [hour, setHour] = useState(8);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running || reduced) return;
    const id = window.setInterval(() => setHour((h) => (h + 1) % 24), 700);
    return () => window.clearInterval(id);
  }, [running, reduced]);

  const dark = darkness(hour);
  const sun = sunPosition(hour);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
      <div>
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[14px] border border-rule bg-gradient-to-b from-[#bfe3f0] to-[#eaf6e4]" aria-hidden="true">
          <div className="absolute inset-0 bg-[#0b1a3a] transition-opacity duration-700 ease-in-out" style={{ opacity: dark }} />
          {sun && (
            <div
              className="absolute h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f6c343] shadow-[0_0_24px_#f6c343] transition-[left,top] duration-700 ease-in-out"
              style={{ left: `${sun.x}%`, top: `${sun.y}%` }}
            />
          )}
          {dark > 0.5 && <div className="absolute right-[12%] top-[16%] h-8 w-8 rounded-full bg-[#eef2ff] shadow-[inset_-6px_-2px_0_#c9d3f0]" />}
          <div className="absolute bottom-0 left-0 right-0 h-[22%] bg-[#6fae6a]" />
          <div className="absolute bottom-[18%] left-[12%] h-[30%] w-[18%] rounded-t-md bg-[#8d6e4d]" />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-semibold text-ink">
            <span>Giờ trong game: <span className="meta">{fmt(hour)}</span></span>
            <input
              type="range"
              min={0}
              max={23}
              value={hour}
              onChange={(e) => setHour(Number(e.target.value))}
              className="h-11 w-full accent-[var(--color-accent)]"
            />
          </label>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            disabled={reduced}
            className="min-h-11 rounded-[10px] border border-control px-4 text-sm font-semibold text-ink hover:bg-accent-soft disabled:opacity-50"
          >
            {running ? 'Dừng ngày' : 'Chạy ngày'}
          </button>
        </div>
      </div>

      <div className="rounded-[14px] border border-rule bg-card p-5">
        <p className="meta">Code tương ứng (buổi 11–12)</p>
        <pre className="mt-3 overflow-x-auto rounded-[10px] bg-paper-sunken p-4 font-mono text-sm leading-relaxed text-ink">
          <code>{`# chuyển sang đêm trong 2 giây
var tween = create_tween()
tween.tween_property($CanvasModulate, "color", Color(0.3, 0.3, 0.5), 2.0)`}</code>
        </pre>
        <p className="mt-4 text-ink-soft">
          Một cảnh giấc mơ chỉ xuất hiện đúng ngày: con viết một điều kiện theo số ngày, và tween làm trời đổi màu từ từ thay vì
          bật tắt đột ngột.
        </p>
      </div>
    </div>
  );
};
