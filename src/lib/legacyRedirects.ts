/**
 * Đường dẫn của bản cũ (nhánh vps-live, kiến trúc Codex) → trang tương ứng trên v2.
 * Máy chủ trả 301 để link đã chia sẻ qua Zalo/Facebook và kết quả Google không thành 404.
 */
import { practiceLessonById } from './practice';
import { PATHS } from './router';

const MAP: Record<string, string> = {
  admin: PATHS.staff,
  lms: PATHS.student,
  'kham-pha': PATHS.practice,
  'test-dau-vao': '/?test=trang_cu',
  'luyen-thi': PATHS.track('hsg-tin-hoc'),
  'lop-dang-mo': '/#lich-khai-giang',
  courses: PATHS.tracks,
  'huong-nghiep': PATHS.tracks,
  roadmap: PATHS.tracks,
  workflow: PATHS.learnOnline,
  about: '/#ve-thay',
  faq: '/#hoi-dap',
  projects: '/#khoa-hoc',
  'ai-center': PATHS.aiLibrary,
  'khoa-hoc': PATHS.tracks,
};

/** Trả đích 301, hoặc null nếu không phải đường dẫn cũ. `/khoa-hoc/lap-trinh-game-2d` vẫn là trang thật. */
export function legacyRedirect(pathname: string, search = ''): string | null {
  const parts = pathname.split('/').filter(Boolean);
  const head = parts[0];
  if (!head || parts.length > 1 || !Object.prototype.hasOwnProperty.call(MAP, head)) return null;
  if (head === 'kham-pha') {
    const tryId = new URLSearchParams(search).get('try') ?? '';
    if (practiceLessonById(tryId)) return PATHS.practiceLesson(tryId);
  }
  return MAP[head] ?? null;
}
