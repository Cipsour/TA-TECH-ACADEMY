import React from 'react';
import { ExternalLink } from 'lucide-react';
import type { AiSource, SourceKind } from '../../../data/ai/types';

const KIND_LABEL: Readonly<Record<SourceKind, string>> = {
  'chinh-thuc': 'Tài liệu của hãng AI',
  'giao-duc': 'Khung và hướng dẫn giáo dục',
  'bao-chi': 'Bài viết tiếng Việt',
};
const KIND_ORDER: readonly SourceKind[] = ['chinh-thuc', 'giao-duc', 'bao-chi'];

export const SourcesList: React.FC<{ sources: readonly AiSource[] }> = ({ sources }) => (
  <details className="mt-8 max-w-[900px] rounded-[14px] border border-rule bg-card">
    <summary className="flex min-h-14 cursor-pointer items-center px-5 py-3 text-lg font-semibold text-ink">Nguồn tham khảo ({sources.length})</summary>
    <div className="px-5 pb-5 grid gap-4">
      <p className="text-ink-soft">Nội dung được viết lại bằng lời riêng và dẫn nguồn để bạn tự kiểm chứng. Hãy mở trang gốc trước khi trích số liệu.</p>
      {KIND_ORDER.map((k) => {
        const items = sources.filter((s) => s.kind === k);
        if (items.length === 0) return null;
        return (
          <div key={k}>
            <h4 className="font-semibold text-ink">{KIND_LABEL[k]}</h4>
            <ul className="mt-1 grid gap-2">
              {items.map((s) => (
                <li key={s.id} className="text-ink-soft">
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-accent-ink underline-offset-4 hover:underline">
                    {s.title} <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    <span className="sr-only"> (mở trang ngoài)</span>
                  </a>{' '}
                  · {s.publisher} · xem ngày {s.accessed}
                  {s.note ? ` · ${s.note}` : ''}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  </details>
);
