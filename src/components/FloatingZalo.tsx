import React, { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { openZalo } from '../lib/zalo';
import { FLOATING_ZALO_LABEL } from '../content/copy';

interface FloatingZaloProps {
  hidden: boolean;
  /** Giá trị location gửi kèm event zalo_click */
  location?: string;
}

/** Nút Zalo nổi – chỉ hiện trên mobile (< md), ẩn khi đang làm test/mở form. */
export const FloatingZalo: React.FC<FloatingZaloProps> = ({ hidden, location = 'floating' }) => {
  // Không đè lên CTA của Hero: chỉ hiện khi đã cuộn qua màn hình đầu.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (hidden || !scrolled) return null;
  return (
    <button
      type="button"
      onClick={() => openZalo(location, { intent: 'ask' })}
      className="md:hidden fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-zalo-500 px-5 min-h-14 text-base font-bold text-white shadow-xl shadow-black/30 active:scale-95 cursor-pointer"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
      aria-label={FLOATING_ZALO_LABEL}
    >
      <MessageCircle className="h-5 w-5" />
      <span>{FLOATING_ZALO_LABEL}</span>
    </button>
  );
};
