import React, { useState } from 'react';
import type { Track } from '../../../content/learn/types';
import type { Assignment, ClassDetail } from '../../../lib/lms/contract';
import { findSubmission, formatDateTime } from '../../../lib/lms/logic';
import { Button } from '../../ui/Button';
import { useAction, useLms } from '../context';
import { Confirm, Empty, H2, Md, Panel } from '../parts';
import { AssignmentForm } from './AssignmentForm';

export const AssignmentsTab: React.FC<{ detail: ClassDetail; track?: Track; onSaved: (message: string) => void }> = ({ detail, track, onSaved }) => {
  const { api } = useLms();
  const remove = useAction();
  const [editing, setEditing] = useState<Assignment | 'new'>();
  const [deleting, setDeleting] = useState<Assignment>();

  if (editing) {
    const initial = editing === 'new' ? undefined : editing;
    return (
      <Panel className="max-w-3xl">
        <div className="mb-5"><H2>{initial ? 'Sửa bài tập' : 'Giao bài mới'}</H2></div>
        <AssignmentForm
          classId={detail.class.id}
          track={track}
          initial={initial}
          onCancel={() => setEditing(undefined)}
          onSaved={(a) => {
            setEditing(undefined);
            onSaved(initial ? `Đã lưu "${a.title}".` : `Đã giao "${a.title}" cho ${detail.students.length} học viên.`);
          }}
        />
      </Panel>
    );
  }

  const confirmDelete = async () => {
    if (!deleting || !(await remove.run(() => api.deleteAssignment(deleting.id)))) return;
    setDeleting(undefined);
    onSaved(`Đã xóa "${deleting.title}".`);
  };

  return (
    <div className="max-w-3xl space-y-4">
      <Button onClick={() => setEditing('new')}>Giao bài mới</Button>
      {detail.assignments.length === 0 && <Empty title="Chưa giao bài nào">{track ? 'Chọn một buổi trong lộ trình để điền sẵn đề bài rồi chỉnh lại.' : 'Bài giao ở đây hiện ngay trong khu học viên.'}</Empty>}
      {detail.assignments.map((a) => {
        const sent = detail.students.filter((s) => findSubmission(detail.submissions, a.id, s.id)).length;
        return (
          <Panel key={a.id}>
            <h3 className="text-lg font-semibold break-words">{a.title}</h3>
            <p className="meta mt-1">{a.dueAt ? `Hạn ${formatDateTime(a.dueAt)}` : 'Không hạn'} · {sent}/{detail.students.length} đã nộp</p>
            <details className="mt-1">
              <summary className="min-h-11 cursor-pointer py-2 font-semibold text-accent-ink">Đề bài</summary>
              <Md>{a.instructions}</Md>
            </details>
            <div className="mt-3 flex gap-2">
              <Button variant="outline" onClick={() => setEditing(a)} aria-label={`Sửa ${a.title}`}>Sửa</Button>
              <Button variant="ghost" className="!text-danger" onClick={() => { remove.setError(''); setDeleting(a); }} aria-label={`Xóa ${a.title}`}>Xóa</Button>
            </div>
          </Panel>
        );
      })}
      <Confirm open={!!deleting} title="Xóa bài tập?" confirmLabel="Xóa bài tập" busy={remove.busy} error={remove.error} onConfirm={() => void confirmDelete()} onClose={() => setDeleting(undefined)}>
        "{deleting?.title}" sẽ biến mất khỏi khu học viên. Bài đã có người nộp thì không xóa được.
      </Confirm>
    </div>
  );
};
