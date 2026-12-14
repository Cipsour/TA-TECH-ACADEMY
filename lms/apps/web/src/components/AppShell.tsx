import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { t } from '../i18n';
import { useLogout, useMe } from '../lib/queries';
import { useNotifications } from '../lib/learning';

export function AppShell({ children }: { children: ReactNode }) {
  const { data: me } = useMe();
  const logout = useLogout();
  const navigate = useNavigate();
  const notices = useNotifications(!!me && !me.mustChangePassword);
  const staff = !!me && (me.roles.includes('ADMIN') || me.roles.includes('ASSISTANT'));
  const unread = notices.data?.unread ?? 0;

  return (
    <div className="min-h-dvh">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:m-2 focus:bg-card focus:p-3">
        Bỏ qua, tới nội dung chính
      </a>
      <header className="no-print sticky top-0 z-10 border-b border-rule bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-[72rem] items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <Link to="/dashboard" className="flex min-h-11 items-center gap-2 font-display text-xl font-semibold">
            <img src="/icon.svg" alt="" width={32} height={32} className="rounded-lg" />
            <span>{t('app.name')}</span>
          </Link>
          {me && (
            <div className="flex items-center gap-1">
              {!staff && <nav aria-label="Chính" className="hidden items-center sm:flex">
                <Link to="/bai-tap" className="flex min-h-11 items-center rounded-[var(--radius-btn)] px-3 font-semibold hover:bg-accent-soft">{t('nav.assignments')}</Link>
                <Link to="/bai-mo" className="flex min-h-11 items-center rounded-[var(--radius-btn)] px-3 font-semibold hover:bg-accent-soft">{t('nav.open')}</Link>
                <Link to="/diem-cua-em" className="flex min-h-11 items-center rounded-[var(--radius-btn)] px-3 font-semibold hover:bg-accent-soft">{t('nav.grades')}</Link>
              </nav>}
              <Link to="/thong-bao" aria-label={`${t('nav.notifications')}${unread ? ` (${unread})` : ''}`} className="relative flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-btn)] hover:bg-accent-soft">
                <span aria-hidden>🔔</span>
                {unread > 0 && <span className="absolute top-1 right-1 min-w-5 rounded-full bg-danger px-1 text-center text-xs font-bold text-on-accent">{unread > 99 ? '99+' : unread}</span>}
              </Link>
              <span className="hidden max-w-[14rem] truncate text-ink-soft sm:inline" title={me.fullName}>
                {me.fullName}
              </span>
              <button
                type="button"
                className="min-h-11 rounded-[var(--radius-btn)] px-3 font-semibold text-accent-ink hover:bg-accent-soft"
                onClick={() => logout.mutate(undefined, { onSettled: () => navigate('/login', { replace: true }) })}
              >
                {t('nav.logout')}
              </button>
            </div>
          )}
        </div>
      </header>
      {me && !staff && (
        <nav aria-label="Chính (điện thoại)" className="no-print fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 border-t border-rule bg-paper sm:hidden">
          {([['/dashboard', t('nav.home')], ['/bai-tap', t('nav.assignments')], ['/bai-mo', t('nav.open')], ['/diem-cua-em', t('nav.grades')]] as const).map(([to, label]) => (
            <Link key={to} to={to} className="flex min-h-14 items-center justify-center px-1 text-center text-sm font-semibold hover:bg-accent-soft">{label}</Link>
          ))}
        </nav>
      )}
      <main id="main" className="mx-auto max-w-[72rem] px-4 py-6 pb-20 sm:px-6 sm:py-10 sm:pb-10">
        {children}
      </main>
    </div>
  );
}
