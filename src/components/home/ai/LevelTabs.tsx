import React, { useRef } from 'react';
import type { AiLevelFilter } from '../../../data/ai/types';
import { LEVEL_FILTERS } from '../../../lib/aiCatalog';

const LABEL: Readonly<Record<AiLevelFilter, string>> = {
  'Tất cả': 'Tất cả',
  THCS: 'THCS (lớp 6–9)',
  THPT: 'THPT (lớp 10–12)',
  'Sinh viên': 'Sinh viên',
};

interface Props {
  value: AiLevelFilter;
  onChange: (v: AiLevelFilter) => void;
}

/** Tab theo mẫu ARIA: mũi tên trái/phải đổi tab, chỉ tab đang chọn nằm trong thứ tự Tab. */
export const LevelTabs: React.FC<Props> = ({ value, onChange }) => {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = LEVEL_FILTERS.length;
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % n;
    else if (e.key === 'ArrowLeft') next = (i - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    if (next < 0) return;
    e.preventDefault();
    const target = LEVEL_FILTERS[next];
    if (target) onChange(target);
    refs.current[next]?.focus();
  };
  return (
    <div role="tablist" aria-label="Chọn cấp học" className="mb-6 flex gap-2 overflow-x-auto pb-1">
      {LEVEL_FILTERS.map((f, i) => {
        const selected = f === value;
        return (
          <button
            key={f}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`ai-tab-${i}`}
            aria-selected={selected}
            aria-controls="ai-panel"
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(f)}
            onKeyDown={(e) => onKey(e, i)}
            className={`min-h-11 shrink-0 whitespace-nowrap rounded-full border px-4 font-semibold cursor-pointer ${
              selected ? 'border-ink bg-ink text-paper' : 'border-rule bg-card text-ink hover:bg-paper-sunken'
            }`}
          >
            {LABEL[f]}
          </button>
        );
      })}
    </div>
  );
};
