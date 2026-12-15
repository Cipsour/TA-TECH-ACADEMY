import { useEffect, useState } from 'react';

export type Route = { page: 'home' } | { page: 'docs' } | { page: 'doc'; slug: string };

const SLUG_RE = /^[a-z0-9-]{1,80}$/;

/** Hash → route. Hash lạ hoặc slug sai định dạng → về trang chủ (không ném lỗi). */
export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] !== 'tai-lieu') return { page: 'home' };
  if (parts.length === 1) return { page: 'docs' };
  if (parts.length === 2 && SLUG_RE.test(parts[1])) return { page: 'doc', slug: parts[1] };
  return { page: 'docs' };
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
