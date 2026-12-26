import type React from 'react';

/** Nền giấy kẻ ô nhẹ (chỉ trang trí), dùng cho hero. */
export const GRID_PAPER_STYLE: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(var(--color-rule) 1px, transparent 1px), linear-gradient(90deg, var(--color-rule) 1px, transparent 1px)',
  backgroundSize: '28px 28px',
};
