import React from 'react';

interface PendingValueProps {
  /** Tên trường còn thiếu, chỉ hiện khi dev */
  field: string;
  /** Câu hiện trên production. Bỏ trống → không hiện gì. */
  fallback?: string;
}

/** Dev: nhãn đỏ [CẦN XÁC NHẬN]. Production: câu dự phòng trung thực hoặc ẩn. */
export const PendingValue: React.FC<PendingValueProps> = ({ field, fallback }) => {
  if (import.meta.env?.DEV === true) {
    return (
      <span className="inline-block rounded bg-warn-soft border border-warn px-1.5 py-0.5 text-sm font-bold text-warn">
        [CẦN XÁC NHẬN: {field}]
      </span>
    );
  }
  return fallback ? <span>{fallback}</span> : null;
};
