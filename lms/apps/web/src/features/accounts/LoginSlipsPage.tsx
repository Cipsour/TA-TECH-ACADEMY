import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { Button, PageHeader } from '../../components/ui';
import { QrCode } from '../../components/QrCode';
import { t } from '../../i18n';
import { chunk, slipStore } from '../../lib/slipStore';

/** In phiếu đăng nhập: 8 phiếu/trang A4, QR dẫn tới trang đăng nhập điền sẵn username (không chứa mật khẩu). */
export function LoginSlipsPage() {
  const navigate = useNavigate();
  const [data] = useState(() => slipStore.get());

  // Rời trang → xoá mật khẩu tạm khỏi bộ nhớ.
  useEffect(() => () => slipStore.clear(), []);

  if (!data) return <Navigate to="/dashboard" replace />;
  const loginBase = `${window.location.origin}/login`;

  return (
    <>
      <div className="no-print">
        <PageHeader
          title={t('slips.title')}
          lead={t('slips.lead')}
          actions={
            <>
              <Button onClick={() => window.print()}>{t('slips.print')}</Button>
              <Button variant="secondary" onClick={() => navigate(data.backTo, { replace: true })}>
                {t('slips.done')}
              </Button>
            </>
          }
        />
      </div>
      {chunk(data.slips, 8).map((page, i) => (
        <div key={i} className="mb-6 grid grid-cols-1 gap-0 sm:grid-cols-2 print:mb-0 print:grid-cols-2 print:[break-after:page]">
          {page.map((s) => (
            <article key={s.userId} className="slip flex items-center gap-3 border border-dashed border-control bg-white p-4">
              <QrCode value={`${loginBase}?u=${encodeURIComponent(s.username)}`} size={96} label={`QR đăng nhập ${s.username}`} />
              <div className="min-w-0 text-[15px] leading-snug">
                <p className="font-semibold">{s.fullName}</p>
                {s.note && <p className="text-sm text-ink-muted">{s.note}</p>}
                <p className="mt-1 text-sm">
                  {t('slips.url')}: <span className="font-mono">{window.location.host}</span>
                </p>
                <p className="text-sm">
                  {t('slips.username')}: <span className="font-mono text-base font-semibold">{s.username}</span>
                </p>
                <p className="text-sm">
                  {t('slips.password')}: <span className="font-mono text-base font-semibold">{s.tempPassword}</span>
                </p>
                <p className="mt-1 text-xs text-ink-muted">{t('slips.note')}</p>
              </div>
            </article>
          ))}
        </div>
      ))}
    </>
  );
}
