import React from 'react';
import { SKILL_IDS, SKILL_LABEL, type SkillId } from '../../lib/placement';

const SIZE = 400;
const CENTER = SIZE / 2;
const RADIUS = 92;
const RINGS = [25, 50, 75, 100];

function point(index: number, value: number): { x: number; y: number } {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / SKILL_IDS.length;
  const r = (RADIUS * value) / 100;
  return { x: CENTER + r * Math.cos(angle), y: CENTER + r * Math.sin(angle) };
}

/** Biểu đồ radar 6 kỹ năng, điểm 0–100. */
export const SkillRadar: React.FC<{ scores: Record<SkillId, number> }> = ({ scores }) => {
  const polygon = SKILL_IDS.map((id, i) => {
    const p = point(i, scores[id]);
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(' ');
  const summary = SKILL_IDS.map((id) => `${SKILL_LABEL[id]} ${scores[id]} điểm`).join(', ');

  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`Biểu đồ kỹ năng: ${summary}`} className="mx-auto w-full max-w-xs">
      {RINGS.map((ring) => (
        <polygon
          key={ring}
          points={SKILL_IDS.map((_, i) => {
            const p = point(i, ring);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          }).join(' ')}
          className="fill-none stroke-line"
          strokeWidth={1}
        />
      ))}
      {SKILL_IDS.map((id, i) => {
        const end = point(i, 100);
        return <line key={id} x1={CENTER} y1={CENTER} x2={end.x} y2={end.y} className="stroke-line" strokeWidth={1} />;
      })}
      <polygon points={polygon} className="fill-accent/30 stroke-accent" strokeWidth={2.5} />
      {SKILL_IDS.map((id, i) => {
        const label = point(i, 100 + 26);
        const anchor = label.x < CENTER - 4 ? 'end' : label.x > CENTER + 4 ? 'start' : 'middle';
        return (
          <text key={id} x={label.x} y={label.y} textAnchor={anchor} className="fill-ink text-[13px] font-bold">
            <tspan x={label.x} dy="-0.2em">{SKILL_LABEL[id]}</tspan>
            <tspan x={label.x} dy="1.3em" className="fill-accent">{scores[id]} điểm</tspan>
          </text>
        );
      })}
    </svg>
  );
};
