import React from 'react';
import { LmsGate, useLms, useLoad, usePlace } from './lms/context';
import { PasswordForm } from './lms/PasswordForm';
import { Empty, LoadError, Loading, Shell, Tabs } from './lms/parts';
import { AssignmentWork } from './lms/student/AssignmentWork';
import { ClassRoom } from './lms/student/ClassRoom';
import { StudentHome } from './lms/student/StudentHome';

/** Khu học viên. Vị trí nằm trên URL: ?lop=<lớp>&muc=<khối>&bai=<bài tập> hoặc ?muc=mat-khau */
const StudentArea: React.FC = () => {
  const { api, user } = useLms();
  const place = usePlace();
  const { data, error, reload } = useLoad('overview', api.overview);

  const classId = place.get('lop');
  const assignmentId = place.get('bai');
  const onPassword = !classId && place.get('muc') === 'mat-khau';
  const detail = data?.classes.find((c) => c.class.id === classId);
  const assignment = detail?.assignments.find((a) => a.id === assignmentId);

  let view: React.ReactNode;
  if (onPassword) view = <PasswordForm />;
  else if (!data) view = error ? null : <Loading />;
  else if (!classId) view = <StudentHome overview={data} />;
  else if (!detail) view = <Empty title="Không tìm thấy lớp này">Có thể thầy đã chuyển bạn sang lớp khác. Bấm "Tổng quan" để xem các lớp đang học.</Empty>;
  else if (!assignmentId) view = <ClassRoom detail={detail} />;
  else if (!assignment) view = <Empty title="Không tìm thấy bài tập này">Có thể thầy đã xóa bài. Bấm "Tổng quan" để xem các bài đang có.</Empty>;
  else view = <AssignmentWork key={assignment.id} detail={detail} assignment={assignment} onSubmitted={reload} />;

  return (
    <Shell>
      <Tabs
        label="Khu học viên"
        items={[{ id: '', label: 'Tổng quan' }, { id: 'mat-khau', label: 'Đổi mật khẩu' }]}
        current={onPassword ? 'mat-khau' : classId ? 'lop' : ''}
        onSelect={(muc) => place.go({ muc })}
      />
      {error && !onPassword && <div className="mb-5"><LoadError message={error} onRetry={reload} /></div>}
      <React.Fragment key={user.id}>{view}</React.Fragment>
    </Shell>
  );
};

export const LmsPortal: React.FC = () => (
  <LmsGate area="student">
    <StudentArea />
  </LmsGate>
);
