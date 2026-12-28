import React from 'react';
import { MessageCircle } from 'lucide-react';
import { openZalo, ZALO_PHONE_DISPLAY } from '../../lib/zalo';
import { buttonClass, type Variant } from './Button';

interface ZaloButtonProps {
  /** Vị trí nút, gửi kèm event zalo_click */
  location: 'hero' | 'faq' | 'cta-bottom' | 'sticky' | 'case-hero' | 'case-bottom';
  label?: string;
  variant?: 'zalo' | 'zaloOutline';
  /** Hiện số điện thoại dạng chữ cạnh nút (link Zalo có thể không mở trên một số máy) */
  showPhone?: boolean;
  full?: boolean;
}

export const ZaloButton: React.FC<ZaloButtonProps> = ({ location, label = 'Đăng ký học thử miễn phí qua Zalo', variant = 'zalo', showPhone = true, full = false }) => (
  <div className={`flex flex-col gap-2 ${full ? '' : 'items-start'}`}>
    <button
      type="button"
      onClick={() => openZalo(location, { intent: 'booking', course: 'Lập trình game 2D' })}
      className={buttonClass(variant as Variant, 'lg', full)}
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" /> {label}
    </button>
    {showPhone && (
      <p className="text-base text-ink-muted">
        Hoặc gọi/nhắn Zalo: <a className="font-bold text-ink underline underline-offset-4" href="tel:0901315275">{ZALO_PHONE_DISPLAY}</a>
      </p>
    )}
  </div>
);
