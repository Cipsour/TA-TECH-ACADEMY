import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

/** Nút chép nội dung vào clipboard; lỗi (không có quyền) thì im lặng, không làm hỏng trang. */
export const CopyButton: React.FC<{ text: string; label: string; doneLabel?: string }> = ({ text, label, doneLabel = 'Đã chép' }) => {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      window.setTimeout(() => setDone(false), 2000);
    } catch {
      setDone(false);
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-rule bg-card px-4 font-semibold text-accent-ink hover:bg-paper-sunken cursor-pointer"
    >
      {done ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
      <span aria-live="polite">{done ? doneLabel : label}</span>
    </button>
  );
};
