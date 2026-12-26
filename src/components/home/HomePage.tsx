import React, { useEffect, useRef, useState } from 'react';
import { useSiteActions } from '../../context/SiteActions';
import { usePage } from '../learn/head';
import { HOME_META } from '../learn/meta';
import { StudentProjects } from '../StudentProjects';
import { AiGuidesSection } from './AiGuidesSection';
import { CoursesSection } from './CoursesSection';
import { FaqSection } from './FaqSection';
import { FinalCta } from './FinalCta';
import { HeroSection } from './HeroSection';
import { IntroVideoSection } from './IntroVideoSection';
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
/** Link "/?test=qr" (mã QR trên ảnh kết quả test) mở ngay bài test rồi bỏ tham số khỏi thanh địa chỉ. */
function useTestDeepLink(): void {
  const { startTest } = useSiteActions();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const source = params.get('test');
    if (source === null) return;
    startTest(/^[a-z0-9_-]{1,20}$/.test(source) ? `link_${source}` : 'link');
    params.delete('test');
    const rest = params.toString();
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${rest ? `?${rest}` : ''}${window.location.hash}`);
  }, [startTest]);
}

export const HomePage: React.FC<{ teaser?: React.ReactNode }> = ({ teaser }) => {
  usePage(HOME_META);
  useTestDeepLink();
  return (
    <>
      <HeroSection />
      <IntroVideoSection />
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
