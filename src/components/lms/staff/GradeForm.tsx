import React, { useState } from 'react';
import type { GradeInput, Submission } from '../../../lib/lms/contract';
import { formatScore, parseScore } from '../../../lib/lms/logic';
import { Button } from '../../ui/Button';
import { useAction, useLms } from '../context';
import { AreaField, Notice, TextField } from '../parts';

/** Điểm/nhận xét đang gõ dở, giữ theo lần nộp để chuyển qua lại giữa các bài không bị mất. */
const unsaved = new Map<string, { score: string; feedback: string }>();

interface GradeFormProps {
  submission: Submission;
  maxScore: number;
  onGraded: (s: Submission) => void;
}

export const GradeForm: React.FC<GradeFormProps> = ({ submission: s, maxScore, onGraded }) => {
  const { api } = useLms();
  const { busy, error, run } = useAction();
  const key = `${s.id}:${s.attempt}`;
  const [form, setForm] = useState(
    () => unsaved.get(key) ?? { score: s.score === null ? '' : formatScore(s.score), feedback: s.status === 'submitted' ? '' : s.feedback },
  );
  const [errors, setErrors] = useState<{ score?: string; feedback?: string }>({});

  const update = (patch: Partial<typeof form>) => {
    const next = { ...form, ...patch };
    setForm(next);
    setErrors({});
    unsaved.set(key, next);
  };

  const send = async (status: GradeInput['status']) => {
    const { score, error: scoreError } = parseScore(form.score, maxScore);
    const feedback = form.feedback.trim();
    const found = {
      score: scoreError ?? (status === 'graded' && score === null ? 'Nhập điểm trước khi bấm Chấm xong.' : undefined),
      feedback: status === 'returned' && !feedback ? 'Ghi rõ học viên cần sửa gì rồi mới yêu cầu làm lại.' : undefined,
    };
    setErrors(found);
    if (found.score || found.feedback) return;
    const result = await run(() => api.grade(s.id, { status, score, feedback, attempt: s.attempt }));
    if (!result) return;
    unsaved.delete(key);
    onGraded(result.value);
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void send('graded');
      }}
      className="space-y-5"
    >
      <TextField label={`Điểm (thang ${formatScore(maxScore)})`} inputMode="decimal" autoComplete="off" value={form.score} onValue={(score) => update({ score })} error={errors.score} className="max-w-40" />
      <AreaField label="Nhận xét" hint="Viết được Markdown: **đậm**, - gạch đầu dòng, ```code```." rows={6} preview value={form.feedback} onValue={(feedback) => update({ feedback })} error={errors.feedback} />
      {error && <Notice tone="error"><strong>Chưa lưu được.</strong> {error} Điểm và nhận xét vẫn còn ở đây.</Notice>}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" disabled={busy} className="sm:min-w-40">{busy ? 'Đang lưu…' : 'Chấm xong'}</Button>
        <Button variant="outline" disabled={busy} onClick={() => void send('returned')}>Yêu cầu làm lại</Button>
      </div>
    </form>
  );
};
