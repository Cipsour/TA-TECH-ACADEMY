import React from 'react';
import { LmsGate, useLms, useLoad, usePlace } from './context';
import { Shell, Tabs } from './parts';
import { PasswordForm } from './PasswordForm';
import { GradingQueue } from './staff/GradingQueue';
import { StaffClass } from './staff/StaffClass';
import { StaffOpenings } from './staff/StaffOpenings';
import { StaffClasses } from './staff/StaffClasses';
import { StaffStudents } from './staff/StaffStudents';
import { TrialStats } from './staff/TrialStats';

/** Khu thầy: ?muc=lop|lop-mo|hoc-vien|hoc-thu|mat-khau (mặc định: cần chấm), ?muc=lop&lop=<id>&tab=<khối> */
const StaffArea: React.FC = () => {
  const { api, user } = useLms();
  const isAdmin = user.role === 'ADMIN'; // danh sách giữ chỗ có số điện thoại khách, giáo viên không xem
  const place = usePlace();
  const queue = useLoad('queue', api.pendingSubmissions);
  const wanted = place.get('muc');
  const section = ['lop', ...(isAdmin ? ['lop-mo'] : []), 'hoc-vien', 'hoc-thu', 'mat-khau'].includes(wanted) ? wanted : '';
  const classId = place.get('lop');

  return (
    <Shell>
      <Tabs
        label="Quản lý lớp học"
        items={[
          { id: '', label: 'Cần chấm', count: queue.data?.length },
          { id: 'lop', label: 'Lớp học' },
          ...(isAdmin ? [{ id: 'lop-mo', label: 'Lớp mở' }] : []),
          { id: 'hoc-vien', label: 'Học viên' },
          { id: 'hoc-thu', label: 'Học thử' },
          { id: 'mat-khau', label: 'Đổi mật khẩu' },
        ]}
        current={section}
        onSelect={(muc) => {
          if (!muc) queue.reload();
          place.go({ muc });
        }}
      />
      {section === '' && <GradingQueue queue={queue} />}
      {section === 'lop' && (classId ? <StaffClass key={classId} classId={classId} onGraded={queue.reload} /> : <StaffClasses />)}
      {section === 'lop-mo' && <StaffOpenings />}
      {section === 'hoc-vien' && <StaffStudents />}
      {section === 'hoc-thu' && <TrialStats />}
      {section === 'mat-khau' && <PasswordForm />}
    </Shell>
  );
};

export const StaffLms: React.FC = () => (
  <LmsGate area="staff">
    <StaffArea />
  </LmsGate>
);
