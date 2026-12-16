import React from 'react';
import { useScrollDepth } from '../hooks/useScrollDepth';
import { useSeo } from '../hooks/useSeo';
import { getPageMeta } from '../lib/seo';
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
import { TrialShowcase } from '../components/course/TrialShowcase';

const META = getPageMeta('game-course');

export const GameCoursePage: React.FC = () => {
  useSeo(META);
  useScrollDepth('game-course');
  return (
    <div className="gc">
      <CourseHero />
      <QuickAnswers />
      <OutcomeList />
      <PhaseTimeline />
      <TrialShowcase />
      <MethodGrid />
      <BridgeTable />
      <ToolStack />
      <FeaturedCaseStudy />
      <FaqList />
      <CtaBand />
    </div>
  );
};
