import React, { useRef, useState } from 'react';
import { ArrowLeft, MessageCircle, CheckCircle2 } from 'lucide-react';
import { track } from '../lib/analytics';
import { openZalo } from '../lib/zalo';
import { recommend, GRADE_GROUP_LABEL, type PlacementAnswers, type Recommendation } from '../lib/placement';
import { getOffering, nextIntake, formatShortDate } from '../data/offerings';
import { TEST_RESULT_CTA } from '../content/copy';
import { FeeBlock } from './FeeBlock';
import { Modal } from './ui/Modal';
import { buttonClass } from './ui/Button';

interface Option {
  value: string;
  label: string;
}

interface Question {
  key: 'gradeGroup' | 'goal' | 'experience' | 'computer' | 'logic1' | 'logic2';
  title: string;
  options: Option[];
  /** Đáp án đúng cho câu logic */
  correct?: string;
}

const QUESTIONS: Question[] = [
  {
    key: 'gradeGroup',
    title: 'Con đang học lớp mấy?',
    options: (Object.keys(GRADE_GROUP_LABEL) as (keyof typeof GRADE_GROUP_LABEL)[]).map((k) => ({ value: k, label: GRADE_GROUP_LABEL[k] })),
  },
  {
    key: 'goal',
    title: 'Mục tiêu chính khi học Tin học?',
    options: [
      { value: 'cert', label: 'Có chứng chỉ quốc tế (IC3, MOS)' },
      { value: 'build', label: 'Tự làm game, app' },
      { value: 'hsg', label: 'Thi học sinh giỏi Tin' },
      { value: 'ai', label: 'Dùng AI cho học tập/công việc' },
    ],
  },
  {
    key: 'experience',
    title: 'Con đã học lập trình chưa?',
    options: [
      { value: 'none', label: 'Chưa học' },
      { value: 'scratch', label: 'Đã làm Scratch' },
      { value: 'python', label: 'Đã học Python/C++ cơ bản' },
      { value: 'algorithm', label: 'Đã giải bài thuật toán' },
    ],
  },
  {
    key: 'computer',
    title: 'Con dùng máy tính thế nào?',
    options: [
      { value: 'basic', label: 'Ít dùng, chủ yếu xem video/chơi game' },
      { value: 'office', label: 'Gõ văn bản, làm slide cơ bản' },
      { value: 'fluent', label: 'Dùng thành thạo Word, Excel' },
    ],
  },
  {
    key: 'logic1',
    title: 'Câu đố nhỏ cho con: 2, 4, 8, 16, … số tiếp theo là?',
    options: [
      { value: '18', label: '18' },
      { value: '24', label: '24' },
      { value: '32', label: '32' },
      { value: 'skip', label: 'Con chưa biết' },
    ],
    correct: '32',
  },
  {
    key: 'logic2',
    title: 'Robot làm "lặp lại 3 lần: tiến 2 bước". Robot đi tất cả bao nhiêu bước?',
    options: [
      { value: '5', label: '5 bước' },
      { value: '6', label: '6 bước' },
      { value: '2', label: '2 bước' },
      { value: 'skip', label: 'Con chưa biết' },
    ],
    correct: '6',
  },
];

type Answers = Partial<Record<Question['key'], string>>;

function toPlacement(a: Answers): PlacementAnswers | null {
  if (!a.gradeGroup || !a.goal || !a.experience || !a.computer) return null;
  const logicCorrect = QUESTIONS.filter((q) => q.correct && a[q.key] === q.correct).length;
  return {
    gradeGroup: a.gradeGroup as PlacementAnswers['gradeGroup'],
    goal: a.goal as PlacementAnswers['goal'],
    experience: a.experience as PlacementAnswers['experience'],
    computer: a.computer as PlacementAnswers['computer'],
    logicCorrect,
  };
}

interface PlacementTestProps {
  onClose: () => void;
  /** Mở form để lại SĐT, chọn sẵn khóa (shortName) */
  onRequestCallback: (courseName: string) => void;
  source: string;
}

/** Mount khi mở, unmount khi đóng → state luôn mới cho mỗi lần làm test. */
export const PlacementTest: React.FC<PlacementTestProps> = ({ onClose, onRequestCallback, source }) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [result, setResult] = useState<{ rec: Recommendation; placement: PlacementAnswers } | null>(null);
  const started = useRef(false);
  const q = QUESTIONS[step];

  const choose = (value: string) => {
    if (!started.current) {
      started.current = true;
      track('test_start', { source });
    }
    const next = { ...answers, [q.key]: value };
    setAnswers(next);
    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
      return;
    }
    const placement = toPlacement(next);
    if (!placement) return;
    const rec = recommend(placement);
    setResult({ rec, placement });
    track('test_complete', {
      source,
      course: rec.courseId,
      grade_group: placement.gradeGroup,
      goal: placement.goal,
      logic_correct: placement.logicCorrect,
    });
  };

  return (
    <Modal open onClose={onClose} title={result ? 'Kết quả test đầu vào' : 'Test đầu vào 3 phút'} hideTitle>
      {result ? (
        <TestResult
          rec={result.rec}
          placement={result.placement}
          onRequestCallback={onRequestCallback}
          onRetry={() => {
            setStep(0);
            setAnswers({});
            setResult(null);
          }}
        />
      ) : (
        <div className="space-y-5">
          <div>
            <p className="font-semibold text-brand-700">
              Câu {step + 1}/{QUESTIONS.length} · khoảng 3 phút
            </p>
            <div className="mt-2 h-2.5 w-full rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={QUESTIONS.length} aria-valuenow={step}>
              <div className="h-2.5 rounded-full bg-cta-400 transition-all" style={{ width: `${(step / QUESTIONS.length) * 100}%` }} />
            </div>
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold leading-snug" aria-live="polite">{q.title}</h3>
          <div className="space-y-3">
            {q.options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => choose(opt.value)}
                className={`w-full min-h-14 text-left rounded-2xl border-2 px-4 py-3 text-lg font-semibold transition-colors cursor-pointer ${
                  answers[q.key] === opt.value ? 'border-brand-600 bg-brand-50 text-brand-900' : 'border-line bg-white hover:border-brand-600'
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

interface TestResultProps {
  rec: Recommendation;
  placement: PlacementAnswers;
  onRequestCallback: (courseName: string) => void;
  onRetry: () => void;
}

const TestResult: React.FC<TestResultProps> = ({ rec, placement, onRequestCallback, onRetry }) => {
  const offering = getOffering(rec.courseId);
  const intake = offering ? nextIntake(offering) : undefined;
  const courseName = offering?.shortName ?? 'khóa phù hợp';
  const summary = `Gợi ý: ${courseName}${rec.startPoint ? ` – bắt đầu từ ${rec.startPoint}` : ''}.`;

  return (
    <div className="space-y-5">
      <div>
        <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-800">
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

      <button type="button" onClick={onRetry} className="w-full min-h-11 text-center text-ink-muted hover:text-ink underline cursor-pointer">
        Làm lại test
      </button>
    </div>
  );
};
