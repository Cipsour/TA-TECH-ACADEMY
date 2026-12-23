import React from 'react';
import { Search } from 'lucide-react';
import { DOCS } from '../../content/learn';
import { Button } from '../ui/Button';
import { usePage } from './head';
import { DOCS_META } from './meta';
import { Breadcrumb, Container, DocRow, FilterChips, H2, PageTitle, docGroupOptions } from './PageParts';
import { LEVELS, buildDocQuery, filterDocs, parseDocFilter, type DocFilter } from './search';
import { useUrlState } from './useUrlState';

const EMPTY: DocFilter = { q: '', group: null, level: null };

export const DocsPage: React.FC = () => {
  usePage(DOCS_META);
  const [filter, setFilter] = useUrlState(parseDocFilter, buildDocQuery);
  const found = filterDocs(DOCS, filter);
  const groups = docGroupOptions.filter((g) => DOCS.some((d) => d.group === g.id));

  return (
    <Container className="pt-6 pb-16 sm:pb-24">
      <Breadcrumb items={[{ label: 'Tài liệu miễn phí' }]} />
      <div className="mt-6 sm:mt-10">
        <PageTitle
          title="Đọc, làm bài, xem đáp án"
          highlight="xem đáp án"
          intro="Bài học, bài tập và bảng tra nhanh thầy soạn cho học viên. Đọc miễn phí, không cần tài khoản."
        />
      </div>

      {DOCS.length === 0 ? (
        <p className="mt-10 text-lg text-ink-soft">Tài liệu đang được cập nhật.</p>
      ) : (
        <>
          <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-8 grid grid-cols-1 gap-5">
            <div className="relative max-w-[560px]">
              <label htmlFor="doc-search" className="block mb-1.5 font-semibold text-ink">Tìm tài liệu</label>
              <Search className="absolute left-4 bottom-3.5 w-5 h-5 text-ink-muted" aria-hidden="true" />
              <input
                id="doc-search"
                type="search"
                maxLength={80}
                value={filter.q}
                onChange={(e) => setFilter({ ...filter, q: e.target.value })}
                placeholder="Ví dụ: vong lap, excel, danh sách"
                className="w-full min-h-12 rounded-[10px] border border-control bg-card pl-12 pr-4 text-[17px] text-ink placeholder:text-ink-muted"
              />
            </div>
            <div>
              <p className="mb-2 font-semibold text-ink">Chủ đề</p>
              <FilterChips label="Chủ đề" options={groups} value={filter.group} onChange={(group) => setFilter({ ...filter, group })} />
            </div>
            <div>
              <p className="mb-2 font-semibold text-ink">Cấp độ</p>
              <FilterChips label="Cấp độ" options={LEVELS} value={filter.level} onChange={(level) => setFilter({ ...filter, level })} />
            </div>
          </form>

          <p role="status" className="mt-8 text-ink-muted">{found.length} tài liệu</p>

          {found.length === 0 ? (
            <div className="mt-4 rounded-[20px] border border-dashed border-control p-6 sm:p-8">
              <p className="text-xl font-semibold text-ink">Không có tài liệu khớp với bộ lọc này</p>
              <p className="mt-2 mb-5 text-ink-soft">Thử từ ngắn hơn (không cần gõ dấu) hoặc bỏ bớt bộ lọc.</p>
              <Button variant="outline" onClick={() => setFilter(EMPTY)}>Xóa bộ lọc</Button>
            </div>
          ) : (
            groups
              .map((g) => ({ g, docs: found.filter((d) => d.group === g.id) }))
              .filter((x) => x.docs.length > 0)
              .map(({ g, docs }) => (
                <section key={g.id} className="mt-8 mb-12">
                  <H2>{g.label}</H2>
                  <ul className="mt-5 grid gap-4 md:grid-cols-2">
                    {docs.map((d) => <li key={d.slug}><DocRow doc={d} /></li>)}
                  </ul>
                </section>
              ))
          )}
        </>
      )}
    </Container>
  );
};
