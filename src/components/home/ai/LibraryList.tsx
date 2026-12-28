import React, { useState } from 'react';
import { FileText, Play } from 'lucide-react';
import { LIBRARY_AUTHOR, LIBRARY_TOPICS } from '../../../data/ai/library';
import type { AiLibraryItem, LibraryTopic } from '../../../data/ai/types';

const LINK = 'inline-flex min-h-11 items-center gap-2 font-semibold text-accent-ink underline-offset-4 hover:underline';

const ItemLink: React.FC<{ href: string; kind: 'Bài viết' | 'Video'; title: string }> = ({ href, kind, title }) => {
  const Icon = kind === 'Video' ? Play : FileText;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${kind}: ${title} (mở trang ngoài)`} className={LINK}>
      <Icon className="w-4 h-4" aria-hidden="true" /> {kind === 'Video' ? 'Xem video' : 'Đọc bài'}
    </a>
  );
};

export const LibraryList: React.FC<{ items: readonly AiLibraryItem[] }> = ({ items }) => {
  const [topic, setTopic] = useState<LibraryTopic | ''>('');
  const topics = LIBRARY_TOPICS.filter((t) => topic === '' || t.id === topic);
  return (
    <details className="mt-8 max-w-[900px] rounded-[14px] border border-rule bg-card">
      <summary className="min-h-14 cursor-pointer px-5 py-4 text-lg font-semibold text-ink">Xem thêm từ kênh 5 Phút AI ({items.length})</summary>
      <div className="px-5 pb-5 grid gap-5">
        <p className="text-ink-soft">
          Bài viết và video của{' '}
          <a href={LIBRARY_AUTHOR.channelUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent-ink underline underline-offset-4">
            {LIBRARY_AUTHOR.name}
          </a>
          , không phải của TA Tech Academy. Đây là góc nhìn cá nhân, một số bài có tài trợ hoặc giới thiệu khóa học trả phí. Giá và tính năng có thể đã đổi.
        </p>
        <label className="flex flex-wrap items-center gap-3 font-semibold text-ink">
          Chủ đề
          <select
            value={topic}
            onChange={(e) => setTopic(LIBRARY_TOPICS.find((t) => t.id === e.target.value)?.id ?? '')}
            className="min-h-11 max-w-full rounded-[10px] border border-rule bg-card px-3 text-base font-normal text-ink"
          >
            <option value="">Tất cả</option>
            {LIBRARY_TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        {topics.map((t) => (
          <div key={t.id}>
            <h4 className="font-semibold text-ink">{t.label}</h4>
            <ul className="mt-1 divide-y divide-rule">
              {items
                .filter((i) => i.topic === t.id)
                .map((i) => (
                  <li key={i.id} className="py-3">
                    <p className="font-semibold text-ink">{i.title}</p>
                    <p className="text-ink-soft">{i.summary}</p>
                    {i.note && <p className="text-sm text-ink-muted">Lưu ý: {i.note}</p>}
                    <div className="flex flex-wrap gap-x-6">
                      {i.articleUrl && <ItemLink href={i.articleUrl} kind="Bài viết" title={i.title} />}
                      {i.videoUrl && <ItemLink href={i.videoUrl} kind="Video" title={i.title} />}
                    </div>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
};
