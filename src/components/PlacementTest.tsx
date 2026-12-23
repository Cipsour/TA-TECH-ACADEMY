import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  GraduationCap,
  Monitor,
  Puzzle,
  RotateCcw,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";
import { programs, schedule, tuition, type AcademyClass, type Register } from "../data/programs";
import {
  CHALLENGE_COUNT,
  PLACEMENT_COPY,
  PLACEMENT_QUESTIONS,
  isChallenge,
  type ProfileQuestion,
} from "../data/placementChallenges";
import {
  GRADE_GROUP_LABEL,
  SKILL_LABEL,
  computeSkills,
  recommend,
  splitSkills,
  tierFor,
  toLogicLevel,
  type ComputerSkill,
  type Experience,
  type Goal,
  type GradeGroup,
  type PlacementAnswers,
  type Recommendation,
  type SkillId,
  type Tier,
} from "../utils/placement";
import { ChallengeShareCard } from "./ChallengeShareCard";
import { ChallengeVisual } from "./placement/PlacementVisuals";
import { ProfileCard } from "./placement/PlacementProfile";
import "./placement/placement.css";

const PROFILE_ICON: Record<ProfileQuestion["icon"], LucideIcon> = {
  grade: GraduationCap,
  goal: Target,
  code: Code2,
  computer: Monitor,
};

const GRADE_GROUPS: readonly GradeGroup[] = ["primary", "thcs", "thpt", "adult"];
const GOALS: readonly Goal[] = ["cert", "build", "hsg", "ai"];
const EXPERIENCES: readonly Experience[] = ["none", "scratch", "python", "algorithm"];
const COMPUTER_SKILLS: readonly ComputerSkill[] = ["basic", "office", "fluent"];

/** Đáp án theo id câu hỏi; giá trị là value của lựa chọn. */
type Answers = Record<string, string>;

function pick<T extends string>(allowed: readonly T[], v: string | undefined): T | null {
  return allowed.find((x) => x === v) ?? null;
}

function toPlacement(a: Answers, correct: number): PlacementAnswers | null {
  const gradeGroup = pick(GRADE_GROUPS, a.gradeGroup);
  const goal = pick(GOALS, a.goal);
  const experience = pick(EXPERIENCES, a.experience);
  const computer = pick(COMPUTER_SKILLS, a.computer);
  if (!gradeGroup || !goal || !experience || !computer) return null;
  return { gradeGroup, goal, experience, computer, logicCorrect: toLogicLevel(correct) };
}

function countCorrect(a: Answers): number {
  return PLACEMENT_QUESTIONS.filter(isChallenge).filter((q) => a[q.id] === q.correct).length;
}

function skillScores(a: Answers): Record<SkillId, number> {
  return computeSkills(
    PLACEMENT_QUESTIONS.filter(isChallenge).map((q) => ({ skill: q.skill, correct: a[q.id] === q.correct })),
  );
}

/** Ca học bắt đầu vào Thứ Bảy/Chủ Nhật theo giờ Việt Nam (UTC+7). */
function isWeekendClass(c: AcademyClass): boolean {
  return [0, 6].includes(new Date(Date.parse(c.starts) + 7 * 36e5).getUTCDay());
}

interface PlacementResponse {
  program: string;
  programTitle: string;
  levelLabel: string;
  score: number;
  maxScore: number;
  advice: string;
  provider: string;
  classes: AcademyClass[];
  summaryNote: string;
}

interface LocalProfile {
  rec: Recommendation;
  grade: string;
  tier: Tier;
  correct: number;
  scores: Record<SkillId, number>;
  strengths: string[];
  gaps: string[];
}

function levelFor(score: number, maxScore: number): string {
  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio >= 0.8) return "Trình độ Nâng cao / Tăng tốc";
  if (ratio >= 0.5) return "Trình độ Phát triển Thực chiến";
  return "Trình độ Nền tảng Khởi đầu";
}

/** Kết quả dự phòng khi máy chủ không trả JSON (mất mạng, endpoint chưa reload). */
function localResult(p: LocalProfile, openClasses: AcademyClass[]): PlacementResponse {
  const prog = programs.find((x) => x.id === p.rec.program);
  const title = prog?.title ?? "Lộ trình Lập trình THCS";
  const levelLabel = levelFor(p.correct, CHALLENGE_COUNT);
  const summaryNote = [
    `Test đầu vào 12 câu (${title})`,
    `Đúng ${p.correct}/${CHALLENGE_COUNT} thử thách · ${p.tier} (${levelLabel})`,
    p.rec.startPoint ? `Bắt đầu: ${p.rec.startPoint}` : "",
    p.strengths.length ? `Mạnh: ${p.strengths.join(", ")}` : "",
    p.gaps.length ? `Cần rèn: ${p.gaps.join(", ")}` : "",
  ]
    .filter(Boolean)
    .join(" | ");
  return {
    program: p.rec.program,
    programTitle: title,
    levelLabel,
    score: p.correct,
    maxScore: CHALLENGE_COUNT,
    advice: p.rec.reason,
    provider: "lookup",
    classes: openClasses.filter((c) => c.program === p.rec.program),
    summaryNote,
  };
}

async function fetchJson<T>(input: string, init?: RequestInit): Promise<T | null> {
  const res = await fetch(input, init);
  if (!res.ok || !(res.headers.get("content-type") || "").includes("application/json")) return null;
  return (await res.json()) as T;
}

export function PlacementTest({ register, standalone = false }: { register: Register; standalone?: boolean }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<LocalProfile | null>(null);
  const [result, setResult] = useState<PlacementResponse | null>(null);
  const [weekendOnly, setWeekendOnly] = useState(false);

  const total = PLACEMENT_QUESTIONS.length;
  const q = PLACEMENT_QUESTIONS[step];
  const firstChallenge = total - CHALLENGE_COUNT;

  async function finish(all: Answers) {
    const correct = countCorrect(all);
    const placement = toPlacement(all, correct);
    if (!placement) {
      setStep(0);
      return;
    }
    const scores = skillScores(all);
    const split = splitSkills(scores);
    const p: LocalProfile = {
      rec: recommend(placement),
      grade: GRADE_GROUP_LABEL[placement.gradeGroup],
      tier: tierFor(correct),
      correct,
      scores,
      strengths: split.strengths.map((id) => SKILL_LABEL[id]),
      gaps: split.gaps.map((id) => SKILL_LABEL[id]),
    };
    setProfile(p);
    setLoading(true);
    try {
      const data = await fetchJson<PlacementResponse>("/api/placement-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          program: p.rec.program,
          grade: p.grade,
          weekend: false,
          answers: PLACEMENT_QUESTIONS.map((x) => Math.max(0, x.options.findIndex((o) => o.value === all[x.id]))),
          score: correct,
          maxScore: CHALLENGE_COUNT,
          strengths: p.strengths,
          gaps: p.gaps,
          tier: p.tier,
          startPoint: p.rec.startPoint ?? "",
        }),
      });
      if (data) {
        setResult(data);
        return;
      }
      const openClasses = await fetchJson<AcademyClass[]>("/api/classes").catch(() => null);
      setResult(localResult(p, Array.isArray(openClasses) ? openClasses : []));
    } catch {
      setResult(localResult(p, []));
    } finally {
      setLoading(false);
    }
  }

  function choose(value: string) {
    if (loading || !q) return;
    const next = { ...answers, [q.id]: value };
    setAnswers(next);
    if (step < total - 1) {
      setStep(step + 1);
      return;
    }
    void finish(next);
  }

  function resetAll() {
    setStep(0);
    setAnswers({});
    setProfile(null);
    setResult(null);
    setWeekendOnly(false);
    setLoading(false);
  }

  const Heading = standalone ? "h1" : "h2";
  const started = step > 0 || Boolean(result);
  const shownClasses = result ? result.classes.filter((c) => !weekendOnly || isWeekendClass(c)) : [];

  return (
    <section className="placement-test-section" aria-label="Bài test đầu vào 12 câu">
      <div className="placement-header">
        <div>
          <span className="placement-pill">
            <ClipboardCheck size={16} /> Tự chấm điểm &amp; gợi ý ca học thật
          </span>
          <Heading>{PLACEMENT_COPY.heading}</Heading>
          <p>{PLACEMENT_COPY.intro}</p>
        </div>
        {started && (
          <button type="button" className="placement-reset-btn" onClick={resetAll}>
            <RotateCcw size={16} /> Làm lại từ đầu
          </button>
        )}
      </div>

      {!result && q && (
        <div className="placement-step-box" role="region" aria-label="Câu hỏi bài test">
          <div className="placement-progress-bar">
            <span>
              Câu <b>{step + 1}/{total}</b> ·{" "}
              {isChallenge(q) ? `Thử thách ${step - firstChallenge + 1}/${CHALLENGE_COUNT}` : "Làm quen với em"}
            </span>
            <span
              className="pt-meter"
              role="progressbar"
              aria-label="Tiến độ bài test"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={step}
            >
              <span style={{ width: `${(step / total) * 100}%` }} />
            </span>
          </div>

          {isChallenge(q) ? (
            <div className="pt-qhead">
              <span className="pt-tag">
                <Puzzle size={15} aria-hidden="true" /> Thử thách
              </span>
              <h3 className="placement-q-title" aria-live="polite">{q.title}</h3>
            </div>
          ) : (
            <div className="pt-qhead pt-qhead-row">
              <span className="pt-qicon">
                {(() => {
                  const Icon = PROFILE_ICON[q.icon];
                  return <Icon size={24} aria-hidden="true" />;
                })()}
              </span>
              <h3 className="placement-q-title" aria-live="polite">{q.title}</h3>
            </div>
          )}

          {isChallenge(q) && <ChallengeVisual visual={q.visual} />}

          <div className="placement-options-list">
            {q.options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                disabled={loading}
                aria-pressed={answers[q.id] === opt.value}
                className="placement-option-btn"
                onClick={() => choose(opt.value)}
              >
                <span>{opt.label}</span>
                <ArrowRight size={16} />
              </button>
            ))}
          </div>

          {step > 0 && !loading && (
            <button type="button" className="pt-back" onClick={() => setStep(step - 1)}>
              <ArrowLeft size={16} /> Câu trước
            </button>
          )}
          {loading && (
            <p role="status" className="placement-loading">
              Đang chấm điểm và đối chiếu các ca học đang mở…
            </p>
          )}
        </div>
      )}

      {result && profile && (
        <div className="placement-result-panel" role="status">
          <ProfileCard tier={profile.tier} correctCount={profile.correct} totalCount={CHALLENGE_COUNT} scores={profile.scores} />

          <div className="placement-result-top">
            <div>
              <span className="enroll-badge">
                <CheckCircle2 size={18} /> Đúng {result.score}/{result.maxScore} thử thách · {result.levelLabel}
              </span>
              <h3>Chương trình đề xuất: {result.programTitle}</h3>
              {profile.rec.startPoint && <p className="pt-start">Bắt đầu từ: {profile.rec.startPoint}</p>}
            </div>
            <small>
              Phân tích bởi:{" "}
              {result.provider === "gemini"
                ? "Trợ lý AI · Gemini 2.5 Flash"
                : result.provider === "groq"
                  ? "Trợ lý AI · Groq Cloud"
                  : "Hệ thống Chuyên gia Sư phạm"}
            </small>
          </div>

          <div className="placement-ai-advice">
            <strong>
              <Sparkles size={16} /> Vì sao gợi ý chương trình này:
            </strong>
            <p>{profile.rec.reason}</p>
            {result.advice !== profile.rec.reason && <p>{result.advice}</p>}
            <p className="placement-summary-line">
              <b>Hồ sơ kỹ năng:</b> {result.summaryNote}
            </p>
          </div>

          <ChallengeShareCard
            badgeLabel={PLACEMENT_COPY.badge}
            title={`${profile.tier} · ${result.programTitle}`}
            scoreLine={`Đúng ${result.score}/${result.maxScore} thử thách · ${result.levelLabel}`}
            noteLine={profile.strengths.length ? `Mạnh: ${profile.strengths.join(", ")}` : profile.rec.reason}
            sharePath="/test-dau-vao"
            filenameSlug="test-dau-vao"
            qrCaption={PLACEMENT_COPY.qrCaption}
          />

          <div className="placement-matched-classes">
            <div className="pt-class-head">
              <h4>
                {shownClasses.length > 0
                  ? `Các ca học đang mở khớp với kết quả của em (${shownClasses.length} lớp):`
                  : weekendOnly
                    ? "Chưa có ca cuối tuần cho chương trình này:"
                    : "Các ca học thuộc chương trình này đang cập nhật lịch mới:"}
              </h4>
              {result.classes.length > 0 && (
                <div className="chips" role="group" aria-label="Lọc lịch học">
                  <button type="button" aria-pressed={!weekendOnly} onClick={() => setWeekendOnly(false)}>
                    Tất cả ca
                  </button>
                  <button type="button" aria-pressed={weekendOnly} onClick={() => setWeekendOnly(true)}>
                    Chỉ cuối tuần
                  </button>
                </div>
              )}
            </div>
            {shownClasses.length > 0 && (
              <div className="placement-class-grid">
                {shownClasses.slice(0, 3).map((c) => (
                  <article key={c.id} className="placement-class-card">
                    <strong>{c.title}</strong>
                    <span>
                      <CalendarDays size={15} /> {schedule(c.starts)} · {c.location}
                    </span>
                    <span>
                      Giáo viên: {c.teacher} · <b>{tuition(c.fee)}</b> ·{" "}
                      {c.available ? `Còn ${c.available}/${c.capacity} chỗ` : "Đã đủ chỗ"}
                    </span>
                    <button
                      type="button"
                      className="primary"
                      onClick={() =>
                        register(c.title, {
                          classId: c.id,
                          wait: c.available === 0,
                          grade: profile.grade,
                          notes: result.summaryNote,
                        })
                      }
                    >
                      {c.available ? "Giữ chỗ lớp này kèm kết quả test →" : "Vào danh sách chờ ưu tiên →"}
                    </button>
                  </article>
                ))}
              </div>
            )}

            <div className="placement-final-actions">
              <button
                type="button"
                className="primary"
                onClick={() =>
                  register(result.programTitle, {
                    grade: profile.grade,
                    notes: result.summaryNote,
                    wait: shownClasses.length === 0,
                  })
                }
              >
                Gửi kết quả test cho Thầy Tuấn Anh &amp; nhận tư vấn Zalo →
              </button>
              <a href={`/lop-dang-mo?program=${encodeURIComponent(result.program)}`}>Xem toàn bộ lịch khai giảng →</a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
