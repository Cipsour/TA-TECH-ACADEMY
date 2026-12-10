import React from 'react';

interface PendingValueProps {
  /** Tên trường còn thiếu, chỉ hiện khi dev */
  field: string;
  /** Câu hiện trên production. Bỏ trống → không hiện gì. */
  fallback?: string;
}

/** Dev: nhãn đỏ [CẦN XÁC NHẬN]. Production: câu dự phòng trung thực hoặc ẩn. */
export const PendingValue: React.FC<PendingValueProps> = ({ field, fallback }) => {
  if (import.meta.env.DEV) {
    return (
      <span className="inline-block rounded bg-rose-950 border border-rose-700 px-1.5 py-0.5 text-[11px] font-bold text-rose-300">
        [CẦN XÁC NHẬN: {field}]
      </span>
    );
  }
  return fallback ? <span>{fallback}</span> : null;
};
