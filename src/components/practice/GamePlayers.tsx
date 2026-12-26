import React, { useEffect, useReducer, useState } from 'react';
import { ArrowRight, Rocket, RotateCcw } from 'lucide-react';
import type { LaneGameInteractiveLesson } from '../../content/practice/lessons';
import { initialLaneGame, laneGameReducer, stableShuffle, type LaneIndex } from '../../lib/practiceLogic';
import { Button } from '../ui/Button';
import { Card, Completion, Feedback, HintDrawer, RichText } from './parts';

interface PlayerProps<L> {
  lesson: L;
  completed: boolean;
  onComplete: () => void;
}

const LANES: ReadonlyArray<{ lane: LaneIndex; label: string }> = [
  { lane: 0, label: 'Trái' },
  { lane: 1, label: 'Giữa' },
  { lane: 2, label: 'Phải' },
];
const FLIGHT_MS = 850;
const laneCenter = (lane: number) => `${((lane + 0.5) * 100) / 3}%`;

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Sân bay 3 làn: thiên thạch rơi xuống khi bay; hình chỉ để minh họa, trạng thái đọc qua nút và dòng status. */
const Stage: React.FC<{ lane: LaneIndex; meteorLane: LaneIndex | null; phase: string; score: number; passed: number; total: number }> = ({
  lane, meteorLane, phase, score, passed, total,
}) => (
  <div aria-hidden="true" className="relative h-56 overflow-hidden rounded-[16px] bg-[#0f1b2d] sm:h-64">
    <div className="absolute inset-0 opacity-60 [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:28px_28px]" />
    <div className="absolute inset-y-0 left-1/3 border-l border-dashed border-white/25" />
    <div className="absolute inset-y-0 left-2/3 border-l border-dashed border-white/25" />
    <div className="absolute inset-x-3 top-3 flex justify-between font-mono text-sm font-semibold text-white">
      <span>ĐIỂM {score}</span>
      <span>ĐÃ NÉ {passed}/{total}</span>
    </div>
    {meteorLane !== null && (
      <div
        className={`absolute h-10 w-10 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fbbf24,#b45309)] shadow-[0_0_18px_#f59e0b] ${phase === 'flying' ? 'motion-safe:transition-[top] motion-safe:ease-in' : ''}`}
        style={{ left: laneCenter(meteorLane), top: phase === 'flying' ? 'calc(100% - 5.5rem)' : '2.5rem', transitionDuration: `${FLIGHT_MS}ms` }}
      />
    )}
    <div className="absolute bottom-4 -translate-x-1/2 text-[#93c5fd] motion-safe:transition-[left] motion-safe:duration-200" style={{ left: laneCenter(lane) }}>
      <Rocket className="h-10 w-10 -rotate-45" />
    </div>
    {(phase === 'crashed' || phase === 'finished') && (
      <strong className={`absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-display text-3xl ${phase === 'crashed' ? 'text-[#fca5a5]' : 'text-[#86efac]'}`}>
        {phase === 'crashed' ? 'Va chạm!' : 'Về đích!'}
      </strong>
    )}
  </div>
);

export const LaneGamePlayer: React.FC<PlayerProps<LaneGameInteractiveLesson>> = ({ lesson, completed, onComplete }) => {
  const [{ lane, passed, phase }, dispatch] = useReducer(laneGameReducer, initialLaneGame);
  const [answer, setAnswer] = useState<string | null>(null);
  const total = lesson.obstacles.length;
  const finished = phase === 'finished';
  const crashed = phase === 'crashed';
  const meteorLane = finished || crashed ? null : (lesson.obstacles[passed] ?? null);
  const chosen = lesson.question.options.find((o) => o.id === answer);

  useEffect(() => {
    if (phase !== 'flying') return;
    const timer = setTimeout(() => dispatch({ type: 'arrive', obstacles: lesson.obstacles }), prefersReducedMotion() ? 0 : FLIGHT_MS);
    return () => clearTimeout(timer);
  }, [phase, lesson.obstacles]);

  const status = finished
    ? `Về đích với ${total * lesson.pointsPerDodge} điểm!`
    : crashed
      ? 'Phi thuyền chạm thiên thạch. Bấm Chơi lại, nhớ đổi làn trước khi bay.'
      : phase === 'flying'
        ? 'Đang bay…'
        : `Đã né ${passed}/${total}. Thiên thạch đang ở làn ${LANES[meteorLane ?? 0]?.label.toLowerCase()}, phi thuyền ở làn ${LANES[lane]?.label.toLowerCase()}.`;

  return (
    <>
      <Card>
        <p className="text-ink"><RichText text={lesson.prompt} /></p>
        <section
          aria-label="Trò chơi phi thuyền"
          className="grid gap-4"
          onKeyDown={(e) => {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
            e.preventDefault();
            dispatch({ type: 'move', delta: e.key === 'ArrowLeft' ? -1 : 1 });
          }}
        >
          <Stage lane={lane} meteorLane={meteorLane} phase={phase} score={passed * lesson.pointsPerDodge} passed={passed} total={total} />
          <div role="group" aria-label="Chọn làn" className="grid grid-cols-3 gap-2">
            {LANES.map(({ lane: l, label }) => (
              <button
                key={l}
                type="button"
                aria-pressed={lane === l}
                disabled={finished || crashed}
                onClick={() => dispatch({ type: 'pick', lane: l })}
                className={`grid min-h-16 gap-0.5 rounded-[12px] border-2 p-2 text-center text-ink transition-colors disabled:opacity-60 ${lane === l ? 'border-accent bg-accent-soft' : 'border-control hover:border-accent'}`}
              >
                <span className="font-semibold">{label}</span>
                <span className={`text-sm ${meteorLane === l ? 'font-semibold text-warn' : 'text-ink-muted'}`}>{meteorLane === l ? 'Có thiên thạch' : 'Đường trống'}</span>
              </button>
            ))}
          </div>
          <p role="status" aria-live="polite" className="font-semibold text-ink">{status}</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            {!finished && !crashed && (
              <Button disabled={phase === 'flying'} onClick={() => dispatch({ type: 'launch' })}>
                {phase === 'flying' ? 'Đang bay…' : 'Tiến lên'} <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
              </Button>
            )}
            <Button
              variant="outline"
              disabled={phase === 'ready' && passed === 0 && lane === 1}
              onClick={() => {
                dispatch({ type: 'restart' });
                setAnswer(null);
              }}
            >
              <RotateCcw className="h-5 w-5 shrink-0" aria-hidden="true" /> Chơi lại
            </Button>
          </div>
        </section>
      </Card>

      {(finished || completed) && (
        <Card>
          <h2 className="text-xl font-semibold text-ink">Game này làm bằng Scratch như thế nào?</h2>
          <ul className="grid gap-3">
            {lesson.scratchMapping.map((m) => (
              <li key={m.action} className="grid gap-1 rounded-[12px] border border-rule p-3 sm:grid-cols-2 sm:gap-4">
                <span className="text-ink">{m.action}</span>
                <code className="rounded bg-paper-sunken px-2 py-1 font-mono text-[0.92em] text-ink">{m.block}</code>
              </li>
            ))}
          </ul>
          <fieldset className="grid gap-2 rounded-[14px] border border-rule p-4">
            <legend className="px-1 font-semibold text-ink"><RichText text={lesson.question.question} /></legend>
            {stableShuffle(`${lesson.id}:${lesson.question.id}`, lesson.question.options).map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={answer === o.id}
                onClick={() => {
                  setAnswer(o.id);
                  if (o.correct && !completed) onComplete();
                }}
                className={`min-h-12 rounded-[12px] border-2 p-3 text-left text-base text-ink transition-colors ${answer === o.id ? 'border-accent bg-accent-soft' : 'border-control hover:border-accent'}`}
              >
                <RichText text={o.label} />
              </button>
            ))}
            <div role="status" aria-live="polite">{chosen && <Feedback ok={chosen.correct}><RichText text={chosen.feedback} /></Feedback>}</div>
          </fieldset>
        </Card>
      )}

      <HintDrawer hints={lesson.hints} />
      {(completed || chosen?.correct) && <Completion lesson={lesson} summary={`${total * lesson.pointsPerDodge} điểm, trả lời đúng câu Scratch`} />}
    </>
  );
};
