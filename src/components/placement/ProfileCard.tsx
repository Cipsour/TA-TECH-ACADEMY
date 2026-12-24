import React from 'react';
import { Sprout, Rocket, Trophy, type LucideIcon } from 'lucide-react';
import { SKILL_IDS, SKILL_LABEL, type SkillId } from '../../lib/placement';
import { SkillRadar } from './SkillRadar';

export type Tier = 'Tập sự' | 'Tập viên' | 'Lập trình viên';

const TIER_ICON: Record<Tier, LucideIcon> = {
  'Tập sự': Sprout,
  'Tập viên': Rocket,
  'Lập trình viên': Trophy,
};

interface ProfileCardProps {
  tier: Tier;
  correctCount: number;
  totalCount: number;
  scores: Record<SkillId, number>;
}

/** Hồ sơ lập trình viên: danh hiệu, số câu đúng, biểu đồ kỹ năng và huy hiệu. */
export const ProfileCard: React.FC<ProfileCardProps> = ({ tier, correctCount, totalCount, scores }) => {
  const Icon = TIER_ICON[tier];
  const badges = SKILL_IDS.filter((id) => scores[id] >= 50).sort((a, b) => scores[b] - scores[a]);

  return (
    <section aria-labelledby="profile-title" className="rounded-3xl border-2 border-accent bg-accent-soft p-5">
      <p id="profile-title" className="text-sm font-bold uppercase tracking-wide text-ink-soft">
        Hồ sơ lập trình viên
      </p>
      <div className="mt-2 flex items-center gap-3">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-card">
          <Icon className="h-8 w-8 text-accent" aria-hidden="true" />
        </span>
        <div>
          <p className="text-2xl font-extrabold">{tier}</p>
          <p className="text-ink-soft">
            Đúng <strong>{correctCount}</strong>/{totalCount} thử thách
          </p>
        </div>
      </div>

      <div className="mt-4">
        <SkillRadar scores={scores} />
      </div>

      <div className="mt-3 flex flex-wrap gap-2" aria-label="Huy hiệu đã mở">
        {badges.length > 0 ? (
          badges.map((id) => (
            <span key={id} className="rounded-full bg-card px-3 py-1 text-sm font-bold">
              🏅 {SKILL_LABEL[id]}
            </span>
          ))
        ) : (
          <span className="text-sm text-ink-soft">Chưa mở huy hiệu nào. Làm lại để thử thêm.</span>
        )}
      </div>
    </section>
  );
};
