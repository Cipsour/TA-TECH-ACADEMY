import React from 'react';
import { TRACKS, TRACK_GROUP_LABEL, type TrackGroup } from '../../content/learn';
import { usePage } from './head';
import { TRACKS_META } from './meta';
import { Breadcrumb, Container, CtaPanel, FilterChips, H2, PageTitle, TrackCard, groupOptions } from './PageParts';
import { useUrlState } from './useUrlState';

const parse = (search: string): TrackGroup | null => {
  const g = new URLSearchParams(search).get('nhom');
  return g && Object.hasOwn(TRACK_GROUP_LABEL, g) ? (g as TrackGroup) : null;
};
const build = (g: TrackGroup | null): string => (g ? `?nhom=${g}` : '');

export const TracksPage: React.FC = () => {
  usePage(TRACKS_META);
  const [group, setGroup] = useUrlState(parse, build);
  const available = groupOptions.filter((g) => TRACKS.some((t) => t.group === g.id));
  const shown = available.filter((g) => group === null || g.id === group);

  return (
    <Container className="pt-6 pb-16 sm:pb-24">
      <Breadcrumb items={[{ label: 'Lộ trình' }]} />
      <div className="mt-6 sm:mt-10">
        <PageTitle
          title="Biết trước từng buổi học gì"
          highlight="từng buổi"
          intro="Mỗi lộ trình ghi rõ dành cho ai, bao nhiêu buổi, bài thực hành, bài về nhà và sản phẩm cuối. Mọi lớp học online cùng thầy Tuấn Anh."
        />
      </div>
      {TRACKS.length === 0 ? (
        <p className="mt-10 text-lg text-ink-soft">Các lộ trình đang được cập nhật. Nhắn Zalo để thầy gửi lộ trình phù hợp.</p>
      ) : (
        <>
          <div className="mt-8"><FilterChips label="Lọc theo nhóm" options={available} value={group} onChange={setGroup} /></div>
          {shown.map((g) => (
            <section key={g.id} className="mt-12">
              <H2>{g.label}</H2>
              <ul className="mt-5 grid gap-5 md:grid-cols-2">
                {TRACKS.filter((t) => t.group === g.id).map((t) => <li key={t.slug}><TrackCard track={t} /></li>)}
              </ul>
            </section>
          ))}
        </>
      )}
      <div className="mt-16">
        <CtaPanel source="lo_trinh" title="Chưa chắc nên bắt đầu từ đâu?" text="Kể cho thầy em đang học lớp mấy, đã biết gì và cần học xong trước ngày nào. Thầy sẽ gợi ý lộ trình và nhịp học." />
      </div>
    </Container>
  );
};
