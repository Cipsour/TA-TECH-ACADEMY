import React, { useEffect, useState } from 'react';
import { Menu, X, MessageCircle } from 'lucide-react';
import { useSiteActions, scrollToId } from '../../context/SiteActions';
import { openZalo } from '../../lib/zalo';
import { useTheme } from '../../hooks/useTheme';
import { buttonClass } from '../ui/Button';
import { ThemeToggle } from '../ui/ThemeToggle';
import { BrandMark } from './BrandMark';

export const NAV_ITEMS = [
  { id: 'khoa-hoc', label: 'Khóa học' },
  { id: 'lich-khai-giang', label: 'Lịch khai giảng' },
  { id: 'lo-trinh', label: 'Lộ trình' },
  { id: 've-thay', label: 'Về thầy' },
  { id: 'hoi-dap', label: 'Hỏi đáp' },
] as const;

/** Địa chỉ LMS (lớp học online). Chỉ bật nút Đăng nhập khi LMS đã chạy thật: đặt VITE_LMS_URL lúc build. */
const LMS_URL = (import.meta.env.VITE_LMS_URL as string | undefined)?.replace(/\/$/, '') ?? '';
const LMS_LOGIN = LMS_URL ? `${LMS_URL}/login?next=/dashboard` : '';

type NavId = (typeof NAV_ITEMS)[number]['id'];

/** Mục menu của section đang nằm giữa màn hình. */
function useActiveSection(ids: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [ids]);
  return active;
}

const NAV_IDS: readonly NavId[] = NAV_ITEMS.map((n) => n.id);

export const SiteHeader: React.FC = () => {
  const { startTest } = useSiteActions();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const active = useActiveSection(NAV_IDS);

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
    <header className="sticky top-0 z-50 border-b border-rule bg-paper/90 backdrop-blur-md">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 h-16 flex items-center gap-3">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2.5 shrink-0 min-h-12"
          aria-label="TA Tech Academy – về đầu trang"
        >
          <BrandMark />
          <span className="font-semibold text-ink text-[17px]">
            TA Tech<span className="hidden min-[400px]:inline"> Academy</span>
          </span>
        </a>

        <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-1 ml-auto">
          {NAV_ITEMS.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              aria-current={active === n.id ? 'location' : undefined}
              onClick={(e) => {
                e.preventDefault();
                go(n.id);
              }}
              className={`relative whitespace-nowrap px-3 py-2 text-[15px] font-medium transition-colors ${
                active === n.id ? 'text-ink after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded after:bg-accent' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto lg:ml-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => startTest('header')}
            className={`${buttonClass('primary', 'md')} whitespace-nowrap !min-h-11 !px-4 text-[15px]`}
          >
            <span className="sm:hidden">Làm test</span>
            <span className="hidden sm:inline">Cho con làm test</span>
          </button>
          {LMS_LOGIN && (
            <a href={LMS_LOGIN} className={`${buttonClass('outline', 'md')} hidden whitespace-nowrap !min-h-11 !px-4 text-[15px] lg:inline-flex`}>
              Đăng nhập
            </a>
          )}
          <ThemeToggle theme={theme} onToggle={toggle} className="hidden lg:inline-flex" />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Đóng menu' : 'Mở menu'}
            className="lg:hidden w-12 h-12 rounded-full border border-rule text-ink flex items-center justify-center cursor-pointer"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Menu" className="lg:hidden border-t border-rule bg-paper max-h-[calc(100dvh-4rem)] overflow-y-auto">
          <ul className="mx-auto max-w-[1160px] px-4 sm:px-6 py-2">
            {NAV_ITEMS.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(n.id);
                  }}
                  className="flex min-h-14 items-center justify-between text-xl font-display font-semibold text-ink border-b border-rule"
                >
                  {n.label}
                  <span aria-hidden="true" className="text-accent-ink">→</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="mx-auto max-w-[1160px] px-4 sm:px-6 pb-5 pt-2 grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                startTest('mobile_menu');
              }}
              className={buttonClass('primary', 'md', true)}
            >
              Cho con làm test 3 phút
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openZalo('mobile_menu', { intent: 'ask' });
              }}
              className={buttonClass('zalo', 'md', true)}
            >
              <MessageCircle className="w-5 h-5" /> Hỏi qua Zalo
            </button>
            {LMS_LOGIN && (
              <a href={LMS_LOGIN} className={`${buttonClass('outline', 'md', true)} sm:col-span-2`}>
                Đăng nhập vào lớp học
              </a>
            )}
            <ThemeToggle theme={theme} onToggle={toggle} withLabel className="sm:col-span-2 justify-self-start" />
          </div>
        </nav>
      )}
    </header>
  );
};
