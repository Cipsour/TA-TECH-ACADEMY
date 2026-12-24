/** Bài học thử (/hoc-thu) đã hoàn thành, lưu trên trình duyệt, không cần tài khoản. */
import { useCallback, useEffect, useState } from 'react';
import { INTERACTIVE_LESSONS } from '../content/practice/lessons';

const KEY = 'ta_practice_done_v1';

/** Chỉ giữ id bài có thật, bỏ trùng; dữ liệu hỏng thì coi như chưa làm bài nào. */
export function parsePracticeProgress(raw: string | null): string[] {
  try {
    const saved: unknown = JSON.parse(raw ?? '[]');
    if (!Array.isArray(saved)) return [];
    return [...new Set(saved.filter((id): id is string => typeof id === 'string' && id in INTERACTIVE_LESSONS))];
  } catch {
    return [];
  }
}

function read(): string[] {
  try {
    return parsePracticeProgress(localStorage.getItem(KEY));
  } catch {
    return [];
  }
}

/** `saved` = false khi trình duyệt chặn lưu: tiến độ chỉ giữ tới khi đóng trang. */
export function usePracticeProgress(): { done: readonly string[]; saved: boolean; complete: (id: string) => void } {
  const [done, setDone] = useState<string[]>([]);
  const [saved, setSaved] = useState(true);
  useEffect(() => {
    const refresh = () => setDone(read());
    refresh();
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, []);
  const complete = useCallback((id: string) => {
    const next = [...new Set([...read(), id])];
    setDone((prev) => [...new Set([...prev, ...next])]);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      setSaved(false);
    }
  }, []);
  return { done, saved, complete };
}
