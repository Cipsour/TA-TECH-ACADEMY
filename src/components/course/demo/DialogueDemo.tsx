import React, { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../anim/hooks';

export const DIALOGUE_LINES: readonly { speaker: string; text: string }[] = [
  { speaker: 'Fish', text: 'Hôm nay trời nắng quá. Con đi đâu đấy?' },
  { speaker: 'Con', text: 'Con đi tìm chìa khóa.' },
  { speaker: 'Fish', text: 'Chìa khóa nằm dưới giường đó. Nhớ mang theo nước nhé!' },
];

/** Số ký tự đã hiện sau `elapsed` mili-giây, tốc độ `cps` ký tự/giây. Hàm thuần để test. */
export function visibleChars(text: string, elapsedMs: number, cps = 40): number {
  return Math.min(text.length, Math.floor((elapsedMs / 1000) * cps));
}

/** Tốc độ hiện chữ: 40 ký tự mỗi giây. */
const TYPE_CPS = 40;

/** Hộp thoại: chữ hiện từ từ, bấm hoặc Space để sang câu tiếp theo, như code ở buổi 5–8. */
export const DialogueDemo: React.FC = () => {
  const reduced = usePrefersReducedMotion();
  const [line, setLine] = useState(0);
  const [shown, setShown] = useState(0);
  const current = DIALOGUE_LINES[line];
  const done = shown >= current.text.length;

  useEffect(() => {
    if (reduced) {
      setShown(current.text.length);
      return;
    }
    setShown(0);
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const n = visibleChars(current.text, now - start, TYPE_CPS);
      setShown(n);
      if (n < current.text.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [line, current.text, reduced]);

  const advance = () => {
    if (!done) {
      setShown(current.text.length);
      return;
    }
    setLine((l) => (l + 1) % DIALOGUE_LINES.length);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      advance();
    }
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
      <div
        role="button"
        tabIndex={0}
        aria-label="Hộp thoại. Bấm hoặc nhấn Space để xem câu tiếp theo."
        onClick={advance}
        onKeyDown={onKeyDown}
        className="cursor-pointer rounded-[14px] border-2 border-ink bg-card p-5 shadow-sm"
      >
        <p className="meta">{current.speaker}</p>
        <p className="mt-2 min-h-[4.5rem] text-xl leading-relaxed text-ink" aria-live="polite">
          {current.text.slice(0, shown)}
          {!done && <span className="gc-caret" aria-hidden="true">▍</span>}
        </p>
        <div className="mt-4 flex items-center justify-between">
          <div className="flex gap-1.5" aria-hidden="true">
            {DIALOGUE_LINES.map((_, i) => (
              <span key={i} className={`h-2 w-6 rounded-full ${i === line ? 'bg-accent' : 'bg-rule'}`} />
            ))}
          </div>
          <span className="text-sm font-semibold text-accent-ink">{done ? 'Space / bấm để tiếp ▸' : 'Bấm để hiện hết'}</span>
        </div>
      </div>

      <div className="rounded-[14px] border border-rule bg-card p-5">
        <p className="meta">Code tương ứng (buổi 6)</p>
        <pre className="mt-3 overflow-x-auto rounded-[10px] bg-paper-sunken p-4 font-mono text-sm leading-relaxed text-ink">
          <code>{`var lines = [
\t"Hôm nay trời nắng quá...",
\t"Con đi tìm chìa khóa.",
\t"Chìa khóa nằm dưới giường...",
]
var i = 0
# khi bấm Space:
i += 1  # sang câu kế tiếp`}</code>
        </pre>
        <p className="mt-4 text-ink-soft">
          Mỗi câu thoại là một phần tử trong mảng. Con thêm câu mới bằng cách gõ thêm một dòng, không cần sửa logic.
        </p>
      </div>
    </div>
  );
};
