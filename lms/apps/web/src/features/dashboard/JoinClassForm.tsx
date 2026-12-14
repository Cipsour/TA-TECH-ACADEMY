import { useState, type FormEvent } from 'react';
import { joinClassSchema } from '@ta-lms/shared';
import { Alert, Button, TextField } from '../../components/ui';
import { t } from '../../i18n';
import { useJoinClass } from '../../lib/queries';
import { errorMessage } from '../../lib/api';

export function JoinClassForm() {
  const [code, setCode] = useState('');
  const [fieldError, setFieldError] = useState<string>();
  const join = useJoinClass();

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = joinClassSchema.safeParse({ code });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message);
      return;
    }
    setFieldError(undefined);
    join.mutate(parsed.data.code, { onSuccess: () => setCode('') });
  };

  const result = join.data;
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
      <h3 className="font-display text-xl font-semibold">{t('join.title')}</h3>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <TextField
          className="flex-1"
          label={t('join.label')}
          placeholder={t('join.placeholder')}
          value={code}
          maxLength={9}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          error={fieldError}
          style={{ fontFamily: 'var(--font-mono)', letterSpacing: '0.15em' }}
        />
        <Button type="submit" loading={join.isPending} className="sm:mt-8">
          {t('join.submit')}
        </Button>
      </div>
      {join.isError && <Alert tone="danger">{errorMessage(join.error)}</Alert>}
      {result && (
        <Alert tone={result.status === 'ACTIVE' ? 'success' : 'info'}>
          {result.alreadyMember && result.status === 'ACTIVE'
            ? t('join.already', { name: result.name })
            : result.status === 'ACTIVE'
              ? t('join.active', { name: result.name })
              : t('join.pending', { name: result.name })}
        </Alert>
      )}
    </form>
  );
}
