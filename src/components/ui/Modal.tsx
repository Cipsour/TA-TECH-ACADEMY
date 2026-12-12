import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Ẩn tiêu đề bằng mắt nhưng vẫn đọc được bằng trình đọc màn hình */
  hideTitle?: boolean;
  children: React.ReactNode;
  size?: 'md' | 'lg';
}

/**
 * Hộp thoại dùng chung: mobile là bottom sheet, desktop ở giữa màn hình.
 * Esc để đóng, khóa cuộn nền, focus vào hộp thoại khi mở và trả focus khi đóng.
 */
export const Modal: React.FC<ModalProps> = ({ open, onClose, title, hideTitle = false, children, size = 'md' }) => {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-[#0f1b2d]/60 sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative w-full ${size === 'lg' ? 'sm:max-w-2xl' : 'sm:max-w-lg'} max-h-[92vh] overflow-y-auto rounded-t-[20px] sm:rounded-[20px] bg-card p-5 sm:p-7 text-ink shadow-2xl border border-rule outline-none`}
        style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <h2 id={titleId} className={hideTitle ? 'sr-only' : 'text-xl sm:text-2xl font-extrabold leading-snug'}>
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="ml-auto shrink-0 w-11 h-11 rounded-full bg-surface-muted hover:bg-line flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
