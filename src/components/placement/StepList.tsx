import React from 'react';

/** Danh sách các bước của thuật toán, hiển thị dạng thẻ đánh số. */
export const StepList: React.FC<{ steps: string[] }> = ({ steps }) => (
  <ol className="space-y-2" aria-label="Các bước thuật toán">
    {steps.map((s, i) => (
      <li key={i} className="rounded-xl border-2 border-line bg-card px-4 py-2.5 text-base font-semibold">
        {s}
      </li>
    ))}
  </ol>
);
