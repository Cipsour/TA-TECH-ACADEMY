import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Lightbulb,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  type BinarySearchInteractiveLesson,
  type GraphPathInteractiveLesson,
  type InteractiveLesson,
  type MosExcelInteractiveLesson,
  type PracticeQuizInteractiveLesson,
  type PythonInteractiveLesson,
  type SubtaskInteractiveLesson,
} from "../data/interactiveLessons";
import type { Register } from "../data/programs";
import {
  runPython,
  runPythonTests,
  type PythonRunResult,
  type PythonTestResult,
} from "../utils/pythonRunner";
import { trackTrialEvent } from "../utils/trialAnalytics";
import { ChallengeShareCard } from "./ChallengeShareCard";
import "./interactive-lesson.css";

interface PlayerProps {
  lesson: InteractiveLesson;
  register?: Register;
  mode?: "discovery" | "lms";
  onComplete?: (lessonId: string, summary: string) => void;
  onOpenNextLesson?: (nextLessonId: string) => void;
  onSubmitLmsAnswer?: (answerText: string) => Promise<void>;
}

function HintDrawer({
  hints,
  solutionCode,
}: {
  hints: string[];
  solutionCode?: string;
}) {
  const [revealed, setRevealed] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  return (
    <div className="ilp-hints-box">
      <div className="ilp-editor-toolbar">
        <strong>
          <Lightbulb
            size={16}
            style={{ display: "inline", verticalAlign: "-3px", marginRight: 6 }}
            aria-hidden="true"
          />
          Gợi ý từng bước ({revealed}/{hints.length})
        </strong>
        <div className="ilp-editor-toolbar-actions">
          {revealed < hints.length && (
            <button
              type="button"
              className="ilp-btn-secondary"
              onClick={() => setRevealed((n) => Math.min(hints.length, n + 1))}
            >
              {revealed === 0 ? "Mở gợi ý bước 1" : `Mở gợi ý bước ${revealed + 1}`}
            </button>
          )}
          {solutionCode && (
            <button
              type="button"
              className="ilp-btn-secondary"
              onClick={() => setShowSolution((s) => !s)}
            >
              {showSolution ? "Ẩn lời giải mẫu" : "Xem lời giải mẫu"}
            </button>
          )}
        </div>
      </div>
      {revealed > 0 && (
        <ol className="ilp-hints-list">
          {hints.slice(0, revealed).map((h, i) => (
            <li key={i}>{h}</li>
          ))}
        </ol>
      )}
      {showSolution && solutionCode && (
        <pre className="ilp-console" aria-label="Lời giải mẫu">
          <code>{solutionCode}</code>
        </pre>
      )}
    </div>
  );
}

function CompletionNextStep({
  lesson,
  summaryText,
  register,
  mode,
  onOpenNextLesson,
  onSubmitLmsAnswer,
  lmsPayload,
}: {
  lesson: InteractiveLesson;
  summaryText: string;
  register?: Register;
  mode: "discovery" | "lms";
  onOpenNextLesson?: (id: string) => void;
  onSubmitLmsAnswer?: (answerText: string) => Promise<void>;
  lmsPayload?: string;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [lmsMessage, setLmsMessage] = useState("");

  async function submitToLms() {
    if (!onSubmitLmsAnswer || submitting) return;
    setSubmitting(true);
    setLmsMessage("");
    try {
      await onSubmitLmsAnswer(lmsPayload || summaryText);
      setLmsMessage("Đã nộp kết quả trực tiếp vào bài tập lớp học!");
    } catch (e) {
      setLmsMessage(e instanceof Error ? e.message : "Chưa nộp được bài.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="ilp-complete-card" role="status" aria-live="polite">
      <div className="ilp-complete-title">
        <Sparkles size={20} aria-hidden="true" />
        <span>Xuất sắc! {lesson.completionBadge}</span>
      </div>
      <p style={{ margin: 0 }}>
        {mode === "lms"
          ? "Em đã hoàn thành đạt yêu cầu. Bấm nút bên dưới để nộp ngay bài làm này cho Thầy chấm và ghi nhận."
          : "Em có thể chuyển ngay sang bài luyện tiếp theo hoặc xem lớp học phù hợp với năng lực vừa thể hiện."}
      </p>
      <div className="ilp-complete-actions">
        {mode === "lms" && onSubmitLmsAnswer && (
          <button
            type="button"
            className="ilp-btn-primary"
            disabled={submitting}
            onClick={() => void submitToLms()}
          >
            <Send size={16} aria-hidden="true" />
            {submitting ? "Đang nộp bài…" : "Nộp bài làm này cho Thầy"}
          </button>
        )}
        {mode === "discovery" && lesson.nextLessonId && onOpenNextLesson && (
          <button
            type="button"
            className="ilp-btn-primary"
            onClick={() => onOpenNextLesson(lesson.nextLessonId!)}
          >
            Làm bài tiếp theo: {lesson.nextLessonLabel}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        )}
        {mode === "discovery" && (
          <a
            href={`/lop-dang-mo?program=${encodeURIComponent(lesson.recommendedProgramId)}`}
            onClick={() => trackTrialEvent(lesson.id, "view_classes", lesson.recommendedProgramId)}
          >
            Xem lớp phù hợp →
          </a>
        )}
        {mode === "discovery" && register && (
          <button
            type="button"
            className="ilp-btn-secondary"
            onClick={() => {
              trackTrialEvent(lesson.id, "view_classes", lesson.recommendedProgramId);
              register(lesson.recommendedProgramLabel, {
                notes: `Học thử Góc khám phá: ${summaryText}`,
              });
            }}
          >
            Đăng ký tư vấn &amp; Nhận lộ trình
          </button>
        )}
      </div>
      {mode === "discovery" && (
        <ChallengeShareCard
          badgeLabel={lesson.clusterStep}
          title={lesson.title}
          scoreLine={lesson.completionBadge}
          noteLine={`Chương trình phù hợp: ${lesson.recommendedProgramLabel}`}
          sharePath={`/kham-pha?try=${encodeURIComponent(lesson.id)}`}
          filenameSlug={lesson.id}
          qrCaption="Quét QR để thử bài này"
        />
      )}
      {lmsMessage && <small>{lmsMessage}</small>}
    </div>
  );
}

function PythonPlayer({
  lesson,
  register,
  mode,
  onComplete,
  onOpenNextLesson,
  onSubmitLmsAnswer,
}: PlayerProps & { lesson: PythonInteractiveLesson }) {
  const [code, setCode] = useState(lesson.starterCode);
  const [customInput, setCustomInput] = useState(lesson.sampleInputDefault);
  const [singleRun, setSingleRun] = useState<PythonRunResult | null>(null);
  const [testResults, setTestResults] = useState<PythonTestResult[] | null>(null);
  const [completed, setCompleted] = useState(false);

  const passedCount = useMemo(
    () => (testResults ? testResults.filter((r) => r.passed).length : 0),
    [testResults],
  );

  function handleRunTests() {
    if (mode !== "lms") trackTrialEvent(lesson.id, "run", lesson.recommendedProgramId);
    const results = runPythonTests(code, lesson.tests, lesson.presetVarsPerTest);
    setTestResults(results);
    setSingleRun(null);
    const allPassed = results.length > 0 && results.every((r) => r.passed);
    if (allPassed) {
      setCompleted(true);
      if (mode !== "lms") trackTrialEvent(lesson.id, "complete", lesson.recommendedProgramId);
      onComplete?.(
        lesson.id,
        `Hoàn thành "${lesson.title}" (${results.length}/${results.length} test đạt)`,
      );
    }
  }

  function handleRunSingle() {
    if (mode !== "lms") trackTrialEvent(lesson.id, "run", lesson.recommendedProgramId);
    const firstPreset = lesson.presetVarsPerTest?.[0];
    const inputs = customInput.trim() ? customInput.trim().split(/\r?\n/) : [];
    const res = runPython(code, { inputs, presetVars: firstPreset });
    setSingleRun(res);
  }

  function handleFillSolution() {
    setCode(lesson.solutionCode);
  }

  const lmsPayload = `[Bài tương tác: ${lesson.title}]\nKết quả kiểm thử: ${passedCount}/${lesson.tests.length} test đạt\n\nCode bài làm:\n${code}`;

  return (
    <div className="ilp-root">
      <p style={{ margin: 0 }}>{lesson.prompt}</p>
      <div className="ilp-editor-wrap">
        <div className="ilp-editor-toolbar">
          <label htmlFor={`py-editor-${lesson.id}`} style={{ fontWeight: 700 }}>
            Trình viết code Python 3 (chạy trực tiếp trên trình duyệt)
          </label>
          <div className="ilp-editor-toolbar-actions">
            <button
              type="button"
              className="ilp-btn-secondary"
              onClick={() => {
                setCode(lesson.starterCode);
                setTestResults(null);
                setSingleRun(null);
              }}
            >
              <RotateCcw size={15} aria-hidden="true" /> Khôi phục code gốc
            </button>
            <button
              type="button"
              className="ilp-btn-secondary"
              onClick={handleFillSolution}
            >
              Điền lời giải mẫu vào khung
            </button>
          </div>
        </div>
        <textarea
          id={`py-editor-${lesson.id}`}
          className="ilp-editor"
          spellCheck={false}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Tab") {
              e.preventDefault();
              const target = e.currentTarget;
              const start = target.selectionStart;
              const end = target.selectionEnd;
              const next = code.slice(0, start) + "    " + code.slice(end);
              setCode(next);
              requestAnimationFrame(() => {
                target.selectionStart = target.selectionEnd = start + 4;
              });
            }
          }}
        />
      </div>

      <div className="ilp-run-bar">
        <button type="button" className="ilp-btn-primary" onClick={handleRunTests}>
          <Play size={17} aria-hidden="true" />
          Chấm bài với {lesson.tests.length} bộ test ({lesson.id === "python" ? "3, 7, 9" : "chuẩn"})
        </button>
        {!lesson.presetVarsLabel && (
          <div className="ilp-sandbox-row" style={{ flex: "1 1 260px" }}>
            <label htmlFor={`py-input-${lesson.id}`} style={{ fontSize: "0.86rem", fontWeight: 600 }}>
              Thử nhanh input:
            </label>
            <input
              id={`py-input-${lesson.id}`}
              type="text"
              value={customInput}
              placeholder={lesson.sampleInputPlaceholder}
              onChange={(e) => setCustomInput(e.target.value)}
            />
            <button type="button" className="ilp-btn-secondary" onClick={handleRunSingle}>
              Chạy thử 1 lần
            </button>
          </div>
        )}
      </div>

      {singleRun && (
        <pre
          className={`ilp-console ${singleRun.ok ? "" : "is-error"}`}
          role="status"
          aria-live="polite"
        >
          {singleRun.ok
            ? singleRun.stdout.length
              ? `Kết quả console (input = ${customInput || "trống"}):\n${singleRun.stdout.join("\n")}`
              : "Chương trình chạy xong nhưng chưa có lệnh print(...) nào được in ra."
            : `Lỗi khi chạy:\n${singleRun.error}`}
        </pre>
      )}

      {testResults && (
        <div className="ilp-test-list" aria-live="polite">
          <strong>
            Kết quả kiểm thử: {passedCount}/{testResults.length} test đạt
          </strong>
          {testResults.map((tr) => (
            <div
              key={tr.id}
              className={`ilp-test-card ${tr.passed ? "is-pass" : "is-fail"}`}
            >
              <div className="ilp-test-head">
                <span>{tr.label}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  {tr.passed ? (
                    <>
                      <CheckCircle2 size={17} aria-hidden="true" /> Đạt
                    </>
                  ) : (
                    <>
                      <XCircle size={17} aria-hidden="true" /> Chưa đạt
                    </>
                  )}
                </span>
              </div>
              {tr.error ? (
                <p className="ilp-test-hint">{tr.error}</p>
              ) : (
                <div className="ilp-test-io">
                  <span>
                    Mong đợi: <code>{tr.expectedOutput}</code>
                  </span>
                  <span>
                    Đầu ra của em: <code>{tr.actualOutput || "(không có đầu ra)"}</code>
                  </span>
                </div>
              )}
              {!tr.passed && tr.hint && !tr.error && (
                <p className="ilp-test-hint">Gợi ý sửa: {tr.hint}</p>
              )}
            </div>
          ))}
        </div>
      )}

      <HintDrawer hints={lesson.hints} solutionCode={lesson.solutionCode} />

      {completed && (
        <CompletionNextStep
          lesson={lesson}
          summaryText={`Hoàn thành "${lesson.title}" (${lesson.tests.length}/${lesson.tests.length} test đạt)`}
          register={register}
          mode={mode || "discovery"}
          onOpenNextLesson={onOpenNextLesson}
          onSubmitLmsAnswer={onSubmitLmsAnswer}
          lmsPayload={lmsPayload}
        />
      )}
    </div>
  );
}

function GraphPathPlayer({
  lesson,
  register,
  mode,
  onComplete,
  onOpenNextLesson,
  onSubmitLmsAnswer,
}: PlayerProps & { lesson: GraphPathInteractiveLesson }) {
  const [mainInput, setMainInput] = useState("");
  const [mainChecked, setMainChecked] = useState<boolean | null>(null);
  const [bonusInput, setBonusInput] = useState("");
  const [bonusChecked, setBonusChecked] = useState<boolean | null>(null);

  function checkMain(e: React.FormEvent) {
    e.preventDefault();
    if (mode !== "lms") trackTrialEvent(lesson.id, "run", lesson.recommendedProgramId);
    const ok = Number(mainInput.trim()) === lesson.mainAnswer;
    setMainChecked(ok);
    if (ok) {
      if (mode !== "lms") trackTrialEvent(lesson.id, "complete", lesson.recommendedProgramId);
      onComplete?.(lesson.id, lesson.completionBadge);
    }
  }

  function checkBonus(e: React.FormEvent) {
    e.preventDefault();
    if (mode !== "lms") trackTrialEvent(lesson.id, "run", lesson.recommendedProgramId);
    const ok = Number(bonusInput.trim()) === lesson.bonusAnswer;
    setBonusChecked(ok);
    if (ok) {
      if (mode !== "lms") trackTrialEvent(lesson.id, "complete", lesson.recommendedProgramId);
      onComplete?.(lesson.id, lesson.completionBadge);
    }
  }

  const finished = mainChecked === true && (bonusChecked === true || bonusInput === "");

  return (
    <div className="ilp-root">
      <p style={{ margin: 0 }}>{lesson.prompt}</p>
      <div className="exercise">
        <svg
          viewBox="0 0 330 110"
          role="img"
          aria-label="Tam giác có cạnh AB dài 3 km, BC dài 4 km, AC dài 9 km"
        >
          <path d="M38 79 L165 25 L292 79 Z" fill="none" stroke="#82b6a7" strokeWidth="2" />
          {[
            [38, 79, "A"],
            [165, 25, "B"],
            [292, 79, "C"],
          ].map(([x, y, t]) => (
            <g key={String(t)}>
              <circle cx={Number(x)} cy={Number(y)} r="16" fill="#d8f6ad" />
              <text x={Number(x)} y={Number(y) + 5} textAnchor="middle" fill="#153e34" fontWeight="700">
                {t}
              </text>
            </g>
          ))}
          <g fill="#fff" textAnchor="middle" fontSize="14">
            <text x="91" y="40">3 km</text>
            <text x="237" y="40">4 km</text>
            <text x="165" y="100">9 km</text>
          </g>
        </svg>
        <form onSubmit={checkMain} className="ilp-sandbox-row" style={{ background: "transparent", borderColor: "#639684" }}>
          <label htmlFor="graph-main-ans" style={{ color: "#e8f7ee", fontWeight: 600 }}>
            {lesson.mainQuestion}
          </label>
          <input
            id="graph-main-ans"
            type="number"
            min="0"
            required
            value={mainInput}
            onChange={(e) => setMainInput(e.target.value)}
            placeholder="Nhập số km"
          />
          <button type="submit" className="ilp-btn-primary">
            Kiểm tra
          </button>
        </form>
        {mainChecked !== null && (
          <p role="status" style={{ marginBottom: 0 }}>
            {mainChecked
              ? `Chính xác! ${lesson.mainExplanation}`
              : "Chưa đúng. Em hãy cộng AB + BC rồi so sánh với cạnh AC nhé."}
          </p>
        )}
      </div>

      {mainChecked && (
        <form onSubmit={checkBonus} className="ilp-sandbox-row">
          <label htmlFor="graph-bonus-ans" style={{ fontWeight: 600 }}>
            {lesson.bonusQuestion}
          </label>
          <input
            id="graph-bonus-ans"
            type="number"
            min="0"
            required
            value={bonusInput}
            onChange={(e) => setBonusInput(e.target.value)}
            placeholder="Nhập số km"
          />
          <button type="submit" className="ilp-btn-primary">
            Kiểm tra thử thách
          </button>
          {bonusChecked !== null && (
            <p role="status" style={{ width: "100%", margin: "4px 0 0" }}>
              {bonusChecked
                ? `Chính xác! ${lesson.bonusExplanation}`
                : "Thử so sánh lại: đi thẳng AC = 6 km với đi qua B (3 + 4 = 7 km)."}
            </p>
          )}
        </form>
      )}

      <HintDrawer hints={lesson.hints} />

      {finished && (
        <CompletionNextStep
          lesson={lesson}
          summaryText={`${lesson.completionBadge} (Đáp án: 7 km${bonusChecked ? ", thử thách: 6 km" : ""})`}
          register={register}
          mode={mode || "discovery"}
          onOpenNextLesson={onOpenNextLesson}
          onSubmitLmsAnswer={onSubmitLmsAnswer}
          lmsPayload={`[Bài tương tác: ${lesson.title}]\nĐáp án câu chính: ${mainInput} km (Đúng)\nĐáp án thử thách: ${bonusInput || "chưa làm"} km`}
        />
      )}
    </div>
  );
}

function BinarySearchPlayer({
  lesson,
  register,
  mode,
  onComplete,
  onOpenNextLesson,
  onSubmitLmsAnswer,
}: PlayerProps & { lesson: BinarySearchInteractiveLesson }) {
  const [low, setLow] = useState(0);
  const [high, setHigh] = useState(lesson.array.length - 1);
  const [stepsLog, setStepsLog] = useState<string[]>([]);
  const [checkedIndices, setCheckedIndices] = useState<number[]>([]);
  const [feedback, setFeedback] = useState("Hãy bấm vào phần tử nằm chính giữa đoạn [0..6].");
  const [found, setFound] = useState(false);

  const expectedMid = Math.floor((low + high) / 2);

  function reset() {
    setLow(0);
    setHigh(lesson.array.length - 1);
    setStepsLog([]);
    setCheckedIndices([]);
    setFeedback(`Hãy bấm vào phần tử nằm chính giữa đoạn [0..${lesson.array.length - 1}].`);
    setFound(false);
  }

  function pickIndex(idx: number) {
    if (found || idx < low || idx > high) return;
    if (mode !== "lms") trackTrialEvent(lesson.id, "run", lesson.recommendedProgramId);
    if (idx !== expectedMid) {
      setFeedback(
        `Chưa phải vị trí giữa! Đoạn đang xét là [${low}..${high}], nên mid = (${low} + ${high}) // 2 = ${expectedMid}. Em bấm thử ô có chỉ số ${expectedMid} nhé.`,
      );
      return;
    }
    const val = lesson.array[idx];
    const nextChecked = [...checkedIndices, idx];
    setCheckedIndices(nextChecked);
    if (val === lesson.target) {
      const log = `Bước ${stepsLog.length + 1}: mid = ${idx} → a[${idx}] = ${val} == ${lesson.target} (Tìm thấy!)`;
      setStepsLog((prev) => [...prev, log]);
      setFeedback(`Tuyệt vời! Tìm thấy ${lesson.target} sau đúng ${stepsLog.length + 1} lần so sánh. ${lesson.explanation}`);
      setFound(true);
      if (mode !== "lms") trackTrialEvent(lesson.id, "complete", lesson.recommendedProgramId);
      onComplete?.(lesson.id, lesson.completionBadge);
    } else if (val < lesson.target) {
      const nextLow = idx + 1;
      const log = `Bước ${stepsLog.length + 1}: mid = ${idx} → a[${idx}] = ${val} < ${lesson.target} ⇒ Bỏ nửa trái, giữ [${nextLow}..${high}]`;
      setStepsLog((prev) => [...prev, log]);
      setLow(nextLow);
      setFeedback(`Đúng mid = ${idx}! Vì ${val} < ${lesson.target}, ta bỏ nửa trái và chỉ xét đoạn [${nextLow}..${high}]. Hãy chọn phần tử giữa tiếp theo.`);
    } else {
      const nextHigh = idx - 1;
      const log = `Bước ${stepsLog.length + 1}: mid = ${idx} → a[${idx}] = ${val} > ${lesson.target} ⇒ Bỏ nửa phải, giữ [${low}..${nextHigh}]`;
      setStepsLog((prev) => [...prev, log]);
      setHigh(nextHigh);
      setFeedback(`Đúng mid = ${idx}! Vì ${val} > ${lesson.target}, ta bỏ nửa phải và chỉ xét đoạn [${low}..${nextHigh}].`);
    }
  }

  return (
    <div className="ilp-root">
      <p style={{ margin: 0 }}>{lesson.prompt}</p>
      <div className="ilp-editor-toolbar">
        <strong>
          Đoạn đang xét: [{low}..{high}] · Cần tìm: <code>{lesson.target}</code> · Số bước đã so sánh:{" "}
          {stepsLog.length}
        </strong>
        <button type="button" className="ilp-btn-secondary" onClick={reset}>
          <RotateCcw size={15} aria-hidden="true" /> Thử lại từ đầu
        </button>
      </div>
      <div className="ilp-bs-strip" role="group" aria-label="Dãy số tìm kiếm nhị phân">
        {lesson.array.map((val, idx) => {
          const out = idx < low || idx > high;
          const isFound = found && val === lesson.target;
          const wasChecked = checkedIndices.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              disabled={out || found}
              className={`ilp-bs-cell ${isFound ? "is-found" : out ? "is-out" : wasChecked ? "is-checked" : ""}`}
              onClick={() => pickIndex(idx)}
              aria-label={`Chỉ số ${idx}, giá trị ${val}`}
            >
              <small>idx {idx}</small>
              <strong>{val}</strong>
            </button>
          );
        })}
      </div>
      <p role="status" aria-live="polite" className="ilp-goal">
        {feedback}
      </p>
      {stepsLog.length > 0 && (
        <ol className="ilp-hints-list">
          {stepsLog.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      )}
      <HintDrawer hints={lesson.hints} />
      {found && (
        <CompletionNextStep
          lesson={lesson}
          summaryText={`${lesson.completionBadge} (${stepsLog.length} bước)`}
          register={register}
          mode={mode || "discovery"}
          onOpenNextLesson={onOpenNextLesson}
          onSubmitLmsAnswer={onSubmitLmsAnswer}
          lmsPayload={`[Bài tương tác: ${lesson.title}]\nHoàn thành tìm số ${lesson.target} trong ${stepsLog.length} bước:\n${stepsLog.join("\n")}`}
        />
      )}
    </div>
  );
}

function SubtaskPlayer({
  lesson,
  register,
  mode,
  onComplete,
  onOpenNextLesson,
  onSubmitLmsAnswer,
}: PlayerProps & { lesson: SubtaskInteractiveLesson }) {
  const [picked, setPicked] = useState<string>("");
  const chosenOption = lesson.quizOptions.find((o) => o.id === picked);

  function choose(optionId: string) {
    if (mode !== "lms") trackTrialEvent(lesson.id, "run", lesson.recommendedProgramId);
    setPicked(optionId);
    const opt = lesson.quizOptions.find((o) => o.id === optionId);
    if (opt?.correct) {
      if (mode !== "lms") trackTrialEvent(lesson.id, "complete", lesson.recommendedProgramId);
      onComplete?.(lesson.id, lesson.completionBadge);
    }
  }

  return (
    <div className="ilp-root">
      <p style={{ margin: 0 }}>{lesson.prompt}</p>
      <div className="ilp-goal">
        <strong>Đề bài mẫu:</strong> {lesson.problemStatement}
      </div>
      <div className="ilp-subtask-grid">
        {lesson.subtasks.map((st) => (
          <article key={st.id} className="ilp-subtask-card">
            <div className="ilp-header-meta">
              <span className="ilp-badge">{st.name}</span>
              <code>{st.constraint}</code>
            </div>
            <p style={{ margin: "8px 0 4px", fontSize: "0.9rem" }}>
              <strong>Nếu dùng duyệt thường O(N²):</strong> {st.maxOperationsNaive}
            </p>
            <p style={{ margin: 0, fontSize: "0.88rem" }}>{st.explanation}</p>
          </article>
        ))}
      </div>
      <div>
        <p style={{ fontWeight: 700, marginBottom: 8 }}>{lesson.quizQuestion}</p>
        <div className="ilp-choice-list" role="group" aria-label="Chọn thuật toán cho Subtask 2">
          {lesson.quizOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className="ilp-choice-btn"
              aria-pressed={picked === opt.id}
              onClick={() => choose(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
      {chosenOption && (
        <div
          className={`ilp-test-card ${chosenOption.correct ? "is-pass" : "is-fail"}`}
          role="status"
          aria-live="polite"
        >
          <strong>{chosenOption.correct ? "Chính xác!" : "Chưa tối ưu:"}</strong>
          <p style={{ margin: 0 }}>{chosenOption.feedback}</p>
        </div>
      )}
      <HintDrawer hints={lesson.hints} />
      {chosenOption?.correct && (
        <CompletionNextStep
          lesson={lesson}
          summaryText={lesson.completionBadge}
          register={register}
          mode={mode || "discovery"}
          onOpenNextLesson={onOpenNextLesson}
          onSubmitLmsAnswer={onSubmitLmsAnswer}
          lmsPayload={`[Bài tương tác: ${lesson.title}]\nĐã chọn đúng chiến thuật Prefix Sum O(N + Q) để đạt trọn 100 điểm Subtask 2.`}
        />
      )}
    </div>
  );
}

function MosExcelPlayer({
  lesson,
  register,
  mode,
  onComplete,
  onOpenNextLesson,
  onSubmitLmsAnswer,
}: PlayerProps & { lesson: MosExcelInteractiveLesson }) {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [sumInput, setSumInput] = useState("");
  const [topItem, setTopItem] = useState("");
  const [evaluated, setEvaluated] = useState<{ ok: boolean; message: string } | null>(null);

  const csvHref = useMemo(
    () => "data:text/csv;charset=utf-8," + encodeURIComponent(lesson.csvContent),
    [lesson.csvContent],
  );
  const sampleExcelHref = useMemo(
    () => "data:application/vnd.ms-excel;charset=utf-8," + encodeURIComponent(lesson.sampleExcelXml),
    [lesson.sampleExcelXml],
  );

  function toggleCheck(id: string) {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (mode !== "lms") trackTrialEvent(lesson.id, "run", lesson.recommendedProgramId);
    const numericSum = Number(sumInput.replace(/[.,\s]/g, ""));
    const sumOk = numericSum === lesson.expectedSum;
    const topOk = topItem === lesson.expectedTopItem;
    const allChecked = checkedIds.length === lesson.checklist.length;
    if (sumOk && topOk && allChecked) {
      setEvaluated({
        ok: true,
        message:
          "Đạt 3/3 tiêu chí MOS Excel MO-210! Tổng 55.000 đúng, sắp xếp giảm dần chuẩn và đã hoàn thành bảng + biểu đồ.",
      });
      if (mode !== "lms") trackTrialEvent(lesson.id, "complete", lesson.recommendedProgramId);
      onComplete?.(lesson.id, lesson.completionBadge);
    } else {
      const missing: string[] = [];
      if (!sumOk) missing.push("kiểm tra lại kết quả hàm =SUM(...) (gợi ý: 25.000 + 12.000 + 18.000)");
      if (!topOk) missing.push("chọn lại khoản chi đứng đầu khi sắp xếp giảm dần");
      if (!allChecked) missing.push(`tích hoàn thành đủ ${lesson.checklist.length} tiêu chí thực hành bên trên`);
      setEvaluated({
        ok: false,
        message: "Chưa đạt hết tiêu chí: em hãy " + missing.join("; ") + ".",
      });
    }
  }

  return (
    <div className="ilp-root">
      <p style={{ margin: 0 }}>{lesson.prompt}</p>
      <div className="ilp-run-bar">
        <a
          download={lesson.csvFilename}
          href={csvHref}
          className="ilp-btn-primary"
          style={{ textDecoration: "none" }}
          onClick={() => mode !== "lms" && trackTrialEvent(lesson.id, "run", lesson.recommendedProgramId)}
        >
          <Download size={16} aria-hidden="true" />
          Tải tệp dữ liệu đầu vào ({lesson.csvFilename})
        </a>
        <a
          download={lesson.sampleExcelFilename}
          href={sampleExcelHref}
          className="ilp-btn-secondary"
          style={{ textDecoration: "none" }}
        >
          <FileSpreadsheet size={16} aria-hidden="true" />
          Tải sản phẩm mẫu Excel (.xls có sẵn =SUM)
        </a>
      </div>

      <div>
        <strong>Xem trước dữ liệu đầu vào:</strong>
        <table>
          <thead>
            <tr>
              <th scope="col">Khoản chi</th>
              <th scope="col">Nhóm</th>
              <th scope="col">Số tiền (VND)</th>
            </tr>
          </thead>
          <tbody>
            {lesson.sampleRows.map((row) => (
              <tr key={row.item}>
                <td>{row.item}</td>
                <td>{row.category}</td>
                <td>{row.amount.toLocaleString("vi-VN")}</td>
              </tr>
            ))}
            <tr>
              <td><strong>Tổng cộng (=SUM)</strong></td>
              <td>—</td>
              <td><strong>? (Tự tính trong Excel)</strong></td>
            </tr>
          </tbody>
        </table>
      </div>

      <details>
        <summary>Xem minh họa sản phẩm chuẩn (Biểu đồ cột + Sắp xếp giảm dần)</summary>
        <div style={{ marginTop: 10 }}>
          <svg
            viewBox="0 0 420 165"
            role="img"
            aria-label="Minh họa biểu đồ cột chuẩn MOS Excel sau khi sắp xếp giảm dần: Chi sách tham khảo 25.000, Chi vở ghi chép 18.000, Chi bút viết bảng 12.000"
            style={{ width: "100%", maxWidth: 440, borderRadius: 10, background: "#142b26", padding: 8 }}
          >
            <text x="16" y="22" fill="#d9f5b8" fontSize="12" fontWeight="700">
              Biểu đồ cột chuẩn · Không chứa dòng Tổng (=SUM = 55.000)
            </text>
            <line x1="40" y1="126" x2="395" y2="126" stroke="#78a995" strokeWidth="1.5" />
            <rect x="65" y="42" width="68" height="84" rx="5" fill="#52b788" />
            <text x="99" y="36" fill="#fff" fontSize="11" textAnchor="middle">25.000</text>
            <text x="99" y="144" fill="#d7eee4" fontSize="10.5" textAnchor="middle">Chi sách</text>

            <rect x="176" y="66" width="68" height="60" rx="5" fill="#74c69d" />
            <text x="210" y="60" fill="#fff" fontSize="11" textAnchor="middle">18.000</text>
            <text x="210" y="144" fill="#d7eee4" fontSize="10.5" textAnchor="middle">Chi vở</text>

            <rect x="287" y="86" width="68" height="40" rx="5" fill="#95d5b2" />
            <text x="321" y="80" fill="#fff" fontSize="11" textAnchor="middle">12.000</text>
            <text x="321" y="144" fill="#d7eee4" fontSize="10.5" textAnchor="middle">Chi bút</text>
          </svg>
        </div>
      </details>

      <div className="ilp-checklist">
        <strong>Tiêu chí tự kiểm theo đề MOS thật ({checkedIds.length}/{lesson.checklist.length}):</strong>
        {lesson.checklist.map((item) => (
          <label key={item.id} className="ilp-check-item">
            <input
              type="checkbox"
              checked={checkedIds.includes(item.id)}
              onChange={() => toggleCheck(item.id)}
            />
            <span>
              <strong>{item.label}</strong>
              <br />
              <small>{item.tip}</small>
            </span>
          </label>
        ))}
      </div>

      <form onSubmit={handleVerify} className="ilp-mos-check-row">
        <label>
          Kết quả ô =SUM(...) em tính được (VND)
          <input
            type="text"
            required
            placeholder="Ví dụ: 55000"
            value={sumInput}
            onChange={(e) => setSumInput(e.target.value)}
          />
        </label>
        <label>
          Sau khi sắp xếp giảm dần, khoản nào đứng đầu?
          <select required value={topItem} onChange={(e) => setTopItem(e.target.value)}>
            <option value="">Chọn khoản chi đứng đầu</option>
            {lesson.sampleRows.map((r) => (
              <option key={r.item} value={r.item}>
                {r.item}
              </option>
            ))}
          </select>
        </label>
        <div style={{ display: "flex", alignItems: "flex-end" }}>
          <button type="submit" className="ilp-btn-primary" style={{ width: "100%" }}>
            Chấm tiêu chí MOS
          </button>
        </div>
      </form>

      {evaluated && (
        <div className={`ilp-test-card ${evaluated.ok ? "is-pass" : "is-fail"}`} role="status" aria-live="polite">
          <strong>{evaluated.ok ? "Đạt tiêu chí MOS!" : "Cần kiểm tra lại"}</strong>
          <p style={{ margin: 0 }}>{evaluated.message}</p>
          <small>{lesson.commonMistake}</small>
        </div>
      )}

      <HintDrawer hints={lesson.hints} />

      {evaluated?.ok && (
        <CompletionNextStep
          lesson={lesson}
          summaryText={lesson.completionBadge}
          register={register}
          mode={mode || "discovery"}
          onOpenNextLesson={onOpenNextLesson}
          onSubmitLmsAnswer={onSubmitLmsAnswer}
          lmsPayload={`[Bài tương tác: ${lesson.title}]\nTổng =SUM: ${sumInput} VND · Khoản lớn nhất: ${topItem} · Đạt ${checkedIds.length}/${lesson.checklist.length} tiêu chí MOS.`}
        />
      )}
    </div>
  );
}

function PracticeQuizPlayer({
  lesson,
  register,
  mode,
  onComplete,
  onOpenNextLesson,
  onSubmitLmsAnswer,
}: PlayerProps & { lesson: PracticeQuizInteractiveLesson }) {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [completed, setCompleted] = useState(false);

  const fileHref = useMemo(
    () =>
      lesson.downloadFile
        ? `data:${lesson.downloadFile.mime},${encodeURIComponent(lesson.downloadFile.content)}`
        : "",
    [lesson.downloadFile],
  );

  function checkCompletion(nextAnswers: Record<string, string>, nextChecked: string[]) {
    const allQuizCorrect = lesson.questions.every((q) => {
      const picked = nextAnswers[q.id];
      return q.options.some((o) => o.id === picked && o.correct);
    });
    const allChecklistDone = !lesson.checklist || nextChecked.length === lesson.checklist.length;
    if (allQuizCorrect && allChecklistDone) {
      setCompleted(true);
      if (mode !== "lms") trackTrialEvent(lesson.id, "complete", lesson.recommendedProgramId);
      onComplete?.(lesson.id, lesson.completionBadge);
    }
  }

  function pickOption(qId: string, optId: string) {
    if (mode !== "lms") trackTrialEvent(lesson.id, "run", lesson.recommendedProgramId);
    const next = { ...answers, [qId]: optId };
    setAnswers(next);
    checkCompletion(next, checkedIds);
  }

  function toggleChecklist(id: string) {
    if (mode !== "lms") trackTrialEvent(lesson.id, "run", lesson.recommendedProgramId);
    const next = checkedIds.includes(id)
      ? checkedIds.filter((x) => x !== id)
      : [...checkedIds, id];
    setCheckedIds(next);
    checkCompletion(answers, next);
  }

  const correctCount = lesson.questions.filter((q) =>
    q.options.some((o) => o.id === answers[q.id] && o.correct),
  ).length;

  return (
    <div className="ilp-root">
      <p style={{ margin: 0 }}>{lesson.prompt}</p>

      {lesson.steps && (
        <ol className="ilp-hints-list">
          {lesson.steps.map((s, idx) => (
            <li key={idx}>{s}</li>
          ))}
        </ol>
      )}

      {lesson.downloadFile && (
        <div className="ilp-run-bar">
          <a
            download={lesson.downloadFile.filename}
            href={fileHref}
            className="ilp-btn-primary"
            style={{ textDecoration: "none" }}
            onClick={() => mode !== "lms" && trackTrialEvent(lesson.id, "run", lesson.recommendedProgramId)}
          >
            <Download size={16} aria-hidden="true" />
            {lesson.downloadFile.label}
          </a>
        </div>
      )}

      {lesson.table && (
        <table>
          <thead>
            <tr>
              {lesson.table.headers.map((h) => (
                <th key={h} scope="col">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lesson.table.rows.map((row, rIdx) => (
              <tr key={rIdx}>
                {row.map((cell, cIdx) =>
                  cIdx === 0 ? <th key={cIdx} scope="row">{cell}</th> : <td key={cIdx}>{cell}</td>,
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {lesson.checklist && (
        <div className="ilp-checklist">
          <strong>Tiêu chí tự kiểm ({checkedIds.length}/{lesson.checklist.length}):</strong>
          {lesson.checklist.map((item) => (
            <label key={item.id} className="ilp-check-item">
              <input
                type="checkbox"
                checked={checkedIds.includes(item.id)}
                onChange={() => toggleChecklist(item.id)}
              />
              <span>
                <strong>{item.label}</strong>
                <br />
                <small>{item.tip}</small>
              </span>
            </label>
          ))}
        </div>
      )}

      <div className="ilp-root">
        <strong>Kiểm tra hiểu bài ({correctCount}/{lesson.questions.length} câu đúng):</strong>
        {lesson.questions.map((q, idx) => {
          const picked = answers[q.id];
          const chosen = q.options.find((o) => o.id === picked);
          return (
            <div key={q.id} className="ilp-subtask-card">
              <p style={{ fontWeight: 700, margin: "0 0 8px" }}>
                Câu {idx + 1}: {q.question}
              </p>
              <div className="ilp-choice-list" role="group" aria-label={q.question}>
                {q.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className="ilp-choice-btn"
                    aria-pressed={picked === opt.id}
                    onClick={() => pickOption(q.id, opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {chosen && (
                <div
                  className={`ilp-test-card ${chosen.correct ? "is-pass" : "is-fail"}`}
                  style={{ marginTop: 8 }}
                  role="status"
                  aria-live="polite"
                >
                  <strong>{chosen.correct ? "Chính xác!" : "Chưa chính xác:"}</strong>
                  <p style={{ margin: 0 }}>{chosen.feedback}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {lesson.externalLinks && lesson.externalLinks.length > 0 && (
        <div className="ilp-run-bar">
          {lesson.externalLinks.map((lnk) => (
            <a
              key={lnk.href}
              href={lnk.href}
              target="_blank"
              rel="noreferrer"
              className="ilp-btn-secondary"
              style={{ textDecoration: "none" }}
            >
              {lnk.label}
            </a>
          ))}
        </div>
      )}

      <HintDrawer hints={lesson.hints} />

      {completed && (
        <CompletionNextStep
          lesson={lesson}
          summaryText={`${lesson.completionBadge} (${correctCount}/${lesson.questions.length} câu đúng)`}
          register={register}
          mode={mode || "discovery"}
          onOpenNextLesson={onOpenNextLesson}
          onSubmitLmsAnswer={onSubmitLmsAnswer}
          lmsPayload={`[Bài tương tác: ${lesson.title}]\nTrắc nghiệm: ${correctCount}/${lesson.questions.length} câu đúng${lesson.checklist ? ` · Checklist: ${checkedIds.length}/${lesson.checklist.length} tiêu chí` : ""}.`}
        />
      )}
    </div>
  );
}

export function InteractiveLessonPlayer(props: PlayerProps) {
  const { lesson, mode = "discovery" } = props;

  useEffect(() => {
    if (mode !== "lms") {
      trackTrialEvent(lesson.id, "open", lesson.recommendedProgramId);
    }
  }, [lesson.id, lesson.recommendedProgramId, mode]);

  return (
    <section className="ilp-root" aria-label={lesson.title}>
      <div className="ilp-header-meta">
        <span className="ilp-badge">{lesson.clusterStep}</span>
        <span className="ilp-badge">{lesson.ages.join(" / ")} · {lesson.time}</span>
      </div>
      <p className="ilp-goal">
        <strong>Mục tiêu:</strong> {lesson.goal}
      </p>
      {lesson.kind === "python" && <PythonPlayer {...props} lesson={lesson} />}
      {lesson.kind === "graph-path" && <GraphPathPlayer {...props} lesson={lesson} />}
      {lesson.kind === "binary-search" && <BinarySearchPlayer {...props} lesson={lesson} />}
      {lesson.kind === "subtask" && <SubtaskPlayer {...props} lesson={lesson} />}
      {lesson.kind === "mos-excel" && <MosExcelPlayer {...props} lesson={lesson} />}
      {lesson.kind === "practice-quiz" && <PracticeQuizPlayer {...props} lesson={lesson} />}
    </section>
  );
}
