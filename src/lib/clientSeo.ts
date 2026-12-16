import { headTags, type PageMeta } from './seo';

/** Thay title/meta/canonical/JSON-LD trong <head> khi điều hướng trong SPA. */
export function applyClientMeta(m: PageMeta): void {
  document.title = m.title;
  document
    .querySelectorAll('head [data-seo], head meta[name="description"], head meta[property^="og:"], head link[rel="canonical"]')
    .forEach((el) => el.remove());
  document.head.insertAdjacentHTML('beforeend', headTags(m));
}
