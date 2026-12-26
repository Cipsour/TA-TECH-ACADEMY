import React, { useState } from 'react';
import type { SubmissionWithContext } from '../../../lib/lms/contract';
import { formatDateTime } from '../../../lib/lms/logic';
import { Button } from '../../ui/Button';
import { useLms, useLoad, usePlace, type Loaded } from '../context';
import { BackButton, Badge, Empty, H2, LiveMessage, LoadError, Loading, Md, PageTitle, Panel } from '../parts';
import { SubmissionView } from '../SubmissionView';
import { GradeForm } from './GradeForm';

const Instructions: React.FC<{ classId: string; assignmentId: string }> = ({ classId, assignmentId }) => {
  const { api } = useLms();
  const { data, error, reload } = useLoad(`class:${classId}`, () => api.classDetail(classId));
  const assignment = data?.assignments.find((a) => a.id === assignmentId);
  return (
    <Panel>
      <details open>
        <summary className="min-h-11 cursor-pointer font-display text-xl font-semibold">Đề bài</summary>
        {error && <LoadError message={error} onRetry={reload} />}
        {!data && !error && <p className="text-ink-muted">Đang tải đề…</p>}
        {data && <Md>{assignment?.instructions ?? 'Không tìm thấy đề bài.'}</Md>}
      </details>
    </Panel>
  );
};

const QueueRow: React.FC<{ item: SubmissionWithContext; onOpen: () => void }> = ({ item: s, onOpen }) => (
  <li>
    <button type="button" onClick={onOpen} className="flex w-full cursor-pointer items-center gap-3 rounded-[14px] border border-rule bg-card p-4 text-left hover:border-accent">
      <span className="min-w-0 flex-1">
        <span className="block font-semibold break-words">{s.studentName}</span>
        <span className="block break-words">{s.assignmentTitle}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="meta">{formatDateTime(s.submittedAt)}</span>
          <span className="text-ink-muted break-words">{s.className}</span>
          {s.attempt > 1 && <Badge>Lần nộp {s.attempt}</Badge>}
          {s.isLate && <Badge tone="warn">Nộp trễ</Badge>}
        </span>
      </span>
      <span aria-hidden="true" className="text-xl text-accent-ink">→</span>
    </button>
  </li>
);

/** Màn đầu của thầy: bài nộp lâu nhất đứng trước, chấm xong tự sang bài kế tiếp. */
export const GradingQueue: React.FC<{ queue: Loaded<SubmissionWithContext[]> }> = ({ queue }) => {
  const place = usePlace();
  // Khóa theo lần nộp: học viên nộp lại sau khi bị trả thì bài hiện lại
  const [done, setDone] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const keyOf = (s: SubmissionWithContext) => `${s.id}:${s.attempt}`;

  const items = [...(queue.data ?? [])].filter((s) => !done.includes(keyOf(s))).sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
  const index = items.findIndex((s) => s.id === place.get('bai'));
  const current = index >= 0 ? items[index] : undefined;
  const next = current ? items[(index + 1) % items.length] : undefined;
  const hasNext = next !== undefined && next !== current;

  const open = (s: SubmissionWithContext | undefined) => place.go({ bai: s?.id ?? '' });

  if (!queue.data) return queue.error ? <LoadError message={queue.error} onRetry={queue.reload} /> : <Loading />;

  if (!current) {
    return (
      <div className="max-w-3xl">
        <PageTitle>Bài cần chấm</PageTitle>
        <div className="mt-5">
          <LiveMessage message={message} />
          {queue.error && <div className="mb-4"><LoadError message={queue.error} onRetry={queue.reload} /></div>}
          {items.length === 0 ? (
            <Empty title="Không còn bài nào chờ chấm">Khi học viên nộp bài, bài sẽ hiện ở đây. Xem lại bài đã chấm trong bảng điểm của từng lớp.</Empty>
          ) : (
            <ul className="space-y-3">{items.map((s) => <QueueRow key={s.id} item={s} onOpen={() => { setMessage(''); open(s); }} />)}</ul>
          )}
        </div>
      </div>
    );
  }

  const graded = (status: string) => {
    setMessage(`${status === 'returned' ? 'Đã trả bài để làm lại' : 'Đã chấm xong'}: ${current.studentName}, ${current.assignmentTitle}. ${hasNext ? `Còn ${items.length - 1} bài, đang mở bài kế tiếp.` : 'Đã hết bài chờ chấm.'}`);
    setDone((d) => [...d, keyOf(current)]);
    open(hasNext ? next : undefined);
    queue.reload();
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <BackButton onClick={() => { setMessage(''); open(undefined); }}>Danh sách cần chấm</BackButton>
        {hasNext && <Button variant="ghost" onClick={() => { setMessage(''); open(next); }}>Để sau, sang bài kế tiếp</Button>}
      </div>
      <LiveMessage message={message} />
      <PageTitle key={current.id} eyebrow={`Bài ${index + 1}/${items.length} · ${current.className}`}>{current.studentName}</PageTitle>
      <p className="mb-6 mt-1 text-lg text-ink-muted break-words">{current.assignmentTitle}</p>
      <div key={keyOf(current)} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="min-w-0 space-y-6">
          <Instructions classId={current.classId} assignmentId={current.assignmentId} />
          <Panel>
            <div className="mb-3"><H2>Bài nộp</H2></div>
            <SubmissionView submission={current} />
          </Panel>
          {current.feedback && (
            <Panel>
              <H2>Nhận xét lần trước</H2>
              <div className="mt-2"><Md>{current.feedback}</Md></div>
            </Panel>
          )}
        </div>
        <div className="min-w-0">
          <Panel className="lg:sticky lg:top-20">
            <div className="mb-4"><H2>Chấm bài</H2></div>
            <GradeForm submission={current} maxScore={current.maxScore} onGraded={(s) => graded(s.status)} />
          </Panel>
        </div>
      </div>
    </>
  );
};
