import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Alert, Button, Card, PageHeader, Spinner } from '../../components/ui';
import { Markdown } from '../../components/Markdown';
import { StatusBadge } from '../../components/StatusBadge';
import { t } from '../../i18n';
import { errorMessage } from '../../lib/api';
import { fmt, fmtScore, fmtSize, urgency } from '../../lib/format';
import { fileUrl, useSubmit, useTarget, useWithdraw, type TargetDetail } from '../../lib/learning';

export function TargetPage() {
  const { id = '' } = useParams();
  const q = useTarget(id);
  if (q.isLoading) return <Spinner label={t('common.loading')} />;
  if (q.isError || !q.data) return <Alert tone="danger">{errorMessage(q.error)}</Alert>;
  const d = q.data;
  return (
    <>
      <Link to={d.role === 'STAFF' && d.class ? `/lop/${d.class.id}` : '/bai-tap'} className="mb-4 inline-flex min-h-11 items-center font-semibold text-accent-ink">{t('common.back')}</Link>
      <PageHeader eyebrow={d.class?.name} title={d.assignment.title}
        actions={d.role === 'STAFF' ? <Link to={`/bai-tap/${d.id}/nop`} className="inline-flex min-h-12 items-center rounded-[var(--radius-btn)] bg-accent px-5 font-semibold text-on-accent">{t('grade.list')}</Link> : d.me && <StatusBadge status={d.me.status} label={d.me.statusLabel} />} />
      <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
        <div className="flex flex-col gap-5">
          <Card>
            <h2 className="mb-3 font-display text-2xl font-semibold">{t('asg.instructions')}</h2>
            {d.assignment.instructions ? <Markdown source={d.assignment.instructions} /> : <p className="text-ink-muted">—</p>}
          </Card>
          {d.role === 'STUDENT' && d.me && (d.me.versions.length > 0 || d.me.grade) && <MyResult d={d} />}
        </div>
        <div className="flex flex-col gap-5">
          <Rules d={d} />
          {d.role === 'STUDENT' && <SubmitForm d={d} />}
          {d.role === 'STAFF' && d.accessCode && <Card><p className="eyebrow mb-1">{t('open.code')}</p><p className="font-mono text-3xl font-semibold tracking-widest">{d.accessCode}</p></Card>}
        </div>
      </div>
    </>
  );
}

function Rules({ d }: { d: TargetDetail }) {
  const a = d.assignment;
  const urgent = d.role === 'STUDENT' && urgency(d.dueAt) === 'URGENT';
  return (
    <Card>
      <h2 className="mb-3 font-display text-2xl font-semibold">{t('asg.rules')}</h2>
      <dl className="flex flex-col gap-1">
        <div><dt className="meta">{t('asg.due')}</dt><dd className={`text-lg font-semibold ${urgent ? 'text-danger' : ''}`}>{fmt(d.dueAt)}{urgent ? ` · ${t('status.overdueSoon')}` : ''}</dd></div>
        <div><dt className="meta">{t('asg.closeAt')}</dt><dd>{fmt(d.closeAt)}</dd></div>
      </dl>
      <ul className="mt-3 list-disc pl-5 text-ink-soft">
        {a.submissionTypes.includes('FILE') && <li>{t('asg.rule.files', { n: a.maxFiles, mb: a.maxFileSizeMb })}</li>}
        {a.allowedExt.length > 0 && <li>{t('asg.rule.ext', { list: a.allowedExt.map((e) => `.${e}`).join(', ') })}</li>}
        <li>{t(`asg.rule.late.${a.latePolicy}`, { p: a.latePenaltyPerDay, m: a.latePenaltyMax })}</li>
      </ul>
    </Card>
  );
}

function MyResult({ d }: { d: TargetDetail }) {
  const me = d.me!;
  const withdraw = useWithdraw(d.id);
  const g = me.grade;
  return (
    <Card>
      {g?.status === 'REVISION_REQUESTED' && <Alert tone="warn"><p className="font-semibold">{t('sub.revision')}</p><p>{g.feedback}</p></Alert>}
      {g?.status === 'RELEASED' && (
        <div className="mb-4">
          <h2 className="font-display text-2xl font-semibold">{t('sub.grade')}</h2>
          <p className="my-2 font-display text-5xl font-semibold">{fmtScore(g.finalScore, d.assignment.gradingScale)}</p>
          {g.feedback && <><p className="meta">{t('sub.feedback')}</p><p className="whitespace-pre-wrap">{g.feedback}</p></>}
          {d.assignment.rubric && g.rubricPicks && (
            <ul className="mt-3 flex flex-col gap-1">
              {d.assignment.rubric.criteria.map((c) => <li key={c.id} className="flex justify-between gap-3 border-b border-rule py-1"><span>{c.title}</span><span className="font-semibold">{c.levels[g.rubricPicks![c.id] ?? 0]?.label}</span></li>)}
            </ul>
          )}
        </div>
      )}
      {!g && me.versions.length > 0 && <p className="mb-3 text-ink-muted">{t('sub.noGradeYet')}</p>}
      {me.versions.length > 0 && (
        <>
          <h3 className="mb-2 font-display text-xl font-semibold">{t('sub.history')}</h3>
          <ul className="flex flex-col gap-3">
            {me.versions.map((v, i) => (
              <li key={v.id} className="rounded-[var(--radius-row)] border border-rule p-3">
                <p className="flex flex-wrap items-center gap-x-3"><span className="font-semibold">{t('sub.version', { n: v.version })}</span><span className="meta">{fmt(v.submittedAt)}</span>{v.isLate && <span className="meta font-semibold text-warn">{t('sub.late', { n: v.lateDays })}</span>}{v.state === 'WITHDRAWN' && <span className="meta">(đã rút)</span>}</p>
                <p className="meta font-mono">{v.receiptCode}</p>
                {v.text && <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-ink-soft">{v.text}</p>}
                <ul className="mt-1 flex flex-col">{v.files.map((f) => <li key={f.id}><FileLink id={f.id} name={f.originalName} size={f.sizeBytes} /></li>)}</ul>
                {v.links.map((l) => <p key={l}><a className="break-all text-accent-ink underline" href={l} target="_blank" rel="noopener noreferrer nofollow">{l}</a></p>)}
                {i === 0 && v.state === 'SUBMITTED' && ['SUBMITTED', 'SUBMITTED_LATE', 'RESUBMITTED'].includes(me.status) && urgency(d.dueAt) !== 'OVERDUE' && (
                  <button type="button" className="mt-2 min-h-11 font-semibold text-danger underline" disabled={withdraw.isPending}
                    onClick={() => { if (window.confirm(t('sub.withdrawConfirm'))) withdraw.mutate(v.id); }}>{t('sub.withdraw')}</button>
                )}
              </li>
            ))}
          </ul>
          {withdraw.isError && <Alert tone="danger">{errorMessage(withdraw.error)}</Alert>}
        </>
      )}
    </Card>
  );
}

export function FileLink({ id, name, size }: { id: string; name: string; size: number }) {
  const [busy, setBusy] = useState(false);
  return (
    <button type="button" className="inline-flex min-h-11 items-center gap-2 text-left text-accent-ink underline" disabled={busy}
      onClick={() => { setBusy(true); fileUrl(id, false).then((r) => window.open(r.url, '_blank', 'noopener')).finally(() => setBusy(false)); }}>
      {name} <span className="meta no-underline">({fmtSize(size)})</span>
    </button>
  );
}

const draftKey = (id: string) => `ta-draft:${id}`;

function SubmitForm({ d }: { d: TargetDetail }) {
  const a = d.assignment;
  const me = d.me!;
  const canSubmit = ['NOT_SUBMITTED', 'MISSING', 'SUBMITTED', 'SUBMITTED_LATE', 'REVISION_REQUESTED', 'RESUBMITTED', 'GRADING'].includes(me.status) && new Date(d.closeAt).getTime() > Date.now();
  const [files, setFiles] = useState<File[]>([]);
  const [text, setText] = useState(() => localStorage.getItem(draftKey(d.id)) ?? '');
  const [links, setLinks] = useState('');
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<string | null>(null);
  const textRef = useRef(text);
  textRef.current = text;
  const submit = useSubmit(d.id, (name, r) => setProgress((p) => ({ ...p, [name]: r })));

  // Tự lưu bản nháp bài viết trên máy mỗi 10 giây (HS-05).
  useEffect(() => {
    const timer = setInterval(() => localStorage.setItem(draftKey(d.id), textRef.current), 10_000);
    return () => clearInterval(timer);
  }, [d.id]);

  if (!canSubmit) return null;
  // Sao chép FileList ngay: input bị xoá giá trị sau onChange nên danh sách sẽ rỗng nếu đọc trễ trong setState.
  const onFiles = (list: FileList | null) => { const picked = list ? Array.from(list) : []; if (picked.length) setFiles((prev) => [...prev, ...picked].slice(0, a.maxFiles)); };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const linkList = links.split('\n').map((l) => l.trim()).filter(Boolean);
    if (linkList.some((l) => !/^https:\/\//i.test(l))) return setError(t('sub.error.links'));
    if (!files.length && !text.trim() && !linkList.length) return setError(t('sub.error.empty'));
    submit.mutate({ files, text, links: linkList }, {
      onSuccess: (r) => { setReceipt(r.receiptCode); setFiles([]); setProgress({}); localStorage.removeItem(draftKey(d.id)); },
      onError: (err) => setError(errorMessage(err))
    });
  };

  return (
    <Card>
      <h2 className="mb-3 font-display text-2xl font-semibold">{me.versions.length ? t('sub.resubmit') : t('sub.title')}</h2>
      {receipt && <div className="mb-4"><Alert tone="success"><p className="font-semibold">{t('sub.receipt')}</p><p className="font-mono text-2xl font-semibold">{receipt}</p><p className="meta">{t('sub.receiptHint')}</p></Alert></div>}
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        {a.submissionTypes.includes('FILE') && (
          <div>
            <p className="mb-1 font-semibold">{t('sub.files')}</p>
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex min-h-12 cursor-pointer items-center rounded-[var(--radius-btn)] border border-control bg-card px-5 font-semibold hover:bg-paper-sunken">
                {t('sub.pick')}
                <input type="file" multiple className="sr-only" accept={a.allowedExt.map((e) => `.${e}`).join(',') || undefined} onChange={(e) => { onFiles(e.target.files); e.target.value = ''; }} />
              </label>
              <label className="inline-flex min-h-12 cursor-pointer items-center rounded-[var(--radius-btn)] border border-control bg-card px-5 font-semibold hover:bg-paper-sunken">
                {t('sub.camera')}
                <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => { onFiles(e.target.files); e.target.value = ''; }} />
              </label>
            </div>
            <ul className="mt-2 flex flex-col gap-1">
              {files.map((f, i) => (
                <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-2 rounded-[var(--radius-row)] bg-paper-sunken px-3 py-1">
                  <span className="min-w-0 truncate">{f.name} <span className="meta">({fmtSize(f.size)})</span></span>
                  {submit.isPending ? <span className="meta" role="status">{t('sub.uploading', { pct: Math.round((progress[f.name] ?? 0) * 100) })}</span>
                    : <button type="button" className="min-h-11 px-2 font-semibold text-danger" onClick={() => setFiles(files.filter((_, j) => j !== i))}>{t('sub.remove')}</button>}
                </li>
              ))}
            </ul>
          </div>
        )}
        {a.submissionTypes.includes('TEXT') && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="sub-text" className="font-semibold">{t('sub.text')}</label>
            <textarea id="sub-text" rows={6} value={text} onChange={(e) => setText(e.target.value)} className="rounded-[var(--radius-btn)] border border-control bg-card p-3 text-base" />
            <p className="text-sm text-ink-muted">{t('sub.textHint')}</p>
          </div>
        )}
        {a.submissionTypes.includes('LINK') && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="sub-links" className="font-semibold">{t('sub.links')}</label>
            <textarea id="sub-links" rows={3} value={links} onChange={(e) => setLinks(e.target.value)} className="rounded-[var(--radius-btn)] border border-control bg-card p-3 font-mono text-base" />
          </div>
        )}
        {error && <Alert tone="danger">{error}</Alert>}
        <Button type="submit" loading={submit.isPending}>{submit.isPending ? t('sub.submitting') : t('sub.submit')}</Button>
      </form>
    </Card>
  );
}
