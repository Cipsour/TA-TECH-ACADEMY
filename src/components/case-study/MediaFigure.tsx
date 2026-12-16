import React, { useState } from 'react';
import type { Media } from '../../content/schema';

/** Chỉ cho phép nhúng YouTube (bản không cookie) qua /embed/. */
export const YOUTUBE_EMBED = /^https:\/\/www\.youtube(-nocookie)?\.com\/embed\/[\w-]{6,}(\?[\w=&-]*)?$/;

/** Ảnh/video đã được đồng ý. Ảnh lỗi → hiện chữ mô tả trong khung giấy, không vỡ layout. */
export const MediaFigure: React.FC<{ media: Media; eager?: boolean }> = ({ media, eager = false }) => {
  const [failed, setFailed] = useState(false);
  if (media.kind === 'demo') return null;
  return (
    <figure className="overflow-hidden rounded-[14px] border border-rule bg-card">
      {media.kind === 'video' && YOUTUBE_EMBED.test(media.src) ? (
        <iframe
          src={media.src}
          title={media.alt}
          loading="lazy"
          allow="accelerometer; encrypted-media; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="aspect-video w-full"
        />
      ) : media.kind === 'video' ? (
        <video src={media.src} controls preload="none" playsInline muted aria-label={media.alt} className="w-full" />
      ) : failed ? (
        <div className="flex min-h-32 items-center justify-center bg-paper-sunken p-4 text-center text-ink-muted">{media.alt}</div>
      ) : (
        <img
          src={media.src}
          alt={media.alt}
          width={media.width}
          height={media.height}
          loading={eager ? 'eager' : 'lazy'}
          onError={() => setFailed(true)}
          className="h-auto w-full"
        />
      )}
      {media.caption && <figcaption className="px-3 py-2 text-sm text-ink-muted">{media.caption}</figcaption>}
    </figure>
  );
};

export const MediaGrid: React.FC<{ items: readonly Media[] }> = ({ items }) => {
  const visible = items.filter((m) => m.kind !== 'demo');
  if (visible.length === 0) return null;
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      {visible.map((m) => (
        <MediaFigure key={m.src} media={m} />
      ))}
    </div>
  );
};
