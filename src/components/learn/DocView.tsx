import React from 'react';
import { DOCS, DOC_GROUP_LABEL, getTrack, type DocMeta } from '../../content/learn';
import { PATHS } from '../../lib/router';
import { Link } from '../ui/Link';
import { usePage } from './head';
import { docMeta, formatDate } from './meta';
import { Breadcrumb, Container, CtaPanel, PageTitle } from './PageParts';
import type { TocItem } from './markdownParts';
import { KIND_LABEL } from './search';
import { usePrintAll } from './usePrintAll';

const TocList: React.FC<{ toc: TocItem[] }> = ({ toc }) => (
  <ol className="grid">
    {toc.map((t) => (
      <li key={t.id}>
        <a href={`#${t.id}`} className="flex min-h-11 items-center py-1.5 text-base leading-snug text-ink-soft underline-offset-4 hover:text-accent-ink hover:underline">{t.text}</a>
      </li>
    ))}
  </ol>
);

/** Khung trang tài liệu; `body` do trình duyệt (DocPage) hoặc máy chủ (seo.ts) đưa vào. */
export const DocView: React.FC<{ doc: DocMeta; toc: TocItem[]; body: React.ReactNode }> = ({ doc, toc, body }) => {
  usePage(docMeta(doc));
  usePrintAll();
  const siblings = DOCS.filter((d) => d.group === doc.group);
  const at = siblings.findIndex((d) => d.slug === doc.slug);
  const tracks = doc.trackSlugs.map(getTrack).filter((t) => t !== undefined);
  const near = [
    { label: 'Bài trước', doc: siblings[at - 1] },
    { label: 'Bài sau', doc: siblings[at + 1] },
  ].filter((x) => x.doc !== undefined);

  return (
    <Container className="pt-6 pb-16 sm:pb-24">
      <Breadcrumb items={[{ label: 'Tài liệu', href: PATHS.docs }, { label: DOC_GROUP_LABEL[doc.group], href: `${PATHS.docs}?nhom=${doc.group}` }]} />
      <div className="mt-6 sm:mt-10 lg:grid lg:grid-cols-[minmax(0,740px)_1fr] lg:gap-14">
        <article className="min-w-0">
          <PageTitle eyebrow={`${KIND_LABEL[doc.kind]} · ${doc.level}`} title={doc.title} intro={doc.description} />
          <p className="mt-4 text-ink-muted">Thầy Nguyễn Tuấn Anh · đọc {doc.readMinutes} phút · cập nhật <time dateTime={doc.updated}>{formatDate(doc.updated)}</time></p>
          {tracks.length > 0 && (
            <p className="mt-2 text-ink-muted">
              Thuộc lộ trình{' '}
              {tracks.map((t, i) => (
                <React.Fragment key={t.slug}>
                  {i > 0 && ', '}
                  <Link href={PATHS.track(t.slug)} className="font-semibold text-accent-ink underline underline-offset-4">{t.shortName}</Link>
                </React.Fragment>
              ))}
            </p>
          )}
          {toc.length > 1 && (
            <details className="lg:hidden mt-6 rounded-[14px] border border-rule bg-card px-5 no-print">
              <summary className="min-h-12 flex items-center font-semibold text-ink cursor-pointer">Mục lục ({toc.length} phần)</summary>
              <nav aria-label="Mục lục" className="pb-3"><TocList toc={toc} /></nav>
            </details>
          )}
          <div className="mt-8">{body}</div>
        </article>
        {toc.length > 1 && (
          <aside className="hidden lg:block no-print">
            <nav aria-label="Mục lục bên cạnh" className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto border-l border-rule pl-6">
              <p className="mb-2 font-semibold text-ink">Trong bài này</p>
              <TocList toc={toc} />
            </nav>
          </aside>
        )}
      </div>

      {near.length > 0 && (
        <nav aria-label="Bài cùng chủ đề" className="mt-14 grid gap-4 sm:grid-cols-2 max-w-[740px] no-print">
          {near.map(({ label, doc: d }) => (
            <Link key={label} href={PATHS.doc(d.slug)} className={`block rounded-[14px] border border-rule bg-card p-5 hover:border-control ${label === 'Bài sau' ? 'sm:col-start-2 sm:text-right' : ''}`}>
              <span className="text-ink-muted">{label}</span>
              <span className="mt-1 block text-lg font-semibold leading-snug text-ink">{d.title}</span>
            </Link>
          ))}
        </nav>
      )}
      <div className="mt-14 max-w-[740px]">
        <CtaPanel source={`tai_lieu:${doc.slug}`} title="Cần người chữa bài?" text="Học online với thầy: làm bài, nộp trên khu học viên, thầy nhận xét từng bài. Buổi học thử miễn phí." />
      </div>
    </Container>
  );
};
