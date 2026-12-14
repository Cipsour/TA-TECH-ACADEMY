import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Alert, Button, Card, EmptyState, PageHeader, Spinner, TextField } from '../../components/ui';
import { t } from '../../i18n';
import { errorMessage } from '../../lib/api';
import { fmt } from '../../lib/format';
import { useOpenJoin, useOpenSpace } from '../../lib/learning';

export function OpenSpacePage() {
  const q = useOpenSpace();
  const join = useOpenJoin();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  return (
    <>
      <PageHeader title={t('open.title')} lead={t('open.lead')} />
      <Card className="mb-5">
        <form className="flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={(e) => { e.preventDefault(); join.mutate(code, { onSuccess: (r) => navigate(`/bai-tap/${r.targetId}`) }); }}>
          <TextField className="flex-1" label={t('open.code')} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={7} autoCapitalize="characters" autoComplete="off" spellCheck={false} />
          <Button type="submit" loading={join.isPending} disabled={code.replace(/[^A-Za-z0-9]/g, '').length < 6}>{t('open.join')}</Button>
        </form>
        {join.isError && <div className="mt-3"><Alert tone="danger">{errorMessage(join.error)}</Alert></div>}
        <p className="meta mt-2">{t('open.limit')}</p>
      </Card>
      {q.isLoading && <Spinner label={t('common.loading')} />}
      {q.data?.length === 0 && <EmptyState>{t('open.empty')}</EmptyState>}
      <ul className="flex flex-col gap-3">
        {q.data?.map((r) => <li key={r.targetId}><Link to={`/bai-tap/${r.targetId}`} className="block rounded-[var(--radius-card)] border border-rule bg-card p-4 hover:border-accent"><span className="font-display text-xl font-semibold">{r.title}</span><span className="meta block">{t('status.dueAt', { when: fmt(r.dueAt) })} · {r.myStatusLabel}</span></Link></li>)}
      </ul>
    </>
  );
}
