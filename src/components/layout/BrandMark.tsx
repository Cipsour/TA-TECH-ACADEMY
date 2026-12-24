import React from 'react';

/** Logo chữ "TA" – thay bằng file logo chính thức khi có. */
export const BrandMark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    aria-hidden="true"
    className={`inline-flex w-9 h-9 items-center justify-center rounded-[10px] bg-accent text-on-accent font-display text-[15px] font-semibold tracking-tight ${className}`}
  >
    TA
  </span>
);
