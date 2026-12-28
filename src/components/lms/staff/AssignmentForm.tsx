import React, { useRef, useState } from 'react';
import type { Track } from '../../../content/learn/types';
import { assignmentSchema, type Assignment } from '../../../lib/lms/contract';
import { applyPrefill, assignmentDraftFromTrack, formatScore, isoToVnLocal, vnLocalToIso } from '../../../lib/lms/logic';
import { Button } from '../../ui/Button';
import { useAction, useLms } from '../context';
import { AreaField, Notice, TextField } from '../parts';
import { TrackPicker } from './TrackPicker';

interface AssignmentFormProps {
  classId: string;
  track?: Track;
  initial?: Assignment;
  onSaved: (a: Assignment) => void;
  onCancel: () => void;
}

const FIELD_ERROR: Record<string, string> = { sessionNumber: 'Số buổi từ 1 đến 200, hoặc để trống.', maxScore: 'Điểm tối đa từ 1 đến 100.', dueAt: 'Hạn nộp chưa đúng.' };

export const AssignmentForm: React.FC<AssignmentFormProps> = ({ classId, track, initial, onSaved, onCancel }) => {
  const { api } = useLms();
  const { busy, error, run } = useAction();
  const [form, setForm] = useState({
    title: initial?.title ?? '',
    instructions: initial?.instructions ?? '',
    sessionNumber: initial?.sessionNumber ? String(initial.sessionNumber) : '',
    due: isoToVnLocal(initial?.dueAt ?? null),
    maxScore: formatScore(initial?.maxScore ?? 10),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const prefill = useRef({ title: '', instructions: '' });
  const set = (patch: Partial<typeof form>) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors({});
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = assignmentSchema.safeParse({
      title: form.title,
      instructions: form.instructions,
      sessionNumber: form.sessionNumber.trim() ? Number(form.sessionNumber) : null,
      dueAt: vnLocalToIso(form.due),
      maxScore: Number(form.maxScore.replace(',', '.')),
    });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), FIELD_ERROR[String(i.path[0])] ?? i.message])));
      return;
    }
    const result = await run(() => (initial ? api.updateAssignment(initial.id, parsed.data) : api.createAssignment(classId, parsed.data)));
    if (result) onSaved(result.value);
  };

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      {track && (
        <TrackPicker
          track={track}
          onPick={(s) => {
            const draft = assignmentDraftFromTrack(s);
            const last = prefill.current;
            set({ sessionNumber: String(draft.sessionNumber), title: applyPrefill(form.title, last.title, draft.title), instructions: applyPrefill(form.instructions, last.instructions, draft.instructions) });
            prefill.current = draft;
          }}
        />
      )}
      <TextField label="Tên bài tập" maxLength={160} value={form.title} onValue={(title) => set({ title })} error={errors.title} />
      <AreaField label="Đề bài" hint="Viết được Markdown. Nói rõ cần nộp gì: code, file hay link." rows={10} preview value={form.instructions} onValue={(instructions) => set({ instructions })} error={errors.instructions} />
      <TextField label="Hạn nộp (giờ Việt Nam)" hint="Để trống nếu không đặt hạn. Quá hạn học viên vẫn nộp được, bài được đánh dấu nộp trễ." type="datetime-local" value={form.due} onValue={(due) => set({ due })} error={errors.dueAt} />
      <div className="grid grid-cols-2 items-start gap-4">
        <TextField label="Thuộc buổi số" inputMode="numeric" value={form.sessionNumber} onValue={(sessionNumber) => set({ sessionNumber })} error={errors.sessionNumber} />
        <TextField label="Điểm tối đa" inputMode="decimal" value={form.maxScore} onValue={(maxScore) => set({ maxScore })} error={errors.maxScore} />
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" disabled={busy}>{busy ? 'Đang lưu…' : initial ? 'Lưu bài tập' : 'Giao bài'}</Button>
        <Button variant="outline" onClick={onCancel}>Hủy</Button>
      </div>
    </form>
  );
};
