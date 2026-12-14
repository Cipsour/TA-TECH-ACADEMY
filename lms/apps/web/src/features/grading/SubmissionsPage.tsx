import { Link, useParams } from 'react-router';
import { Alert, Button, Card, EmptyState, PageHeader, Spinner } from '../../components/ui';
import { StatusBadge } from '../../components/StatusBadge';
import { t } from '../../i18n';
import { errorMessage } from '../../lib/api';
import { fmt, fmtScore } from '../../lib/format';
import { useReleaseAll, useSubmissions } from '../../lib/learning';
import { SUBMISSION_STATUS_LABEL } from '@ta-lms/shared';

export function SubmissionsPage() {
  const { id = '' } = useParams();
  const q = useSubmissions(id);
  const release = useReleaseAll(id);
  if (q.isLoading) return <Spinner label={t('common.loading')} />;
  if (q.isError || !q.data) return <Alert tone="danger">{errorMessage(q.error)}</Alert>;
  const { target, rows } = q.data;
  const drafts = rows.filter((r) => r.grade?.status === 'DRAFT').length;
  return (
    <>
      <Link to={`/bai-tap/${id}`} className="mb-4 inline-flex min-h-11 items-center font-semibold text-accent-ink">{t('common.back')}</Link>
      <PageHeader title={target.title} lead={t('status.dueAt', { when: fmt(target.dueAt) })}
        actions={<>
          <a href={`/api/v1/targets/${id}/submissions.zip`} className="inline-flex min-h-12 items-center rounded-[var(--radius-btn)] border border-control bg-card px-5 font-semibold hover:bg-paper-sunken">{t('grade.zip')}</a>
          <Button disabled={drafts === 0} loading={release.isPending} onClick={() => { if (window.confirm(t('grade.releaseConfirm'))) release.mutate(); }}>{t('grade.releaseAll')} ({drafts})</Button>
        </>} />
      {release.isError && <Alert tone="danger">{errorMessage(release.error)}</Alert>}
      {rows.length === 0 ? <EmptyState>{t('class.noStudents')}</EmptyState> : (
        <Card className="overflow-x-auto !p-0">
          <table className="w-full min-w-[32rem] text-left">
            <thead><tr className="border-b border-rule"><th className="p-3">{t('grade.student')}</th><th className="p-3">{t('grade.status')}</th><th className="p-3">{t('grade.score')}</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.student.id} className="border-b border-rule last:border-0">
                  <td className="p-0"><Link className="block min-h-12 p-3 font-semibold text-accent-ink hover:bg-accent-soft" to={`/bai-tap/${id}/cham/${r.student.id}`}>{r.student.fullName}<span className="meta block font-normal">{r.student.username}</span></Link></td>
                  <td className="p-3"><StatusBadge status={r.status} label={SUBMISSION_STATUS_LABEL[r.status]} />{r.latest && <span className="meta ml-2">{t('sub.version', { n: r.latest.version })}</span>}</td>
                  <td className="p-3">{r.grade ? <span className={r.grade.status === 'DRAFT' ? 'italic text-ink-muted' : 'font-semibold'}>{fmtScore(r.grade.finalScore, target.scale)}</span> : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
