import React, { useEffect, useRef } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import type { InteractiveLesson } from '../../content/practice/lessons';
import { practiceLessonById } from '../../lib/practice';
import { trackTrial } from '../../lib/trialAnalytics';
import { usePracticeProgress } from '../../lib/practiceProgress';
import { PATHS } from '../../lib/router';
import { usePage } from '../learn/head';
import { practiceLessonMeta } from '../learn/meta';
import { NotFoundPage } from '../learn/NotFoundPage';
import { Breadcrumb, Container, PageTitle } from '../learn/PageParts';
import { buttonClass } from '../ui/Button';
import { Link } from '../ui/Link';
import { LaneGamePlayer } from './GamePlayers';
import { BinarySearchPlayer, GraphPathPlayer, SubtaskPlayer } from './HsgPlayers';
import { MosExcelPlayer, PracticeQuizPlayer } from './MosPlayers';
import { PythonPlayer } from './PythonPlayer';

const Player: React.FC<{ lesson: InteractiveLesson; completed: boolean; onComplete: () => void }> = ({ lesson, completed, onComplete }) => {
  switch (lesson.kind) {
    case 'python': return <PythonPlayer lesson={lesson} completed={completed} onComplete={onComplete} />;
    case 'graph-path': return <GraphPathPlayer lesson={lesson} completed={completed} onComplete={onComplete} />;
    case 'binary-search': return <BinarySearchPlayer lesson={lesson} completed={completed} onComplete={onComplete} />;
    case 'subtask': return <SubtaskPlayer lesson={lesson} completed={completed} onComplete={onComplete} />;
    case 'mos-excel': return <MosExcelPlayer lesson={lesson} completed={completed} onComplete={onComplete} />;
    case 'practice-quiz': return <PracticeQuizPlayer lesson={lesson} completed={completed} onComplete={onComplete} />;
    case 'lane-game': return <LaneGamePlayer lesson={lesson} completed={completed} onComplete={onComplete} />;
  }
};

const Lesson: React.FC<{ lesson: InteractiveLesson }> = ({ lesson }) => {
  usePage(practiceLessonMeta(lesson));
  const { done, saved, complete } = usePracticeProgress();
  const finished = done.includes(lesson.id);
  const started = useRef(false);
  useEffect(() => trackTrial(lesson.id, 'open'), [lesson.id]);
  const markStarted = () => {
    if (started.current) return;
    started.current = true;
    trackTrial(lesson.id, 'run');
  };
  return (
    <Container className="pt-6 pb-16 sm:pb-24">
      <Breadcrumb items={[{ label: 'Học thử', href: PATHS.practice }, { label: lesson.shortTitle }]} />
      <article className="mt-6 grid max-w-[820px] grid-cols-1 gap-6 text-lg leading-relaxed text-ink-soft sm:mt-10">
        <PageTitle eyebrow={`${lesson.clusterStep} · ${lesson.time}`} title={lesson.title} intro={lesson.goal} />
        {finished && (
          <p className="flex items-center gap-2 font-semibold text-success">
            <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" /> {saved ? 'Em đã hoàn thành bài này.' : 'Đã hoàn thành. Trình duyệt không cho lưu tiến độ.'}
          </p>
        )}
        <div className="contents" onPointerDownCapture={markStarted} onKeyDownCapture={markStarted}>
          <Player
            lesson={lesson}
            completed={finished}
            onComplete={() => {
              trackTrial(lesson.id, 'complete');
              complete(lesson.id);
            }}
          />
        </div>
        <Link href={PATHS.practice} className={`${buttonClass('outline')} w-fit`}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" /> Tất cả bài học thử
        </Link>
      </article>
    </Container>
  );
};

export const PracticeLessonPage: React.FC<{ slug: string }> = ({ slug }) => {
  const lesson = practiceLessonById(slug);
  return lesson ? <Lesson key={lesson.id} lesson={lesson} /> : <NotFoundPage />;
};
