import { marked } from 'marked';
import DOMPurify from 'dompurify';

/** Markdown → HTML đã lọc XSS (DOMPurify). Link ngoài mở tab mới, không gửi referrer. */
export function renderMarkdown(src: string): string {
  const html = marked.parse(src, { async: false, gfm: true, breaks: true });
  const clean = DOMPurify.sanitize(html, { USE_PROFILES: { html: true }, FORBID_TAGS: ['style', 'form', 'input', 'iframe'], FORBID_ATTR: ['style', 'onerror', 'onclick'] });
  const doc = new DOMParser().parseFromString(clean, 'text/html');
  doc.querySelectorAll('a').forEach((a) => {
    const href = a.getAttribute('href') ?? '';
    if (!/^(https?:|mailto:|#)/i.test(href)) a.removeAttribute('href');
    else { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer nofollow'); }
  });
  return doc.body.innerHTML;
}

