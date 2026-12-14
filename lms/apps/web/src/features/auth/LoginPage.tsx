import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { isEmbeddedBrowser, loginSchema, safeNextPath } from '@ta-lms/shared';
import type { z } from 'zod';
import { Alert, Button, Card, Checkbox, TextField } from '../../components/ui';
import { t } from '../../i18n';
import { useLogin, useMe } from '../../lib/queries';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import type { MessageKey } from '../../i18n';
import { ApiRequestError, errorMessage } from '../../lib/api';

type FormValues = z.input<typeof loginSchema>;

export function LoginPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const next = safeNextPath(params.get('next'));
  const { data: me } = useMe();
  const login = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  const providers = useQuery({ queryKey: ['providers'], queryFn: () => api<{ google: boolean }>('/auth/providers'), staleTime: 300_000 });
  const [consent, setConsent] = useState(false);
  const urlError = params.get('error');
  const embedded = typeof navigator !== 'undefined' && isEmbeddedBrowser(navigator.userAgent);

  const form = useForm<FormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: params.get('u') ?? '', password: '', remember: false }
  });

  if (me) return <Navigate to={me.mustChangePassword ? '/doi-mat-khau' : next} replace />;

  const onSubmit = form.handleSubmit((values) =>
    login.mutate(loginSchema.parse(values), {
      onSuccess: ({ user }) => navigate(user.mustChangePassword ? '/doi-mat-khau' : next, { replace: true }),
      onError: (err) => {
        if (err instanceof ApiRequestError) {
          for (const [field, message] of Object.entries(err.fields)) {
            if (field === 'identifier' || field === 'password') form.setError(field, { message });
          }
        }
      }
    })
  );

  return (
    <div className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-[28rem]">
        <div className="mb-6 flex items-center gap-3">
          <img src="/icon.svg" alt="" width={44} height={44} className="rounded-xl" />
          <span className="font-display text-xl font-semibold">{t('app.brand')}</span>
        </div>
        <Card>
          <p className="eyebrow mb-2">{t('login.eyebrow')}</p>
          <h1 className="font-display text-[2rem] leading-tight font-semibold">{t('login.title')}</h1>
          <p className="mt-2 mb-5 text-ink-soft">{t('login.lead')}</p>

          {embedded && <EmbeddedNotice />}
          {urlError && <div className="mb-4"><Alert tone="danger">{t(`login.error.${urlError}` as MessageKey, undefined) }</Alert></div>}

          <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
            <TextField
              label={t('login.identifier')}
              hint={t('login.identifierHint')}
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              inputMode="email"
              error={form.formState.errors.identifier?.message}
              {...form.register('identifier')}
            />
            <TextField
              label={t('login.password')}
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              autoCapitalize="none"
              error={form.formState.errors.password?.message}
              {...form.register('password')}
            />
            <Checkbox label={t('login.showPassword')} checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
            <Checkbox label={t('login.remember')} {...form.register('remember')} />

            {login.isError && !(login.error instanceof ApiRequestError && Object.keys(login.error.fields).length) && (
              <Alert tone="danger">{errorMessage(login.error)}</Alert>
            )}

            <Button type="submit" loading={login.isPending} className="w-full">
              {login.isPending ? t('login.submitting') : t('login.submit')}
            </Button>
          </form>
          {providers.data?.google && !embedded && (
            <div className="mt-5 border-t border-rule pt-5">
              <p className="mb-3 text-center text-ink-muted">{t('login.or')}</p>
              <Checkbox label={t('login.googleConsent')} checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <a href={`/api/v1/auth/google/start?consent=${consent ? '1' : '0'}`} className="mt-2 inline-flex min-h-12 w-full items-center justify-center rounded-[var(--radius-btn)] border border-control bg-card px-5 font-semibold hover:bg-paper-sunken">{t('login.google')}</a>
              <p className="mt-2 text-sm"><a className="text-accent-ink underline" href="/quyen-rieng-tu">{t('nav.privacy')}</a></p>
            </div>
          )}
          <p className="mt-5 text-sm text-ink-muted">{t('login.forgot')}</p>
        </Card>
      </div>
    </div>
  );
}

/** Zalo/Facebook in-app browser (Q-18): hướng dẫn mở bằng trình duyệt thật. */
function EmbeddedNotice() {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mb-5">
      <Alert tone="warn">
        <p className="font-semibold">{t('login.embedded.title')}</p>
        <p className="mt-1">{t('login.embedded.body')}</p>
        <button
          type="button"
          className="mt-2 min-h-11 font-semibold text-accent-ink underline"
          onClick={() => {
            void navigator.clipboard?.writeText(window.location.href).then(() => setCopied(true));
          }}
        >
          {copied ? t('login.embedded.copied') : t('login.embedded.copy')}
        </button>
      </Alert>
    </div>
  );
}
