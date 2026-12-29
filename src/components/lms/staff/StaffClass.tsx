import React, { useState } from 'react';
import { getTrack } from '../../../content/learn';
import type { Submission } from '../../../lib/lms/contract';
import { safeUrl } from '../../../lib/lms/logic';
import { buttonClass } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import { useLms, useLoad, usePlace } from '../context';
import { BackButton, LiveMessage, LoadError, Loading, PageTitle, Panel, StateBadge, Tabs } from '../parts';
import { SubmissionView } from '../SubmissionView';
import { TrackRoadmap } from '../TrackRoadmap';
import { AssignmentsTab } from './AssignmentsTab';
import { CertificatesTab } from './CertificatesTab';
import { ClassForm } from './ClassForm';
import { GradeForm } from './GradeForm';
import { GradeTable } from './GradeTable';
import { SessionsTab } from './SessionsTab';

/** Một lớp: bảng điểm, nhật ký buổi học, bài tập, lộ trình, thông tin lớp. */
export const StaffClass: React.FC<{ classId: string; onGraded: () => void }> = ({ classId, onGraded }) => {
  const { api } = useLms();
  const place = usePlace();
  const { data: detail, error, reload } = useLoad(`class:${classId}`, () => api.classDetail(classId));
  const [message, setMessage] = useState('');
  const [viewing, setViewing] = useState<Submission>();

  const back = <BackButton onClick={() => place.go({ muc: 'lop' })}>Tất cả lớp</BackButton>;
  if (!detail) return <>{back}{error ? <LoadError message={error} onRetry={reload} /> : <Loading />}</>;

  const c = detail.class;
  const track = c.trackSlug ? getTrack(c.trackSlug) : undefined;
  const meet = safeUrl(c.meetUrl);
  const tabs = [
    { id: '', label: 'Bảng điểm' },
    { id: 'buoi-hoc', label: 'Buổi học', count: detail.sessions.length },
    { id: 'bai-tap', label: 'Bài tập', count: detail.assignments.length },
    ...(track ? [{ id: 'lo-trinh', label: 'Lộ trình' }] : []),
    { id: 'chung-nhan', label: 'Chứng nhận', count: detail.certificates.length },
    { id: 'thong-tin', label: 'Thông tin lớp' },
  ];
  const tab = tabs.some((t) => t.id === place.get('tab')) ? place.get('tab') : '';
  const saved = (text: string) => {
    setMessage(text);
    reload();
  };
  const viewingAssignment = detail.assignments.find((a) => a.id === viewing?.assignmentId);
  const viewingStudent = detail.students.find((s) => s.id === viewing?.studentId);

  return (
    <>
      {back}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <PageTitle eyebrow={c.status === 'archived' ? 'Đã kết thúc' : 'Đang học'}>{c.name}</PageTitle>
          <p className="mt-2 text-ink-muted">{c.schedule || 'Chưa ghi lịch học'} · {detail.students.length} học viên</p>
        </div>
        {meet && <a href={meet} target="_blank" rel="noopener noreferrer" className={buttonClass('outline')}>Mở Google Meet</a>}
      </div>
      <Tabs
        label="Nội dung lớp"
        items={tabs}
        current={tab}
        onSelect={(t) => {
          setMessage('');
          place.go({ muc: 'lop', lop: c.id, tab: t });
        }}
      />
      <LiveMessage message={message} />
      {error && <div className="mb-5"><LoadError message={error} onRetry={reload} /></div>}
      {tab === '' && <GradeTable detail={detail} onOpen={setViewing} />}
      {tab === 'buoi-hoc' && <SessionsTab detail={detail} track={track} onSaved={saved} />}
      {tab === 'bai-tap' && <AssignmentsTab detail={detail} track={track} onSaved={saved} />}
      {tab === 'lo-trinh' && track && <TrackRoadmap track={track} sessions={detail.sessions} />}
      {tab === 'chung-nhan' && <CertificatesTab detail={detail} onSaved={saved} />}
      {tab === 'thong-tin' && (
        <Panel className="max-w-2xl">
          <ClassForm initial={c} onSaved={() => saved('Đã lưu thông tin lớp.')} onCancel={() => place.go({ muc: 'lop', lop: c.id })} />
        </Panel>
      )}
      {viewing && viewingAssignment && (
        <Modal open size="lg" onClose={() => setViewing(undefined)} title={`${viewingStudent?.name ?? 'Học viên'}: ${viewingAssignment.title}`}>
          <div className="space-y-6">
            <StateBadge state={viewing.status} score={viewing.score} maxScore={viewingAssignment.maxScore} />
            <SubmissionView submission={viewing} />
            <div className="border-t border-rule pt-5">
              <GradeForm
                submission={viewing}
                maxScore={viewingAssignment.maxScore}
                onGraded={() => {
                  setViewing(undefined);
                  saved(`Đã lưu kết quả của ${viewingStudent?.name ?? 'học viên'}.`);
                  onGraded();
                }}
              />
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};
