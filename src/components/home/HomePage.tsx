import React, { useEffect, useRef, useState } from 'react';
import { usePage } from '../learn/head';
import { HOME_META } from '../learn/meta';
import { StudentProjects } from '../StudentProjects';
import { AiGuidesSection } from './AiGuidesSection';
import { CoursesSection } from './CoursesSection';
import { FaqSection } from './FaqSection';
import { FinalCta } from './FinalCta';
import { HeroSection } from './HeroSection';
import { HowItWorks } from './HowItWorks';
import { ScheduleSection } from './ScheduleSection';
import { TeacherSection } from './TeacherSection';
import { ThcsRoadmap } from './ThcsRoadmap';

/** Khối lộ trình/tài liệu kéo theo toàn bộ nội dung lộ trình, nên chỉ nạp khi người xem cuộn gần tới. */
const LazyTeaser: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [Teaser, setTeaser] = useState<React.FC | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      import('../learn/LearnTeaser').then(
        (m) => alive && setTeaser(() => m.LearnTeaser),
        () => undefined, // khối phụ: tải lỗi thì bỏ qua
      );
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      void load();
      return () => {
        alive = false;
      };
    }
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      void load();
    }, { rootMargin: '800px 0px' });
    io.observe(el);
    return () => {
      alive = false;
      io.disconnect();
    };
  }, []);

  return <div ref={ref}>{Teaser && <Teaser />}</div>;
};

/** `teaser`: máy chủ đưa sẵn khối đã dựng để HTML tĩnh có đủ link. */
export const HomePage: React.FC<{ teaser?: React.ReactNode }> = ({ teaser }) => {
  usePage(HOME_META);
  return (
    <>
      <HeroSection />
      <CoursesSection />
      <ScheduleSection />
      <HowItWorks />
      <ThcsRoadmap />
      {teaser ?? <LazyTeaser />}
      <StudentProjects />
      <TeacherSection />
      <AiGuidesSection />
      <FaqSection />
      <FinalCta />
    </>
  );
};
