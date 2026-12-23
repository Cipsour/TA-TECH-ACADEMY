import React from 'react';
import type { ClassDetail, Submission } from '../../../lib/lms/contract';
import { findSubmission, formatDate, isoToVnLocal, workState } from '../../../lib/lms/logic';
import { Empty, StateBadge } from '../parts';

/** Học viên × bài tập. Bảng tự cuộn ngang trong khung, cột tên đứng yên. */
export const GradeTable: React.FC<{ detail: ClassDetail; onOpen: (s: Submission) => void }> = ({ detail, onOpen }) => {
  if (detail.students.length === 0) return <Empty title="Lớp chưa có học viên">Thêm học viên ở mục "Thông tin lớp", hoặc tạo tài khoản mới ở mục "Học viên".</Empty>;
  if (detail.assignments.length === 0) return <Empty title="Chưa giao bài nào">Giao bài ở mục "Bài tập", kết quả của từng học viên sẽ hiện ở đây.</Empty>;
  const now = new Date();
  const assignments = [...detail.assignments].sort((a, b) => (a.sessionNumber ?? 999) - (b.sessionNumber ?? 999) || a.createdAt.localeCompare(b.createdAt));
  return (
    <div role="region" aria-label="Bảng điểm" tabIndex={0} className="overflow-x-auto rounded-[20px] border border-rule bg-card">
      <table className="w-max min-w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-rule align-bottom">
            <th scope="col" className="sticky left-0 z-10 w-32 min-w-32 border-r border-rule bg-card p-3 sm:min-w-52">Học viên</th>
            {assignments.map((a) => (
              <th key={a.id} scope="col" className="w-52 min-w-44 max-w-60 p-3 font-semibold leading-snug">
                {a.title}
                <span className="meta block">{a.dueAt ? `Hạn ${formatDate(isoToVnLocal(a.dueAt))}` : 'Không hạn'}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {detail.students.map((s) => (
            <tr key={s.id} className="border-b border-rule last:border-b-0">
              <th scope="row" className="sticky left-0 z-10 border-r border-rule bg-card p-3 font-semibold break-words">{s.name}</th>
              {assignments.map((a) => {
                const submission = findSubmission(detail.submissions, a.id, s.id);
                const badge = <StateBadge state={workState(a, submission, now)} score={submission?.score} maxScore={a.maxScore} />;
                return (
                  <td key={a.id} className="p-1.5">
                    {submission ? (
                      <button type="button" onClick={() => onOpen(submission)} aria-label={`Mở bài của ${s.name}: ${a.title}`} aria-describedby={`${submission.id}-state`} className="min-h-11 cursor-pointer rounded-[10px] px-1.5 hover:bg-accent-soft">
                        <span id={`${submission.id}-state`}>{badge}</span>
                      </button>
                    ) : <span className="inline-block px-1.5 py-2">{badge}</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
