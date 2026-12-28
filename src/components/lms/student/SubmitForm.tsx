import React, { useState } from 'react';
import { LMS_LIMITS, submissionSchema, type Assignment, type Submission } from '../../../lib/lms/contract';
import { clearDraft, EMPTY_DRAFT, loadDraft, sameDraft, saveDraft, type WorkDraft } from '../../../lib/lms/draft';
import { Button } from '../../ui/Button';
import { CodeEditor } from '../CodeEditor';
import { useAction, useLms } from '../context';
import { FilePicker } from '../FilePicker';
import { AreaField, Confirm, Field, Notice, TextField } from '../parts';

type Errors = Partial<Record<keyof WorkDraft | 'form', string>>;

const tooLong = (v: string) =>
  v.length > LMS_LIMITS.maxTextLength ? `Dài ${v.length.toLocaleString('vi-VN')} ký tự, tối đa ${LMS_LIMITS.maxTextLength.toLocaleString('vi-VN')}. Bạn gửi dưới dạng file nhé.` : undefined;

function check(draft: WorkDraft, fileCount: number): Errors {
  const errors: Errors = { text: tooLong(draft.text), code: tooLong(draft.code) };
  if (!submissionSchema.shape.link.safeParse(draft.link).success) errors.link = 'Link phải bắt đầu bằng http:// hoặc https://';
  if (!draft.text.trim() && !draft.code.trim() && !draft.link.trim() && fileCount === 0) errors.form = 'Bài đang trống. Dán code, chọn file, gắn link hoặc viết ghi chú rồi nộp.';
  return errors;
}

interface SubmitFormProps {
  assignment: Assignment;
  /** Bài nộp lần trước: dùng làm nội dung ban đầu khi nộp lại */
  previous?: Submission;
  onSent: (s: Submission) => void;
  onCancel?: () => void;
}

export const SubmitForm: React.FC<SubmitFormProps> = ({ assignment, previous, onSent, onCancel }) => {
  const { api, user } = useLms();
  const { busy, error, run } = useAction();
  const base: WorkDraft = previous ? { text: previous.text, code: previous.code, link: previous.link } : EMPTY_DRAFT;
  const [stored] = useState(() => loadDraft(user.id, assignment.id));
  const [draft, setDraft] = useState<WorkDraft>(stored ?? base);
  const [restored, setRestored] = useState(stored !== null && !sameDraft(stored, base));
  const [saved, setSaved] = useState<'' | 'ok' | 'failed'>('');
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [askReset, setAskReset] = useState(false);

  const update = (patch: Partial<WorkDraft>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    setErrors({});
    if (sameDraft(next, base)) {
      clearDraft(user.id, assignment.id);
      setSaved('');
    } else {
      setSaved(saveDraft(user.id, assignment.id, next) ? 'ok' : 'failed');
    }
  };

  const reset = () => {
    clearDraft(user.id, assignment.id);
    setDraft(base);
    setRestored(false);
    setSaved('');
    setErrors({});
    setAskReset(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const payload = { ...draft, link: draft.link.trim() };
    const found = check(payload, files.length);
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    const result = await run(() => api.submit(assignment.id, { ...payload, files }));
    if (!result) return;
    clearDraft(user.id, assignment.id);
    onSent(result.value);
  };

  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      {restored && (
        <Notice tone="info">
          Đã mở lại bản nháp bạn đang làm dở trên máy này.{' '}
          <button type="button" onClick={() => setAskReset(true)} className="min-h-11 cursor-pointer font-semibold text-accent-ink underline underline-offset-4">Bỏ bản nháp</button>
        </Notice>
      )}
      <Field label="Code" hint="Phím Tab thụt vào 4 dấu cách. Muốn rời ô bằng bàn phím: bấm Esc rồi Tab." error={errors.code}>
        {(ids) => <CodeEditor {...ids} value={draft.code} onValue={(code) => update({ code })} />}
      </Field>
      <div>
        <FilePicker files={files} onFiles={(f) => { setFiles(f); setErrors({}); }} disabled={busy} />
        {previous && previous.files.length > 0 && <p className="mt-2 font-medium text-warn">Nộp lại sẽ thay toàn bộ bài cũ, kể cả {previous.files.length} file đã gửi. Cần file nào bạn chọn lại file đó.</p>}
      </div>
      <TextField label="Link (nếu có)" type="url" inputMode="url" placeholder="https://" autoComplete="off" maxLength={500} value={draft.link} onValue={(link) => update({ link })} error={errors.link} hint="Google Drive, GitHub, Scratch… Nhớ mở quyền xem cho thầy." />
      <AreaField label="Ghi chú cho thầy (nếu có)" rows={3} value={draft.text} onValue={(text) => update({ text })} error={errors.text} />
      <div className="space-y-3">
        {errors.form && <Notice tone="error">{errors.form}</Notice>}
        {error && <Notice tone="error"><strong>Chưa nộp được bài.</strong> {error} Nội dung và file bạn chọn vẫn còn nguyên ở đây.</Notice>}
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button type="submit" disabled={busy} className="sm:min-w-48">{busy ? 'Đang gửi bài…' : error ? 'Nộp lại lần nữa' : 'Nộp bài'}</Button>
          {onCancel && <Button variant="outline" onClick={onCancel} disabled={busy}>Giữ bài cũ</Button>}
        </div>
        <p aria-live="polite" className="text-ink-muted">
          {busy && files.length > 0 && 'File lớn có thể mất vài phút. Đừng đóng trang.'}
          {!busy && saved === 'ok' && `Đã lưu nháp trên máy này.${files.length ? ' File đính kèm không lưu nháp được.' : ''}`}
          {!busy && saved === 'failed' && 'Máy này không cho lưu nháp. Bạn giữ một bản ở chỗ khác trước khi đóng trang.'}
        </p>
      </div>
      <Confirm open={askReset} title="Bỏ bản nháp?" confirmLabel="Bỏ bản nháp" onConfirm={reset} onClose={() => setAskReset(false)}>
        {previous ? 'Nội dung sẽ trở về đúng bài bạn đã nộp.' : 'Phần chữ, code và link đang làm dở sẽ bị xóa.'}
      </Confirm>
    </form>
  );
};
