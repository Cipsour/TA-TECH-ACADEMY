import React, { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from './hooks';

/** Dáng đi 4 khung: chân dạng ngang, khép, ngang đảo, khép. Đọc lại thành vòng lặp đi bộ. */
export const WALK_POSES = ['apart', 'together', 'apart-rev', 'together'] as const;
export type Pose = (typeof WALK_POSES)[number];

const LEGS: Record<Pose, { left: string; right: string }> = {
  apart: { left: 'M0 14 L-12 28', right: 'M0 14 L12 28' },
  together: { left: 'M0 14 L-3 29', right: 'M0 14 L3 29' },
  'apart-rev': { left: 'M0 14 L12 28', right: 'M0 14 L-12 28' },
};

interface FigureProps {
  pose: Pose;
  /** Màu nét, mặc định theo chữ của trang */
  className?: string;
  title?: string;
}

/** Nhân vật que vẽ bằng SVG: đầu, thân, tay, hai chân đổi dáng theo `pose`. */
export const Figure: React.FC<FigureProps> = ({ pose, className = '', title }) => {
  const legsPath = LEGS[pose];
  return (
    <svg viewBox="-24 -26 48 58" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} className={className}>
      <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="0" cy="-14" r="8" />
        <path d="M0 -6 V14" />
        <path d="M0 -1 L-9 6 M0 -1 L9 6" />
        <path d={legsPath.left} />
        <path d={legsPath.right} />
      </g>
    </svg>
  );
};

/** Chiếu lần lượt các khung đi. Dừng khi người dùng bật giảm chuyển động (giữ khung 0). */
export const WalkCycle: React.FC<{ className?: string; intervalMs?: number; title?: string }> = ({
  className,
  intervalMs = 180,
  title,
}) => {
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % WALK_POSES.length), intervalMs);
    return () => window.clearInterval(id);
  }, [reduced, intervalMs]);
  return <Figure pose={WALK_POSES[reduced ? 0 : index]} className={className} title={title} />;
};
