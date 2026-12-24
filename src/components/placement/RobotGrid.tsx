import React from 'react';

const COLS = 'ABCDEFGH';

/** Lưới robot: cột A,B,C… từ trái sang phải; hàng 1 ở dưới cùng. Robot đứng ở ô xuất phát, không hiện đích. */
export const RobotGrid: React.FC<{ size: number; start: string; commands: string[] }> = ({ size, start, commands }) => {
  const cell = 52;
  const pad = 28;
  const width = pad + size * cell;
  const startCol = COLS.indexOf(start[0]);
  const startRow = Number(start.slice(1));
  const cx = pad + startCol * cell + cell / 2;
  const cy = pad + (size - startRow) * cell + cell / 2;

  return (
    <div className="space-y-3">
      <svg
        viewBox={`0 0 ${width} ${width}`}
        role="img"
        aria-label={`Lưới ${size}×${size}, robot ở ô ${start}. Lệnh: ${commands.join(' ')}`}
        className="mx-auto w-full max-w-xs"
      >
        {Array.from({ length: size }, (_, c) => (
          <text key={`col${c}`} x={pad + c * cell + cell / 2} y={pad - 8} textAnchor="middle" className="fill-ink-soft text-[13px] font-bold">
            {COLS[c]}
          </text>
        ))}
        {Array.from({ length: size }, (_, r) => (
          <text key={`row${r}`} x={pad - 10} y={pad + r * cell + cell / 2 + 5} textAnchor="end" className="fill-ink-soft text-[13px] font-bold">
            {size - r}
          </text>
        ))}
        {Array.from({ length: size * size }, (_, i) => {
          const r = Math.floor(i / size);
          const c = i % size;
          return (
            <rect
              key={`cell${i}`}
              x={pad + c * cell}
              y={pad + r * cell}
              width={cell}
              height={cell}
              className="fill-card stroke-line"
              strokeWidth={1.5}
            />
          );
        })}
        <g transform={`translate(${cx}, ${cy})`}>
          <rect x={-16} y={-16} width={32} height={28} rx={8} className="fill-accent" />
          <circle cx={-6} cy={-4} r={3} className="fill-ink" />
          <circle cx={6} cy={-4} r={3} className="fill-ink" />
          <rect x={-8} y={4} width={16} height={3} rx={1.5} className="fill-ink" />
          <line x1={0} y1={-16} x2={0} y2={-24} className="stroke-ink" strokeWidth={2} />
          <circle cx={0} cy={-26} r={3} className="fill-ink" />
        </g>
      </svg>
      <p className="text-center text-lg font-bold">
        Lệnh: <span className="tracking-widest">{commands.join(' ')}</span>
      </p>
    </div>
  );
};
