import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { ZALO_PHONE_DISPLAY } from '../../lib/zalo';
import { Link } from '../ui/Link';
import { ThemeToggle } from '../ui/ThemeToggle';
import { BrandMark } from './BrandMark';

/** Khung cho trang con (khóa học, case study): header gọn + footer liên hệ. */
export const PageShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme, toggle } = useTheme();
  return (
    <>
      <a href="#noi-dung" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-lg focus:bg-card focus:text-ink focus:px-4 focus:py-2 focus:font-bold">
        Bỏ qua tới nội dung
      </a>
      <header className="sticky top-0 z-50 border-b border-rule bg-paper/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6 h-16 flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2.5 min-h-12" aria-label="TA Tech Academy – về trang chủ">
            <BrandMark />
            <span className="font-semibold text-ink text-[17px] whitespace-nowrap">TA Tech<span className="hidden min-[400px]:inline"> Academy</span></span>
          </Link>
          <Link to="/" className="ml-auto inline-flex min-h-12 items-center gap-1.5 whitespace-nowrap px-2 font-semibold text-accent-ink hover:underline underline-offset-4">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Trang chủ
          </Link>
          <ThemeToggle theme={theme} onToggle={toggle} />
        </div>
      </header>
      <main id="noi-dung">{children}</main>
      <footer className="border-t border-rule bg-paper text-ink-muted">
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6 py-8 pb-28 md:pb-8 flex flex-col gap-1 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} TA Tech Academy</span>
          <span>
            Zalo / Gọi: <a className="font-semibold text-ink" href="tel:0901315275">{ZALO_PHONE_DISPLAY}</a>
          </span>
        </div>
      </footer>
    </>
  );
};

/** Nền giấy kẻ ô nhẹ (chỉ trang trí), dùng cho hero. */
export const GRID_PAPER_STYLE: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(var(--color-rule) 1px, transparent 1px), linear-gradient(90deg, var(--color-rule) 1px, transparent 1px)',
  backgroundSize: '28px 28px',
};
