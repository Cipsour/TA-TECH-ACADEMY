import React from 'react';
import { useScrollDepth } from '../hooks/useScrollDepth';
import { useSeo } from '../hooks/useSeo';
import { getPageMeta } from '../lib/seo';
import { Reveal } from '../components/course/anim/Reveal';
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
import { DayCycleDemo } from '../components/course/demo/DayCycleDemo';
import { DialogueDemo } from '../components/course/demo/DialogueDemo';
import { GameLoopViz } from '../components/course/demo/GameLoopViz';
import { PipelineFlow } from '../components/course/demo/PipelineFlow';
import { StatBarsDemo } from '../components/course/demo/StatBarsDemo';
import { WalkDemo } from '../components/course/demo/WalkDemo';
import { Section } from '../components/ui/Section';

const META = getPageMeta('game-course');

export const GameCoursePage: React.FC = () => {
  useSeo(META);
  useScrollDepth('game-course');
  return (
    <div className="gc">
      <CourseHero />
      <QuickAnswers />
      <OutcomeList />

      <Section
        id="tu-but-chi"
        eyebrow="Từ tranh đến game"
        title="Tranh con vẽ đi qua 4 trạm để thành nhân vật chạy"
        highlight="4 trạm"
        intro="Đây là đường đi của mỗi nhân vật trong khóa. Trạm nào đang sáng là trạm đang chạy."
      >
        <Reveal>
          <PipelineFlow />
        </Reveal>
      </Section>

      <PhaseTimeline />

      <Section
        id="thu-ngay"
        eyebrow="Thử ngay trên trang này"
        title="Con điều khiển nhân vật bằng code như thế nào"
        highlight="bằng code"
        intro="Bấm phím mũi tên hoặc WASD, hoặc nút trên điện thoại. Đây là đúng việc con sẽ viết ở buổi 2 và buổi 3."
      >
        <Reveal>
          <h3 className="mb-4 font-display text-2xl font-semibold text-ink">1. Vòng lặp của mọi game</h3>
          <GameLoopViz />
        </Reveal>
        <Reveal delay={80} className="mt-16">
          <h3 className="mb-4 font-display text-2xl font-semibold text-ink">2. Đi bộ và va tường</h3>
          <WalkDemo />
        </Reveal>
      </Section>

      <Section
        id="xem-trong-game"
        eyebrow="Mỗi chủ đề một minh họa"
        title="Hội thoại, chỉ số và ngày đêm: con thấy kết quả ngay"
        highlight="con thấy kết quả ngay"
        tone="sunken"
      >
        <Reveal>
          <h3 className="mb-4 font-display text-2xl font-semibold text-ink">Hội thoại (buổi 5–8)</h3>
          <DialogueDemo />
        </Reveal>
        <Reveal delay={60} className="mt-16">
          <h3 className="mb-4 font-display text-2xl font-semibold text-ink">Thanh chỉ số (buổi 9–10)</h3>
          <StatBarsDemo />
        </Reveal>
        <Reveal delay={60} className="mt-16">
          <h3 className="mb-4 font-display text-2xl font-semibold text-ink">Ngày và đêm (buổi 11–12)</h3>
          <DayCycleDemo />
        </Reveal>
      </Section>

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
