import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { normalizeFullName } from '@ta-lms/shared';
import { Alert, Button, Card, Checkbox, PageHeader, SelectField, TextField } from '../../components/ui';
import { t } from '../../i18n';
import { useDashboard, useImportCommit, useImportPreview } from '../../lib/queries';
import { errorMessage } from '../../lib/api';
import { slipStore } from '../../lib/slipStore';

const ACCEPT = '.xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv';

/** GV-01: nhập HS từ Excel/CSV → xem trước (lỗi theo dòng) → xác nhận đồng ý phụ huynh → tạo + in phiếu. */
export function ImportStudentsPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const dash = useDashboard();
  const preview = useImportPreview();
  const commit = useImportCommit();

  const [classId, setClassId] = useState(params.get('lop') ?? '');
  const [young, setYoung] = useState(false);
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState<string>();
  const [singleName, setSingleName] = useState('');

  const rows = preview.data?.rows ?? [];

  const submit = (list: Array<{ fullName: string; dob: string | null; note: string | null }>) => {
    if (!consent) {
      setConsentError('Cần xác nhận đã có đồng ý của phụ huynh.');
      return;
    }
    setConsentError(undefined);
    commit.mutate(
      { rows: list, classId: classId || undefined, isYoungLearner: young, guardianConsent: true },
      {
        onSuccess: (slips) => {
          slipStore.set(slips, classId ? `/lop/${classId}` : '/dashboard');
          navigate('/phieu-dang-nhap');
        }
      }
    );
  };

  const onSingle = (e: FormEvent) => {
    e.preventDefault();
    const name = normalizeFullName(singleName);
    if (name) submit([{ fullName: name, dob: null, note: null }]);
  };

  return (
    <div className="mx-auto max-w-[48rem]">
      <PageHeader title={t('import.title')} lead={t('import.lead')} />
      <Card className="flex flex-col gap-4">
        <SelectField label={t('import.class')} value={classId} onChange={(e) => setClassId(e.target.value)}>
          <option value="">—</option>
          {dash.data?.classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectField>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="import-file" className="font-semibold">
            {t('import.file')}
          </label>
          <input
            id="import-file"
            type="file"
            accept={ACCEPT}
            className="min-h-12 rounded-[var(--radius-btn)] border border-control bg-card p-2 file:mr-3 file:min-h-10 file:rounded-[var(--radius-btn)] file:border-0 file:bg-accent-soft file:px-4 file:font-semibold"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) preview.mutate(file);
            }}
          />
        </div>
        {preview.isPending && <p className="text-ink-muted">{t('common.loading')}</p>}
        {preview.isError && <Alert tone="danger">{errorMessage(preview.error)}</Alert>}

        {preview.data && (
          <>
            <p className="meta flex flex-wrap gap-x-4">
              <span className="text-success">{t('import.valid', { count: rows.length })}</span>
              {preview.data.errors.length > 0 && <span className="text-danger">{t('import.errors', { count: preview.data.errors.length })}</span>}
            </p>
            {preview.data.errors.length > 0 && (
              <Alert tone="warn">
                <ul className="list-inside list-disc">
                  {preview.data.errors.map((er) => (
                    <li key={er.line}>
                      {t('import.line')} {er.line}: {er.message}
                    </li>
                  ))}
                </ul>
              </Alert>
            )}
            {rows.length > 0 && (
              <div className="max-h-[24rem] overflow-auto rounded-[var(--radius-row)] border border-rule">
                <table className="w-full text-left">
                  <thead className="sticky top-0 bg-paper-sunken">
                    <tr>
                      <th className="px-3 py-2">{t('import.line')}</th>
                      <th className="px-3 py-2">{t('import.fullName')}</th>
                      <th className="px-3 py-2">{t('import.dob')}</th>
                      <th className="px-3 py-2">{t('import.username')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={r.line} className="border-t border-rule">
                        <td className="meta px-3 py-2">{r.line}</td>
                        <td className="px-3 py-2">{r.fullName}</td>
                        <td className="meta px-3 py-2">{r.dob ? r.dob.split('-').reverse().join('/') : '–'}</td>
                        <td className="meta px-3 py-2">{preview.data?.usernames[i]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        <Checkbox label={t('import.young')} checked={young} onChange={(e) => setYoung(e.target.checked)} />
        <Checkbox label={t('import.consent')} checked={consent} onChange={(e) => setConsent(e.target.checked)} error={consentError} />
        {commit.isError && <Alert tone="danger">{errorMessage(commit.error)}</Alert>}

        {rows.length > 0 && (
          <Button loading={commit.isPending} onClick={() => submit(rows.map(({ fullName, dob, note }) => ({ fullName, dob, note })))}>
            {t('import.commit', { count: rows.length })}
          </Button>
        )}

        <form onSubmit={onSingle} className="mt-2 flex flex-col gap-3 border-t border-rule pt-4 sm:flex-row sm:items-end">
          <TextField className="flex-1" label={t('import.single')} placeholder="Nguyễn Văn An" value={singleName} onChange={(e) => setSingleName(e.target.value)} maxLength={100} />
          <Button type="submit" variant="secondary" disabled={!singleName.trim() || commit.isPending}>
            {t('import.commit', { count: 1 })}
          </Button>
        </form>
      </Card>
    </div>
  );
}
