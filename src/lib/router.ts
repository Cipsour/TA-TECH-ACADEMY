/** Router tối giản dựa trên History API: đủ cho vài trang công khai, không thêm thư viện. */
import { useSyncExternalStore } from 'react';

export type Route =
  | { page: 'home' }
  | { page: 'tracks' }
  | { page: 'track'; slug: string }
  | { page: 'docs' }
  | { page: 'doc'; slug: string }
  | { page: 'learn-online' }
  | { page: 'careers' }
  | { page: 'ai-library' }
  | { page: 'ai-lesson'; slug: string }
  | { page: 'practice' }
  | { page: 'practice-lesson'; slug: string }
  | { page: 'game-course' }
  | { page: 'case-study' }
  | { page: 'parent' }
  | { page: 'reset-password' }
  | { page: 'privacy' }
  | { page: 'student' }
  | { page: 'staff' }
  | { page: 'not-found' };

/** 7 → 'bai-07' */
export const aiLessonSlug = (id: number) => `bai-${String(id).padStart(2, '0')}`;

export const PATHS = {
  home: '/',
  tracks: '/lo-trinh',
  track: (slug: string) => `/lo-trinh/${slug}`,
  docs: '/tai-lieu',
  doc: (slug: string) => `/tai-lieu/${slug}`,
  learnOnline: '/hoc-online',
  careers: '/huong-nghiep',
  aiLibrary: '/hoc-cung-ai',
  aiLesson: (id: number) => `/hoc-cung-ai/${aiLessonSlug(id)}`,
  practice: '/hoc-thu',
  practiceLesson: (id: string) => `/hoc-thu/${id}`,
  gameCourse: '/khoa-hoc/lap-trinh-game-2d',
  caseStudy: '/case-study/worse-and-worse',
  parent: '/phu-huynh',
  resetPassword: '/dat-lai-mat-khau',
  privacy: '/quyen-rieng-tu',
  student: '/hoc-vien',
  staff: '/quan-tri',
} as const;

export function parseRoute(pathname: string): Route {
  const parts = pathname.split('/').filter(Boolean);
  const [head, slug] = parts;
  if (parts.length === 0) return { page: 'home' };
  if (parts.length === 1) {
    if (head === 'lo-trinh') return { page: 'tracks' };
    if (head === 'tai-lieu') return { page: 'docs' };
    if (head === 'hoc-online') return { page: 'learn-online' };
    if (head === 'huong-nghiep') return { page: 'careers' };
    if (head === 'hoc-cung-ai') return { page: 'ai-library' };
    if (head === 'hoc-thu') return { page: 'practice' };
    if (head === 'phu-huynh') return { page: 'parent' };
    if (head === 'dat-lai-mat-khau') return { page: 'reset-password' };
    if (head === 'quyen-rieng-tu') return { page: 'privacy' };
    if (head === 'hoc-vien') return { page: 'student' };
    if (head === 'quan-tri') return { page: 'staff' };
  }
  if (parts.length === 2 && /^[a-z0-9-]{1,80}$/.test(slug)) {
    if (head === 'lo-trinh') return { page: 'track', slug };
    if (head === 'tai-lieu') return { page: 'doc', slug };
    if (head === 'hoc-cung-ai') return { page: 'ai-lesson', slug };
    if (head === 'hoc-thu') return { page: 'practice-lesson', slug };
    if (head === 'khoa-hoc' && slug === 'lap-trinh-game-2d') return { page: 'game-course' };
    if (head === 'case-study' && slug === 'worse-and-worse') return { page: 'case-study' };
  }
  return { page: 'not-found' };
}

const EVENT = 'ta:navigate';

/** `to` có thể kèm hash: "/#khoa-hoc" → về trang chủ rồi cuộn tới section. */
export function navigate(to: string, opts: { replace?: boolean } = {}): void {
  if (opts.replace) window.history.replaceState(null, '', to);
  else window.history.pushState(null, '', to);
  window.dispatchEvent(new Event(EVENT));
  const hash = to.split('#')[1];
  if (hash) window.setTimeout(() => document.getElementById(hash)?.scrollIntoView({ block: 'start', behavior: 'instant' }), 50);
  else window.scrollTo({ top: 0, behavior: 'instant' });
}

function subscribe(cb: () => void): () => void {
  window.addEventListener('popstate', cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener('popstate', cb);
    window.removeEventListener(EVENT, cb);
  };
}

export function usePathname(): string {
  return useSyncExternalStore(subscribe, () => window.location.pathname);
}

export function useRoute(): Route {
  return parseRoute(usePathname());
}
