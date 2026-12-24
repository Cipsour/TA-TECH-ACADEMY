import React, { useEffect, useState } from 'react';
import { LogIn, Menu, X, MessageCircle } from 'lucide-react';
import { useSiteActions, scrollToId } from '../../context/SiteActions';
import { PATHS, type Route } from '../../lib/router';
import { openZalo } from '../../lib/zalo';
import { useTheme } from '../../hooks/useTheme';
import { buttonClass } from '../ui/Button';
import { Link } from '../ui/Link';
import { ThemeToggle } from '../ui/ThemeToggle';
import { BrandMark } from './BrandMark';

type NavItem = { label: string } & ({ section: string } | { href: string; pages: readonly Route['page'][] });

/** `section`: khối trên trang chủ; `href`: trang riêng. */
export const NAV_ITEMS: readonly NavItem[] = [
  { section: 'khoa-hoc', label: 'Khóa học' },
  { section: 'lich-khai-giang', label: 'Lịch khai giảng' },
  { href: PATHS.tracks, pages: ['tracks', 'track'], label: 'Lộ trình' },
  { href: PATHS.docs, pages: ['docs', 'doc'], label: 'Tài liệu miễn phí' },
  { href: PATHS.practice, pages: ['practice', 'practice-lesson'], label: 'Học thử' },
  { href: PATHS.learnOnline, pages: ['learn-online'], label: 'Học online' },
];
const SECTION_IDS: readonly string[] = NAV_ITEMS.flatMap((n) => ('section' in n ? [n.section] : []));

/** Mục menu của section đang nằm giữa màn hình (chỉ ở trang chủ). */
function useActiveSection(enabled: boolean): string | null {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    setActive(null);
    if (!enabled || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
          else setActive((prev) => (prev === e.target.id ? null : prev));
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [enabled]);
  return active;
}

export const SiteHeader: React.FC<{ page?: Route['page'] }> = ({ page = 'home' }) => {
  const { startTest } = useSiteActions();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const isHome = page === 'home';
  const activeSection = useActiveSection(isHome);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  /** Trang chủ: cuộn mượt tới section. Trang con: chuyển về "/#section". */
  const linkProps = (n: NavItem) => {
    if (!('section' in n)) {
      const current = n.pages.includes(page);
      return { href: n.href, current, 'aria-current': current ? ('page' as const) : undefined, onClick: () => setOpen(false) };
    }
    if (!isHome) return { href: `/#${n.section}`, current: false, onClick: () => setOpen(false) };
    const current = activeSection === n.section;
    return {
      href: `#${n.section}`,
      current,
      'aria-current': current ? ('location' as const) : undefined,
      onClick: (e: React.MouseEvent) => {
        e.preventDefault();
        setOpen(false);
        // Chờ menu mobile đóng xong (layout ổn định) rồi mới cuộn, tránh lệch vị trí.
        requestAnimationFrame(() => requestAnimationFrame(() => scrollToId(n.section)));
      },
    };
  };

  return (
    <header className="sticky top-0 z-50 border-b border-rule bg-paper/90 backdrop-blur-md no-print">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 h-16 flex items-center gap-3">
        <Link
          href={PATHS.home}
          onClick={(e) => {
            setOpen(false);
            if (!isHome) return;
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2.5 shrink-0 min-h-12"
          aria-label={isHome ? 'TA Tech Academy – về đầu trang' : 'TA Tech Academy – về trang chủ'}
        >
          <BrandMark />
          <span className="hidden min-[430px]:inline font-semibold text-ink text-[17px]">
            TA Tech<span className="hidden sm:inline lg:hidden xl:inline"> Academy</span>
          </span>
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center ml-auto">
          {NAV_ITEMS.map((n) => {
            const { current, ...props } = linkProps(n);
            return (
              <Link
                key={n.label}
                {...props}
                className={`relative inline-flex min-h-11 items-center whitespace-nowrap px-2.5 text-base font-medium transition-colors ${
                  current ? 'text-ink after:absolute after:inset-x-2.5 after:bottom-1 after:h-0.5 after:rounded after:bg-accent' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto lg:ml-2 flex items-center gap-2">
          <Link
            href={PATHS.student}
            aria-label="Khu học viên"
            title="Khu học viên"
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-[10px] border border-control px-2.5 text-base font-semibold text-ink hover:bg-accent-soft whitespace-nowrap"
          >
            <LogIn className="hidden min-[400px]:inline w-5 h-5" aria-hidden="true" />
            <span className="lg:hidden xl:inline">Khu học viên</span>
          </Link>
          <button type="button" onClick={() => startTest('header')} className={`${buttonClass('primary', 'md')} whitespace-nowrap !min-h-11 !px-3.5`}>
            Làm test
          </button>
          <ThemeToggle theme={theme} onToggle={toggle} className="hidden lg:inline-flex" />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Đóng menu' : 'Mở menu'}
            className="lg:hidden w-11 h-11 rounded-full border border-rule text-ink flex items-center justify-center cursor-pointer"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Menu" className="lg:hidden border-t border-rule bg-paper max-h-[calc(100dvh-4rem)] overflow-y-auto">
          <ul className="mx-auto max-w-[1160px] px-4 sm:px-6 py-2">
            {[...NAV_ITEMS.map((n) => ({ label: n.label, ...linkProps(n) })), { label: 'Khu học viên', href: PATHS.student, current: false, onClick: () => setOpen(false) }].map(
              ({ label, current, ...props }) => (
                <li key={label}>
                  <Link {...props} className={`flex min-h-14 items-center justify-between text-xl font-display font-semibold border-b border-rule ${current ? 'text-accent-ink' : 'text-ink'}`}>
                    {label}
                    <span aria-hidden="true" className="text-accent-ink">→</span>
                  </Link>
                </li>
              ),
            )}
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
              Cho con làm test 4 phút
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
            <ThemeToggle theme={theme} onToggle={toggle} withLabel className="sm:col-span-2 justify-self-start px-4" />
          </div>
        </nav>
      )}
    </header>
  );
};
