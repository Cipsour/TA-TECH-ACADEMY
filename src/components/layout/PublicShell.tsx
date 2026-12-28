import React from 'react';
import type { Route } from '../../lib/router';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

/** Khung mọi trang công khai. Máy chủ (server/seo.ts) dựng đúng khung này thành HTML tĩnh. */
export const PublicShell: React.FC<{ page: Route['page']; children: React.ReactNode }> = ({ page, children }) => (
  <>
    <a href="#noi-dung" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-lg focus:bg-card focus:text-ink focus:px-4 focus:py-2 focus:font-bold">
      Bỏ qua tới nội dung
    </a>
    <SiteHeader page={page} />
    <main id="noi-dung" className={page === 'home' ? '' : 'min-h-[70vh]'}>{children}</main>
    <SiteFooter />
  </>
);
