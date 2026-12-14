import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Alert, Button, Card, EmptyState, PageHeader, Spinner } from '../../components/ui';
import { t } from '../../i18n';
import { errorMessage } from '../../lib/api';
import { useCourseEdit, useOutline, type Publish } from '../../lib/learning';

const STATUSES: Publish[] = ['DRAFT', 'PUBLISHED'];

function move<T>(arr: T[], i: number, d: -1 | 1): T[] {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const copy = [...arr];
  [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  return copy;
}

export function CoursePage() {
  const { id = '' } = useParams();
  const q = useOutline(id);
  const edit = useCourseEdit(id);
  const [moduleName, setModuleName] = useState('');
  const [lessonNames, setLessonNames] = useState<Record<string, string>>({});
  if (q.isLoading) return <Spinner label={t('common.loading')} />;
  if (q.isError || !q.data) return <Alert tone="danger">{errorMessage(q.error)}</Alert>;
  const { course, modules, progress, canEdit } = q.data;
  const err = [edit.addModule, edit.patchModule, edit.delModule, edit.reorderModules, edit.addLesson, edit.reorderLessons].find((m) => m.isError)?.error;
  const pct = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <>
      <PageHeader eyebrow={t('nav.courses')} title={course.title} lead={course.description || undefined} />
      {progress.total > 0 && (
        <div className="mb-5"><p className="meta mb-1">{t('course.progress', { done: progress.done, total: progress.total })}</p>
          <div className="h-3 overflow-hidden rounded-full bg-paper-sunken" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div className="h-full bg-success" style={{ width: `${pct}%` }} /></div></div>
      )}
      {err && <Alert tone="danger">{errorMessage(err)}</Alert>}
      {modules.length === 0 && <EmptyState>{t('course.empty')}</EmptyState>}
      <div className="flex flex-col gap-4">
        {modules.map((m, mi) => (
          <Card key={m.id}>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold">{m.title}</h2>
              {canEdit && (
                <div className="flex flex-wrap items-center gap-1">
                  <select aria-label={t('grade.status')} className="min-h-11 rounded-[var(--radius-btn)] border border-control bg-card px-2" value={m.status === 'SCHEDULED' ? 'DRAFT' : m.status} onChange={(e) => edit.patchModule.mutate({ id: m.id, status: e.target.value as Publish })}>
                    {STATUSES.map((s) => <option key={s} value={s}>{t(`course.status.${s}`)}</option>)}
                  </select>
                  <button type="button" className="min-h-11 min-w-11 rounded-[var(--radius-btn)] border border-control" aria-label={`${t('course.up')} ${m.title}`} onClick={() => edit.reorderModules.mutate(move(modules, mi, -1).map((x) => x.id))}>↑</button>
                  <button type="button" className="min-h-11 min-w-11 rounded-[var(--radius-btn)] border border-control" aria-label={`${t('course.down')} ${m.title}`} onClick={() => edit.reorderModules.mutate(move(modules, mi, 1).map((x) => x.id))}>↓</button>
                  <button type="button" className="min-h-11 px-2 font-semibold text-danger" onClick={() => { if (window.confirm(t('course.deleteConfirm'))) edit.delModule.mutate(m.id); }}>✕</button>
                </div>
              )}
            </div>
            <ul className="flex flex-col gap-1">
              {m.lessons.map((l, li) => (
                <li key={l.id} className="flex items-center gap-1">
                  <Link to={`/bai-hoc/${l.id}`} className="flex min-h-12 flex-1 items-center gap-3 rounded-[var(--radius-row)] border border-rule px-4 py-2 hover:border-accent">
                    <span aria-hidden className={l.completed ? 'text-success' : 'text-ink-muted'}>{l.completed ? '✔' : '○'}</span>
                    <span className="flex-1 font-semibold">{l.title}</span>
                    {canEdit && l.status !== 'PUBLISHED' && <span className="meta text-warn">{t(`course.status.${l.status}`)}</span>}
                  </Link>
                  {canEdit && (<>
                    <button type="button" className="min-h-11 min-w-11 rounded-[var(--radius-btn)] border border-control" aria-label={`${t('course.up')} ${l.title}`} onClick={() => edit.reorderLessons.mutate({ moduleId: m.id, ids: move(m.lessons, li, -1).map((x) => x.id) })}>↑</button>
                    <button type="button" className="min-h-11 min-w-11 rounded-[var(--radius-btn)] border border-control" aria-label={`${t('course.down')} ${l.title}`} onClick={() => edit.reorderLessons.mutate({ moduleId: m.id, ids: move(m.lessons, li, 1).map((x) => x.id) })}>↓</button>
                  </>)}
                </li>
              ))}
            </ul>
            {canEdit && (
              <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); const title = (lessonNames[m.id] ?? '').trim(); if (title) edit.addLesson.mutate({ moduleId: m.id, title }, { onSuccess: () => setLessonNames({ ...lessonNames, [m.id]: '' }) }); }}>
                <input aria-label={t('course.lessonName')} placeholder={t('course.lessonName')} value={lessonNames[m.id] ?? ''} onChange={(e) => setLessonNames({ ...lessonNames, [m.id]: e.target.value })} className="min-h-12 min-w-0 flex-1 rounded-[var(--radius-btn)] border border-control bg-card px-4" />
                <Button type="submit" variant="secondary">{t('course.addLesson')}</Button>
              </form>
            )}
          </Card>
        ))}
      </div>
      {canEdit && (
        <form className="mt-5 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (moduleName.trim()) edit.addModule.mutate(moduleName.trim(), { onSuccess: () => setModuleName('') }); }}>
          <input aria-label={t('course.moduleName')} placeholder={t('course.moduleName')} value={moduleName} onChange={(e) => setModuleName(e.target.value)} className="min-h-12 min-w-0 flex-1 rounded-[var(--radius-btn)] border border-control bg-card px-4" />
          <Button type="submit">{t('course.addModule')}</Button>
        </form>
      )}
    </>
  );
}
