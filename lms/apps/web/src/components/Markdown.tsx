import { lazy, Suspense } from 'react';

// marked + DOMPurify ~45 KB gzip: chỉ tải khi trang có nội dung Markdown.
const Impl = lazy(() => import('./MarkdownImpl'));

export function Markdown({ source }: { source: string }) {
  return (
    <Suspense fallback={<p className="text-ink-muted">…</p>}>
      <Impl source={source} />
    </Suspense>
  );
}
