import React, { useId, useRef, useState } from 'react';
import { Paperclip, X } from 'lucide-react';
import { LMS_LIMITS } from '../../lib/lms/contract';
import { addFiles, formatBytes } from '../../lib/lms/logic';
import { buttonClass } from '../ui/Button';

/** Chọn nhiều file, kiểm tra trước khi gửi, xem danh sách và gỡ từng file. */
export const FilePicker: React.FC<{ files: File[]; onFiles: (files: File[]) => void; disabled?: boolean }> = ({ files, onFiles, disabled }) => {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<string[]>([]);

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const result = addFiles(files, Array.from(e.target.files ?? []));
    e.target.value = ''; // để chọn lại đúng file vừa gỡ
    setErrors(result.errors);
    onFiles(result.files);
  };

  return (
    <div>
      <p className="mb-1.5 font-semibold" id={`${id}-title`}>File đính kèm</p>
      {/* Không đặt accept: Android làm mờ .sb3, .ipynb, .gd… dù được phép gửi */}
      <input ref={inputRef} id={id} type="file" multiple disabled={disabled} onChange={pick} aria-describedby={`${id}-hint`} className="peer sr-only" />
      <label htmlFor={id} className={`${buttonClass('outline')} peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent`}>
        <Paperclip aria-hidden="true" className="h-5 w-5" /> Chọn file
      </label>
      <p id={`${id}-hint`} className="mt-1.5 text-ink-muted">
        Tối đa {LMS_LIMITS.maxFiles} file, mỗi file {formatBytes(LMS_LIMITS.maxFileBytes).replace(',0', '')}. Nhận code, notebook, ảnh, PDF, Word, Excel, PowerPoint, Scratch, .zip.
      </p>
      {errors.length > 0 && (
        <ul role="alert" className="mt-2 space-y-1 font-medium text-danger break-words">
          {errors.map((m) => <li key={m}>{m}</li>)}
        </ul>
      )}
      {files.length > 0 && (
        <ul aria-labelledby={`${id}-title`} className="mt-3 divide-y divide-rule rounded-[14px] border border-rule">
          {files.map((f, i) => (
            <li key={`${f.name}-${f.size}`} className="flex items-center gap-2 pl-3">
              <span className="min-w-0 flex-1 py-2 break-all">{f.name} <span className="meta whitespace-nowrap">{formatBytes(f.size)}</span></span>
              <button
                type="button"
                disabled={disabled}
                aria-label={`Gỡ ${f.name}`}
                onClick={() => {
                  onFiles(files.filter((_, j) => j !== i));
                  setErrors([]);
                  inputRef.current?.focus();
                }}
                className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-ink-muted hover:text-danger"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
