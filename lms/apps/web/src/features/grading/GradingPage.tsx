import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Alert, Button, Card, PageHeader, Spinner } from '../../components/ui';
import { t } from '../../i18n';
import { errorMessage } from '../../lib/api';
import { fmt, fmtScore } from '../../lib/format';
import { useGradeActions, useStudentView, useSubmissions, useTemplates, type StaffStudentView } from '../../lib/learning';
import { FileViewer } from './FileViewer';
import { Markdown } from '../../components/Markdown';

const SCALE_MAX = { TEN: 10, HUNDRED: 100, PASS_FAIL: 1 } as const;

export function GradingPage() {
  const { id = '', studentId = '' } = useParams();
  const q = useStudentView(id, studentId);
  if (q.isLoading) return <Spinner label={t('common.loading')} />;
  if (q.isError || !q.data) return <Alert tone="danger">{errorMessage(q.error)}</Alert>;
  // key: đổi học sinh thì khởi tạo lại form
  return <Grader key={studentId} id={id} studentId={studentId} data={q.data} />;
}

function Grader({ id, studentId, data }: { id: string; studentId: string; data: StaffStudentView }) {
  const navigate = useNavigate();
  const list = useSubmissions(id);
  const templates = useTemplates();
  const actions = useGradeActions(id, studentId);
  const { target, rubric, grade } = data;
  const versions = data.submissions;
  const [verIdx, setVerIdx] = useState(0);
  const ver = versions[verIdx];
  const [fileIdx, setFileIdx] = useState(0);
  const [raw, setRaw] = useState<string>(grade?.rawScore?.toString() ?? '');
  const [picks, setPicks] = useState<Record<string, number>>(grade?.rubricPicks ?? {});
  const [feedback, setFeedback] = useState(grade?.feedback ?? '');
  const [reason, setReason] = useState('');
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);
  const released = grade?.status === 'RELEASED';
  const max = SCALE_MAX[target.scale];

  const neighbors = useMemo(() => {
    const rows = list.data?.rows ?? [];
    const i = rows.findIndex((r) => r.student.id === studentId);
    return { prev: i > 0 ? rows[i - 1] : undefined, next: i >= 0 ? rows[i + 1] : undefined };
  }, [list.data, studentId]);

  const save = useCallback(() => {
    setMsg(null);
    const body = rubric ? { rubricPicks: picks, feedback, ...(reason ? { reason } : {}) } : { rawScore: raw === '' ? null : Number(raw.replace(',', '.')), feedback, ...(reason ? { reason } : {}) };
    actions.save.mutate(body, {
      onSuccess: (r) => setMsg({ tone: 'success', text: `${t('grade.saved')} ${t('grade.final', { score: fmtScore(r.finalScore, target.scale) })}` }),
      onError: (e) => setMsg({ tone: 'danger', text: errorMessage(e) })
    });
  }, [actions.save, rubric, picks, raw, feedback, reason, target.scale]);

  // Phím tắt chấm nhanh (GV-07): Ctrl/Cmd+S lưu, Alt+←/→ đổi học sinh.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); }
      if (e.altKey && e.key === 'ArrowLeft' && neighbors.prev) navigate(`/bai-tap/${id}/cham/${neighbors.prev.student.id}`);
      if (e.altKey && e.key === 'ArrowRight' && neighbors.next) navigate(`/bai-tap/${id}/cham/${neighbors.next.student.id}`);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [save, navigate, neighbors, id]);

  const files = ver?.files ?? [];
  const file = files[fileIdx];
  const rubricTotal = rubric ? rubric.criteria.reduce((s, c) => s + (c.levels[picks[c.id] ?? -1]?.points ?? 0), 0) : 0;
  const rubricComplete = !rubric || rubric.criteria.every((c) => picks[c.id] !== undefined);

  return (
    <>
      <Link to={`/bai-tap/${id}/nop`} className="mb-4 inline-flex min-h-11 items-center font-semibold text-accent-ink">{t('common.back')}</Link>
      <PageHeader eyebrow={target.title} title={data.student.fullName} lead={t('grade.shortcuts')}
        actions={<>
          <Link aria-disabled={!neighbors.prev} className={`inline-flex min-h-12 items-center rounded-[var(--radius-btn)] border border-control bg-card px-4 font-semibold ${neighbors.prev ? '' : 'pointer-events-none opacity-50'}`} to={neighbors.prev ? `/bai-tap/${id}/cham/${neighbors.prev.student.id}` : '#'}>{t('grade.prev')}</Link>
          <Link aria-disabled={!neighbors.next} className={`inline-flex min-h-12 items-center rounded-[var(--radius-btn)] border border-control bg-card px-4 font-semibold ${neighbors.next ? '' : 'pointer-events-none opacity-50'}`} to={neighbors.next ? `/bai-tap/${id}/cham/${neighbors.next.student.id}` : '#'}>{t('grade.next')}</Link>
        </>} />

      <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
        <Card>
          {!ver ? <p className="text-ink-muted">{t('grade.noVersion')}</p> : (
            <>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-2 font-semibold">{t('grade.viewing', { n: ver.version })}
                  <select className="min-h-11 rounded-[var(--radius-btn)] border border-control bg-card px-2" value={verIdx} onChange={(e) => { setVerIdx(Number(e.target.value)); setFileIdx(0); }}>
                    {versions.map((v, i) => <option key={v.id} value={i}>{t('sub.version', { n: v.version })} · {fmt(v.submittedAt)}</option>)}
                  </select>
                </label>
                {ver.isLate && <span className="meta font-semibold text-warn">{t('sub.late', { n: ver.lateDays })}</span>}
                <span className="meta font-mono">{ver.receiptCode}</span>
              </div>
              {files.length > 1 && <div className="mb-3 flex flex-wrap gap-2">{files.map((f, i) => <button key={f.id} type="button" onClick={() => setFileIdx(i)} className={`min-h-11 rounded-full border px-3 ${i === fileIdx ? 'border-accent bg-accent-soft font-semibold' : 'border-control'}`}>{f.name}</button>)}</div>}
              {file && <FileViewer key={file.id} file={file} />}
              {ver.text && <div className="mt-3 rounded-[var(--radius-row)] bg-paper-sunken p-3"><Markdown source={ver.text} /></div>}
              {ver.links.map((l) => <p key={l}><a className="break-all text-accent-ink underline" href={l} target="_blank" rel="noopener noreferrer nofollow">{l}</a></p>)}

              <h3 className="mt-5 mb-2 font-display text-xl font-semibold">{t('grade.comments')}</h3>
              <ul className="mb-3 flex flex-col gap-2">
                {ver.comments.map((c) => (
                  <li key={c.id} className="flex items-start justify-between gap-2 rounded-[var(--radius-row)] border border-rule p-2">
                    <span><span className="meta">{c.author}</span><span className="block whitespace-pre-wrap">{c.body}</span></span>
                    <button type="button" className="min-h-11 px-2 text-danger" aria-label="Xoá nhận xét" onClick={() => actions.delComment.mutate(c.id)}>✕</button>
                  </li>
                ))}
              </ul>
              <div className="flex flex-col gap-2">
                <textarea aria-label={t('grade.addComment')} rows={2} value={comment} onChange={(e) => setComment(e.target.value)} className="rounded-[var(--radius-btn)] border border-control bg-card p-3" />
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" disabled={!comment.trim()} loading={actions.comment.isPending} onClick={() => actions.comment.mutate({ submissionId: ver.id, body: comment.trim(), fileId: file?.id }, { onSuccess: () => setComment('') })}>{t('grade.addComment')}</Button>
                </div>
              </div>
            </>
          )}
        </Card>

        <Card className="h-fit lg:sticky lg:top-20">
          <h2 className="mb-3 font-display text-2xl font-semibold">{t('grade.title')}</h2>
          {grade?.status === 'REVISION_REQUESTED' && <Alert tone="warn">{t('sub.revision')} {grade.feedback}</Alert>}
          {released && <div className="mb-3"><Alert tone="info">{t('grade.released')} {fmtScore(grade.finalScore, target.scale)}</Alert></div>}
          {rubric ? (
            <div className="flex flex-col gap-4">
              {rubric.criteria.map((c) => (
                <fieldset key={c.id}><legend className="mb-1 font-semibold">{c.title}</legend>
                  <div className="flex flex-wrap gap-2">
                    {c.levels.map((l, i) => (
                      <label key={i} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--radius-btn)] border px-3 ${picks[c.id] === i ? 'border-accent bg-accent-soft font-semibold' : 'border-control'}`}>
                        <input type="radio" className="sr-only" name={`c-${c.id}`} checked={picks[c.id] === i} onChange={() => setPicks({ ...picks, [c.id]: i })} />{l.label} · {l.points}
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
              <p className="font-semibold">{t('grade.raw', { max })}: {rubricComplete ? rubricTotal : '—'}</p>
            </div>
          ) : (
            <label className="flex flex-col gap-1.5 font-semibold">{t('grade.raw', { max })}
              <input inputMode="decimal" value={raw} onChange={(e) => setRaw(e.target.value)} className="min-h-12 rounded-[var(--radius-btn)] border border-control bg-card px-4 text-lg" />
            </label>
          )}
          <label className="mt-4 flex flex-col gap-1.5 font-semibold">{t('grade.feedback')}
            <textarea rows={4} value={feedback} onChange={(e) => setFeedback(e.target.value)} className="rounded-[var(--radius-btn)] border border-control bg-card p-3 font-normal" />
          </label>
          {templates.data && templates.data.length > 0 && (
            <div className="mt-2"><p className="meta">{t('grade.templates')}</p>
              <div className="flex flex-wrap gap-2">{templates.data.slice(0, 8).map((tp) => <button key={tp.id} type="button" className="min-h-11 rounded-full border border-control px-3 text-left hover:bg-paper-sunken" onClick={() => setFeedback((f) => (f ? `${f}\n${tp.body}` : tp.body))}>{tp.body.slice(0, 40)}</button>)}</div>
            </div>
          )}
          {released && <label className="mt-4 flex flex-col gap-1.5 font-semibold">{t('grade.reason')}<input value={reason} onChange={(e) => setReason(e.target.value)} className="min-h-12 rounded-[var(--radius-btn)] border border-control bg-card px-4 font-normal" /></label>}
          {msg && <div className="mt-3"><Alert tone={msg.tone}>{msg.text}</Alert></div>}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={save} loading={actions.save.isPending} disabled={!ver || !rubricComplete}>{released ? t('grade.saveEdit') : t('grade.saveDraft')}</Button>
            {grade?.status === 'DRAFT' && <Button variant="secondary" loading={actions.release.isPending} onClick={() => actions.release.mutate(undefined, { onSuccess: () => setMsg({ tone: 'success', text: t('grade.released') }), onError: (e) => setMsg({ tone: 'danger', text: errorMessage(e) }) })}>{t('grade.release')}</Button>}
          </div>
          {ver && !released && (
            <details className="mt-4"><summary className="min-h-11 cursor-pointer font-semibold text-danger">{t('grade.revision')}</summary>
              <RevisionForm onSubmit={(r) => actions.revision.mutate(r, { onSuccess: () => setMsg({ tone: 'success', text: t('grade.saved') }), onError: (e) => setMsg({ tone: 'danger', text: errorMessage(e) }) })} pending={actions.revision.isPending} />
            </details>
          )}
        </Card>
      </div>
    </>
  );
}

function RevisionForm({ onSubmit, pending }: { onSubmit: (reason: string) => void; pending: boolean }) {
  const [r, setR] = useState('');
  return (
    <div className="mt-2 flex flex-col gap-2">
      <label className="font-semibold" htmlFor="rev">{t('grade.revisionReason')}</label>
      <textarea id="rev" rows={3} value={r} onChange={(e) => setR(e.target.value)} className="rounded-[var(--radius-btn)] border border-control bg-card p-3" />
      <Button variant="danger" disabled={!r.trim()} loading={pending} onClick={() => onSubmit(r.trim())}>{t('grade.revision')}</Button>
    </div>
  );
}
