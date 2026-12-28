import { useEffect, useState } from 'react';

/**
 * Trạng thái bộ lọc gắn với query của URL (chia sẻ link, bấm Quay lại vẫn giữ).
 * Ghi URL trễ 250ms vì Safari giới hạn số lần gọi replaceState khi gõ nhanh.
 */
export function useUrlState<T>(parse: (search: string) => T, build: (value: T) => string): [T, (next: T) => void] {
  const [value, setValue] = useState<T>(() => parse(typeof window === 'undefined' ? '' : window.location.search));

  useEffect(() => {
    const path = window.location.pathname;
    const id = window.setTimeout(() => {
      const query = build(value);
      if (window.location.pathname === path && window.location.search !== query) window.history.replaceState(null, '', path + query);
    }, 250);
    return () => window.clearTimeout(id);
  }, [value, build]);

  useEffect(() => {
    const sync = () => setValue(parse(window.location.search));
    window.addEventListener('popstate', sync);
    window.addEventListener('ta:navigate', sync); // sự kiện của lib/router.ts
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('ta:navigate', sync);
    };
  }, [parse]);

  return [value, setValue];
}
