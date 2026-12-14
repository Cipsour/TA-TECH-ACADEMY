import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { t } from '../i18n';
import { useLogout, useMe } from '../lib/queries';

export function AppShell({ children }: { children: ReactNode }) {
  const { data: me } = useMe();
  const logout = useLogout();
  const navigate = useNavigate();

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
            <div className="flex items-center gap-2">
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
      <main id="main" className="mx-auto max-w-[72rem] px-4 py-6 sm:px-6 sm:py-10">
        {children}
      </main>
    </div>
  );
}
