import React, { useState } from 'react';
import { Eye, EyeOff, RotateCcw, Search } from 'lucide-react';
import type { AiExercise, ExerciseRecord } from '../../../data/ai/types';
import { PASS_PERCENT, scoreRubric } from '../../../lib/aiCatalog';
import { CopyButton } from './CopyPrompt';

interface Props {
  exercise: AiExercise;
  saved: ExerciseRecord | undefined;
  onSave: (rec: ExerciseRecord) => void;
}

export function resultMessage(percent: number, score: number, max: number): string {
  if (percent >= 90) return `Tốt rồi! Bạn đạt ${score}/${max}. Thử bài tiếp theo.`;
  if (percent >= PASS_PERCENT) return `Khá ổn: ${score}/${max}. Xem lại tiêu chí còn thấp.`;
  return `Chưa đạt: ${score}/${max}. Đọc gợi ý rồi làm lại, không sao cả.`;
}

export const ExercisePanel: React.FC<Props> = ({ exercise: ex, saved, onSave }) => {
  const [hints, setHints] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState<ExerciseRecord | undefined>(saved);

  const result = scoreRubric(ex.rubric, picked);
  const submit = () => {
    if (!result.complete) return;
    const rec: ExerciseRecord = { score: result.score, max: result.max };
    setSubmitted(rec);
    onSave(rec);
  };
  const reset = () => {
    setPicked({});
    setSubmitted(undefined);
    setHints(0);
    setShowAnswer(false);
  };
  const percent = submitted ? Math.round((submitted.score / submitted.max) * 100) : 0;

  return (
    <section aria-labelledby={`ex-${ex.id}`} className="rounded-[12px] border border-rule bg-paper p-4 grid gap-4">
      <header>
        <p className="text-sm text-ink-muted">
          {ex.kind === 'bat-loi' ? (
            <span className="inline-flex items-center gap-1 font-semibold text-accent-ink">
              <Search className="w-4 h-4" aria-hidden="true" /> Bắt lỗi AI
            </span>
          ) : (
            'Thực hành'
          )}{' '}
          · {ex.levels.join(' · ')} · {ex.minutes} phút
        </p>
        <h4 id={`ex-${ex.id}`} className="text-lg font-semibold text-ink">
          {ex.title}
        </h4>
      </header>
      <p className="whitespace-pre-line text-ink">{ex.task}</p>
      <blockquote className="rounded-[10px] bg-paper-sunken p-3 text-ink">{ex.prompt}</blockquote>
      <div>
        <CopyButton text={ex.prompt} label="Chép prompt mẫu" />
      </div>
      <p className="text-ink-soft">
        <strong className="text-ink">Cách kiểm chứng:</strong> {ex.verify}
      </p>

      {ex.hints.length > 0 && (
        <div>
          {ex.hints.slice(0, hints).map((h, i) => (
            <p key={h} className="mb-1 text-ink-soft">
              Gợi ý {i + 1}: {h}
            </p>
          ))}
          {hints < ex.hints.length ? (
            <button type="button" onClick={() => setHints(hints + 1)} className="min-h-11 font-semibold text-accent-ink underline-offset-4 hover:underline cursor-pointer">
              Xem gợi ý {hints + 1}/{ex.hints.length}
            </button>
          ) : (
            <button type="button" onClick={() => setHints(0)} className="min-h-11 font-semibold text-accent-ink underline-offset-4 hover:underline cursor-pointer">
              Ẩn gợi ý
            </button>
          )}
        </div>
      )}

      <div>
        <button
          type="button"
          aria-expanded={showAnswer}
          onClick={() => setShowAnswer((v) => !v)}
          className="inline-flex min-h-11 items-center gap-2 font-semibold text-accent-ink underline-offset-4 hover:underline cursor-pointer"
        >
          {showAnswer ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
          {showAnswer ? 'Ẩn đáp án' : 'Xem đáp án (hãy tự thử trước)'}
        </button>
        {showAnswer && <p className="mt-1 rounded-[10px] bg-paper-sunken p-3 text-ink">{ex.answer}</p>}
      </div>

      <fieldset className="grid gap-3 border-t border-rule pt-4">
        <legend className="font-semibold text-ink">Tự chấm bài</legend>
        {ex.rubric.criteria.map((c) => (
          <div key={c.id} role="radiogroup" aria-label={c.label} className="grid gap-2">
            <p className="text-sm text-ink-muted">{c.label}</p>
            {[...c.levels].reverse().map((lv) => {
              const id = `${ex.id}-${c.id}-${lv.score}`;
              return (
                <label key={id} htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-[10px] border border-rule bg-card p-3 has-[:checked]:border-ink">
                  <input
                    id={id}
                    type="radio"
                    name={`${ex.id}-${c.id}`}
                    checked={picked[c.id] === lv.score}
                    disabled={!!submitted}
                    onChange={() => setPicked((p) => ({ ...p, [c.id]: lv.score }))}
                    className="mt-1 h-5 w-5"
                  />
                  <span className="text-ink-soft">
                    <strong className="text-ink">{lv.score} điểm:</strong> {lv.description}
                  </span>
                </label>
              );
            })}
          </div>
        ))}
        {!submitted && (
          <button
            type="button"
            onClick={submit}
            disabled={!result.complete}
            className="min-h-11 rounded-[10px] bg-ink px-5 font-semibold text-paper disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            Xem điểm của tôi
          </button>
        )}
      </fieldset>

      <div aria-live="polite">
        {submitted && (
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-semibold text-ink">{resultMessage(percent, submitted.score, submitted.max)}</p>
            <button type="button" onClick={reset} className="inline-flex min-h-11 items-center gap-2 font-semibold text-accent-ink underline-offset-4 hover:underline cursor-pointer">
              <RotateCcw className="w-4 h-4" aria-hidden="true" /> Làm lại bài tập
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
