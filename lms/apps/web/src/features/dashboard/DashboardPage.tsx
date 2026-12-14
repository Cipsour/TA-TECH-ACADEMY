import { Link } from 'react-router';
import { Alert, Card, EmptyState, PageHeader, Spinner } from '../../components/ui';
import { t } from '../../i18n';
import { useDashboard, useMe } from '../../lib/queries';
import { fmt, fmtScore } from '../../lib/format';
import { StatusBadge } from '../../components/StatusBadge';
import { errorMessage } from '../../lib/api';
import type { ClassSummary } from '../../lib/types';
import { JoinClassForm } from './JoinClassForm';

export function DashboardPage() {
  const { data: me } = useMe();
  const dash = useDashboard();
  if (!me) return null;
  const isStaff = me.roles.includes('ADMIN') || me.roles.includes('ASSISTANT');
  const firstName = me.fullName.split(' ').at(-1) ?? me.fullName;

  if (dash.isLoading) return <Spinner label={t('common.loading')} />;
  if (dash.isError || !dash.data) {
    return (
      <Alert tone="danger">
        {errorMessage(dash.error)}{' '}
        <button type="button" className="font-semibold underline" onClick={() => void dash.refetch()}>
          {t('common.retry')}
        </button>
      </Alert>
    );
  }
  const { classes, unreadNotifications, dueSoon, recentlyGraded } = dash.data;

  if (isStaff) {
    return (
      <>
        <PageHeader
          eyebrow={t('dashboard.hello', { name: me.fullName })}
          title={t('staff.title')}
          actions={
            me.roles.includes('ADMIN') && (
              <>
                <Link to="/lop/tao-moi" className="inline-flex min-h-12 items-center rounded-[var(--radius-btn)] bg-accent px-5 font-semibold text-on-accent hover:bg-accent-hover">
                  {t('staff.createClass')}
                </Link>
                <Link to="/hoc-sinh/them" className="inline-flex min-h-12 items-center rounded-[var(--radius-btn)] border border-control bg-card px-5 font-semibold hover:bg-paper-sunken">
                  {t('staff.importStudents')}
                </Link>
              </>
            )
          }
        />
        {classes.length === 0 ? <EmptyState>{t('staff.noClasses')}</EmptyState> : <ClassGrid classes={classes} staff />}
      </>
    );
  }

  const active = classes.filter((c) => c.enrollmentStatus === 'ACTIVE');
  const pending = classes.filter((c) => c.enrollmentStatus === 'PENDING');
  return (
    <>
      <PageHeader eyebrow={t('dashboard.hello', { name: firstName })} title={t('dashboard.todayTitle')} lead={unreadNotifications > 0 ? t('dashboard.unread', { count: unreadNotifications }) : undefined} />
      <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
        <Card>
          <h2 className="mb-3 font-display text-2xl font-semibold">{t('dashboard.dueSoon')}</h2>
          {dueSoon.length === 0 ? <EmptyState>{t('dashboard.dueSoonEmpty')}</EmptyState> : (
            <ul className="flex flex-col gap-2">
              {dueSoon.map((r) => (
                <li key={r.targetId}>
                  <Link to={`/bai-tap/${r.targetId}`} className={`flex min-h-12 flex-col gap-1 rounded-[var(--radius-row)] border px-4 py-3 hover:border-accent ${r.urgent ? 'border-danger bg-danger-soft' : 'border-rule'}`}>
                    <span className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold">{r.title}</span><StatusBadge status={r.status} label={r.statusLabel} /></span>
                    <span className={`meta ${r.urgent ? 'font-semibold text-danger' : ''}`}>{t('status.dueAt', { when: fmt(r.dueAt) })}{r.urgent ? ` · ${t('status.overdueSoon')}` : ''}{r.className ? ` · ${r.className}` : ''}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3"><Link to="/bai-tap" className="inline-flex min-h-11 items-center font-semibold text-accent-ink underline">{t('dashboard.allAssignments')}</Link></p>
          <h2 className="mt-6 mb-3 font-display text-2xl font-semibold">{t('dashboard.recentlyGraded')}</h2>
          {recentlyGraded.length === 0 ? <EmptyState>{t('dashboard.recentEmpty')}</EmptyState> : (
            <ul className="flex flex-col">
              {recentlyGraded.map((g) => <li key={g.targetId}><Link to={`/bai-tap/${g.targetId}`} className="flex min-h-12 items-center justify-between gap-3 border-b border-rule py-2 hover:bg-accent-soft"><span>{g.title}</span><span className="font-semibold">{fmtScore(g.score, g.scale)}</span></Link></li>)}
            </ul>
          )}
        </Card>
        <Card>
          <h2 className="mb-3 font-display text-2xl font-semibold">{t('dashboard.myClasses')}</h2>
          {active.length === 0 && pending.length === 0 && <p className="mb-4 text-ink-muted">{t('dashboard.noClasses')}</p>}
          <ul className="mb-5 flex flex-col gap-2">
            {active.map((c) => (
              <li key={c.id}>
                <Link to={`/lop/${c.id}`} className="flex min-h-12 items-center justify-between rounded-[var(--radius-row)] border border-rule px-4 py-3 font-semibold hover:border-accent">
                  {c.name} <span aria-hidden>→</span>
                </Link>
              </li>
            ))}
            {pending.map((c) => (
              <li key={c.id} className="flex min-h-12 items-center justify-between rounded-[var(--radius-row)] border border-dashed border-rule px-4 py-3">
                <span>{c.name}</span>
                <span className="meta text-warn">{t('dashboard.pending')}</span>
              </li>
            ))}
          </ul>
          <JoinClassForm />
        </Card>
      </div>
    </>
  );
}

function ClassGrid({ classes, staff }: { classes: ClassSummary[]; staff: boolean }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {classes.map((c) => (
        <li key={c.id}>
          <Link to={`/lop/${c.id}`} className="flex h-full flex-col gap-2 rounded-[var(--radius-card)] border border-rule bg-card p-5 hover:border-accent">
            <span className="eyebrow">{t(`create.type.${c.type}`)}</span>
            <span className="font-display text-xl font-semibold">{c.name}</span>
            {c.course && <span className="text-ink-soft">{c.course.title}</span>}
            {staff && (
              <span className="meta mt-auto flex flex-wrap gap-x-3">
                {c.studentCount !== null && <span>{t('staff.students', { count: c.studentCount })}</span>}
                {c.joinCode && <span>{c.joinCode}</span>}
                {(c.pendingCount ?? 0) > 0 && <span className="text-warn">{t('staff.pending', { count: c.pendingCount ?? 0 })}</span>}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

