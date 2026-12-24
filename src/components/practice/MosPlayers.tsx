import React, { useState } from 'react';
import { Download, ExternalLink, FileSpreadsheet } from 'lucide-react';
import type { MosExcelInteractiveLesson, PracticeQuizInteractiveLesson } from '../../content/practice/lessons';
import { downloadText } from '../../lib/download';
import { countCorrect, evaluateExcel, formatVnd, quizComplete, stableShuffle, type ExcelMissing } from '../../lib/practiceLogic';
import { INPUT } from '../lms/parts';
import { Button } from '../ui/Button';
import { Card, Completion, Feedback, HintDrawer, RichText } from './parts';

interface PlayerProps<L> {
  lesson: L;
  completed: boolean;
  onComplete: () => void;
}

type CheckItem = { id: string; label: string; tip: string };

const Checklist: React.FC<{ title: string; items: readonly CheckItem[]; checked: readonly string[]; onToggle: (id: string) => void }> = ({ title, items, checked, onToggle }) => (
  <fieldset className="grid gap-3">
    <legend className="mb-3 font-semibold text-ink">{title} ({checked.length}/{items.length})</legend>
    {items.map((it) => (
      <label key={it.id} className="flex cursor-pointer items-start gap-3 rounded-[12px] border border-rule p-3 has-[:checked]:border-success has-[:checked]:bg-success-soft">
        <input type="checkbox" checked={checked.includes(it.id)} onChange={() => onToggle(it.id)} className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-accent)]" />
        <span className="grid gap-1">
          <span className="font-semibold text-ink"><RichText text={it.label} /></span>
          <span className="text-base text-ink-soft"><RichText text={it.tip} /></span>
        </span>
      </label>
    ))}
  </fieldset>
);

const toggle = (list: readonly string[], id: string): string[] => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

const DataTable: React.FC<{ caption: string; headers: readonly string[]; rows: readonly (readonly string[])[]; numericFrom?: number }> = ({ caption, headers, rows, numericFrom = 1 }) => (
  <div className="overflow-x-auto rounded-[12px] border border-rule">
    <table className="w-full min-w-[320px] border-collapse text-left text-base">
      <caption className="sr-only">{caption}</caption>
      <thead className="bg-paper-sunken text-ink">
        <tr>{headers.map((h, i) => <th key={h} scope="col" className={`px-3 py-2 font-semibold ${i >= numericFrom ? 'text-right' : ''}`}>{h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((r, ri) => (
          <tr key={ri} className="border-t border-rule">
            {r.map((c, ci) => (ci === 0
              ? <th key={ci} scope="row" className="px-3 py-2 font-medium text-ink">{c}</th>
              : <td key={ci} className={`px-3 py-2 ${ci >= numericFrom ? 'text-right tabular-nums' : ''}`}>{c}</td>))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/* ---------------- MOS Excel ---------------- */

/** Biểu đồ cột minh họa sản phẩm chuẩn: vẽ từ dữ liệu bài, sắp xếp giảm dần, không có dòng Tổng. */
const ColumnChart: React.FC<{ rows: MosExcelInteractiveLesson['sampleRows'] }> = ({ rows }) => {
  const sorted = [...rows].sort((a, b) => b.amount - a.amount);
  const max = Math.max(...sorted.map((r) => r.amount), 1);
  const w = 360 / sorted.length;
  return (
    <svg viewBox="0 0 400 180" role="img" aria-label={`Biểu đồ cột sau khi sắp xếp giảm dần: ${sorted.map((r) => `${r.item} ${formatVnd(r.amount)}`).join(', ')}`} className="w-full max-w-[460px]">
      <line x1="20" y1="132" x2="390" y2="132" className="stroke-rule" strokeWidth="2" />
      {sorted.map((r, i) => {
        const h = Math.round((r.amount / max) * 96);
        const x = 20 + i * w + w * 0.2;
        return (
          <g key={r.item}>
            <rect x={x} y={132 - h} width={w * 0.6} height={h} rx="5" className="fill-accent" opacity={1 - i * 0.2} />
            <text x={x + w * 0.3} y={126 - h} textAnchor="middle" className="fill-ink text-[16px] font-semibold">{formatVnd(r.amount)}</text>
            <text x={x + w * 0.3} y={156} textAnchor="middle" className="fill-ink-soft text-[15px]">{r.item.replace(/^Chi /, '').split(' ')[0]}</text>
          </g>
        );
      })}
    </svg>
  );
};

function missingText(m: ExcelMissing, lesson: MosExcelInteractiveLesson): string {
  if (m === 'sum') return `kiểm tra lại kết quả =SUM(...) (cộng ${lesson.sampleRows.map((r) => formatVnd(r.amount)).join(' + ')})`;
  if (m === 'top') return 'chọn lại khoản chi đứng đầu khi sắp xếp giảm dần theo Số tiền';
  return `tích đủ ${lesson.checklist.length} tiêu chí thực hành ở trên sau khi làm xong trong Excel`;
}

export const MosExcelPlayer: React.FC<PlayerProps<MosExcelInteractiveLesson>> = ({ lesson, completed, onComplete }) => {
  const [checked, setChecked] = useState<string[]>([]);
  const [sum, setSum] = useState('');
  const [top, setTop] = useState('');
  const [missing, setMissing] = useState<ExcelMissing[] | null>(null);
  const ok = missing !== null && missing.length === 0;

  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    const m = evaluateExcel(
      { sum: lesson.expectedSum, topItem: lesson.expectedTopItem, checklistSize: lesson.checklist.length },
      { sum, topItem: top, checkedCount: checked.length },
    );
    setMissing(m);
    if (m.length === 0) onComplete();
  };

  return (
    <>
      <Card>
        <p className="text-ink"><RichText text={lesson.prompt} /></p>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button onClick={() => downloadText(lesson.csvFilename, lesson.csvContent, 'text/csv;charset=utf-8')}>
            <Download className="h-5 w-5" aria-hidden="true" /> Tải dữ liệu đầu vào (.csv)
          </Button>
          <Button variant="outline" onClick={() => downloadText(lesson.sampleExcelFilename, lesson.sampleExcelXml, 'application/vnd.ms-excel;charset=utf-8')}>
            <FileSpreadsheet className="h-5 w-5" aria-hidden="true" /> Tải sản phẩm mẫu (.xls)
          </Button>
        </div>
        <p className="text-base text-ink-muted">{lesson.sampleExcelNote}</p>
        <DataTable
          caption="Dữ liệu đầu vào"
          headers={['Khoản chi', 'Nhóm', 'Số tiền (VND)']}
          rows={[...lesson.sampleRows.map((r) => [r.item, r.category, formatVnd(r.amount)]), ['Tổng cộng (=SUM)', '—', '? (em tự tính)']]}
          numericFrom={2}
        />
        <details className="rounded-[12px] border border-rule p-3">
          <summary className="cursor-pointer font-semibold text-accent-ink">Xem minh họa sản phẩm chuẩn (biểu đồ cột, đã sắp xếp giảm dần)</summary>
          <div className="mt-3"><ColumnChart rows={lesson.sampleRows} /></div>
        </details>
        <Checklist title="Tiêu chí tự kiểm theo đề MOS" items={lesson.checklist} checked={checked} onToggle={(id) => setChecked((c) => toggle(c, id))} />
        <form noValidate onSubmit={verify} className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`sum-${lesson.id}`} className="mb-1 block font-semibold text-ink">Kết quả ô =SUM(...) (VND)</label>
            <input id={`sum-${lesson.id}`} inputMode="numeric" autoComplete="off" placeholder="Ví dụ: 12000" value={sum} onChange={(e) => setSum(e.target.value)} className={INPUT} aria-invalid={missing?.includes('sum') ? true : undefined} />
          </div>
          <div>
            <label htmlFor={`top-${lesson.id}`} className="mb-1 block font-semibold text-ink">Sắp xếp giảm dần, khoản nào đứng đầu?</label>
            <select id={`top-${lesson.id}`} value={top} onChange={(e) => setTop(e.target.value)} className={INPUT} aria-invalid={missing?.includes('top') ? true : undefined}>
              <option value="">Chọn khoản chi</option>
              {lesson.sampleRows.map((r) => <option key={r.item} value={r.item}>{r.item}</option>)}
            </select>
          </div>
          <Button type="submit" className="sm:col-span-2">Chấm tiêu chí MOS</Button>
        </form>
        <div role="status" aria-live="polite" className="grid gap-2">
          {missing && (
            <Feedback ok={ok}>
              {ok
                ? `Đạt ${lesson.checklist.length}/${lesson.checklist.length} tiêu chí. Tổng ${formatVnd(lesson.expectedSum)} đúng, khoản lớn nhất là ${lesson.expectedTopItem}.`
                : `Em hãy ${missing.map((m) => missingText(m, lesson)).join('; ')}.`}
            </Feedback>
          )}
          {missing && <p className="text-base text-ink-soft"><strong className="text-ink">Lỗi hay mất điểm:</strong> {lesson.commonMistake.replace(/^Lỗi hay mất điểm nhất khi thi MOS Excel: /, '')}</p>}
        </div>
      </Card>
      <HintDrawer hints={lesson.hints} />
      {(ok || completed) && <Completion lesson={lesson} summary={`tổng ${formatVnd(lesson.expectedSum)}`} />}
    </>
  );
};

/* ---------------- Trắc nghiệm thực hành ---------------- */

export const PracticeQuizPlayer: React.FC<PlayerProps<PracticeQuizInteractiveLesson>> = ({ lesson, completed, onComplete }) => {
  const [checked, setChecked] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const checklistSize = lesson.checklist?.length ?? 0;
  const correct = countCorrect(lesson.questions, answers);
  const done = quizComplete(lesson.questions, answers, checklistSize, checked.length);

  const update = (nextAnswers: Record<string, string>, nextChecked: string[]) => {
    const wasDone = quizComplete(lesson.questions, answers, checklistSize, checked.length);
    setAnswers(nextAnswers);
    setChecked(nextChecked);
    if (!wasDone && quizComplete(lesson.questions, nextAnswers, checklistSize, nextChecked.length)) onComplete();
  };

  return (
    <>
      <Card>
        <p className="text-ink"><RichText text={lesson.prompt} /></p>
        {lesson.steps && (
          <ol className="grid list-decimal gap-2 pl-6">
            {lesson.steps.map((s) => <li key={s}><RichText text={s} /></li>)}
          </ol>
        )}
        {lesson.downloadFile && (
          <Button className="w-full sm:w-fit" onClick={() => lesson.downloadFile && downloadText(lesson.downloadFile.filename, lesson.downloadFile.content, lesson.downloadFile.mime)}>
            <Download className="h-5 w-5 shrink-0" aria-hidden="true" /> {lesson.downloadFile.label}
          </Button>
        )}
        {lesson.table && <DataTable caption={lesson.title} headers={lesson.table.headers} rows={lesson.table.rows} />}
        {lesson.checklist && <Checklist title="Tiêu chí tự kiểm" items={lesson.checklist} checked={checked} onToggle={(id) => update(answers, toggle(checked, id))} />}
        <div className="grid gap-4">
          <p className="font-semibold text-ink">Kiểm tra hiểu bài: {correct}/{lesson.questions.length} câu đúng</p>
          {lesson.questions.map((q, qi) => {
            const chosen = q.options.find((o) => o.id === answers[q.id]);
            return (
              <fieldset key={q.id} className="grid gap-2 rounded-[14px] border border-rule p-4">
                <legend className="px-1 font-semibold text-ink">Câu {qi + 1}: <RichText text={q.question} /></legend>
                {stableShuffle(`${lesson.id}:${q.id}`, q.options).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={answers[q.id] === o.id}
                    onClick={() => update({ ...answers, [q.id]: o.id }, checked)}
                    className={`min-h-12 rounded-[12px] border-2 p-3 text-left text-base text-ink transition-colors ${answers[q.id] === o.id ? 'border-accent bg-accent-soft' : 'border-control hover:border-accent'}`}
                  >
                    <RichText text={o.label} />
                  </button>
                ))}
                <div role="status" aria-live="polite">{chosen && <Feedback ok={chosen.correct}><RichText text={chosen.feedback} /></Feedback>}</div>
              </fieldset>
            );
          })}
        </div>
        {lesson.externalLinks && lesson.externalLinks.length > 0 && (
          <ul className="grid gap-2">
            {lesson.externalLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold text-accent-ink underline underline-offset-4">
                  {l.label.replace(/\s*↗$/, '')} <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="sr-only">(mở tab mới)</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <HintDrawer hints={lesson.hints} />
      {(done || completed) && <Completion lesson={lesson} summary={`${correct}/${lesson.questions.length} câu đúng`} />}
    </>
  );
};
