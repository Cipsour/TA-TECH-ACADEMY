import React from 'react';
import { useScrollDepth } from '../hooks/useScrollDepth';
import { useSeo } from '../hooks/useSeo';
import { getPageMeta } from '../lib/seo';
import { FloatingZalo } from '../components/FloatingZalo';
import { PageShell } from '../components/layout/PageShell';
import { BridgeTable } from '../components/course/BridgeTable';
import { CourseHero } from '../components/course/CourseHero';
import { CtaBand } from '../components/course/CtaBand';
import { FaqList } from '../components/course/FaqList';
import { FeaturedCaseStudy } from '../components/course/FeaturedCaseStudy';
import { MethodGrid } from '../components/course/MethodGrid';
import { OutcomeList } from '../components/course/OutcomeList';
import { PhaseTimeline } from '../components/course/PhaseTimeline';
import { QuickAnswers } from '../components/course/QuickAnswers';
import { ToolStack } from '../components/course/ToolStack';

const META = getPageMeta('game-course');

export const GameCoursePage: React.FC = () => {
  useSeo(META);
  useScrollDepth('game-course');
  return (
    <PageShell>
      <CourseHero />
      <QuickAnswers />
      <OutcomeList />
      <PhaseTimeline />
      <MethodGrid />
      <BridgeTable />
      <ToolStack />
      <FeaturedCaseStudy />
      <FaqList />
      <CtaBand />
      <FloatingZalo hidden={false} location="sticky" />
    </PageShell>
  );
};
