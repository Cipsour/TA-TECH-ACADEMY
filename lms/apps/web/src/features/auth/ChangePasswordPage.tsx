import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router';
import { changePasswordSchema, checkPasswordPolicy, type ChangePasswordInput } from '@ta-lms/shared';
import { Alert, Button, Card, TextField } from '../../components/ui';
import { t } from '../../i18n';
import { useChangePassword, useMe } from '../../lib/queries';
import { ApiRequestError, errorMessage } from '../../lib/api';

export function ChangePasswordPage() {
  const { data: me } = useMe();
  const change = useChangePassword();
  const navigate = useNavigate();
  const min = me?.isYoungLearner ? 6 : 8;

  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(
      changePasswordSchema.superRefine((v, ctx) => {
        // Kiểm tra trước ở trình duyệt cho nhanh; server vẫn kiểm tra lại.
        const problems = checkPasswordPolicy({ password: v.newPassword, isYoungLearner: me?.isYoungLearner ?? false, username: me?.username });
        if (problems[0]) ctx.addIssue({ code: 'custom', path: ['newPassword'], message: problems[0] });
      })
    ),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' }
  });

  const onSubmit = form.handleSubmit((values) =>
    change.mutate(values, {
      onSuccess: () => navigate('/dashboard', { replace: true }),
      onError: (err) => {
        if (err instanceof ApiRequestError) {
          for (const [field, message] of Object.entries(err.fields)) {
            if (field === 'currentPassword' || field === 'newPassword' || field === 'confirmPassword') form.setError(field, { message });
          }
        }
      }
    })
  );

  return (
    <div className="mx-auto max-w-[28rem]">
      <Card>
        <p className="eyebrow mb-2">{t('pw.eyebrow')}</p>
        <h1 className="font-display text-[1.75rem] leading-tight font-semibold">{t('pw.title')}</h1>
        <p className="mt-2 mb-5 text-ink-soft">{t('pw.lead')}</p>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          {me?.username && <input type="text" name="username" autoComplete="username" value={me.username} readOnly hidden />}
          <TextField label={t('pw.current')} type="password" autoComplete="current-password" error={form.formState.errors.currentPassword?.message} {...form.register('currentPassword')} />
          <TextField label={t('pw.new')} type="password" autoComplete="new-password" hint={t('pw.newHint', { min })} error={form.formState.errors.newPassword?.message} {...form.register('newPassword')} />
          <TextField label={t('pw.confirm')} type="password" autoComplete="new-password" error={form.formState.errors.confirmPassword?.message} {...form.register('confirmPassword')} />
          {change.isError && !(change.error instanceof ApiRequestError && Object.keys(change.error.fields).length) && (
            <Alert tone="danger">{errorMessage(change.error)}</Alert>
          )}
          <Button type="submit" loading={change.isPending} className="w-full">
            {t('pw.submit')}
          </Button>
        </form>
      </Card>
    </div>
  );
}
