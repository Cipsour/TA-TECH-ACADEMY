import type { TrackSession } from '../types';

/** Viết gọn một buổi học trong các lộ trình lập trình. */
export function buoi(
  n: number,
  title: string,
  objectives: string[],
  practice: string,
  homework: string,
  docSlugs?: string[],
): TrackSession {
  return { n, title, objectives, practice, homework, ...(docSlugs && { docSlugs }) };
}
