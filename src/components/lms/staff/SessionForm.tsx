import React, { useRef, useState } from 'react';
import type { Track } from '../../../content/learn/types';
import { sessionSchema, type AttendanceStatus, type ClassDetail, type ClassSession } from '../../../lib/lms/contract';
import { applyPrefill, ATTENDANCE_LABEL, nextSessionNumber, sessionDraftFromTrack, vnToday } from '../../../lib/lms/logic';
import { Button } from '../../ui/Button';
import { useAction, useLms } from '../context';
import { AreaField, Notice, TextField } from '../parts';
import { TrackPicker } from './TrackPicker';

const STATUSES: AttendanceStatus[] = ['present', 'late', 'absent'];

interface SessionFormProps {
  detail: ClassDetail;
  track?: Track;
  initial?: ClassSession;
  onSaved: () => void;
  onCancel: () => void;
}

export const SessionForm: React.FC<SessionFormProps> = ({ detail, track, initial, onSaved, onCancel }) => {
  const { api } = useLms();
  const { busy, error, run } = useAction();
  const [form, setForm] = useState({
    number: String(initial?.number ?? nextSessionNumber(detail.sessions)),
    date: initial?.date ?? vnToday(new Date()),
    title: initial?.title ?? '',
    summary: initial?.summary ?? '',
    recordingUrl: initial?.recordingUrl ?? '',
  });
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>(initial?.attendance ?? {});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const prefill = useRef({ title: '', summary: '' });
  const set = (patch: Partial<typeof form>) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors({});
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = sessionSchema.safeParse({ ...form, number: Number(form.number), attendance });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.path[0] === 'number' ? 'Số buổi từ 1 đến 200.' : i.message])));
      return;
    }
    if (await run(() => (initial ? api.updateSession(initial.id, parsed.data) : api.createSession(detail.class.id, parsed.data)))) onSaved();
  };

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      {track && (
        <TrackPicker
          track={track}
          onPick={(s) => {
            const draft = sessionDraftFromTrack(s);
            const last = prefill.current;
            set({ number: String(draft.number), title: applyPrefill(form.title, last.title, draft.title), summary: applyPrefill(form.summary, last.summary, draft.summary) });
            prefill.current = draft;
          }}
        />
      )}
      <div className="grid grid-cols-[7rem_minmax(0,1fr)] items-start gap-4">
        <TextField label="Buổi số" inputMode="numeric" value={form.number} onValue={(number) => set({ number })} error={errors.number} />
        <TextField label="Ngày học" type="date" value={form.date} onValue={(date) => set({ date })} error={errors.date} />
      </div>
      <TextField label="Tên buổi học" maxLength={160} value={form.title} onValue={(title) => set({ title })} error={errors.title} />
      <AreaField label="Tóm tắt bài" hint="Hôm nay học gì, cần xem lại gì. Viết được Markdown." rows={7} preview value={form.summary} onValue={(summary) => set({ summary })} error={errors.summary} />
      <TextField label="Link xem lại (nếu có)" type="url" inputMode="url" placeholder="https://" value={form.recordingUrl} onValue={(v) => set({ recordingUrl: v.trim() })} error={errors.recordingUrl} />
      <fieldset className="min-w-0">
        <legend className="font-semibold">Điểm danh</legend>
        {detail.students.length === 0 ? <p className="text-ink-muted">Lớp chưa có học viên.</p> : (
          <>
            <button type="button" onClick={() => setAttendance(Object.fromEntries(detail.students.map((s) => [s.id, 'present'])))} className="min-h-11 cursor-pointer font-semibold text-accent-ink underline underline-offset-4">Tất cả có mặt</button>
            <ul className="divide-y divide-rule rounded-[14px] border border-rule">
              {detail.students.map((s) => (
                <li key={s.id} role="group" aria-label={`Điểm danh ${s.name}`} className="px-3 py-2 sm:flex sm:items-center sm:justify-between sm:gap-4">
                  <span className="font-medium break-words">{s.name}</span>
                  <span className="flex flex-wrap gap-x-4">
                    {STATUSES.map((status) => (
                      <label key={status} className="flex min-h-11 cursor-pointer items-center gap-2">
                        <input type="radio" name={`diem-danh-${s.id}`} className="h-5 w-5 accent-accent" checked={attendance[s.id] === status} onChange={() => setAttendance((a) => ({ ...a, [s.id]: status }))} />
                        {ATTENDANCE_LABEL[status]}
                      </label>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </fieldset>
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu buổi học'}</Button>
        <Button variant="outline" onClick={onCancel}>Hủy</Button>
      </div>
    </form>
  );
};
