import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router';
import { CLASS_TYPES, createClassSchema } from '@ta-lms/shared';
import type { z } from 'zod';
import { Alert, Button, Card, PageHeader, SelectField, TextField } from '../../components/ui';
import { t } from '../../i18n';
import { useCourses, useCreateClass } from '../../lib/queries';
import { errorMessage } from '../../lib/api';

type FormValues = z.input<typeof createClassSchema>;

export function CreateClassPage() {
  const navigate = useNavigate();
  const courses = useCourses();
  const create = useCreateClass();
  const form = useForm<FormValues>({
    resolver: zodResolver(createClassSchema),
    defaultValues: { name: '', type: 'COURSE', courseId: null, startDate: null, schoolYear: null }
  });
  const type = form.watch('type');

  const onSubmit = form.handleSubmit((values) => {
    const parsed = createClassSchema.parse({
      ...values,
      courseId: values.courseId || null,
      startDate: values.startDate || null,
      schoolYear: values.schoolYear || null
    });
    create.mutate(parsed, { onSuccess: ({ id }) => navigate(`/lop/${id}`, { replace: true }) });
  });

  return (
    <div className="mx-auto max-w-[36rem]">
      <PageHeader title={t('create.title')} />
      <Card>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <TextField label={t('create.name')} hint={t('create.nameHint')} error={form.formState.errors.name?.message} {...form.register('name')} />
          <SelectField label={t('create.type')} {...form.register('type')}>
            {CLASS_TYPES.map((ct) => (
              <option key={ct} value={ct}>
                {t(`create.type.${ct}`)}
              </option>
            ))}
          </SelectField>
          {type !== 'SCHOOL' && (
            <SelectField label={t('create.course')} {...form.register('courseId')}>
              <option value="">{t('create.noCourse')}</option>
              {courses.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </SelectField>
          )}
          {type === 'SCHOOL' ? (
            <TextField label={t('create.schoolYear')} placeholder="2026-2027" error={form.formState.errors.schoolYear?.message} {...form.register('schoolYear')} />
          ) : (
            <TextField label={t('create.startDate')} type="date" error={form.formState.errors.startDate?.message} {...form.register('startDate')} />
          )}
          {create.isError && <Alert tone="danger">{errorMessage(create.error)}</Alert>}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" loading={create.isPending}>
              {t('create.submit')}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
              {t('common.cancel')}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
