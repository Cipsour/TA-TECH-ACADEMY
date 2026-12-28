import React from 'react';
import { DOCS, DOC_GROUP_LABEL, TRACKS } from '../../content/learn';
import { PATHS } from '../../lib/router';
import { Link } from '../ui/Link';
import { Section } from '../ui/Section';
import { KIND_LABEL } from './search';

const Row: React.FC<{ href: string; title: string; note: string }> = ({ href, title, note }) => (
  <li className="border-t border-rule first:border-t-0">
    <Link href={href} className="group flex min-h-16 items-center justify-between gap-4 py-3.5">
      <span className="min-w-0">
        <span className="block text-lg font-semibold leading-snug text-ink group-hover:underline underline-offset-4">{title}</span>
        <span className="block text-ink-muted">{note}</span>
      </span>
      <span aria-hidden="true" className="text-accent-ink">→</span>
    </Link>
  </li>
);

const more = 'mt-3 inline-flex min-h-11 items-center font-semibold text-accent-ink underline-offset-4 hover:underline';

/** Khối giới thiệu ở trang chủ: vài lộ trình và tài liệu mới nhất. Chưa có dữ liệu → không hiện. */
export const LearnTeaser: React.FC = () => {
  const tracks = [...TRACKS].sort((a, b) => Number(b.status === 'open') - Number(a.status === 'open')).slice(0, 4);
  // Mới nhất trước, mỗi chủ đề lấy 1 bài để không bị một môn chiếm hết
  const newest = [...DOCS].sort((a, b) => b.updated.localeCompare(a.updated));
  const docs = newest.filter((d, i) => newest.findIndex((x) => x.group === d.group) === i).slice(0, 4);
  if (tracks.length === 0 && docs.length === 0) return null;
  return (
    <Section
      id="tu-hoc"
      eyebrow="Lộ trình & tài liệu"
      title="Xem trước nội dung, tự học miễn phí"
      highlight="tự học miễn phí"
      intro="Lộ trình ghi rõ từng buổi. Tài liệu đọc được ngay, không cần tài khoản."
    >
      <div className="grid gap-5 lg:grid-cols-2">
        {tracks.length > 0 && (
          <div className="rounded-[20px] border border-rule bg-card p-5 sm:p-7">
            <h3 className="font-display text-2xl font-semibold text-ink">Lộ trình</h3>
            <ul className="mt-2">{tracks.map((t) => <Row key={t.slug} href={PATHS.track(t.slug)} title={t.title} note={`${t.totalSessions} buổi · ${t.forWhom}`} />)}</ul>
            <Link href={PATHS.tracks} className={more}>Xem cả {TRACKS.length} lộ trình</Link>
          </div>
        )}
        {docs.length > 0 && (
          <div className="rounded-[20px] border border-rule bg-card p-5 sm:p-7">
            <h3 className="font-display text-2xl font-semibold text-ink">Tài liệu mới</h3>
            <ul className="mt-2">{docs.map((d) => <Row key={d.slug} href={PATHS.doc(d.slug)} title={d.title} note={`${DOC_GROUP_LABEL[d.group]} · ${KIND_LABEL[d.kind]}`} />)}</ul>
            <Link href={PATHS.docs} className={more}>Xem cả {DOCS.length} tài liệu</Link>
          </div>
        )}
      </div>
    </Section>
  );
};
