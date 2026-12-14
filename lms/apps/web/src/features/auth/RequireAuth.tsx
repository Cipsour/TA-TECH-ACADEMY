import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import type { Role } from '@ta-lms/shared';
import { useMe } from '../../lib/queries';
import { Spinner } from '../../components/ui';
import { t } from '../../i18n';

/**
 * Chặn trang cần đăng nhập. Chưa đăng nhập → /login?next=...; phải đổi mật khẩu tạm → /doi-mat-khau.
 * Quyền thật vẫn kiểm tra ở server; đây chỉ để điều hướng cho đúng.
 */
export function RequireAuth({ children, roles }: { children: ReactNode; roles?: Role[] }) {
  const { data: me, isLoading } = useMe();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <Spinner label={t('common.loading')} />
      </div>
    );
  }
  if (!me) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }
  if (me.mustChangePassword && location.pathname !== '/doi-mat-khau') {
    return <Navigate to="/doi-mat-khau" replace />;
  }
  if (roles && !me.roles.some((r) => roles.includes(r))) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
