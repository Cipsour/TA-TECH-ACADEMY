import { Link, useNavigate, useParams } from 'react-router';
import { formatVnDateTime } from '@ta-lms/shared';
import { Alert, Button, Card, EmptyState, PageHeader, Spinner } from '../../components/ui';
import { QrCode } from '../../components/QrCode';
import { t } from '../../i18n';
import { useClass, useDecideEnrollments, useResetClassPasswords, useResetPasswords } from '../../lib/queries';
import { errorMessage } from '../../lib/api';
import { useClassTargets } from '../../lib/learning';
import { fmt } from '../../lib/format';
import { slipStore } from '../../lib/slipStore';
import type { ClassMember } from '../../lib/types';

export function ClassPage() {
  const { id = '' } = useParams();
  const cls = useClass(id);
  const navigate = useNavigate();
  const decide = useDecideEnrollments(id);
  const resetAll = useResetClassPasswords(id);
  const resetOne = useResetPasswords();

  if (cls.isLoading) return <Spinner label={t('common.loading')} />;
  if (cls.isError || !cls.data) return <Alert tone="danger">{errorMessage(cls.error)}</Alert>;
  const c = cls.data;
  const staff = c.myRole !== 'STUDENT';
  const admin = c.myRole === 'ADMIN';
  const members = c.members ?? [];
  const students = members.filter((m) => m.role === 'STUDENT' && m.status === 'ACTIVE');
  const pending = members.filter((m) => m.status === 'PENDING');
  const joinUrl = c.joinCode ? `${window.location.origin}/vao-lop/${c.joinCode}` : '';

  const printSlips = (slips: Parameters<typeof slipStore.set>[0]) => {
    slipStore.set(slips, `/lop/${id}`);
    navigate('/phieu-dang-nhap');
  };

  return (
    <>
      <Link to="/dashboard" className="mb-4 inline-flex min-h-11 items-center font-semibold text-accent-ink">
        {t('common.back')}
      </Link>
      <PageHeader eyebrow={t(`create.type.${c.type}`)} title={c.name} lead={c.course?.title} />

      <div className="mb-5 flex flex-wrap gap-2">
        {c.course && <Link to={`/khoa/${c.course.id}`} className="inline-flex min-h-12 items-center rounded-[var(--radius-btn)] border border-control bg-card px-5 font-semibold hover:bg-paper-sunken">{t('cls.course')}</Link>}
        {staff && <Link to={`/lop/${id}/bang-diem`} className="inline-flex min-h-12 items-center rounded-[var(--radius-btn)] border border-control bg-card px-5 font-semibold hover:bg-paper-sunken">{t('cls.gradebook')}</Link>}
        {admin && <Link to={`/bai-tap/tao-moi?lop=${id}`} className="inline-flex min-h-12 items-center rounded-[var(--radius-btn)] bg-accent px-5 font-semibold text-on-accent hover:bg-accent-hover">{t('cls.newAssignment')}</Link>}
      </div>
      <ClassAssignments classId={id} staff={staff} />

      {staff && (
        <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
          <div className="flex flex-col gap-5">
            {pending.length > 0 && (
              <Card>
                <h2 className="mb-3 font-display text-2xl font-semibold">
                  {t('class.pendingTitle')} ({pending.length})
                </h2>
                {decide.isError && <Alert tone="danger">{errorMessage(decide.error)}</Alert>}
                <ul className="flex flex-col gap-2">
                  {pending.map((m) => (
                    <li key={m.id} className="flex flex-col gap-2 rounded-[var(--radius-row)] border border-rule p-3 sm:flex-row sm:items-center sm:justify-between">
                      <span>
                        <span className="font-semibold">{m.fullName}</span> <span className="meta">{m.username ?? m.email}</span>
                      </span>
                      {admin && (
                        <span className="flex gap-2">
                          <Button onClick={() => decide.mutate({ userIds: [m.id], decision: 'APPROVE' })} loading={decide.isPending}>
                            {t('class.approve')}
                          </Button>
                          <Button variant="secondary" onClick={() => decide.mutate({ userIds: [m.id], decision: 'REJECT' })} disabled={decide.isPending}>
                            {t('class.reject')}
                          </Button>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            <Card>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-semibold">
                  {t('class.members')} ({students.length})
                </h2>
                {admin && students.length > 0 && (
                  <Button
                    variant="secondary"
                    loading={resetAll.isPending}
                    onClick={() => {
                      if (window.confirm(t('class.reprintConfirm'))) resetAll.mutate(undefined, { onSuccess: printSlips });
                    }}
                  >
                    {t('class.reprint')}
                  </Button>
                )}
              </div>
              {(resetAll.isError || resetOne.isError) && <Alert tone="danger">{errorMessage(resetAll.error ?? resetOne.error)}</Alert>}
              {students.length === 0 ? (
                <EmptyState>{t('class.noStudents')}</EmptyState>
              ) : (
                <ol className="flex flex-col divide-y divide-rule">
                  {students.map((m) => (
                    <MemberRow key={m.id} m={m} canReset={admin && m.username !== null} onReset={() => {
                        if (window.confirm(t('class.resetOneConfirm', { name: m.fullName }))) resetOne.mutate([m.id], { onSuccess: printSlips });
                      }} />
                  ))}
                </ol>
              )}
            </Card>
          </div>

          {c.joinCode && (
            <Card className="h-fit">
              <p className="eyebrow mb-1">{t('class.code')}</p>
              <p className="font-mono text-4xl font-semibold tracking-[0.2em] text-accent-ink">{c.joinCode}</p>
              <div className="mt-4 flex items-center gap-4">
                <QrCode value={joinUrl} label={t('class.scanToJoin')} />
                <p className="text-sm text-ink-muted">{t('class.scanToJoin')}</p>
              </div>
            </Card>
          )}
        </div>
      )}
    </>
  );
}

function MemberRow({ m, canReset, onReset }: { m: ClassMember; canReset: boolean; onReset: () => void }) {
  const locked = m.lockedUntil !== null && new Date(m.lockedUntil).getTime() > Date.now();
  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold">
          <span className="meta mr-2">{m.studentNo ?? '–'}</span>
          {m.fullName}
        </p>
        <p className="meta flex flex-wrap gap-x-3">
          <span>{m.username ?? m.email}</span>
          {locked ? (
            <span className="text-danger">{t('class.locked')}</span>
          ) : !m.lastLoginAt ? (
            <span className="text-warn">{t('class.never')}</span>
          ) : m.mustChangePassword ? (
            <span className="text-warn">{t('class.mustChange')}</span>
          ) : (
            <span>{formatVnDateTime(new Date(m.lastLoginAt))}</span>
          )}
        </p>
      </div>
      {canReset && (
        <Button variant="ghost" onClick={onReset} className="self-start sm:self-auto">
          {t('class.resetOne')}
        </Button>
      )}
    </li>
  );
}

function ClassAssignments({ classId, staff }: { classId: string; staff: boolean }) {
  const q = useClassTargets(classId);
  if (q.isLoading) return <Spinner label={t('common.loading')} />;
  const items = q.data ?? [];
  return (
    <Card className="mb-5">
      <h2 className="mb-3 font-display text-2xl font-semibold">{t('cls.assignments')}</h2>
      {items.length === 0 ? <EmptyState>{t('cls.noAssignments')}</EmptyState> : (
        <ul className="flex flex-col gap-2">
          {items.map((i) => (
            <li key={i.targetId}>
              <Link to={staff ? `/bai-tap/${i.targetId}/nop` : `/bai-tap/${i.targetId}`} className="flex min-h-12 flex-col gap-0.5 rounded-[var(--radius-row)] border border-rule px-4 py-2 hover:border-accent">
                <span className="font-semibold">{i.title}{i.status === 'DRAFT' && <span className="meta text-warn"> · {t('course.status.DRAFT')}</span>}</span>
                <span className="meta">{t('status.dueAt', { when: fmt(i.dueAt) })}{staff ? ` · ${t('cls.submittedCount', { n: Number(i.submittedCount ?? 0), r: Number(i.returnedCount ?? 0) })}` : ` · ${String(i.myStatusLabel ?? '')}`}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
