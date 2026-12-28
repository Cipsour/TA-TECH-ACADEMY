import React, { useState } from 'react';
import { Download } from 'lucide-react';
import type { Submission, SubmissionFile } from '../../lib/lms/contract';
import { errorMessage } from '../../lib/lms/api';
import { formatBytes, formatDateTime, safeUrl } from '../../lib/lms/logic';
import { copyText } from '../../lib/lms/clipboard';
import { useLms } from './context';
import { Badge } from './parts';

const FileList: React.FC<{ files: SubmissionFile[] }> = ({ files }) => {
  const { api } = useLms();
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');

  const download = async (file: SubmissionFile) => {
    if (busyId) return;
    setBusyId(file.id);
    setError('');
    try {
      await api.downloadFile(file);
    } catch (err) {
      setError(`Chưa tải được ${file.name}. ${errorMessage(err)}`);
    } finally {
      setBusyId('');
    }
  };

  return (
    <div>
      <ul className="divide-y divide-rule rounded-[14px] border border-rule">
        {files.map((f) => (
          <li key={f.id}>
            <button type="button" onClick={() => void download(f)} className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-[14px] px-3 py-2 text-left font-semibold text-accent-ink hover:bg-accent-soft">
              <Download aria-hidden="true" className="h-5 w-5 shrink-0" />
              <span className="min-w-0 flex-1 break-all"><span className="sr-only">Tải </span>{f.name}</span>
              <span className="meta whitespace-nowrap">{busyId === f.id ? 'Đang tải…' : formatBytes(f.size)}</span>
            </button>
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="mt-2 font-medium text-danger">{error}</p>}
    </div>
  );
};

const CodeBlock: React.FC<{ code: string }> = ({ code }) => {
  const [note, setNote] = useState('');
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold">Code</h3>
        <button type="button" onClick={() => void copyText(code).then((ok) => setNote(ok ? 'Đã sao chép' : 'Chưa sao chép được'))} className="min-h-11 cursor-pointer font-semibold text-accent-ink hover:underline underline-offset-4">
          <span aria-live="polite">{note || 'Sao chép code'}</span>
        </button>
      </div>
      <pre tabIndex={0} aria-label="Code đã nộp" className="max-h-[32rem] overflow-auto rounded-[14px] border border-rule bg-paper-sunken p-4 font-mono leading-relaxed [tab-size:4]"><code>{code}</code></pre>
    </div>
  );
};

/** Nội dung một bài đã nộp – học viên và thầy cùng xem một kiểu. */
export const SubmissionView: React.FC<{ submission: Submission }> = ({ submission: s }) => {
  const link = safeUrl(s.link);
  return (
    <div className="space-y-5">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="meta">Nộp lúc {formatDateTime(s.submittedAt)}</span>
        {s.attempt > 1 && <Badge>Lần nộp {s.attempt}</Badge>}
        {s.isLate && <Badge tone="warn">Nộp trễ</Badge>}
      </p>
      {s.code && <CodeBlock code={s.code} />}
      {link && (
        <div>
          <h3 className="font-semibold">Link</h3>
          <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center break-all text-accent-ink underline underline-offset-4">{s.link}</a>
        </div>
      )}
      {s.files.length > 0 && (
        <div>
          <h3 className="mb-1.5 font-semibold">File</h3>
          <FileList files={s.files} />
        </div>
      )}
      {s.text && (
        <div>
          <h3 className="font-semibold">Ghi chú</h3>
          <p className="mt-1 whitespace-pre-wrap break-words">{s.text}</p>
        </div>
      )}
    </div>
  );
};
