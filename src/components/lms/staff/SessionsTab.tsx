import React, { useState } from 'react';
import type { Track } from '../../../content/learn/types';
import type { ClassDetail, ClassSession } from '../../../lib/lms/contract';
import { ATTENDANCE_LABEL, formatDate, safeUrl, sortSessions } from '../../../lib/lms/logic';
import { Button } from '../../ui/Button';
import { useAction, useLms } from '../context';
import { Confirm, Empty, H2, Md, Panel } from '../parts';
import { SessionForm } from './SessionForm';

const attendanceLine = (detail: ClassDetail, s: ClassSession): string => {
  const of = (status: string) => detail.students.filter((st) => s.attendance[st.id] === status);
  const present = of('present').length;
  const away = (['late', 'absent'] as const).flatMap((k) => (of(k).length ? [`${ATTENDANCE_LABEL[k]}: ${of(k).map((x) => x.name).join(', ')}`] : []));
  if (!present && !away.length) return 'Chưa điểm danh';
  return [`Có mặt: ${present}/${detail.students.length}`, ...away].join(' · ');
};

export const SessionsTab: React.FC<{ detail: ClassDetail; track?: Track; onSaved: (message: string) => void }> = ({ detail, track, onSaved }) => {
  const { api } = useLms();
  const remove = useAction();
  const [editing, setEditing] = useState<ClassSession | 'new'>();
  const [deleting, setDeleting] = useState<ClassSession>();

  if (editing) {
    const initial = editing === 'new' ? undefined : editing;
    return (
      <Panel className="max-w-3xl">
        <div className="mb-5"><H2>{initial ? `Sửa buổi ${initial.number}` : 'Ghi buổi học'}</H2></div>
        <SessionForm detail={detail} track={track} initial={initial} onCancel={() => setEditing(undefined)} onSaved={() => { setEditing(undefined); onSaved('Đã lưu buổi học.'); }} />
      </Panel>
    );
  }

  const confirmDelete = async () => {
    if (!deleting || !(await remove.run(() => api.deleteSession(deleting.id)))) return;
    setDeleting(undefined);
    onSaved(`Đã xóa buổi ${deleting.number}.`);
  };

  return (
    <div className="max-w-3xl space-y-4">
      <Button onClick={() => setEditing('new')}>Ghi buổi học</Button>
      {detail.sessions.length === 0 && <Empty title="Chưa ghi buổi nào">Sau mỗi buổi, ghi tóm tắt và điểm danh. Tiến độ lộ trình của học viên tính từ đây.</Empty>}
      {sortSessions(detail.sessions).map((s) => (
        <Panel key={s.id}>
          <p className="meta">Buổi {s.number} · {formatDate(s.date)}</p>
          <h3 className="mt-1 text-lg font-semibold break-words">{s.title}</h3>
          <p className="mt-1 text-ink-muted break-words">{attendanceLine(detail, s)}</p>
          {s.summary && (
            <details className="mt-1">
              <summary className="min-h-11 cursor-pointer py-2 font-semibold text-accent-ink">Tóm tắt bài</summary>
              <Md>{s.summary}</Md>
            </details>
          )}
          {safeUrl(s.recordingUrl) && <a href={safeUrl(s.recordingUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-accent-ink underline underline-offset-4">Mở link xem lại</a>}
          <div className="mt-3 flex gap-2">
            <Button variant="outline" onClick={() => setEditing(s)} aria-label={`Sửa buổi ${s.number}`}>Sửa</Button>
            <Button variant="ghost" className="!text-danger" onClick={() => { remove.setError(''); setDeleting(s); }} aria-label={`Xóa buổi ${s.number}`}>Xóa</Button>
          </div>
        </Panel>
      ))}
      <Confirm open={!!deleting} title={`Xóa buổi ${deleting?.number}?`} confirmLabel="Xóa buổi học" busy={remove.busy} error={remove.error} onConfirm={() => void confirmDelete()} onClose={() => setDeleting(undefined)}>
        Tóm tắt, link xem lại và điểm danh của buổi "{deleting?.title}" sẽ mất, không khôi phục được.
      </Confirm>
    </div>
  );
};
