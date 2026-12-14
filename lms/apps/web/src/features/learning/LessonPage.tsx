import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { ATTACHMENT_KINDS } from '@ta-lms/shared';
import { Alert, Button, Card, PageHeader, Spinner } from '../../components/ui';
import { Markdown } from '../../components/Markdown';
import { t } from '../../i18n';
import { errorMessage } from '../../lib/api';
import { useMe } from '../../lib/queries';
import { useComplete, useLesson, useLessonSave, type Lesson, type Publish } from '../../lib/learning';

export function LessonPage() {
  const { id = '' } = useParams();
  const q = useLesson(id);
  const { data: me } = useMe();
  const complete = useComplete(id);
  const [editing, setEditing] = useState(false);
  if (q.isLoading) return <Spinner label={t('common.loading')} />;
  if (q.isError || !q.data) return <Alert tone="danger">{errorMessage(q.error)}</Alert>;
  const l = q.data;
  const admin = me?.roles.includes('ADMIN') ?? false;
  if (editing) return <LessonEditor key={l.id} lesson={l} onDone={() => setEditing(false)} />;
  return (
    <>
      <Link to={`/khoa/${l.courseId}`} className="mb-4 inline-flex min-h-11 items-center font-semibold text-accent-ink">{t('lesson.back')}</Link>
      <PageHeader eyebrow={l.moduleTitle} title={l.title} actions={admin && <Button variant="secondary" onClick={() => setEditing(true)}>{t('lesson.edit')}</Button>} />
      <Card><Markdown source={l.content} /></Card>
      {l.attachments.map((a, i) => (
        <Card key={i} className="mt-4">
          <h2 className="mb-2 font-display text-xl font-semibold">{a.title}</h2>
          {a.embedUrl ? <iframe src={a.embedUrl} title={a.title} loading="lazy" allowFullScreen referrerPolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-presentation allow-popups" className="aspect-video w-full rounded-[var(--radius-row)] border border-rule" />
            : <a className="break-all text-accent-ink underline" href={a.url} target="_blank" rel="noopener noreferrer nofollow">{a.url}</a>}
          {a.embedUrl && <p className="mt-2"><a className="text-accent-ink underline" href={a.url} target="_blank" rel="noopener noreferrer nofollow">{a.url}</a></p>}
        </Card>
      ))}
      <div className="mt-5"><Button variant={l.completed ? 'secondary' : 'primary'} loading={complete.isPending} onClick={() => complete.mutate(!l.completed)}>{l.completed ? t('lesson.undone') : t('lesson.done')}</Button></div>
    </>
  );
}

function LessonEditor({ lesson, onDone }: { lesson: Lesson; onDone: () => void }) {
  const save = useLessonSave(lesson.id);
  const [title, setTitle] = useState(lesson.title);
  const [content, setContent] = useState(lesson.content);
  const [status, setStatus] = useState<Publish>(lesson.status === 'SCHEDULED' ? 'DRAFT' : lesson.status);
  const [atts, setAtts] = useState(lesson.attachments.map(({ kind, url, title: tt }) => ({ kind, url, title: tt })));
  return (
    <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); save.mutate({ title, content, status, attachments: atts }, { onSuccess: onDone }); }}>
      <PageHeader title={t('lesson.edit')} />
      <label className="flex flex-col gap-1.5 font-semibold">{t('lesson.title')}<input value={title} onChange={(e) => setTitle(e.target.value)} className="min-h-12 rounded-[var(--radius-btn)] border border-control bg-card px-4 font-normal" /></label>
      <label className="flex flex-col gap-1.5 font-semibold">{t('grade.status')}
        <select value={status} onChange={(e) => setStatus(e.target.value as Publish)} className="min-h-12 rounded-[var(--radius-btn)] border border-control bg-card px-4 font-normal"><option value="DRAFT">{t('course.status.DRAFT')}</option><option value="PUBLISHED">{t('course.status.PUBLISHED')}</option></select></label>
      <div className="grid gap-4 lg:grid-cols-2">
        <label className="flex flex-col gap-1.5 font-semibold">{t('lesson.content')}<textarea rows={16} value={content} onChange={(e) => setContent(e.target.value)} className="rounded-[var(--radius-btn)] border border-control bg-card p-3 font-mono text-base font-normal" /></label>
        <div><p className="mb-1.5 font-semibold">{t('lesson.preview')}</p><Card><Markdown source={content} /></Card></div>
      </div>
      <fieldset className="flex flex-col gap-3"><legend className="font-semibold">{t('lesson.attachments')}</legend>
        {atts.map((a, i) => (
          <div key={i} className="grid gap-2 rounded-[var(--radius-row)] border border-rule p-3 sm:grid-cols-[8rem_1fr_1fr_auto]">
            <select aria-label={t('lesson.kind')} value={a.kind} onChange={(e) => setAtts(atts.map((x, j) => (j === i ? { ...x, kind: e.target.value } : x)))} className="min-h-12 rounded-[var(--radius-btn)] border border-control bg-card px-2">{ATTACHMENT_KINDS.map((k) => <option key={k}>{k}</option>)}</select>
            <input aria-label={t('lesson.url')} placeholder={t('lesson.url')} value={a.url} onChange={(e) => setAtts(atts.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} className="min-h-12 rounded-[var(--radius-btn)] border border-control bg-card px-3" />
            <input aria-label={t('lesson.attTitle')} placeholder={t('lesson.attTitle')} value={a.title} onChange={(e) => setAtts(atts.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} className="min-h-12 rounded-[var(--radius-btn)] border border-control bg-card px-3" />
            <button type="button" className="min-h-11 px-3 text-danger" aria-label={t('sub.remove')} onClick={() => setAtts(atts.filter((_, j) => j !== i))}>✕</button>
          </div>
        ))}
        <div><Button type="button" variant="secondary" onClick={() => setAtts([...atts, { kind: 'youtube', url: '', title: '' }])}>{t('lesson.addAttachment')}</Button></div>
      </fieldset>
      {save.isError && <Alert tone="danger">{errorMessage(save.error)}</Alert>}
      <div className="flex gap-2"><Button type="submit" loading={save.isPending}>{t('lesson.save')}</Button><Button type="button" variant="ghost" onClick={onDone}>{t('common.cancel')}</Button></div>
    </form>
  );
}
