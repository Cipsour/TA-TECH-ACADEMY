import React, { useState } from 'react';
import { TRIAL_RANGES, TRIAL_STAGE_LABELS, TRIAL_STAGES, percent, type TrialRange } from '../../../lib/trialStats';
import { useLms, useLoad } from '../context';
import { Empty, H2, LoadError, Loading, PageTitle, Panel } from '../parts';

const RANGE_LABELS: Record<TrialRange, string> = { '7': '7 ngày', '30': '30 ngày', '90': '90 ngày', all: 'Tất cả' };

/** Phễu học thử ẩn danh: mỗi con số là số phiên trình duyệt khác nhau đã tới bước đó. */
export const TrialStats: React.FC = () => {
  const { api } = useLms();
  const [range, setRange] = useState<TrialRange>('30');
  const stats = useLoad(`trial-${range}`, () => api.trialStats(range));
  const s = stats.data;

  return (
    <div className="grid gap-6">
      <PageTitle eyebrow="Thống kê ẩn danh">Học thử trên web</PageTitle>
      <p className="max-w-3xl text-ink-muted">
        Đếm số phiên trình duyệt (không phải số người) đã mở, làm, hoàn thành bài ở <code>/hoc-thu</code>, rồi bấm xem lộ trình hay nhờ tư vấn.
        Không ghi tên, số điện thoại hay địa chỉ IP; trình duyệt bật Do Not Track thì không được đếm.
      </p>
      <div role="group" aria-label="Khoảng thời gian" className="flex flex-wrap gap-2">
        {TRIAL_RANGES.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={range === r}
            onClick={() => setRange(r)}
            className={`min-h-11 rounded-full border-2 px-4 font-semibold ${range === r ? 'border-accent bg-accent-soft text-ink' : 'border-control text-ink-muted hover:text-ink'}`}
          >
            {RANGE_LABELS[r]}
          </button>
        ))}
      </div>

      {stats.loading && !s && <Loading />}
      {stats.error && <LoadError message={stats.error} onRetry={stats.reload} />}
      {s && s.sessions === 0 && <Empty title="Chưa có lượt học thử nào trong khoảng này." />}
      {s && s.sessions > 0 && (
        <>
          <Panel>
            <H2>Phễu tổng ({s.sessions} phiên)</H2>
            <ol className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {TRIAL_STAGES.map((g) => (
                <li key={g} className="rounded-[14px] bg-paper-sunken p-3">
                  <p className="text-sm text-ink-muted">{TRIAL_STAGE_LABELS[g]}</p>
                  <p className="font-display text-3xl font-semibold tabular-nums text-ink">{s.totals[g]}</p>
                  {g !== 'open' && <p className="text-sm text-ink-muted">{percent(s.totals[g], s.totals.open)} số phiên mở bài</p>}
                </li>
              ))}
            </ol>
          </Panel>
          <Panel>
            <H2>Theo từng bài</H2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <caption className="sr-only">Số phiên theo từng bài học thử</caption>
                <thead>
                  <tr className="border-b border-rule">
                    <th scope="col" className="py-2 pr-3 font-semibold">Bài</th>
                    {TRIAL_STAGES.map((g) => <th key={g} scope="col" className="px-2 py-2 text-right font-semibold">{TRIAL_STAGE_LABELS[g]}</th>)}
                    <th scope="col" className="px-2 py-2 text-right font-semibold">Tỉ lệ xong</th>
                  </tr>
                </thead>
                <tbody>
                  {s.lessons.map((l) => (
                    <tr key={l.lessonId} className="border-b border-rule last:border-0">
                      <th scope="row" className="py-2 pr-3 font-medium">{l.title}</th>
                      {TRIAL_STAGES.map((g) => <td key={g} className="px-2 py-2 text-right tabular-nums">{l[g]}</td>)}
                      <td className="px-2 py-2 text-right font-semibold tabular-nums">{percent(l.complete, l.open)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </>
      )}
    </div>
  );
};
