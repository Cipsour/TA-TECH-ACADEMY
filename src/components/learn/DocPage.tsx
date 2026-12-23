import React, { useEffect, useMemo, useState } from 'react';
import { getDoc, type DocMeta } from '../../content/learn';
import { Button } from '../ui/Button';
import { Markdown } from '../ui/Markdown';
import { DocView } from './DocView';
import { cachedDoc, loadDoc } from './docLoader';
import { extractToc } from './markdownParts';
import { NotFoundPage } from './NotFoundPage';

export { loadDoc as preload };

export const DocPage: React.FC<{ slug: string }> = ({ slug }) => {
  const doc = getDoc(slug);
  return doc ? <LoadedDoc doc={doc} /> : <NotFoundPage />;
};

const LoadedDoc: React.FC<{ doc: DocMeta }> = ({ doc }) => {
  const [md, setMd] = useState<string | undefined>(() => cachedDoc(doc.slug));
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const toc = useMemo(() => extractToc(md ?? ''), [md]);

  useEffect(() => {
    if (md !== undefined) return;
    let alive = true;
    loadDoc(doc.slug).then(
      (text) => alive && setMd(text),
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
    };
  }, [doc.slug, md, attempt]);

  const retry = () => {
    // Có trình duyệt nhớ luôn lần tải lỗi của một chunk: thử lại lần 2 thì tải lại cả trang.
    if (attempt > 0) window.location.reload();
    setFailed(false);
    setAttempt((n) => n + 1);
  };

  const body = md !== undefined ? (
    <Markdown toc={toc}>{md}</Markdown>
  ) : failed ? (
    <div role="alert" className="rounded-[14px] border border-rule bg-card p-6">
      <p className="text-lg font-semibold text-ink">Chưa tải được nội dung bài</p>
      <p className="mt-1 mb-4 text-ink-soft">Kiểm tra kết nối mạng rồi thử lại.</p>
      <Button onClick={retry}>Thử lại</Button>
    </div>
  ) : (
    <p role="status" className="min-h-[60vh] text-ink-muted">Đang tải bài…</p>
  );
  return <DocView doc={doc} toc={toc} body={body} />;
};
