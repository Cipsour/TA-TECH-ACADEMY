import { Link } from 'react-router';
import { Alert, Card, EmptyState, PageHeader, Spinner } from '../../components/ui';
import { t } from '../../i18n';
import { errorMessage } from '../../lib/api';
import { fmtScore } from '../../lib/format';
import { useMyGrades } from '../../lib/learning';

export function MyGradesPage() {
  const q = useMyGrades();
  if (q.isLoading) return <Spinner label={t('common.loading')} />;
  if (q.isError || !q.data) return <Alert tone="danger">{errorMessage(q.error)}</Alert>;
  return (
    <>
      <PageHeader title={t('myGrades.title')} />
      {q.data.length === 0 && <EmptyState>{t('myGrades.empty')}</EmptyState>}
      <div className="flex flex-col gap-5">
        {q.data.map((c) => (
          <Card key={c.classId}>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold">{c.className}</h2>
              <p className="flex gap-4"><span className="font-semibold">{t('book.avg')}: {c.average ?? '—'}</span>{c.onTimeRate !== null && <span className="meta">{t('myGrades.onTime', { pct: c.onTimeRate })}</span>}</p>
            </div>
            <ul className="flex flex-col">
              {c.items.map((i) => (
                <li key={i.targetId}><Link to={`/bai-tap/${i.targetId}`} className="flex min-h-12 items-center justify-between gap-3 border-b border-rule py-2 hover:bg-accent-soft"><span>{i.title}{i.late && <span className="meta text-warn"> · muộn</span>}</span><span className="font-semibold">{fmtScore(i.score, i.scale)}</span></Link></li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </>
  );
}
