import { Rocket, Sprout, Trophy, type LucideIcon } from "lucide-react";
import { SKILL_IDS, SKILL_LABEL, splitSkills, type SkillId, type Tier } from "../../utils/placement";

const SIZE = 400;
const CENTER = SIZE / 2;
const RADIUS = 92;
const RINGS = [25, 50, 75, 100];

const TIER_ICON: Record<Tier, LucideIcon> = {
  "Tập sự": Sprout,
  "Tập viên": Rocket,
  "Lập trình viên": Trophy,
};

function point(index: number, value: number): { x: number; y: number } {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / SKILL_IDS.length;
  const r = (RADIUS * value) / 100;
  return { x: CENTER + r * Math.cos(angle), y: CENTER + r * Math.sin(angle) };
}

function polygon(values: (i: number) => number): string {
  return SKILL_IDS.map((_, i) => {
    const p = point(i, values(i));
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(" ");
}

/** Biểu đồ radar 6 kỹ năng, điểm 0–100. */
export function SkillRadar({ scores }: { scores: Record<SkillId, number> }) {
  const summary = SKILL_IDS.map((id) => `${SKILL_LABEL[id]} ${scores[id]} điểm`).join(", ");
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`Biểu đồ kỹ năng: ${summary}`} className="pp-radar">
      {RINGS.map((ring) => (
        <polygon key={ring} points={polygon(() => ring)} className="pp-ring" />
      ))}
      {SKILL_IDS.map((id, i) => {
        const end = point(i, 100);
        return <line key={id} x1={CENTER} y1={CENTER} x2={end.x} y2={end.y} className="pp-ring" />;
      })}
      <polygon points={polygon((i) => scores[SKILL_IDS[i]])} className="pp-area" />
      {SKILL_IDS.map((id, i) => {
        const label = point(i, 126);
        const anchor = label.x < CENTER - 4 ? "end" : label.x > CENTER + 4 ? "start" : "middle";
        return (
          <text key={id} x={label.x} y={label.y} textAnchor={anchor} className="pp-label">
            <tspan x={label.x} dy="-0.2em">{SKILL_LABEL[id]}</tspan>
            <tspan x={label.x} dy="1.3em" className="pp-score">{scores[id]} điểm</tspan>
          </text>
        );
      })}
    </svg>
  );
}

interface ProfileCardProps {
  tier: Tier;
  correctCount: number;
  totalCount: number;
  scores: Record<SkillId, number>;
}

/** Hồ sơ lập trình viên: danh hiệu, số thử thách đúng, radar kỹ năng và huy hiệu. */
export function ProfileCard({ tier, correctCount, totalCount, scores }: ProfileCardProps) {
  const Icon = TIER_ICON[tier];
  const { strengths } = splitSkills(scores);
  return (
    <section aria-labelledby="pp-title" className="pp-card">
      <p id="pp-title" className="pp-kicker">Hồ sơ lập trình viên</p>
      <div className="pp-head">
        <span className="pp-icon">
          <Icon size={30} aria-hidden="true" />
        </span>
        <div>
          <p className="pp-tier">{tier}</p>
          <p className="pp-count">
            Đúng <strong>{correctCount}</strong>/{totalCount} thử thách
          </p>
        </div>
      </div>
      <SkillRadar scores={scores} />
      <div className="pp-badges" aria-label="Huy hiệu đã mở">
        {strengths.length > 0 ? (
          strengths.map((id) => <span key={id}>🏅 {SKILL_LABEL[id]}</span>)
        ) : (
          <em>Chưa mở huy hiệu nào. Làm lại để thử thêm.</em>
        )}
      </div>
    </section>
  );
}
