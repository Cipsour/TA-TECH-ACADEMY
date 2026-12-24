import React from 'react';
import type { ScratchBlock, ScratchColor } from '../../data/placementChallenges';

/** Màu nhóm khối gần với Scratch: sự kiện vàng, điều khiển cam, chuyển động xanh dương, hình ảnh tím */
const COLOR_CLASS: Record<ScratchColor, string> = {
  events: 'bg-yellow-300 text-yellow-950',
  control: 'bg-amber-500 text-white',
  motion: 'bg-blue-500 text-white',
  looks: 'bg-purple-500 text-white',
};

const INDENT_CLASS: Record<ScratchBlock['indent'], string> = {
  0: 'ml-0',
  1: 'ml-6',
  2: 'ml-12',
};

export const ScratchBlocks: React.FC<{ blocks: ScratchBlock[] }> = ({ blocks }) => (
  <div
    role="img"
    aria-label={`Khối lệnh Scratch: ${blocks.map((b) => b.text).join(', ')}`}
    className="flex flex-col gap-2 rounded-2xl border-2 border-line bg-card p-4"
  >
    {blocks.map((b, i) => (
      <div
        key={i}
        className={`${INDENT_CLASS[b.indent]} rounded-xl px-4 py-2.5 text-base font-bold shadow-sm ${COLOR_CLASS[b.color]}`}
      >
        {b.text}
      </div>
    ))}
  </div>
);
