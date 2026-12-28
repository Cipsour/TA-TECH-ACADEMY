/** Bài Học cùng AI đã hoàn thành, lưu trên trình duyệt (không cần tài khoản). */
import { useCallback, useEffect, useState } from 'react';
import { library } from '../content/ai/library';

const KEY = 'ta_ai_completed_v1';

export function readAiLibraryProgress(): number[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? library.map((l) => l.id).filter((id) => saved.includes(id)) : [];
  } catch {
    return [];
  }
}

/** `saved` = false khi trình duyệt chặn lưu (chế độ riêng tư): tiến độ chỉ giữ tới khi đóng trang. */
export function useAiLibraryProgress(): { done: readonly number[]; saved: boolean; complete: (id: number) => void } {
  const [done, setDone] = useState<number[]>([]);
  const [saved, setSaved] = useState(true);
  useEffect(() => {
    const refresh = () => setDone(readAiLibraryProgress());
    refresh();
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, []);
  const complete = useCallback((id: number) => {
    const next = [...new Set([...readAiLibraryProgress(), id])];
    setDone((prev) => [...new Set([...prev, ...next])]);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      setSaved(false);
    }
  }, []);
  return { done, saved, complete };
}
