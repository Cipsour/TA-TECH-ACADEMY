import React, { useState } from 'react';
import { createLmsApi, errorMessage } from '../../lib/lms/api';
import { parentLookupSchema, type ParentReport } from '../../lib/lms/contract';
import { formatDate, vnToday } from '../../lib/lms/logic';
import { usePage } from '../learn/head';
import { PARENT_META } from '../learn/meta';
import { Container, PageTitle } from '../learn/PageParts';
import { Button } from '../ui/Button';

const api = createLmsApi({ token: null, onExpired: () => undefined });

type ParentClass = ParentReport['classes'][number];
type Work = ParentClass['assignments'][number];

const ATTENDANCE = { present: 'Có mặt', late: 'Đi muộn', absent: 'Vắng' } as const;

export function workStatus(w: Work, now: Date): string {
  if (w.status === 'graded') return `${String(w.score ?? 0).replace('.', ',')}/${w.maxScore} điểm`;
  if (w.status === 'submitted') return 'Đã nộp, chờ thầy chấm';
  if (w.status === 'returned') return 'Thầy yêu cầu làm lại';
  return w.dueAt !== null && Date.parse(w.dueAt) < now.getTime() ? 'Chưa nộp, đã quá hạn' : 'Chưa nộp';
}

const Stat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded-[14px] bg-paper-sunken p-4"><dt className="text-ink-muted">{label}</dt><dd className="mt-1 text-2xl font-semibold text-ink">{value}</dd></div>
);

const ClassReport: React.FC<{ value: ParentClass }> = ({ value: c }) => {
  const now = new Date();
  const today = vnToday(now);
  const marked = c.sessions.filter((s) => s.attendance !== null);
  const attended = marked.filter((s) => s.attendance !== 'absent').length;
  const submitted = c.assignments.filter((a) => a.status === 'graded' || a.status === 'submitted').length;
  return (
    <section className="rounded-[20px] border border-rule bg-card p-5 sm:p-6">
      <h2 className="font-display text-2xl font-semibold text-ink break-words">{c.name}</h2>
      <p className="mt-1 text-ink-muted break-words">{[c.schedule, c.status === 'archived' ? 'Lớp đã kết thúc' : ''].filter(Boolean).join(' · ')}</p>
      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
        <Stat label="Buổi đã tham gia" value={marked.length > 0 ? `${attended}/${marked.length}` : 'Chưa điểm danh'} />
        <Stat label="Bài tập đã nộp" value={c.assignments.length > 0 ? `${submitted}/${c.assignments.length}` : 'Chưa giao bài'} />
      </dl>
      {c.assignments.length > 0 && (
        <>
          <h3 className="mt-7 text-xl font-semibold text-ink">Bài tập</h3>
          <ul className="mt-2 divide-y divide-rule">
            {c.assignments.map((a, i) => (
              <li key={i} className="py-4">
                <p className="font-semibold text-ink break-words">{a.title}</p>
                <p className="text-ink">{workStatus(a, now)}{a.isLate && ' · Nộp trễ'}</p>
                {a.dueAt && <p className="text-ink-muted">Hạn nộp: {formatDate(vnToday(new Date(a.dueAt)))}</p>}
                {a.feedback && a.status !== 'submitted' && <p className="mt-2 whitespace-pre-wrap break-words rounded-[14px] bg-paper-sunken p-3"><strong className="text-ink">Nhận xét của thầy:</strong> {a.feedback}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
      {c.sessions.length > 0 && (
        <>
          <h3 className="mt-7 text-xl font-semibold text-ink">Các buổi học</h3>
          <ul className="mt-2 divide-y divide-rule">
            {c.sessions.map((s, i) => (
              <li key={i} className="flex flex-wrap justify-between gap-x-6 py-3">
                <span className="min-w-0 break-words text-ink">Buổi {s.number}: {s.title}<span className="block text-ink-muted">{formatDate(s.date)}</span></span>
                <span className={s.attendance === 'absent' ? 'font-semibold text-danger' : 'text-ink'}>{s.attendance ? ATTENDANCE[s.attendance] : s.date > today ? 'Sắp học' : 'Chưa điểm danh'}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
};

/** Mã chỉ nằm trong bộ nhớ trang: không lưu, không đưa lên URL. */
export const ParentPage: React.FC = () => {
  usePage(PARENT_META);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState<ParentReport>();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parentLookupSchema.safeParse({ code });
    if (!parsed.success) {
      setError('Mã gồm 12 chữ và số, ví dụ k7mp-x3qa-9wte.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      setReport(await api.parentReport(parsed.data.code));
      setCode('');
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (report) {
    return (
      <Container className="pt-10 pb-16 sm:pb-24">
        <div role="status"><PageTitle title={`Kết quả học của ${report.studentName}`} /></div>
        <div className="mt-8 grid max-w-[760px] grid-cols-1 gap-6 text-lg text-ink-soft">
          {report.classes.map((c, i) => <ClassReport key={i} value={c} />)}
          {report.classes.length === 0 && <p>Học viên chưa được thêm vào lớp nào.</p>}
          <Button variant="outline" className="no-print sm:justify-self-start" onClick={() => setReport(undefined)}>Đóng kết quả</Button>
        </div>
      </Container>
    );
  }
  return (
    <Container className="pt-10 pb-16 sm:pb-24">
      <PageTitle title="Xem kết quả học của con" intro="Nhập mã thầy gửi qua Zalo để xem điểm danh, bài tập và nhận xét. Không cần tài khoản." />
      <form noValidate onSubmit={submit} className="mt-8 grid max-w-[420px] grid-cols-1 gap-4">
        <div>
          <label htmlFor="parent-code" className="mb-1.5 block text-lg font-semibold text-ink">Mã phụ huynh</label>
          <input
            id="parent-code" value={code} onChange={(e) => { setCode(e.target.value); setError(''); }} maxLength={60}
            autoComplete="off" autoCapitalize="none" spellCheck={false} aria-invalid={error ? true : undefined} aria-describedby={error ? 'parent-error' : undefined}
            placeholder="k7mp-x3qa-9wte"
            className="w-full min-h-14 rounded-[10px] border border-control bg-card px-4 font-mono text-xl text-ink placeholder:text-ink-muted aria-[invalid=true]:border-danger"
          />
          {error && <p id="parent-error" role="alert" className="mt-2 font-medium text-danger">{error}</p>}
        </div>
        <Button type="submit" size="lg" disabled={busy}>{busy ? 'Đang tìm…' : 'Xem kết quả'}</Button>
        <p className="text-ink-muted">Chưa có mã hoặc bị mất mã? Nhắn Zalo cho thầy để nhận mã mới.</p>
      </form>
    </Container>
  );
};
