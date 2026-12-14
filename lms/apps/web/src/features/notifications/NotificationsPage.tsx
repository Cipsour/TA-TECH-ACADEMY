import { Link } from 'react-router';
import { Alert, Button, Card, Checkbox, EmptyState, PageHeader, Spinner } from '../../components/ui';
import { t } from '../../i18n';
import type { MessageKey } from '../../i18n';
import { errorMessage } from '../../lib/api';
import { fmt } from '../../lib/format';
import { useNoticeActions, useNotifications, usePrefs, type Notice } from '../../lib/learning';

const TYPES = ['ASSIGNMENT_NEW', 'DUE_SOON', 'OVERDUE', 'GRADE_RELEASED', 'REVISION_REQUESTED', 'ANNOUNCEMENT'] as const;

function text(n: Notice): string {
  const key = `notif.text.${n.type}` as MessageKey;
  const p = n.payload as { title?: string; count?: number };
  try { return t(key, { title: p.title ?? '', count: p.count ?? 1 }); } catch { return n.type; }
}
const link = (n: Notice): string => {
  const id = (n.payload as { targetId?: string }).targetId;
  if (!id) return '/dashboard';
  return n.type === 'SUBMISSION_BATCH' ? `/bai-tap/${id}/nop` : `/bai-tap/${id}`;
};

export function NotificationsPage() {
  const q = useNotifications();
  const prefs = usePrefs();
  const act = useNoticeActions();
  return (
    <>
      <PageHeader title={t('notif.title')} actions={<Button variant="secondary" disabled={!q.data?.unread} loading={act.readAll.isPending} onClick={() => act.readAll.mutate()}>{t('notif.readAll')}</Button>} />
      {q.isLoading && <Spinner label={t('common.loading')} />}
      {q.isError && <Alert tone="danger">{errorMessage(q.error)}</Alert>}
      {q.data?.items.length === 0 && <EmptyState>{t('notif.empty')}</EmptyState>}
      <ul className="mb-8 flex flex-col gap-2">
        {q.data?.items.map((n) => (
          <li key={n.id}>
            <Link to={link(n)} onClick={() => { if (!n.readAt) act.read.mutate(n.id); }} className={`flex min-h-12 flex-col rounded-[var(--radius-row)] border px-4 py-2 hover:border-accent ${n.readAt ? 'border-rule bg-card' : 'border-accent bg-accent-soft font-semibold'}`}>
              <span>{text(n)}</span><span className="meta font-normal">{fmt(n.createdAt)}</span>
            </Link>
          </li>
        ))}
      </ul>
      {prefs.data && (
        <Card><h2 className="mb-2 font-display text-2xl font-semibold">{t('notif.prefs')}</h2>
          {TYPES.map((k) => <Checkbox key={k} label={t(`notif.${k}`)} checked={prefs.data[k] !== false} onChange={(e) => act.setPrefs.mutate({ ...Object.fromEntries(TYPES.map((x) => [x, prefs.data[x] !== false])), [k]: e.target.checked })} />)}
        </Card>
      )}
    </>
  );
}
