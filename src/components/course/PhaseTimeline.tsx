import React, { useState } from 'react';
import { ALL_SESSIONS, PHASES, SESSION_COUNT, SESSION_MINUTES } from '../../content/game-course';
import { Section } from '../ui/Section';

export const PhaseTimeline: React.FC = () => {
  const [active, setActive] = useState(0);
  const phase = PHASES[active];
  const first = phase.sessions[0].number;
  const last = phase.sessions[phase.sessions.length - 1].number;

  return (
    <Section
      id="lo-trinh-khoa"
      eyebrow={`${SESSION_COUNT} buổi × ${SESSION_MINUTES} phút`}
      title={`Lộ trình ${SESSION_COUNT} buổi`}
      highlight={`${SESSION_COUNT} buổi`}
      intro="Bốn giai đoạn, mỗi giai đoạn kết thúc bằng một mốc chơi thử được. Bấm một giai đoạn để xem từng buổi."
      tone="sunken"
    >
      <div role="tablist" aria-label="Các giai đoạn" className="flex gap-2">
        {PHASES.map((p, i) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            id={`tab-${p.id}`}
            aria-selected={i === active}
            aria-controls="phase-panel"
            onClick={() => setActive(i)}
            style={{ flexGrow: p.sessions.length }}
            className={`min-h-14 basis-0 rounded-[12px] border px-2 py-2 text-center text-sm sm:text-base font-semibold cursor-pointer transition-colors ${
              i === active ? 'border-accent bg-accent text-on-accent' : 'border-control bg-card text-ink hover:bg-accent-soft'
            }`}
          >
            <span className="block meta !text-inherit opacity-80">
              {p.sessions[0].number}–{p.sessions[p.sessions.length - 1].number}
            </span>
            {p.name}
          </button>
        ))}
      </div>

      <div id="phase-panel" role="tabpanel" aria-labelledby={`tab-${phase.id}`} className="mt-6">
        <p className="rounded-[14px] bg-accent-soft p-4 text-lg text-ink">
          <strong>Hết giai đoạn này (buổi {first}–{last}) con làm được:</strong> {phase.result}
        </p>

        {/* Desktop: bảng. Mobile: danh sách thẻ, không cuộn ngang. */}
        <table className="mt-5 hidden w-full border-collapse text-left md:table">
          <caption className="sr-only">Các buổi của giai đoạn {phase.name}</caption>
          <thead>
            <tr className="border-b border-rule text-ink-muted">
              <th className="py-2 pr-3 w-16">Buổi</th>
              <th className="py-2 pr-3">Tên và con học gì</th>
              <th className="py-2 pr-3">Khái niệm code</th>
              <th className="py-2 pr-3">Chơi được</th>
              <th className="py-2">Vẽ ở nhà</th>
            </tr>
          </thead>
          <tbody>
            {phase.sessions.map((s) => (
              <tr key={s.number} className="border-b border-rule align-top">
                <td className="py-3 pr-3 meta">{s.number}</td>
                <td className="py-3 pr-3">
                  <strong className="text-ink">{s.title}</strong>
                  <span className="block text-ink-soft">{s.learn}</span>
                </td>
                <td className="py-3 pr-3 font-mono text-sm text-ink-soft">{s.concept}</td>
                <td className="py-3 pr-3 text-ink">{s.milestone ? <strong>{s.output}</strong> : s.output}</td>
                <td className="py-3 text-ink-soft">{s.homework ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <ol className="mt-5 grid gap-3 md:hidden">
          {phase.sessions.map((s) => (
            <li key={s.number} className="rounded-[14px] border border-rule bg-card p-4">
              <p className="meta">Buổi {s.number}{s.milestone ? ' · Mốc' : ''}</p>
              <h3 className="mt-1 text-lg font-semibold text-ink">{s.title}</h3>
              <p className="mt-1 text-ink-soft">{s.learn}</p>
              <p className="mt-2 text-ink"><span className="text-ink-muted">Chơi được: </span>{s.output}</p>
              {s.homework && <p className="mt-1 text-ink-soft"><span className="text-ink-muted">Vẽ ở nhà: </span>{s.homework}</p>}
              <p className="mt-2 break-words font-mono text-sm text-ink-muted">{s.concept}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-ink-muted">Tổng {ALL_SESSIONS.length} buổi, mỗi buổi thêm 10–30 dòng code mới.</p>
      </div>
    </Section>
  );
};
