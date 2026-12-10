import React, { useEffect, useRef, useState } from 'react';
import { X, ArrowLeft, MessageCircle, PhoneCall, CheckCircle2 } from 'lucide-react';
import { track } from '../lib/analytics';
import { openZalo } from '../lib/zalo';
import { recommend, GRADE_GROUP_LABEL, type PlacementAnswers, type Recommendation } from '../lib/placement';
import { getOffering, nextIntake, formatShortDate } from '../data/offerings';
import { COURSES_DATA } from '../data/coursesData';
import { TEST_RESULT_CTA } from '../content/copy';
import { FeeBlock } from './FeeBlock';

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
  isOpen: boolean;
  onClose: () => void;
  /** Mở form để lại SĐT, chọn sẵn khóa */
  onRequestCallback: (courseTitle: string) => void;
  source: string;
}

export const PlacementTest: React.FC<PlacementTestProps> = ({ isOpen, onClose, onRequestCallback, source }) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [result, setResult] = useState<{ rec: Recommendation; placement: PlacementAnswers } | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (!isOpen) return;
    setStep(0);
    setAnswers({});
    setResult(null);
    started.current = false;
  }, [isOpen]);

  if (!isOpen) return null;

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
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-slate-950/90 backdrop-blur-sm sm:p-4" role="dialog" aria-modal="true" aria-label="Test đầu vào 3 phút">
      <div className="relative w-full max-w-lg max-h-[95vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-slate-900 border border-slate-700 p-5 sm:p-7 text-white">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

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
            <div className="pr-12">
              <div className="text-xs font-semibold text-cyan-400">
                Câu {step + 1}/{QUESTIONS.length} · khoảng 3 phút
              </div>
              <div className="mt-2 h-2 w-full rounded-full bg-slate-800" aria-hidden="true">
                <div className="h-2 rounded-full bg-amber-500 transition-all" style={{ width: `${(step / QUESTIONS.length) * 100}%` }} />
              </div>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold leading-snug">{q.title}</h2>
            <div className="space-y-3">
              {q.options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => choose(opt.value)}
                  className={`w-full text-left rounded-2xl border px-4 py-4 text-base font-semibold transition-colors cursor-pointer ${
                    answers[q.key] === opt.value ? 'border-amber-400 bg-amber-950 text-amber-200' : 'border-slate-700 bg-slate-950 hover:border-cyan-500'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {step > 0 && (
              <button type="button" onClick={() => setStep(step - 1)} className="flex items-center gap-1 text-sm text-slate-300 hover:text-white cursor-pointer">
                <ArrowLeft className="w-4 h-4" /> Câu trước
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

interface TestResultProps {
  rec: Recommendation;
  placement: PlacementAnswers;
  onRequestCallback: (courseTitle: string) => void;
  onRetry: () => void;
}

const TestResult: React.FC<TestResultProps> = ({ rec, placement, onRequestCallback, onRetry }) => {
  const offering = getOffering(rec.courseId);
  const course = COURSES_DATA.find((c) => c.id === rec.courseId);
  const intake = offering ? nextIntake(offering) : undefined;
  const courseName = offering?.shortName ?? course?.title ?? 'khóa phù hợp';
  const summary = `Gợi ý: ${courseName}${rec.startPoint ? ` – bắt đầu từ ${rec.startPoint}` : ''}.`;

  return (
    <div className="space-y-5">
      <div className="pr-12">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950 border border-emerald-700 px-3 py-1 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="w-4 h-4" /> Kết quả test
        </div>
        <h2 className="mt-3 text-2xl font-extrabold">Gợi ý cho con: {courseName}</h2>
        {rec.startPoint && <p className="mt-1 text-amber-300 font-semibold">Bắt đầu từ: {rec.startPoint}</p>}
        <p className="mt-2 text-slate-300">{rec.reason}</p>
        {intake && (
          <p className="mt-2 text-sm text-slate-200">
            Lớp gần nhất: <strong className="text-amber-300">{formatShortDate(intake.startDate)}</strong> · {intake.schedule}
          </p>
        )}
      </div>

      {/* TestResultCta */}
      <div className="space-y-3">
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
          className="w-full flex items-center justify-center gap-2 rounded-2xl bg-blue-600 hover:bg-blue-500 px-5 py-4 text-base font-bold text-white shadow-lg cursor-pointer"
        >
          <MessageCircle className="w-5 h-5" /> {TEST_RESULT_CTA.primary}
        </button>
        {course && (
          <button
            type="button"
            onClick={() => onRequestCallback(course.title)}
            className="w-full flex items-center justify-center gap-2 rounded-2xl border border-slate-600 bg-slate-950 hover:border-slate-400 px-5 py-3.5 text-sm font-semibold text-slate-200 cursor-pointer"
          >
            <PhoneCall className="w-4 h-4 text-cyan-400" /> {TEST_RESULT_CTA.secondary}
          </button>
        )}
      </div>

      {offering && <FeeBlock offering={offering} compact />}

      <button type="button" onClick={onRetry} className="w-full text-center text-sm text-slate-400 hover:text-white underline cursor-pointer">
        Làm lại test
      </button>
    </div>
  );
};
