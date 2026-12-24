import React from 'react';

/** Dãy số hiển thị dạng ô; ô cuối là dấu hỏi. */
export const NumberSequence: React.FC<{ numbers: number[] }> = ({ numbers }) => (
  <div role="img" aria-label={`Dãy số: ${numbers.join(', ')}, ?`} className="flex flex-wrap items-center justify-center gap-2">
    {numbers.map((n, i) => (
      <span key={i} className="min-w-12 rounded-xl bg-brand-100 px-3 py-2 text-center text-xl font-extrabold text-brand-900">
        {n}
      </span>
    ))}
    <span className="min-w-12 rounded-xl border-2 border-dashed border-accent px-3 py-2 text-center text-xl font-extrabold text-accent">?</span>
  </div>
);
