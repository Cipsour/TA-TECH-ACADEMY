import { useEffect } from 'react';
import { SITE_URL, type PageMeta } from './meta';

/** Trang đầu tiên giữ nguyên focus của trình duyệt; chỉ dời focus khi người dùng chuyển trang trong app. */
let navigated = false;
if (typeof window !== 'undefined') {
  const mark = () => {
    navigated = true;
  };
  window.addEventListener('ta:navigate', mark);
  window.addEventListener('popstate', mark);
}

function setMeta(attr: 'name' | 'property', key: string, content: string | null): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (content === null) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

export function applyHead(meta: PageMeta): void {
  document.title = meta.title;
  setMeta('name', 'description', meta.description);
  setMeta('name', 'robots', meta.path === null ? 'noindex' : null);
  setMeta('property', 'og:title', meta.title);
  setMeta('property', 'og:description', meta.description);
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (meta.path === null) {
    canonical?.remove();
    return;
  }
  const url = SITE_URL + meta.path;
  setMeta('property', 'og:url', url);
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = url;
}

/** Gọi 1 lần ở mỗi trang: đặt title/description/canonical và đưa focus về tiêu đề H1. */
export function usePage(meta: PageMeta): void {
  useEffect(() => {
    applyHead(meta);
    if (!navigated) return;
    // JSON-LD do máy chủ chèn chỉ đúng với trang đầu tiên
    document.head.querySelectorAll('script[data-seo]').forEach((s) => s.remove());
    if (window.location.hash) return;
    const h1 = document.querySelector<HTMLElement>('main h1');
    if (!h1) return;
    h1.tabIndex = -1;
    h1.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mỗi trang có key riêng nên chỉ cần chạy khi URL đổi
  }, [meta.path, meta.title]);
}
