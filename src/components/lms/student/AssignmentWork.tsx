import React, { useState } from 'react';
import type { Assignment, ClassDetail, Submission } from '../../../lib/lms/contract';
import { canSubmit, describeDue, findSubmission, formatDateTime, formatScore, workState } from '../../../lib/lms/logic';
import { Button } from '../../ui/Button';
import { useLms, usePlace } from '../context';
import { BackButton, H2, LiveMessage, Md, Notice, PageTitle, Panel, StateBadge } from '../parts';
import { SubmissionView } from '../SubmissionView';
import { SubmitForm } from './SubmitForm';

const Feedback: React.FC<{ submission: Submission; maxScore: number }> = ({ submission: s, maxScore }) => (
  <Panel className={s.status === 'returned' ? 'border-2 !border-warn' : ''}>
    <H2>{s.status === 'returned' ? 'Thầy yêu cầu làm lại' : 'Kết quả'}</H2>
    {s.score !== null && (
      <p className="mt-2 font-display text-4xl font-semibold text-accent-ink">{formatScore(s.score)}<span className="text-xl text-ink-muted">/{formatScore(maxScore)} điểm</span></p>
    )}
    {s.feedback ? <div className="mt-3"><Md>{s.feedback}</Md></div> : <p className="mt-2 text-ink-muted">Thầy không ghi nhận xét.</p>}
  </Panel>
);

/** Khung làm một bài: đề, kết quả, bài đã nộp, form nộp. */
export const AssignmentWork: React.FC<{ detail: ClassDetail; assignment: Assignment; onSubmitted: () => void }> = ({ detail, assignment: a, onSubmitted }) => {
  const { user } = useLms();
  const place = usePlace();
  // Bài vừa nộp được hiện ngay, không chờ tải lại tổng quan
  const [justSent, setJustSent] = useState<Submission>();
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');

  const fromServer = findSubmission(detail.submissions, a.id, user.id);
  const submission = justSent && (!fromServer || fromServer.submittedAt < justSent.submittedAt) ? justSent : fromServer;
  const state = workState(a, submission, new Date());
  const due = describeDue(a.dueAt, new Date());
  const waiting = submission?.status === 'submitted';
  const closed = detail.class.status === 'archived';
  const showForm = !closed && canSubmit(submission) && (!waiting || editing);

  const sent = (s: Submission) => {
    setJustSent(s);
    setEditing(false);
    setMessage(`Đã nộp bài lúc ${formatDateTime(s.submittedAt)}. Thầy chấm xong, điểm và nhận xét sẽ hiện ở trang này.`);
    onSubmitted();
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="mx-auto max-w-3xl">
      <BackButton onClick={() => place.go({ lop: detail.class.id, muc: 'bai-tap' })}>Bài tập lớp {detail.class.name}</BackButton>
      <PageTitle>{a.title}</PageTitle>
      <p className="mb-6 mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <StateBadge state={state} score={submission?.score} maxScore={a.maxScore} />
        <span className="meta">{a.dueAt ? `Hạn ${formatDateTime(a.dueAt)} (giờ Việt Nam)${state === 'todo' ? ` · ${due.label}` : ''}` : due.label} · Thang điểm {formatScore(a.maxScore)}</span>
      </p>
      <LiveMessage message={message} />
      <div className="space-y-6">
        {submission && submission.status !== 'submitted' && <Feedback submission={submission} maxScore={a.maxScore} />}
        <Panel>
          <H2>Đề bài</H2>
          <div className="mt-3"><Md>{a.instructions}</Md></div>
        </Panel>
        {submission && (
          <Panel>
            <div className="mb-3"><H2>Bài bạn đã nộp</H2></div>
            <SubmissionView submission={submission} />
            {waiting && submission.feedback && (
              <div className="mt-5">
                <h3 className="font-semibold">Nhận xét của thầy lần trước</h3>
                <div className="mt-1"><Md>{submission.feedback}</Md></div>
              </div>
            )}
            {waiting && !editing && !closed && (
              <div className="mt-5 border-t border-rule pt-5">
                <p className="mb-3 text-ink-muted">Thầy chưa chấm nên bạn vẫn sửa được.</p>
                <Button variant="outline" onClick={() => setEditing(true)}>Sửa và nộp lại</Button>
              </div>
            )}
          </Panel>
        )}
        {showForm && (
          <Panel>
            <div className="mb-4"><H2>{submission ? 'Nộp lại' : 'Bài làm của bạn'}</H2></div>
            {state === 'overdue' && <div className="mb-4"><Notice tone="info">Bài đã quá hạn. Bạn vẫn nộp được, thầy sẽ thấy là nộp trễ.</Notice></div>}
            <SubmitForm key={submission?.id ?? 'new'} assignment={a} previous={submission} onSent={sent} onCancel={editing ? () => setEditing(false) : undefined} />
          </Panel>
        )}
        {closed && <p className="text-ink-muted">Lớp đã kết thúc nên không nhận bài nộp nữa. Bạn vẫn xem lại được đề và bài đã làm.</p>}
        {!closed && submission?.status === 'graded' && <p className="text-ink-muted">Bài đã chấm xong nên không nộp lại được. Có chỗ chưa hiểu, bạn hỏi thầy trong buổi học hoặc qua Zalo.</p>}
      </div>
    </div>
  );
};
