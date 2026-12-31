import React from 'react';
import { MessageCircle } from 'lucide-react';
import { nextIntake, formatShortDate, type CourseId } from '../../data/offerings';
import { COURSES_DATA } from '../../data/coursesData';
import { useOffering } from '../../lib/openings';
import { useSiteActions } from '../../context/SiteActions';
import { Modal } from '../ui/Modal';
import { buttonClass } from '../ui/Button';
import { FeeBlock } from '../FeeBlock';
import { SeatsLeft, holdLabel } from '../SeatsLeft';

export const CourseDetailDialog: React.FC<{ courseId: CourseId }> = ({ courseId }) => {
  const { closeDialog, holdSeat, openLeadForm } = useSiteActions();
  const offering = useOffering(courseId);
  const course = COURSES_DATA.find((c) => c.id === courseId);
  if (!offering || !course) return null;
  const intake = nextIntake(offering);

  return (
    <Modal open onClose={closeDialog} title={course.title} size="lg">
      <div className="space-y-5">
        <p className="text-ink-soft text-lg">{course.description}</p>
        {intake && (
          <p className="rounded-2xl bg-brand-50 p-4 text-ink">
            Khai giảng <strong>{formatShortDate(intake.startDate)}</strong> · {intake.schedule}
            {intake.note ? ` · ${intake.note}` : ''}
            <SeatsLeft intake={intake} />
          </p>
        )}
        <FeeBlock offering={offering} />

        <div>
          <h3 className="text-lg font-extrabold mb-3">Nội dung chương trình</h3>
          <ol className="space-y-3">
            {course.modules.map((m) => (
              <li key={m.id} className="rounded-2xl border border-line p-4">
                <p className="font-bold text-ink">{m.title}</p>
                <ul className="mt-2 space-y-1 text-ink-soft">
                  {m.lessons.map((l) => (
                    <li key={l.id}>• {l.title}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>

        <div className="sticky bottom-0 -mx-5 sm:-mx-7 px-5 sm:px-7 pt-3 pb-1 bg-card border-t border-line grid gap-2 sm:grid-cols-2">
          <button type="button" onClick={() => holdSeat(courseId)} className={buttonClass('zalo', 'md', true)}>
            <MessageCircle className="w-5 h-5" /> {holdLabel(intake)}
          </button>
          <button type="button" onClick={() => openLeadForm('course_detail', offering.shortName)} className={buttonClass('outline', 'md', true)}>
            Để lại SĐT, thầy gọi lại
          </button>
        </div>
      </div>
    </Modal>
  );
};
