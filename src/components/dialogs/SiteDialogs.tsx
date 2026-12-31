import React from 'react';
import { useSiteActions } from '../../context/SiteActions';
import { PlacementTest } from '../PlacementTest';
import { CourseDetailDialog } from './CourseDetailDialog';
import { HoldSeatDialog } from './HoldSeatDialog';
import { LeadFormDialog } from './LeadFormDialog';

/** Nơi duy nhất render hộp thoại của trang công khai. */
export const SiteDialogs: React.FC = () => {
  const { dialog, closeDialog, openLeadForm } = useSiteActions();
  switch (dialog.kind) {
    case 'test':
      return <PlacementTest source={dialog.source} onClose={closeDialog} onRequestCallback={(c) => openLeadForm('test_result', c)} />;
    case 'lead':
      return <LeadFormDialog key={`${dialog.source}-${dialog.course ?? ''}`} source={dialog.source} course={dialog.course} />;
    case 'course':
      return <CourseDetailDialog courseId={dialog.courseId} />;
    case 'hold':
      return <HoldSeatDialog key={dialog.courseId} courseId={dialog.courseId} intakeId={dialog.intakeId} />;
    default:
      return null;
  }
};
