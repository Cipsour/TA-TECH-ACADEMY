import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ExerciseRecord, ProgressState } from '../data/ai/types';
import { browserStore, EMPTY_PROGRESS, PROGRESS_KEY, recordExercise, setRead } from '../lib/aiProgress';

export interface AiProgressApi {
  progress: ProgressState;
  /** false khi trình duyệt không lưu được: vẫn làm bài bình thường trong phiên */
  persisted: boolean;
  saveExercise: (lessonId: string, exerciseId: string, rec: ExerciseRecord) => void;
  markRead: (lessonId: string, read: boolean) => void;
}

export function useAiProgress(validLessonIds: ReadonlySet<string>): AiProgressApi {
  const store = useMemo(() => browserStore(), []);
  const [progress, setProgress] = useState<ProgressState>(EMPTY_PROGRESS);
  const [persisted, setPersisted] = useState(true);
  const ids = useRef(validLessonIds);
  const latest = useRef<ProgressState>(EMPTY_PROGRESS);

  useEffect(() => {
    const sync = () => {
      latest.current = store.load(ids.current);
      setProgress(latest.current);
    };
    sync();
    const onStorage = (e: StorageEvent) => {
      if (e.key === PROGRESS_KEY) sync();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [store]);

  const commit = useCallback(
    (update: (s: ProgressState) => ProgressState) => {
      const next = update(latest.current);
      latest.current = next;
      setProgress(next);
      setPersisted(store.save(next));
    },
    [store],
  );

  const saveExercise = useCallback(
    (lessonId: string, exerciseId: string, rec: ExerciseRecord) => commit((s) => recordExercise(s, lessonId, exerciseId, rec, Date.now())),
    [commit],
  );
  const markRead = useCallback((lessonId: string, read: boolean) => commit((s) => setRead(s, lessonId, read, Date.now())), [commit]);

  return { progress, persisted, saveExercise, markRead };
}
