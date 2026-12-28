import React from 'react';
import { Check } from 'lucide-react';
import { getDoc, type Track } from '../../content/learn';
import type { ClassSession } from '../../lib/lms/contract';
import { ATTENDANCE_LABEL, formatDate, trackProgress } from '../../lib/lms/logic';
import { PATHS } from '../../lib/router';
import { Link } from '../ui/Link';
import { Badge, H2, Panel } from './parts';

export const ProgressBar: React.FC<{ done: number; total: number; percent: number }> = ({ done, total, percent }) => (
  <div>
    <p className="meta">Đã học {done}/{total} buổi trong lộ trình</p>
    <div role="progressbar" aria-label="Tiến độ lộ trình" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} className="mt-2 h-2.5 overflow-hidden rounded-full bg-paper-sunken">
      <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
    </div>
  </div>
);

/** Lộ trình của lớp, đánh dấu buổi đã học theo nhật ký thật. studentId → thêm điểm danh của học viên đó. */
export const TrackRoadmap: React.FC<{ track: Track; sessions: ClassSession[]; studentId?: string }> = ({ track, sessions, studentId }) => {
  const p = trackProgress(track, sessions, new Date());
  return (
    <div className="space-y-5">
      <Panel>
        <H2>{track.title}</H2>
        <p className="mb-4 mt-1 max-w-[64ch] text-ink-muted">{track.tagline}</p>
        <ProgressBar done={p.done} total={p.total} percent={p.percent} />
      </Panel>
      {track.phases.map((phase, i) => (
        <Panel key={phase.title}>
          <p className="eyebrow">Chặng {i + 1}</p>
          <H2>{phase.title}</H2>
          <p className="mt-1 max-w-[64ch] text-ink-muted">{phase.goal}</p>
          <ol className="mt-4 divide-y divide-rule border-y border-rule">
            {phase.sessions.map((s) => {
              const taught = p.taught.get(s.n);
              const isNext = s.n === p.nextNumber;
              const mine = studentId ? taught?.attendance[studentId] : undefined;
              const docs = (s.docSlugs ?? []).map(getDoc).filter((d) => d !== undefined);
              return (
                <li key={s.n} className="flex gap-3 py-3">
                  <span className={`meta mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${taught ? 'border-success bg-success-soft text-success' : isNext ? 'border-accent text-accent-ink' : 'border-control'}`}>
                    {taught ? <Check aria-hidden="true" className="h-4 w-4" /> : s.n}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-semibold break-words">Buổi {s.n}: {s.title}</span>
                      {isNext && <Badge tone="accent">Buổi tới</Badge>}
                      {mine && mine !== 'present' && <Badge tone={mine === 'absent' ? 'danger' : 'warn'}>{ATTENDANCE_LABEL[mine]}</Badge>}
                    </p>
                    {taught && <p className="meta">Đã học {formatDate(taught.date)}</p>}
                    {docs.map((d) => (
                      <Link key={d.slug} href={PATHS.doc(d.slug)} className="flex min-h-11 items-center text-accent-ink underline underline-offset-4">Tài liệu: {d.title}</Link>
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="mt-4"><strong>Chốt chặng:</strong> {phase.milestone}</p>
        </Panel>
      ))}
    </div>
  );
};
