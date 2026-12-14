import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router';
import { normalizeCode } from '@ta-lms/shared';
import { Alert, Card, Spinner } from '../../components/ui';
import { t } from '../../i18n';
import { useJoinClass } from '../../lib/queries';
import { errorMessage } from '../../lib/api';

/** HS quét QR mã lớp → (đăng nhập nếu cần) → tự tham gia lớp. */
export function JoinByLinkPage() {
  const { code = '' } = useParams();
  const join = useJoinClass();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return; // StrictMode gọi effect 2 lần ở dev
    started.current = true;
    join.mutate(normalizeCode(code));
  }, [code, join]);

  return (
    <Card className="mx-auto max-w-[28rem]">
      {join.isPending && <Spinner label={t('common.loading')} />}
      {join.isError && <Alert tone="danger">{errorMessage(join.error)}</Alert>}
      {join.data && (
        <Alert tone={join.data.status === 'ACTIVE' ? 'success' : 'info'}>
          {join.data.status === 'ACTIVE' ? t('join.active', { name: join.data.name }) : t('join.pending', { name: join.data.name })}
        </Alert>
      )}
      <Link to="/dashboard" className="mt-4 inline-flex min-h-11 items-center font-semibold text-accent-ink">
        {t('nav.home')} →
      </Link>
    </Card>
  );
}
