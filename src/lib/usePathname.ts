import { useEffect, useState } from 'react';

const NAV_EVENT = 'ta:navigate';

export function normalizePath(p: string): string {
  const clean = p.split(/[?#]/)[0] || '/';
  return clean.length > 1 ? clean.replace(/\/+$/, '') : clean;
}

/** Đổi URL không tải lại trang (History API). */
export function navigate(to: string): void {
  if (typeof window === 'undefined') return;
  if (normalizePath(to) === normalizePath(window.location.pathname) && !to.includes('#')) {
    window.scrollTo({ top: 0 });
    return;
  }
  window.history.pushState({}, '', to);
  window.dispatchEvent(new Event(NAV_EVENT));
  window.scrollTo({ top: 0 });
}

/** Đường dẫn hiện tại, cập nhật khi navigate() hoặc bấm Back/Forward. */
export function usePathname(): string {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));
  useEffect(() => {
    const sync = () => setPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', sync);
    window.addEventListener(NAV_EVENT, sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener(NAV_EVENT, sync);
    };
  }, []);
  return path;
}
