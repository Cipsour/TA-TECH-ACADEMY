import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type {
  BinarySearchInteractiveLesson,
  GraphPathInteractiveLesson,
  SubtaskInteractiveLesson,
} from '../../content/practice/lessons';
import { initialBinaryState, isCorrectNumber, midOf, pickBinary, type BinaryStep } from '../../lib/practiceLogic';
import { INPUT } from '../lms/parts';
import { Button } from '../ui/Button';
import { Card, Completion, Feedback, HintDrawer, RichText } from './parts';

interface PlayerProps<L> {
  lesson: L;
  completed: boolean;
  onComplete: () => void;
}

/* ---------------- Bài 1/4: đường ngắn nhất ---------------- */

const NODES = [
  { id: 'A', x: 40, y: 92 },
  { id: 'B', x: 170, y: 28 },
  { id: 'C', x: 300, y: 92 },
] as const;

const Triangle: React.FC<{ edges: GraphPathInteractiveLesson['edges'] }> = ({ edges }) => (
  <svg viewBox="0 0 340 130" role="img" aria-label={`Ba điểm A, B, C: AB dài ${edges.ab} km, BC dài ${edges.bc} km, AC dài ${edges.ac} km`} className="mx-auto w-full max-w-[420px]">
    <path d="M40 92 L170 28 L300 92 Z" className="fill-none stroke-accent" strokeWidth="3" />
    <g className="fill-ink text-[15px] font-semibold" textAnchor="middle">
      <text x="92" y="48">{edges.ab} km</text>
      <text x="248" y="48">{edges.bc} km</text>
      <text x="170" y="120">{edges.ac} km</text>
    </g>
    {NODES.map((n) => (
      <g key={n.id}>
        <circle cx={n.x} cy={n.y} r="17" className="fill-accent-soft stroke-accent" strokeWidth="2" />
        <text x={n.x} y={n.y + 5} textAnchor="middle" className="fill-accent-ink text-[16px] font-bold">{n.id}</text>
      </g>
    ))}
  </svg>
);

const NumberQuestion: React.FC<{
  id: string;
  question: string;
  answer: number;
  okText: string;
  retryText: string;
  onCorrect: () => void;
}> = ({ id, question, answer, okText, retryText, onCorrect }) => {
  const [value, setValue] = useState('');
  const [result, setResult] = useState<boolean | null>(null);
  return (
    <form
      noValidate
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const ok = isCorrectNumber(value, answer);
        setResult(ok);
        if (ok) onCorrect();
      }}
    >
      <label htmlFor={id} className="font-semibold text-ink">{question}</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={value}
          placeholder="Nhập số km"
          aria-invalid={result === false ? true : undefined}
          onChange={(e) => {
            setValue(e.target.value);
            setResult(null);
          }}
          className={`${INPUT} sm:max-w-[220px]`}
        />
        <Button type="submit">Kiểm tra</Button>
      </div>
      <div role="status" aria-live="polite">
        {result !== null && <Feedback ok={result}>{result ? okText : value.trim() === '' ? 'Em nhập một số nhé.' : retryText}</Feedback>}
      </div>
    </form>
  );
};

export const GraphPathPlayer: React.FC<PlayerProps<GraphPathInteractiveLesson>> = ({ lesson, completed, onComplete }) => {
  const [mainOk, setMainOk] = useState(false);
  return (
    <>
      <Card>
        <p className="text-ink"><RichText text={lesson.prompt} /></p>
        <Triangle edges={lesson.edges} />
        <NumberQuestion
          id={`main-${lesson.id}`}
          question={lesson.mainQuestion}
          answer={lesson.mainAnswer}
          okText={lesson.mainExplanation}
          retryText={lesson.mainRetryHint}
          onCorrect={() => {
            setMainOk(true);
            onComplete();
          }}
        />
        {(mainOk || completed) && (
          <div className="border-t border-rule pt-4">
            <NumberQuestion
              id={`bonus-${lesson.id}`}
              question={lesson.bonusQuestion}
              answer={lesson.bonusAnswer}
              okText={lesson.bonusExplanation}
              retryText={lesson.bonusRetryHint}
              onCorrect={() => undefined}
            />
          </div>
        )}
      </Card>
      <HintDrawer hints={lesson.hints} />
      {(mainOk || completed) && <Completion lesson={lesson} summary={`đáp án ${lesson.mainAnswer} km`} />}
    </>
  );
};

/* ---------------- Bài 3/4: tìm kiếm nhị phân ---------------- */

function stepText(s: BinaryStep, target: number): string {
  if (s.outcome === 'found') return `mid = ${s.mid}: a[${s.mid}] = ${s.value} bằng ${target}. Tìm thấy!`;
  return s.outcome === 'right'
    ? `mid = ${s.mid}: a[${s.mid}] = ${s.value} < ${target}, bỏ nửa trái, còn đoạn [${s.low}..${s.high}]`
    : `mid = ${s.mid}: a[${s.mid}] = ${s.value} > ${target}, bỏ nửa phải, còn đoạn [${s.low}..${s.high}]`;
}

export const BinarySearchPlayer: React.FC<PlayerProps<BinarySearchInteractiveLesson>> = ({ lesson, completed, onComplete }) => {
  const { array, target } = lesson;
  const [state, setState] = useState(() => initialBinaryState(array.length));
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const pick = (idx: number) => {
    const r = pickBinary(state, idx, array, target);
    if (r.kind === 'ignored') return;
    if (r.kind === 'wrong-mid') {
      setMessage({ ok: false, text: `Đoạn đang xét là [${state.low}..${state.high}], nên mid = (${state.low} + ${state.high}) // 2 = ${r.expectedMid}. Em bấm ô chỉ số ${r.expectedMid} nhé.` });
      return;
    }
    setState(r.state);
    if (r.state.found) {
      setMessage({ ok: true, text: `Tìm thấy ${target} sau ${r.state.steps.length} lần so sánh. ${lesson.explanation}` });
      onComplete();
    } else {
      setMessage({ ok: true, text: `${stepText(r.step, target)}. Chọn phần tử giữa tiếp theo.` });
    }
  };
  const reset = () => {
    setState(initialBinaryState(array.length));
    setMessage(null);
  };
  const checked = new Set(state.steps.map((s) => s.mid));

  return (
    <>
      <Card>
        <p className="text-ink"><RichText text={lesson.prompt} /></p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold text-ink">
            Đoạn đang xét: [{state.low}..{state.high}] · Cần tìm: <code className="font-mono">{target}</code> · Đã so sánh: {state.steps.length}
          </p>
          <Button variant="ghost" onClick={reset}><RotateCcw className="h-4 w-4" aria-hidden="true" /> Làm lại</Button>
        </div>
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-7" aria-label="Dãy số đã sắp xếp">
          {array.map((v, i) => {
            const out = i < state.low || i > state.high;
            const isFound = state.found && state.steps.at(-1)?.mid === i;
            const tone = isFound
              ? 'border-success bg-success-soft text-ink'
              : out
                ? 'border-rule bg-paper-sunken text-ink-muted line-through'
                : checked.has(i)
                  ? 'border-warn bg-warn-soft text-ink'
                  : 'border-control bg-card text-ink hover:border-accent';
            return (
              <li key={i}>
                <button
                  type="button"
                  disabled={out || state.found}
                  onClick={() => pick(i)}
                  aria-label={`Chỉ số ${i}, giá trị ${v}${out ? ', đã loại' : ''}`}
                  className={`grid min-h-16 w-full place-items-center rounded-[12px] border-2 p-2 transition-colors disabled:cursor-not-allowed ${tone}`}
                >
                  <span className="text-xs text-ink-muted no-underline">idx {i}</span>
                  <span className="text-xl font-bold">{v}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div role="status" aria-live="polite">
          {message ? <Feedback ok={message.ok}>{message.text}</Feedback> : (
            <p className="text-ink-soft">Bấm vào phần tử nằm giữa đoạn [{state.low}..{state.high}] (mid = {midOf(state)} nếu em đã biết cách tính).</p>
          )}
        </div>
        {state.steps.length > 0 && (
          <ol className="grid list-decimal gap-1 pl-6 text-base text-ink-soft">
            {state.steps.map((s) => <li key={s.mid}>{stepText(s, target)}</li>)}
          </ol>
        )}
      </Card>
      <HintDrawer hints={lesson.hints} />
      {(state.found || completed) && <Completion lesson={lesson} summary={state.found ? `${state.steps.length} bước` : 'đã hoàn thành'} />}
    </>
  );
};

/* ---------------- Bài 4/4: chia subtask ---------------- */

export const SubtaskPlayer: React.FC<PlayerProps<SubtaskInteractiveLesson>> = ({ lesson, completed, onComplete }) => {
  const [picked, setPicked] = useState<string | null>(null);
  const chosen = lesson.quizOptions.find((o) => o.id === picked);
  return (
    <>
      <Card>
        <p className="text-ink"><RichText text={lesson.prompt} /></p>
        <p className="rounded-[12px] bg-paper-sunken p-4 text-ink"><strong>Đề bài mẫu:</strong> {lesson.problemStatement}</p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {lesson.subtasks.map((st) => (
            <li key={st.id} className="grid gap-2 rounded-[14px] border border-rule p-4">
              <p className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-ink">{st.name}</span>
                <code className="rounded bg-accent-soft px-2 py-0.5 font-mono text-sm text-accent-ink">{st.constraint}</code>
              </p>
              <p className="text-base"><strong className="text-ink">Duyệt thường O(N²):</strong> {st.maxOperationsNaive}</p>
              <p className="text-base">{st.explanation}</p>
            </li>
          ))}
        </ul>
        <fieldset className="grid gap-3">
          <legend className="mb-3 font-semibold text-ink">{lesson.quizQuestion}</legend>
          {lesson.quizOptions.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={picked === o.id}
              onClick={() => {
                setPicked(o.id);
                if (o.correct) onComplete();
              }}
              className={`min-h-12 rounded-[12px] border-2 p-3 text-left text-base text-ink transition-colors ${picked === o.id ? 'border-accent bg-accent-soft' : 'border-control hover:border-accent'}`}
            >
              {o.label}
            </button>
          ))}
        </fieldset>
        <div role="status" aria-live="polite">{chosen && <Feedback ok={chosen.correct}>{chosen.feedback}</Feedback>}</div>
      </Card>
      <HintDrawer hints={lesson.hints} />
      {(chosen?.correct || completed) && <Completion lesson={lesson} summary="chọn đúng Prefix Sum" />}
    </>
  );
};
