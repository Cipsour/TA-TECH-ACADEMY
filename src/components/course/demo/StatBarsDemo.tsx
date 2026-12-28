import React, { useState } from 'react';

export interface Stats { energy: number; trust: number; money: number }
export interface Choice { label: string; delta: Stats }

export const START_STATS: Stats = { energy: 50, trust: 50, money: 50 };

export const CHOICES: readonly Choice[] = [
  { label: 'Giúp bạn lớp sửa bài', delta: { energy: -20, trust: 20, money: 0 } },
  { label: 'Đi ngủ sớm', delta: { energy: 25, trust: 0, money: -5 } },
  { label: 'Mua quà cho mẹ', delta: { energy: -5, trust: 5, money: -25 } },
];

/** Cộng delta vào chỉ số và kẹp về khoảng 0–100, giống hàm clampi trong Godot. */
export function applyChoice(stats: Stats, delta: Stats): Stats {
  const clamp = (v: number) => Math.min(100, Math.max(0, v));
  return {
    energy: clamp(stats.energy + delta.energy),
    trust: clamp(stats.trust + delta.trust),
    money: clamp(stats.money + delta.money),
  };
}

const BARS: { key: keyof Stats; name: string; color: string }[] = [
  { key: 'energy', name: 'Năng lượng', color: 'bg-warn' },
  { key: 'trust', name: 'Niềm tin', color: 'bg-accent' },
  { key: 'money', name: 'Tiền', color: 'bg-success' },
];

/** Ba thanh chỉ số: mỗi lựa chọn làm các thanh tăng hoặc giảm, thanh trượt mượt. */
export const StatBarsDemo: React.FC = () => {
  const [stats, setStats] = useState<Stats>(START_STATS);
  const [last, setLast] = useState<string | null>(null);

  const pick = (c: Choice) => {
    setStats((s) => applyChoice(s, c.delta));
    setLast(c.label);
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
      <div className="rounded-[14px] border border-rule bg-card p-5">
        <ul className="grid gap-4">
          {BARS.map((b) => (
            <li key={b.key}>
              <div className="flex justify-between text-sm font-semibold text-ink">
                <span>{b.name}</span>
                <span className="meta">{stats[b.key]}/100</span>
              </div>
              <div className="mt-1.5 h-4 w-full overflow-hidden rounded-full bg-paper-sunken" role="meter" aria-label={b.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={stats[b.key]}>
                <div className={`h-full rounded-full transition-[width] duration-500 ease-out ${b.color}`} style={{ width: `${stats[b.key]}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm text-ink-muted" aria-live="polite">{last ? `Vừa chọn: ${last}` : 'Chọn một lựa chọn bên dưới để xem chỉ số đổi.'}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {CHOICES.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => pick(c)}
              className="min-h-12 rounded-[12px] border border-control bg-card px-3 py-2 text-left text-sm font-semibold text-ink hover:bg-accent-soft"
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-[14px] border border-rule bg-card p-5">
        <p className="meta">Code tương ứng (buổi 9–10)</p>
        <pre className="mt-3 overflow-x-auto rounded-[10px] bg-paper-sunken p-4 font-mono text-sm leading-relaxed text-ink">
          <code>{`func chon(delta_nang_luong: int, delta_tin: int):
\tnang_luong = clampi(nang_luong + delta_nang_luong, 0, 100)
\ttin = clampi(tin + delta_tin, 0, 100)`}</code>
        </pre>
        <p className="mt-4 text-ink-soft">
          <strong className="text-ink">clampi</strong> giữ số trong khoảng 0–100, nên thanh không bao giờ tràn hay âm. Đây là lỗi hay gặp
          nhất khi làm game chỉ số.
        </p>
      </div>
    </div>
  );
};
