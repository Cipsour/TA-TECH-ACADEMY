import { useState } from 'react';
import { Link } from 'react-router';
import { Alert, EmptyState, PageHeader, Spinner } from '../../components/ui';
import { StatusBadge } from '../../components/StatusBadge';
import { t } from '../../i18n';
import { errorMessage } from '../../lib/api';
import { fmt, fmtScore, urgency } from '../../lib/format';
import { useAssignments } from '../../lib/learning';

const FILTERS = ['all', 'todo', 'submitted', 'graded', 'overdue'] as const;

export function AssignmentsPage() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('todo');
  const q = useAssignments(filter);
  return (
    <>
      <PageHeader title={t('asg.title')} />
      <div role="tablist" aria-label={t('asg.title')} className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} type="button" onClick={() => setFilter(f)}
            className={`min-h-11 rounded-full border px-4 font-semibold ${filter === f ? 'border-accent bg-accent text-on-accent' : 'border-control bg-card hover:bg-paper-sunken'}`}>
            {t(`asg.filter.${f}`)}
          </button>
        ))}
      </div>
      {q.isLoading && <Spinner label={t('common.loading')} />}
      {q.isError && <Alert tone="danger">{errorMessage(q.error)}</Alert>}
      {q.data && q.data.length === 0 && <EmptyState>{t('asg.empty')}</EmptyState>}
      <ul className="flex flex-col gap-3">
        {q.data?.map((r) => (
          <li key={r.targetId}>
            <Link to={`/bai-tap/${r.targetId}`} className="block rounded-[var(--radius-card)] border border-rule bg-card p-4 hover:border-accent">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-xl font-semibold">{r.title}</span>
                <StatusBadge status={r.status} label={r.statusLabel} />
              </div>
              <p className="meta mt-1 flex flex-wrap gap-x-4">
                {r.className && <span>{r.className}</span>}
                <span className={urgency(r.dueAt) === 'URGENT' && (r.status === 'NOT_SUBMITTED' || r.status === 'REVISION_REQUESTED') ? 'font-semibold text-danger' : ''}>{t('status.dueAt', { when: fmt(r.dueAt) })}</span>
                {r.score !== null && <span className="font-semibold">{t('asg.score')}: {fmtScore(r.score, r.scale)}</span>}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
