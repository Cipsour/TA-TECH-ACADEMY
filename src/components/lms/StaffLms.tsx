import React from 'react';
import { LmsGate, useLms, useLoad, usePlace } from './context';
import { Shell, Tabs } from './parts';
import { PasswordForm } from './PasswordForm';
import { GradingQueue } from './staff/GradingQueue';
import { StaffClass } from './staff/StaffClass';
import { StaffClasses } from './staff/StaffClasses';
import { StaffStudents } from './staff/StaffStudents';
import { TrialStats } from './staff/TrialStats';

/** Khu thầy: ?muc=lop|hoc-vien|hoc-thu|mat-khau (mặc định: cần chấm), ?muc=lop&lop=<id>&tab=<khối> */
const StaffArea: React.FC = () => {
  const { api } = useLms();
  const place = usePlace();
  const queue = useLoad('queue', api.pendingSubmissions);
  const wanted = place.get('muc');
  const section = ['lop', 'hoc-vien', 'hoc-thu', 'mat-khau'].includes(wanted) ? wanted : '';
  const classId = place.get('lop');

  return (
    <Shell>
      <Tabs
        label="Quản lý lớp học"
        items={[
          { id: '', label: 'Cần chấm', count: queue.data?.length },
          { id: 'lop', label: 'Lớp học' },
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
