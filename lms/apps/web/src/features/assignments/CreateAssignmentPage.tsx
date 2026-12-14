import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { toVnLocalInput } from '@ta-lms/shared';
import { Alert, Button, Card, Checkbox, PageHeader, SelectField, TextField } from '../../components/ui';
import { t } from '../../i18n';
import { api, ApiRequestError, errorMessage } from '../../lib/api';
import { useClass, useDashboard } from '../../lib/queries';

type Scale = 'TEN' | 'HUNDRED' | 'PASS_FAIL';
const MAX: Record<Scale, number> = { TEN: 10, HUNDRED: 100, PASS_FAIL: 1 };
const LEVELS = [{ label: 'Tốt', ratio: 1 }, { label: 'Khá', ratio: 0.75 }, { label: 'Đạt', ratio: 0.5 }, { label: 'Chưa đạt', ratio: 0 }];

export function CreateAssignmentPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const dash = useDashboard();
  const [classId, setClassId] = useState(params.get('lop') ?? '');
  const cls = useClass(classId);
  const now = new Date();
  const [f, setF] = useState({
    title: '', instructions: '', types: ['FILE'] as string[], ext: '', scale: 'TEN' as Scale, late: 'ACCEPT_FLAG', perDay: 10, maxPen: 50, zero: false,
    categoryId: '', openAt: toVnLocalInput(now), dueAt: toVnLocalInput(new Date(now.getTime() + 7 * 86400_000)), closeAt: '', publish: true
  });
  const [criteria, setCriteria] = useState<Array<{ title: string; points: string }>>([]);
  const [error, setError] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));
  const max = MAX[f.scale];
  const rubricSum = criteria.reduce((s, c) => s + (Number(c.points.replace(',', '.')) || 0), 0);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setFields({});
    if (!classId) return setError(t('newAsg.class'));
    if (criteria.length && Math.abs(rubricSum - max) > 1e-9) return setError(t('newAsg.rubricHint', { max }));
    setBusy(true);
    try {
      let rubricId: string | null = null;
      if (criteria.length) {
        const r = await api<{ id: string }>('/rubrics', { method: 'POST', body: {
          title: `${f.title} – rubric`,
          criteria: criteria.map((c, i) => { const p = Number(c.points.replace(',', '.')); return { id: `c${i + 1}`, title: c.title, levels: LEVELS.map((l) => ({ label: l.label, points: Math.round(p * l.ratio * 100) / 100 })) }; })
        } });
        rubricId = r.id;
      }
      const a = await api<{ id: string }>('/assignments', { method: 'POST', body: {
        title: f.title, instructions: f.instructions, submissionTypes: f.types, gradingScale: f.scale, latePolicy: f.late, rubricId,
        allowedExt: f.ext.split(',').map((x) => x.trim().replace(/^\./, '').toLowerCase()).filter(Boolean),
        latePenaltyPerDay: f.late === 'PENALTY' ? f.perDay : 0, latePenaltyMax: f.late === 'PENALTY' ? f.maxPen : 0, missingAsZero: f.zero
      } });
      const tg = await api<{ id: string }>(`/assignments/${a.id}/targets`, { method: 'POST', body: {
        scope: 'CLASS', classId, categoryId: f.categoryId || null, openAt: f.openAt, dueAt: f.dueAt, closeAt: f.closeAt || null, status: f.publish ? 'PUBLISHED' : 'DRAFT'
      } });
      navigate(`/bai-tap/${tg.id}`, { replace: true });
    } catch (err) {
      if (err instanceof ApiRequestError) setFields(err.fields);
      setError(errorMessage(err));
    } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title={t('newAsg.title')} />
      <form onSubmit={submit} noValidate className="flex max-w-[44rem] flex-col gap-5">
        <Card className="flex flex-col gap-4">
          <TextField label={t('newAsg.name')} value={f.title} onChange={(e) => set('title', e.target.value)} error={fields.title} />
          <div className="flex flex-col gap-1.5"><label htmlFor="ins" className="font-semibold">{t('newAsg.instructions')}</label>
            <textarea id="ins" rows={8} value={f.instructions} onChange={(e) => set('instructions', e.target.value)} className="rounded-[var(--radius-btn)] border border-control bg-card p-3 font-mono" /></div>
          <fieldset><legend className="mb-1 font-semibold">{t('newAsg.types')}</legend>
            {(['FILE', 'TEXT', 'LINK'] as const).map((k) => <Checkbox key={k} label={t(`newAsg.type.${k}`)} checked={f.types.includes(k)} onChange={(e) => set('types', e.target.checked ? [...f.types, k] : f.types.filter((x) => x !== k))} />)}
            {fields.submissionTypes && <p className="text-sm font-semibold text-danger">{fields.submissionTypes}</p>}
          </fieldset>
          <TextField label={t('newAsg.ext')} value={f.ext} onChange={(e) => set('ext', e.target.value)} placeholder="pdf, py, png" error={fields.allowedExt} />
        </Card>
        <Card className="flex flex-col gap-4">
          <SelectField label={t('newAsg.scale')} value={f.scale} onChange={(e) => set('scale', e.target.value as Scale)}>{(['TEN', 'HUNDRED', 'PASS_FAIL'] as const).map((s) => <option key={s} value={s}>{t(`newAsg.scale.${s}`)}</option>)}</SelectField>
          <SelectField label={t('newAsg.late')} value={f.late} onChange={(e) => set('late', e.target.value)}>{(['ACCEPT_FLAG', 'PENALTY', 'REJECT'] as const).map((s) => <option key={s} value={s}>{t(`newAsg.late.${s}`)}</option>)}</SelectField>
          {f.late === 'PENALTY' && <div className="grid grid-cols-2 gap-3"><TextField label={t('newAsg.perDay')} type="number" min={1} max={100} value={f.perDay} onChange={(e) => set('perDay', Number(e.target.value))} error={fields.latePenaltyPerDay} /><TextField label={t('newAsg.max')} type="number" min={1} max={100} value={f.maxPen} onChange={(e) => set('maxPen', Number(e.target.value))} /></div>}
          <Checkbox label={t('newAsg.zero')} checked={f.zero} onChange={(e) => set('zero', e.target.checked)} />
          {f.scale !== 'PASS_FAIL' && (
            <fieldset className="flex flex-col gap-3"><legend className="font-semibold">{t('newAsg.rubric')}</legend>
              {criteria.map((c, i) => (
                <div key={i} className="grid grid-cols-[1fr_6rem_auto] gap-2">
                  <input aria-label={t('newAsg.rubricName')} placeholder={t('newAsg.rubricName')} value={c.title} onChange={(e) => setCriteria(criteria.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} className="min-h-12 rounded-[var(--radius-btn)] border border-control bg-card px-3" />
                  <input aria-label={t('newAsg.rubricPoints')} inputMode="decimal" placeholder={t('newAsg.rubricPoints')} value={c.points} onChange={(e) => setCriteria(criteria.map((x, j) => (j === i ? { ...x, points: e.target.value } : x)))} className="min-h-12 rounded-[var(--radius-btn)] border border-control bg-card px-3" />
                  <button type="button" className="min-h-11 px-2 text-danger" aria-label={t('sub.remove')} onClick={() => setCriteria(criteria.filter((_, j) => j !== i))}>✕</button>
                </div>
              ))}
              {criteria.length < 8 && <div><Button type="button" variant="secondary" onClick={() => setCriteria([...criteria, { title: '', points: '' }])}>{t('newAsg.rubricAdd')}</Button></div>}
              {criteria.length > 0 && <p className={`text-sm ${Math.abs(rubricSum - max) < 1e-9 ? 'text-success' : 'text-danger'}`}>{rubricSum} / {max} — {t('newAsg.rubricHint', { max })}</p>}
            </fieldset>
          )}
        </Card>
        <Card className="flex flex-col gap-4">
          <SelectField label={t('newAsg.class')} value={classId} onChange={(e) => { setClassId(e.target.value); set('categoryId', ''); }}>
            <option value="">—</option>{dash.data?.classes.filter((c) => c.myRole !== 'STUDENT').map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </SelectField>
          {cls.data && <SelectField label={t('newAsg.category')} value={f.categoryId} onChange={(e) => set('categoryId', e.target.value)}><option value="">—</option>{cls.data.categories.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.weight}%)</option>)}</SelectField>}
          <TextField label={t('newAsg.openAt')} type="datetime-local" value={f.openAt} onChange={(e) => set('openAt', e.target.value)} error={fields.openAt} />
          <TextField label={t('newAsg.dueAt')} type="datetime-local" value={f.dueAt} onChange={(e) => set('dueAt', e.target.value)} error={fields.dueAt} />
          <TextField label={t('newAsg.closeAt')} type="datetime-local" value={f.closeAt} onChange={(e) => set('closeAt', e.target.value)} error={fields.closeAt} />
          <Checkbox label={t('newAsg.publish')} checked={f.publish} onChange={(e) => set('publish', e.target.checked)} />
        </Card>
        {error && <Alert tone="danger">{error}</Alert>}
        <Button type="submit" loading={busy}>{t('newAsg.submit')}</Button>
      </form>
    </>
  );
}
