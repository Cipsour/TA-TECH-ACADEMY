import React, { useState } from 'react';
import { CheckCircle2, Play, RotateCcw, XCircle } from 'lucide-react';
import type { PythonInteractiveLesson } from '../../content/practice/lessons';
import { runPython, runPythonTests, type PythonRunResult, type PythonTestResult } from '../../lib/pythonRunner';
import { CodeEditor } from '../lms/CodeEditor';
import { INPUT } from '../lms/parts';
import { Button } from '../ui/Button';
import { Card, Completion, HintDrawer, RichText } from './parts';

/** Đầu vào thử nhanh: mỗi dòng là một lần input(). */
export function splitInputs(text: string): string[] {
  const t = text.trim();
  return t ? t.split(/\r?\n/) : [];
}

export const PythonPlayer: React.FC<{ lesson: PythonInteractiveLesson; onComplete: () => void; completed: boolean }> = ({ lesson, onComplete, completed }) => {
  const [code, setCode] = useState(lesson.starterCode);
  const [input, setInput] = useState(lesson.sampleInputDefault);
  const [single, setSingle] = useState<PythonRunResult | null>(null);
  const [results, setResults] = useState<PythonTestResult[] | null>(null);
  const passed = results?.filter((r) => r.passed).length ?? 0;
  const allPassed = results !== null && results.length > 0 && passed === results.length;

  const runTests = () => {
    const r = runPythonTests(code, lesson.tests, lesson.presetVarsPerTest);
    setResults(r);
    setSingle(null);
    if (r.length > 0 && r.every((x) => x.passed)) onComplete();
  };
  const runOnce = () => setSingle(runPython(code, { inputs: splitInputs(input), presetVars: lesson.presetVarsPerTest?.[0] }));
  const reset = () => {
    setCode(lesson.starterCode);
    setResults(null);
    setSingle(null);
  };

  return (
    <>
      <Card>
        <p className="text-ink"><RichText text={lesson.prompt} /></p>
        {lesson.presetVarsLabel && <p className="rounded-[12px] bg-paper-sunken p-3 text-base"><RichText text={lesson.presetVarsLabel} /></p>}
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor={`py-${lesson.id}`} className="font-semibold text-ink">Code Python của em</label>
            <div className="flex flex-wrap gap-2">
              <Button variant="ghost" onClick={reset}><RotateCcw className="h-4 w-4" aria-hidden="true" /> Khôi phục code gốc</Button>
              <Button variant="ghost" onClick={() => setCode(lesson.solutionCode)}>Điền lời giải mẫu</Button>
            </div>
          </div>
          <CodeEditor id={`py-${lesson.id}`} value={code} onValue={setCode} aria-describedby={`py-note-${lesson.id}`} />
          <p id={`py-note-${lesson.id}`} className="mt-1 text-base text-ink-muted">
            Chạy ngay trên trình duyệt, không gửi code đi đâu. Tab chèn 4 dấu cách; Esc rồi Tab để rời ô.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
          <Button onClick={runTests}><Play className="h-5 w-5" aria-hidden="true" /> Chấm với {lesson.tests.length} bộ test</Button>
          {!lesson.presetVarsLabel && (
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label htmlFor={`py-in-${lesson.id}`} className="mb-1 block text-base font-semibold text-ink">Thử với input</label>
                <input id={`py-in-${lesson.id}`} value={input} placeholder={lesson.sampleInputPlaceholder} onChange={(e) => setInput(e.target.value)} className={INPUT} />
              </div>
              <Button variant="outline" onClick={runOnce}>Chạy thử 1 lần</Button>
            </div>
          )}
        </div>

        <div role="status" aria-live="polite" className="grid gap-3">
          {single && (
            <pre className={`overflow-x-auto whitespace-pre-wrap rounded-[12px] p-4 font-mono text-sm leading-relaxed ${single.ok ? 'bg-ink text-paper' : 'bg-warn-soft text-ink'}`}>
              {single.ok
                ? single.stdout.length ? single.stdout.join('\n') : 'Chương trình chạy xong nhưng chưa in gì. Em thêm print(...) nhé.'
                : `Lỗi: ${single.error}`}
            </pre>
          )}
          {results && (
            <>
              <p className={`font-semibold ${allPassed ? 'text-success' : 'text-ink'}`}>Kết quả: {passed}/{results.length} test đạt</p>
              <ul className="grid gap-3">
                {results.map((r) => (
                  <li key={r.id} className={`rounded-[14px] border-2 p-4 ${r.passed ? 'border-success bg-success-soft' : 'border-warn bg-warn-soft'}`}>
                    <p className="flex flex-wrap items-center justify-between gap-2 font-semibold text-ink">
                      <span>{r.label}</span>
                      <span className="inline-flex items-center gap-1">
                        {r.passed ? <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" /> : <XCircle className="h-5 w-5" aria-hidden="true" />}
                        {r.passed ? 'Đạt' : 'Chưa đạt'}
                      </span>
                    </p>
                    {r.error ? (
                      <p className="mt-2 text-ink-soft">{r.error}</p>
                    ) : (
                      <p className="mt-2 grid gap-1 text-base text-ink-soft">
                        <span>Mong đợi: <code className="font-mono text-ink">{r.expectedOutput}</code></span>
                        <span>Của em: <code className="font-mono text-ink">{r.actualOutput || '(không có đầu ra)'}</code></span>
                      </p>
                    )}
                    {!r.passed && r.hint && !r.error && <p className="mt-2 text-ink-soft">Gợi ý: {r.hint}</p>}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </Card>
      <HintDrawer hints={lesson.hints} solutionCode={lesson.solutionCode} />
      {(completed || allPassed) && <Completion lesson={lesson} summary={`${lesson.tests.length}/${lesson.tests.length} test đạt`} />}
    </>
  );
};
