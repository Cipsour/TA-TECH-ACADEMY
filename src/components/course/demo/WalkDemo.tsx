import React, { useEffect, useState } from 'react';
import { Figure, WALK_POSES } from '../anim/Figure';

export const MAP_COLS = 10;
export const MAP_ROWS = 6;
/** Tường: viền ngoài + giường (3–4, 2) + bàn (6, 3). */
export const WALLS: ReadonlySet<string> = new Set<string>([
  ...Array.from({ length: MAP_COLS }, (_, x) => `${x},0`),
  ...Array.from({ length: MAP_COLS }, (_, x) => `${x},${MAP_ROWS - 1}`),
  ...Array.from({ length: MAP_ROWS }, (_, y) => `0,${y}`),
  ...Array.from({ length: MAP_ROWS }, (_, y) => `${MAP_COLS - 1},${y}`),
  '3,2', '4,2', '6,3',
]);

export type Dir = 'up' | 'down' | 'left' | 'right';
export interface Pos { x: number; y: number }
export const START: Pos = { x: 2, y: 2 };

const DELTA: Record<Dir, Pos> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

/** Hàm thuần: tính vị trí kế tiếp; trả về `blocked: true` nếu đụng tường hoặc ra khỏi bản đồ. */
export function stepPlayer(pos: Pos, dir: Dir, walls: ReadonlySet<string> = WALLS): { pos: Pos; blocked: boolean } {
  const nx = pos.x + DELTA[dir].x;
  const ny = pos.y + DELTA[dir].y;
  const outside = nx < 0 || ny < 0 || nx >= MAP_COLS || ny >= MAP_ROWS;
  if (outside || walls.has(`${nx},${ny}`)) return { pos, blocked: true };
  return { pos: { x: nx, y: ny }, blocked: false };
}

const KEY_TO_DIR: Record<string, Dir> = {
  ArrowUp: 'up', w: 'up', W: 'up',
  ArrowDown: 'down', s: 'down', S: 'down',
  ArrowLeft: 'left', a: 'left', A: 'left',
  ArrowRight: 'right', d: 'right', D: 'right',
};

const BTN = 'min-h-12 min-w-12 rounded-[12px] border border-control bg-card text-xl font-semibold text-ink hover:bg-accent-soft active:bg-accent active:text-on-accent';

/** Demo: bấm phím (hoặc nút trên điện thoại) để điều khiển nhân vật, va tường thì đứng yên. */
export const WalkDemo: React.FC = () => {
  const [pos, setPos] = useState<Pos>(START);
  const [facing, setFacing] = useState<Dir>('right');
  const [steps, setSteps] = useState(0);
  const [blockedDir, setBlockedDir] = useState<Dir | null>(null);

  useEffect(() => {
    if (!blockedDir) return;
    const id = window.setTimeout(() => setBlockedDir(null), 450);
    return () => window.clearTimeout(id);
  }, [blockedDir]);

  const move = (dir: Dir) => {
    setFacing(dir);
    const result = stepPlayer(pos, dir);
    if (result.blocked) {
      setBlockedDir(dir);
      return;
    }
    setPos(result.pos);
    setSteps((s) => s + 1);
  };

  const reset = () => {
    setPos(START);
    setSteps(0);
    setFacing('right');
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const dir = KEY_TO_DIR[e.key];
    if (!dir) return;
    e.preventDefault();
    move(dir);
  };

  const pose = WALK_POSES[steps % WALK_POSES.length];
  const pct = (v: number, total: number) => `${(v / total) * 100}%`;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-start">
      <div>
        <div
          role="application"
          tabIndex={0}
          aria-label="Bản đồ hai căn phòng. Dùng phím mũi tên hoặc WASD để đi. Nút bên dưới dùng cho điện thoại."
          onKeyDown={onKeyDown}
          className="relative w-full max-w-[480px] select-none rounded-[14px] border border-rule bg-card p-2 shadow-sm"
        >
          <div className="relative w-full overflow-hidden rounded-[10px]" style={{ aspectRatio: `${MAP_COLS} / ${MAP_ROWS}` }}>
            <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${MAP_COLS}, 1fr)`, gridTemplateRows: `repeat(${MAP_ROWS}, 1fr)` }}>
              {Array.from({ length: MAP_ROWS * MAP_COLS }, (_, i) => {
                const x = i % MAP_COLS;
                const y = Math.floor(i / MAP_COLS);
                const wall = WALLS.has(`${x},${y}`);
                return <div key={i} className={wall ? 'bg-ink/80' : 'bg-paper-sunken'} style={{ outline: '1px solid var(--color-rule)' }} />;
              })}
            </div>
            <div
              className={`absolute transition-[left,top] duration-150 ease-out ${blockedDir ? 'gc-shake' : ''}`}
              style={{
                left: pct(pos.x, MAP_COLS),
                top: pct(pos.y, MAP_ROWS),
                width: pct(1, MAP_COLS),
                height: pct(1, MAP_ROWS),
                transform: facing === 'left' ? 'scaleX(-1)' : undefined,
              }}
            >
              <Figure pose={pose} className="h-full w-full text-accent" title="Nhân vật của con" />
            </div>
          </div>
          <p className="mt-2 text-sm text-ink-muted" aria-live="polite">
            Vị trí: ô ({pos.x}, {pos.y}) · số bước: {steps}
            {blockedDir && <span className="ml-2 font-semibold text-warn">Đụng tường, đứng yên!</span>}
          </p>
        </div>

        <div className="mt-4 grid w-[152px] grid-cols-3 gap-2 sm:mx-0" role="group" aria-label="Nút điều khiển">
          <span />
          <button type="button" className={BTN} onClick={() => move('up')} aria-label="Đi lên">↑</button>
          <span />
          <button type="button" className={BTN} onClick={() => move('left')} aria-label="Đi trái">←</button>
          <button type="button" className={BTN} onClick={() => move('down')} aria-label="Đi xuống">↓</button>
          <button type="button" className={BTN} onClick={() => move('right')} aria-label="Đi phải">→</button>
        </div>
        <button type="button" onClick={reset} className="mt-3 min-h-11 text-base font-semibold text-accent-ink underline-offset-4 hover:underline">
          Đặt lại vị trí
        </button>
      </div>

      <div className="rounded-[14px] border border-rule bg-card p-5">
        <p className="meta">Con đang viết gì trong code</p>
        <pre className="mt-3 overflow-x-auto rounded-[10px] bg-paper-sunken p-4 font-mono text-sm leading-relaxed text-ink">
          <code>{`# mỗi lần bấm phím
ô_kế = vị_trí + hướng
if ô_kế là tường:
    đứng_yên()      # va tường
else:
    vị_trí = ô_kế`}</code>
        </pre>
        <p className="mt-4 text-ink-soft">
          Trong Godot, <strong className="text-ink">CharacterBody2D</strong> + <strong className="text-ink">move_and_slide()</strong> làm
          phần va chạm này. Con chỉ cần viết hướng đi, còn engine lo việc không đi xuyên tường.
        </p>
        <p className="mt-3 text-sm text-ink-muted">Thử: đi vào giường (3–4, 2) hoặc sát mép phòng để thấy nhân vật bị chặn.</p>
      </div>
    </div>
  );
};
