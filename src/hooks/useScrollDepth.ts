import { useEffect } from 'react';
import { track } from '../lib/analytics';

/** Gửi scroll_depth đúng 1 lần cho mỗi mốc 50% và 90% của trang. */
export function useScrollDepth(page: string): void {
  useEffect(() => {
    const sent = new Set<number>();
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      if (total <= 0) return;
      const pct = (window.scrollY / total) * 100;
      for (const mark of [50, 90]) {
        if (pct >= mark && !sent.has(mark)) {
          sent.add(mark);
          track('scroll_depth', { page, percent: mark });
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [page]);
}
