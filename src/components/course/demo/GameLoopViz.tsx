import React, { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../anim/hooks';

interface LoopStep {
  label: string;
  code: string;
  note: string;
}

export const LOOP_STEPS: readonly LoopStep[] = [
  {
    label: 'Đọc phím',
    code: 'var dir = Input.get_vector("left", "right", "up", "down")',
    note: 'Game hỏi: lúc này con đang bấm gì?',
  },
  {
    label: 'Tính chuyển động',
    code: 'func _physics_process(delta):\n\tvelocity = dir * speed',
    note: 'Hàm này chạy đều đặn, mặc định 60 lần mỗi giây.',
  },
  {
    label: 'Di chuyển, va tường',
    code: 'move_and_slide()',
    note: 'Nhân vật đi tới, và dừng khi chạm CollisionShape2D (tường, giường, bàn).',
  },
  {
    label: 'Vẽ khung hình',
    code: '# Godot vẽ lại màn hình',
    note: 'Lặp lại từ đầu. Mắt con thấy chuyển động mượt vì vòng này chạy liên tục.',
  },
];

const TICK_MS = 2400;

/** Vòng lặp game: 4 bước chạy tuần tự, bấm từng bước để xem code tương ứng. */
export const GameLoopViz: React.FC = () => {
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [loops, setLoops] = useState(0);

  useEffect(() => {
    if (reduced || paused) return;
    const id = window.setInterval(() => {
      setIndex((i) => {
        const next = (i + 1) % LOOP_STEPS.length;
        if (next === 0) setLoops((n) => n + 1);
        return next;
      });
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [reduced, paused]);

  const step = LOOP_STEPS[index];

  return (
    <div>
      <ol className="grid grid-cols-2 gap-2 md:grid-cols-4" aria-label="Bốn bước của một khung hình">
        {LOOP_STEPS.map((s, i) => (
          <li key={s.label}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-current={i === index ? 'step' : undefined}
              className={`flex min-h-14 w-full items-center gap-2 rounded-[12px] border px-3 py-2 text-left text-sm font-semibold transition-colors ${
                i === index ? 'border-accent bg-accent text-on-accent' : 'border-control bg-card text-ink hover:bg-accent-soft'
              }`}
            >
              <span className="meta !text-inherit opacity-80">{i + 1}</span>
              {s.label}
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-rule" aria-hidden="true">
        <div
          key={`${loops}-${index}-${paused}`}
          className="gc-progress h-full rounded-full bg-accent"
          style={{ animationDuration: `${TICK_MS}ms`, animationPlayState: paused || reduced ? 'paused' : 'running' }}
        />
      </div>

      <div className="mt-4 rounded-[14px] border border-rule bg-card p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="meta">Khung hình đã chạy: {loops}</p>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            disabled={reduced}
            className="min-h-11 rounded-[10px] border border-control px-4 text-sm font-semibold text-ink hover:bg-accent-soft disabled:opacity-50"
          >
            {paused ? 'Chạy tiếp' : 'Tạm dừng'}
          </button>
        </div>
        <pre className="mt-3 overflow-x-auto rounded-[10px] bg-paper-sunken p-4 font-mono text-sm leading-relaxed text-ink" aria-live="polite">
          <code>{step.code}</code>
        </pre>
        <p className="mt-3 text-ink-soft">{step.note}</p>
      </div>
    </div>
  );
};
