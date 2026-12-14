import { useEffect, useState } from 'react';
import { Spinner } from '../../components/ui';
import { t } from '../../i18n';
import { fileText, fileUrl } from '../../lib/learning';
import type { FileView } from '../../lib/learning';

const CODE = /\.(py|js|ts|tsx|jsx|java|c|cpp|h|cs|gd|ino|html|css|json|md|txt|csv|sb3|xml|sql|sh)$/i;

/** Xem file trực tiếp: PDF/ảnh/video qua URL ký (inline), code/văn bản đọc từ API (≤ 200 KB). Định dạng khác → tải về. */
export function FileViewer({ file }: { file: FileView }) {
  const [state, setState] = useState<{ kind: 'loading' } | { kind: 'url'; url: string } | { kind: 'text'; text: string; truncated: boolean } | { kind: 'none'; url: string } | { kind: 'error' }>({ kind: 'loading' });
  useEffect(() => {
    let alive = true;
    setState({ kind: 'loading' });
    const isText = CODE.test(file.name) && !/\.sb3$/i.test(file.name);
    const run = isText
      ? fileText(file.id).then((r) => ({ kind: 'text' as const, text: r.text, truncated: r.truncated }))
      : fileUrl(file.id, true).then((r) => (/^(application\/pdf|image\/|video\/mp4)/.test(file.mime) || /\.(pdf|png|jpe?g|gif|webp|mp4)$/i.test(file.name) ? { kind: 'url' as const, url: r.url } : { kind: 'none' as const, url: r.url }));
    run.then((s) => alive && setState(s)).catch(() => alive && setState({ kind: 'error' }));
    return () => { alive = false; };
  }, [file.id, file.mime, file.name]);

  if (state.kind === 'loading') return <Spinner label={t('common.loading')} />;
  if (state.kind === 'error') return <p className="text-danger">{t('grade.previewFail')}</p>;
  if (state.kind === 'text') return <><pre className="max-h-[70vh] overflow-auto rounded-[var(--radius-row)] bg-[#0f1b2d] p-3 font-mono text-sm text-[#f6f3ec]"><code>{state.text}</code></pre>{state.truncated && <p className="meta">{t('grade.truncated')}</p>}</>;
  if (state.kind === 'none') return <a className="inline-flex min-h-11 items-center font-semibold text-accent-ink underline" href={state.url}>{t('sub.download')}: {file.name}</a>;
  if (/\.(png|jpe?g|gif|webp)$/i.test(file.name) || file.mime.startsWith('image/')) return <img src={state.url} alt={file.name} className="max-h-[70vh] w-full object-contain" />;
  if (/\.mp4$/i.test(file.name) || file.mime === 'video/mp4') return <video src={state.url} controls className="max-h-[70vh] w-full" />;
  return <iframe src={state.url} title={file.name} sandbox="" className="h-[70vh] w-full rounded-[var(--radius-row)] border border-rule" />;
}
