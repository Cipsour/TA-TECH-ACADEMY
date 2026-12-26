import React, { useEffect, useId, useRef, useState } from 'react';
import { Award, Check, Copy, Download, Share2 } from 'lucide-react';
import { SHARE_COPY } from '../../content/share';
import { downloadBlob } from '../../lib/download';
import { copyText } from '../../lib/lms/clipboard';
import { imageFilename, NAME_MAX, sanitizeName, shareUrl, type ShareImageInput } from '../../lib/shareCard';
import { INPUT } from '../lms/parts';
import { Button } from '../ui/Button';

const T = SHARE_COPY.ui;

type Status = { tone: 'ok' | 'warn'; text: string; link?: string } | null;

export interface ShareResultProps {
  input: Omit<ShareImageInput, 'studentName' | 'issuedAt'>;
  /** Dùng đặt tên tệp, ví dụ id bài */
  slug: string;
  /** Câu kèm theo khi chia sẻ */
  shareText: string;
}

/** Nạp bộ vẽ canvas khi cần (không làm nặng trang lúc mở). */
const loadRenderer = () => import('../../lib/shareCardCanvas').then((m) => m.renderShareImage);

/** Khối tạo ảnh PNG (thẻ kết quả hoặc giấy chứng nhận) có mã QR, tải về hoặc chia sẻ. */
export const ShareResult: React.FC<ShareResultProps> = ({ input, slug, shareText }) => {
  const nameId = useId();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [canShareFiles, setCanShareFiles] = useState(false);
  const [copied, setCopied] = useState(false);
  const previewRef = useRef<string | null>(null);
  const cert = input.variant === 'certificate';
  const filename = imageFilename(input.variant, slug);
  const link = shareUrl(input.sharePath);

  useEffect(() => {
    try {
      const probe = new File([new Uint8Array(1)], 'a.png', { type: 'image/png' });
      setCanShareFiles(typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [probe] }));
    } catch {
      setCanShareFiles(false);
    }
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  const render = async (): Promise<Blob | null> => {
    setBusy(true);
    setStatus(null);
    try {
      const renderShareImage = await loadRenderer();
      const blob = await renderShareImage({ ...input, studentName: sanitizeName(name), issuedAt: new Date() });
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
      previewRef.current = URL.createObjectURL(blob);
      setPreview(previewRef.current);
      return blob;
    } catch {
      setStatus({ tone: 'warn', text: T.failed });
      return null;
    } finally {
      setBusy(false);
    }
  };

  const onDownload = async () => {
    const blob = await render();
    if (!blob) return;
    downloadBlob(filename, blob);
    setStatus({ tone: 'ok', text: T.downloaded });
  };

  const onShare = async () => {
    const blob = await render();
    if (!blob) return;
    const file = new File([blob], filename, { type: 'image/png' });
    try {
      await navigator.share({ files: [file], title: input.title, text: `${shareText} ${link}` });
      setStatus({ tone: 'ok', text: T.shared });
    } catch (e) {
      // Em tự đóng bảng chia sẻ thì không cần báo gì
      if (e instanceof DOMException && e.name === 'AbortError') return;
      downloadBlob(filename, blob);
      setStatus({ tone: 'ok', text: T.shareFallback });
    }
  };

  const onCopy = async () => {
    if (await copyText(link)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      setStatus({ tone: 'warn', text: T.copyFailed, link });
    }
  };

  return (
    <section aria-labelledby={`${nameId}-h`} className="grid gap-4 rounded-[16px] border border-rule bg-card p-4 sm:p-5">
      <h3 id={`${nameId}-h`} className="flex items-center gap-2 text-lg font-semibold text-ink">
        <Award className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" /> {cert ? T.certificateHeading : T.heading}
      </h3>
      <div>
        <label htmlFor={nameId} className="mb-1 block font-semibold text-ink">{T.nameLabel}</label>
        <input
          id={nameId}
          value={name}
          maxLength={NAME_MAX}
          autoComplete="off"
          placeholder={T.namePlaceholder}
          aria-describedby={`${nameId}-note`}
          onChange={(e) => setName(e.target.value)}
          className={INPUT}
        />
        <p id={`${nameId}-note`} className="mt-1 text-base text-ink-muted">{T.privacy}</p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Button disabled={busy} onClick={() => void onDownload()}>
          <Download className="h-5 w-5 shrink-0" aria-hidden="true" /> {busy ? T.working : T.download}
        </Button>
        {canShareFiles && (
          <Button variant="outline" disabled={busy} onClick={() => void onShare()}>
            <Share2 className="h-5 w-5 shrink-0" aria-hidden="true" /> {T.share}
          </Button>
        )}
        {!cert && (
          <Button variant="outline" onClick={() => void onCopy()}>
            {copied ? <Check className="h-5 w-5 shrink-0" aria-hidden="true" /> : <Copy className="h-5 w-5 shrink-0" aria-hidden="true" />}
            {copied ? T.copied : T.copyLink}
          </Button>
        )}
      </div>
      <div role="status" aria-live="polite">
        {status && (
          <p className={`rounded-[12px] p-3 text-base text-ink ${status.tone === 'ok' ? 'bg-success-soft' : 'bg-warn-soft'}`}>
            {status.text}
            {status.link && <span className="mt-1 block select-all break-all font-mono text-sm">{status.link}</span>}
          </p>
        )}
      </div>
      {preview && (
        <img src={preview} alt={`${T.previewAlt}: ${input.title}`} className="w-full rounded-[12px] border border-rule" width={cert ? 1600 : 1200} height={cert ? 1131 : 630} />
      )}
    </section>
  );
};
