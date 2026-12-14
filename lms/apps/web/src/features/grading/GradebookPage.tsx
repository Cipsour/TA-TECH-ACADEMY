import { Link, useParams } from 'react-router';
import { Alert, Button, Card, EmptyState, PageHeader, Spinner } from '../../components/ui';
import { t } from '../../i18n';
import { errorMessage } from '../../lib/api';
import { fmtScore } from '../../lib/format';
import { useGradebook, useLock } from '../../lib/learning';
import { useClass } from '../../lib/queries';

export function GradebookPage() {
  const { id = '' } = useParams();
  const q = useGradebook(id);
  const cls = useClass(id);
  const lock = useLock(id);
  if (q.isLoading) return <Spinner label={t('common.loading')} />;
  if (q.isError || !q.data) return <Alert tone="danger">{errorMessage(q.error)}</Alert>;
  const gb = q.data;
  const admin = cls.data?.myRole === 'ADMIN';
  const locked = !!gb.class.gradesLockedAt;
  return (
    <>
      <Link to={`/lop/${id}`} className="mb-4 inline-flex min-h-11 items-center font-semibold text-accent-ink">{t('common.back')}</Link>
      <PageHeader title={`${t('book.title')} · ${gb.class.name}`} lead={locked ? t('book.lockedNote') : undefined}
        actions={<>
          <a href={`/api/v1/classes/${id}/gradebook.xlsx`} className="inline-flex min-h-12 items-center rounded-[var(--radius-btn)] border border-control bg-card px-5 font-semibold hover:bg-paper-sunken">{t('book.xlsx')}</a>
          {admin && <Button variant={locked ? 'secondary' : 'danger'} loading={lock.isPending} onClick={() => lock.mutate(!locked)}>{locked ? t('book.unlock') : t('book.lock')}</Button>}
        </>} />
      {gb.columns.length === 0 ? <EmptyState>{t('book.empty')}</EmptyState> : (
        <Card className="overflow-x-auto !p-0">
          <table className="w-full text-left">
            <thead><tr className="border-b border-rule">
              <th className="sticky left-0 bg-card p-3">{t('grade.student')}</th>
              {gb.columns.map((c) => <th key={c.id} className="min-w-28 p-3"><Link className="text-accent-ink underline" to={`/bai-tap/${c.id}/nop`}>{c.title}</Link></th>)}
              <th className="p-3">{t('book.avg')}</th>
            </tr></thead>
            <tbody>
              {gb.rows.map((r) => (
                <tr key={r.student.id} className="border-b border-rule last:border-0">
                  <td className="sticky left-0 bg-card p-3 font-semibold">{r.student.fullName}</td>
                  {r.cells.map((c, i) => <td key={c.targetId} className={`p-3 ${c.draft ? 'italic text-ink-muted' : ''}`}>{c.score !== null ? fmtScore(c.score, gb.columns[i]!.scale) : c.submitted ? '·' : '—'}{c.late && <span className="meta text-warn"> muộn</span>}</td>)}
                  <td className="p-3 font-semibold">{r.average ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      <p className="meta mt-3">{t('book.draftNote')}</p>
    </>
  );
}
