import React, { useRef, useState } from 'react';
import { ArrowLeft, MessageCircle, CheckCircle2, GraduationCap, Target, Code2, Monitor, Puzzle, type LucideIcon } from 'lucide-react';
import { track } from '../lib/analytics';
import { openZalo } from '../lib/zalo';
import {
  recommend,
  computeSkills,
  toLogicLevel,
  tierFor,
  GRADE_GROUP_LABEL,
  type PlacementAnswers,
  type Recommendation,
  type SkillId,
  type GradeGroup,
  type Goal,
  type Experience,
  type ComputerSkill,
} from '../lib/placement';
import { PLACEMENT_QUESTIONS, CHALLENGE_COUNT, type PlacementQuestion, type ProfileQuestion, type ChallengeQuestion } from '../data/placementChallenges';
import { nextIntake, formatShortDate } from '../data/offerings';
import { useOffering } from '../lib/openings';
import { TEST_RESULT_CTA } from '../content/copy';
import { FeeBlock } from './FeeBlock';
import { Modal } from './ui/Modal';
import { buttonClass } from './ui/Button';
import { ChallengeVisual } from './placement/ChallengeVisual';
import { ProfileCard } from './placement/ProfileCard';
import { ShareResult } from './share/ShareResult';
import { SHARE_COPY } from '../content/share';

const PROFILE_ICON: Record<ProfileQuestion['icon'], LucideIcon> = {
  grade: GraduationCap,
  goal: Target,
  code: Code2,
  computer: Monitor,
};

/** Đáp án theo id câu hỏi. Giá trị là value của lựa chọn đã chọn. */
type Answers = Record<string, string>;

const PROFILE_KEYS = ['gradeGroup', 'goal', 'experience', 'computer'] as const;

function isChallenge(q: PlacementQuestion): q is ChallengeQuestion {
  return q.type === 'challenge';
}

function correctChallenges(a: Answers): number {
  return PLACEMENT_QUESTIONS.filter(isChallenge).filter((q) => a[q.id] === q.correct).length;
}

function toPlacement(a: Answers): PlacementAnswers | null {
  const profile = PROFILE_KEYS.map((k) => a[k]);
  if (profile.some((v) => !v)) return null;
  return {
    gradeGroup: a.gradeGroup as GradeGroup,
    goal: a.goal as Goal,
    experience: a.experience as Experience,
    computer: a.computer as ComputerSkill,
    logicCorrect: toLogicLevel(correctChallenges(a)),
  };
}

function skillScores(a: Answers): Record<SkillId, number> {
  return computeSkills(
    PLACEMENT_QUESTIONS.filter(isChallenge).map((q) => ({ skill: q.skill, correct: a[q.id] === q.correct })),
  );
}

interface PlacementTestProps {
  onClose: () => void;
  /** Mở form để lại SĐT, chọn sẵn khóa (shortName) */
  onRequestCallback: (courseName: string) => void;
  source: string;
}

interface Result {
  rec: Recommendation;
  placement: PlacementAnswers;
  correctCount: number;
  scores: Record<SkillId, number>;
}

/** Mount khi mở, unmount khi đóng → state luôn mới cho mỗi lần làm test. */
export const PlacementTest: React.FC<PlacementTestProps> = ({ onClose, onRequestCallback, source }) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [result, setResult] = useState<Result | null>(null);
  const started = useRef(false);
  const total = PLACEMENT_QUESTIONS.length;
  const q = PLACEMENT_QUESTIONS[step];

  const choose = (value: string) => {
    if (!started.current) {
      started.current = true;
      track('test_start', { source });
    }
    const next = { ...answers, [q.id]: value };
    setAnswers(next);
    if (step < total - 1) {
      setStep(step + 1);
      return;
    }
    const placement = toPlacement(next);
    if (!placement) return;
    const rec = recommend(placement);
    const correctCount = correctChallenges(next);
    const scores = skillScores(next);
    setResult({ rec, placement, correctCount, scores });
    track('test_complete', {
      source,
      course: rec.courseId,
      grade_group: placement.gradeGroup,
      goal: placement.goal,
      logic_correct: placement.logicCorrect,
      correct_count: correctCount,
    });
  };

  const restart = () => {
    setStep(0);
    setAnswers({});
    setResult(null);
  };

  return (
    <Modal open onClose={onClose} title={result ? 'Kết quả test đầu vào' : 'Test đầu vào 4 phút'} hideTitle>
      {result ? (
        <TestResult result={result} onRequestCallback={onRequestCallback} onRetry={restart} />
      ) : (
        <div className="space-y-5">
          <div>
            <p className="font-semibold text-brand-700">
              Câu {step + 1}/{total} · {isChallenge(q) ? `Thử thách ${step - (total - CHALLENGE_COUNT) + 1}/${CHALLENGE_COUNT}` : 'Làm quen với con'}
            </p>
            <div
              className="mt-2 h-2.5 w-full rounded-full bg-line"
              role="progressbar"
              aria-label="Tiến độ bài test"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={step}
            >
              <div className="h-2.5 rounded-full bg-accent transition-all" style={{ width: `${(step / total) * 100}%` }} />
            </div>
          </div>

          <QuestionHeader q={q} />

          {isChallenge(q) && <ChallengeVisual visual={q.visual} />}

          <div className="space-y-3">
            {q.options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => choose(opt.value)}
                className={`w-full min-h-14 text-left rounded-2xl border-2 px-4 py-3 text-lg font-semibold transition-colors cursor-pointer ${
                  answers[q.id] === opt.value ? 'border-accent bg-accent-soft text-ink' : 'border-line bg-card hover:border-control'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {step > 0 && (
            <button type="button" onClick={() => setStep(step - 1)} className="min-h-11 flex items-center gap-1 font-semibold text-ink-soft hover:text-ink cursor-pointer">
              <ArrowLeft className="w-5 h-5" /> Câu trước
            </button>
          )}
        </div>
      )}
    </Modal>
  );
};

const QuestionHeader: React.FC<{ q: PlacementQuestion }> = ({ q }) => {
  if (isChallenge(q)) {
    return (
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-sm font-bold text-ink">
          <Puzzle className="h-4 w-4" aria-hidden="true" /> Thử thách
        </span>
        <h3 className="text-xl sm:text-2xl font-extrabold leading-snug" aria-live="polite">
          {q.title}
        </h3>
      </div>
    );
  }
  const Icon = PROFILE_ICON[q.icon];
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft">
        <Icon className="h-6 w-6 text-accent" aria-hidden="true" />
      </span>
      <h3 className="text-xl sm:text-2xl font-extrabold leading-snug" aria-live="polite">
        {q.title}
      </h3>
    </div>
  );
};

interface TestResultProps {
  result: Result;
  onRequestCallback: (courseName: string) => void;
  onRetry: () => void;
}

const TestResult: React.FC<TestResultProps> = ({ result, onRequestCallback, onRetry }) => {
  const { rec, placement, correctCount, scores } = result;
  const offering = useOffering(rec.courseId);
  const intake = offering ? nextIntake(offering) : undefined;
  const courseName = offering?.shortName ?? 'khóa phù hợp';
  const summary = `Gợi ý: ${courseName}${rec.startPoint ? ` – bắt đầu từ ${rec.startPoint}` : ''}.`;

  return (
    <div className="space-y-5">
      <ProfileCard tier={tierFor(correctCount)} correctCount={correctCount} totalCount={CHALLENGE_COUNT} scores={scores} />

      <div>
        <p className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1 font-bold text-success">
          <CheckCircle2 className="w-5 h-5" /> Kết quả test
        </p>
        <h3 className="mt-3 text-2xl font-extrabold">Gợi ý cho con: {courseName}</h3>
        {rec.startPoint && <p className="mt-1 text-lg font-semibold text-brand-700">Bắt đầu từ: {rec.startPoint}</p>}
        <p className="mt-2 text-ink-soft text-lg">{rec.reason}</p>
        {intake && (
          <p className="mt-2 text-ink">
            Lớp gần nhất: <strong>{formatShortDate(intake.startDate)}</strong> · {intake.schedule}
          </p>
        )}
      </div>

      <div className="grid gap-2">
        <button
          type="button"
          onClick={() =>
            openZalo('test_result', {
              intent: 'test_result',
              course: courseName,
              grade: GRADE_GROUP_LABEL[placement.gradeGroup],
              resultSummary: summary,
            })
          }
          className={buttonClass('zalo', 'lg', true)}
        >
          <MessageCircle className="w-5 h-5" /> {TEST_RESULT_CTA.primary}
        </button>
        <button type="button" onClick={() => onRequestCallback(courseName)} className={buttonClass('outline', 'md', true)}>
          {TEST_RESULT_CTA.secondary}
        </button>
      </div>

      {offering && <FeeBlock offering={offering} compact />}

      <ShareResult
        slug={`test-${placement.gradeGroup}`}
        shareText={`Kết quả test Tin học 4 phút tại ${SHARE_COPY.brand}. Làm thử tại:`}
        input={{
          variant: 'card',
          eyebrow: SHARE_COPY.testEyebrow,
          title: `Cấp độ: ${tierFor(correctCount)}`,
          resultLine: `${correctCount}/${CHALLENGE_COUNT} thử thách làm đúng`,
          noteLine: summary,
          sharePath: '/?test=qr',
          qrCaption: SHARE_COPY.qrTest,
        }}
      />

      <button type="button" onClick={onRetry} className="w-full min-h-11 text-center text-ink-muted hover:text-ink underline cursor-pointer">
        Làm lại test
      </button>
    </div>
  );
};
