import React, { useEffect, useState } from 'react';
import { Menu, X, MessageCircle, GraduationCap } from 'lucide-react';
import { useSiteActions, scrollToId } from '../../context/SiteActions';
import { earliestUpcoming, formatShortDate } from '../../data/offerings';
import { openZalo } from '../../lib/zalo';
import { buttonClass } from '../ui/Button';

export const NAV_ITEMS = [
  { id: 'khoa-hoc', label: 'Khóa học & học phí' },
  { id: 'cach-dang-ky', label: 'Cách đăng ký' },
  { id: 'lo-trinh', label: 'Lộ trình' },
  { id: 've-thay', label: 'Về thầy' },
  { id: 'hoi-dap', label: 'Hỏi đáp' },
] as const;

export const SiteHeader: React.FC = () => {
  const { startTest } = useSiteActions();
  const [open, setOpen] = useState(false);
  const next = earliestUpcoming();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    // Chờ menu mobile đóng xong (layout ổn định) rồi mới cuộn, tránh lệch vị trí.
    requestAnimationFrame(() => requestAnimationFrame(() => scrollToId(id)));
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-line">
      {next && (
        <div className="bg-brand-700 text-white text-sm">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 py-2 flex items-center justify-center gap-3 text-center">
            <span>
              Khai giảng <strong>{formatShortDate(next)}</strong> · Học thử miễn phí
            </span>
            <button type="button" onClick={() => go('khoa-hoc')} className="underline font-semibold whitespace-nowrap cursor-pointer">
              Xem lịch
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center gap-4">
        <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex items-center gap-2 shrink-0" aria-label="TA Tech Academy – về đầu trang">
          <span className="w-10 h-10 rounded-xl bg-brand-700 text-white flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </span>
          <span className="leading-tight">
            <span className="block font-extrabold text-ink">TA Tech Academy</span>
            <span className="block text-sm text-ink-muted">Tin học cùng thầy Tuấn Anh</span>
          </span>
        </a>

        <nav aria-label="Điều hướng chính" className="hidden xl:flex items-center gap-1 ml-4">
          {NAV_ITEMS.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              onClick={(e) => { e.preventDefault(); go(n.id); }}
              className="whitespace-nowrap px-3 py-2 rounded-lg text-[15px] font-semibold text-ink-soft hover:text-brand-700 hover:bg-brand-50"
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto hidden md:flex items-center gap-2">
          <button type="button" onClick={() => openZalo('header', { intent: 'ask' })} className={buttonClass('ghost', 'md')}>
            <MessageCircle className="w-5 h-5" /> Zalo
          </button>
          <button type="button" onClick={() => startTest('header')} className={`${buttonClass('primary', 'md')} whitespace-nowrap`}>
            Làm test 3 phút
          </button>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Đóng menu' : 'Mở menu'}
          className="ml-auto md:ml-2 xl:hidden w-12 h-12 rounded-xl border border-line flex items-center justify-center cursor-pointer"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Menu" className="xl:hidden border-t border-line bg-white">
          <ul className="mx-auto max-w-6xl px-4 py-3">
            {NAV_ITEMS.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={(e) => { e.preventDefault(); go(n.id); }}
                  className="block py-3.5 text-lg font-semibold text-ink border-b border-line"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mx-auto max-w-6xl px-4 pb-4 grid gap-2 md:hidden">
            <button type="button" onClick={() => { setOpen(false); startTest('mobile_menu'); }} className={buttonClass('primary', 'md', true)}>
              Làm test 3 phút
            </button>
            <button type="button" onClick={() => { setOpen(false); openZalo('mobile_menu', { intent: 'ask' }); }} className={buttonClass('zalo', 'md', true)}>
              <MessageCircle className="w-5 h-5" /> Hỏi qua Zalo
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};
