import React, { useEffect, useState } from 'react';
import { ZALO_TOAST_EVENT } from '../lib/zalo';

interface ToastDetail {
  copied: boolean;
  text: string;
}

/** Nhắc người dùng dán tin nhắn soạn sẵn vào ô chat Zalo. */
export const ZaloToast: React.FC = () => {
  const [detail, setDetail] = useState<ToastDetail | null>(null);

  useEffect(() => {
    let timer: number | undefined;
    const onCopied = (e: Event) => {
      const d = (e as CustomEvent<ToastDetail>).detail;
      setDetail(d);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setDetail(null), 9000);
    };
    window.addEventListener(ZALO_TOAST_EVENT, onCopied);
    return () => {
      window.removeEventListener(ZALO_TOAST_EVENT, onCopied);
      window.clearTimeout(timer);
    };
  }, []);

  if (!detail) return null;

  return (
    <div role="status" aria-live="polite" className="fixed inset-x-3 bottom-24 z-[70] mx-auto max-w-md rounded-2xl border-2 border-zalo-500 bg-white p-4 text-base text-ink shadow-2xl sm:bottom-6">
      {detail.copied ? (
        <p className="font-semibold">
          Đã sao chép tin nhắn. Trong Zalo, <span className="text-zalo-600">giữ ô chat → bấm "Dán"</span> rồi gửi.
        </p>
      ) : (
        <p className="font-semibold">Không sao chép được. Anh/chị gửi nội dung này cho thầy:</p>
      )}
      <pre className="mt-2 max-h-28 overflow-auto whitespace-pre-wrap rounded-lg bg-surface-muted p-2 text-sm text-ink-soft font-sans">{detail.text}</pre>
      <button type="button" onClick={() => setDetail(null)} className="mt-2 min-h-11 font-bold text-brand-700 underline cursor-pointer">
        Đóng
      </button>
    </div>
  );
};
