import { AI_PATH, lessonPath, library } from './data/aiLibrary';
import { aiCareers } from './data/articles';

// Nguồn sự thật duy nhất cho tiêu đề/description của từng route.
// Dùng ở cả client (document.title) và server (thẻ meta khi trả index.html).

export interface PageMeta {
  /** Tiêu đề hiển thị trên tab và thẻ <title>. */
  title: string;
  /** Mô tả 140–165 ký tự cho <meta name="description"> và OG. */
  description: string;
  /** Không cho công cụ tìm kiếm lập chỉ mục (trang riêng tư). */
  noindex?: boolean;
  /** Độ ưu tiên trong sitemap, 0–1. */
  priority?: number;
}

const PORTAL: PageMeta = {
  title: 'Cổng học viên',
  description: 'Đăng nhập cổng học viên TA Tech Academy để xem lớp, bài tập và tiến độ học.',
  noindex: true,
};

const ADMIN: PageMeta = {
  title: 'Quản trị tuyển sinh',
  description: 'Khu vực điều hành lớp học và tuyển sinh dành cho giáo viên TA Tech Academy.',
  noindex: true,
};

export const PAGES: Record<string, PageMeta> = {
  home: {
    title: 'TA Tech Academy – Học Tin học, Lập trình & AI cùng Thầy Nguyễn Tuấn Anh',
    description:
      'Học viện TA Tech Academy đào tạo Tin học, Lập trình Scratch/Python, luyện thi HSG & Olympic, chứng chỉ IC3 Spark, MOS và AI cho học sinh từ lớp 6 đến đại học.',
    priority: 1,
  },
  'kham-pha': {
    title: 'Góc khám phá Tin học',
    description:
      'Thực hành lập trình, MOS, IC3 và khám phá 48 bài Học cùng AI miễn phí. Tự kiểm tra kiến thức ngay trên trình duyệt, không cần đăng nhập.',
    priority: 0.7,
  },
  [aiCareers.slug]: {
    title: aiCareers.title,
    description: aiCareers.description,
    priority: 0.7,
  },
  [AI_PATH]: {
    title: 'Học cùng AI miễn phí | TA Tech Academy',
    description: '48 bài tự học AI từ lớp 6 đến đại học. Thử đặt câu hỏi, kiểm tra nguồn, phân tích dữ liệu và làm dự án ngay trên trang, không cần tài khoản.',
    priority: 0.8,
  },
  ...Object.fromEntries(library.map(item => [lessonPath(item.id).slice(1), {
    title: item.title + ' | Học cùng AI',
    description: item.hook + ' Thử sức với câu hỏi, bài tập và lời giải thích miễn phí của TA Tech Academy.',
    priority: 0.6,
  }])),
  'test-dau-vao': {
    title: 'Kiểm tra năng lực đầu vào miễn phí',
    description:
      'Bài test đầu vào 4 phút, 12 câu (có thử thách Scratch, Python, robot) giúp xác định trình độ Tin học và gợi ý chương trình, ca học phù hợp cho học sinh.',
    priority: 0.9,
  },
  'huong-nghiep': {
    title: 'Hướng nghiệp ngành Công nghệ thông tin',
    description:
      'Định hướng nghề nghiệp ngành CNTT: kỹ sư phần mềm, AI, an toàn thông tin, dữ liệu — lộ trình học và kỹ năng cần chuẩn bị từ cấp 2, cấp 3.',
    priority: 0.8,
  },
  'luyen-thi': {
    title: 'Luyện thi Olympic & Học sinh giỏi Tin học',
    description:
      'Chương trình luyện thi Olympic và học sinh giỏi Tin học: thuật toán, cấu trúc dữ liệu, chiến lược làm bài và lịch học theo từng khối lớp.',
    priority: 0.9,
  },
  'lop-dang-mo': {
    title: 'Lớp đang mở – lịch học và học phí',
    description:
      'Danh sách lớp đang mở tại TA Tech Academy: chương trình, giáo viên, lịch khai giảng, học phí và số chỗ còn lại.',
    priority: 0.95,
  },
  courses: {
    title: 'Chương trình & Khoá học Tin học, Lập trình, AI',
    description:
      'Các khoá học tại TA Tech Academy: Scratch, Python, lập trình ứng dụng, luyện thi HSG, chứng chỉ quốc tế IC3 Spark và MOS, ứng dụng AI cho học sinh.',
    priority: 0.9,
  },
  workflow: {
    title: 'Quy trình đào tạo',
    description:
      'Quy trình học tập tại TA Tech Academy: kiểm tra đầu vào, xếp lớp, học theo dự án, đánh giá tiến độ và phản hồi cho phụ huynh.',
    priority: 0.6,
  },
  roadmap: {
    title: 'Lộ trình học từ lớp 6 đến đại học',
    description:
      'Lộ trình học Tin học theo từng năm: nền tảng tư duy, lập trình, thuật toán, dự án thực tế và định hướng thi đại học hoặc du học.',
    priority: 0.8,
  },
  about: {
    title: 'Giới thiệu học viện và Thầy Nguyễn Tuấn Anh',
    description:
      'Thông tin về TA Tech Academy, kinh nghiệm giảng dạy của Thầy Nguyễn Tuấn Anh và triết lý đào tạo Tin học gắn với thực hành.',
    priority: 0.6,
  },
  faq: {
    title: 'Câu hỏi thường gặp',
    description:
      'Giải đáp về học phí, lịch học, trình độ đầu vào, chứng chỉ quốc tế và cách theo dõi tiến độ học của học sinh tại TA Tech Academy.',
    priority: 0.7,
  },
  'ai-center': {
    title: 'Trợ lý AI và lớp học AI',
    description:
      'Trợ lý AI của TA Tech Academy tư vấn chương trình, lịch học và hướng dẫn học sinh làm quen với trí tuệ nhân tạo.',
    priority: 0.6,
  },
  projects: {
    title: 'Sản phẩm học viên',
    description:
      'Các dự án do học viên TA Tech Academy thực hiện: game, ứng dụng web, mô hình AI và sản phẩm STEM tiêu biểu.',
    priority: 0.7,
  },
  lms: PORTAL,
  'cong-hoc-vien': PORTAL,
  admin: ADMIN,
};

const FALLBACK: PageMeta = PAGES.home;

export function routeSlug(pathname: string) {
  const path = pathname.replace(/^\/|\/+$/g, '');
  if (path === aiCareers.slug) return path;
  if (path.startsWith(AI_PATH + '/') || path === AI_PATH) {
    return Object.hasOwn(PAGES, path) ? path : AI_PATH;
  }
  return pathname.split('/')[1] || 'home';
}

export function pageMeta(slug: string | undefined): PageMeta {
  if (!slug) return FALLBACK;
  return PAGES[slug] ?? FALLBACK;
}

/** Danh sách route công khai cho sitemap, theo thứ tự ưu tiên. */
export function indexableRoutes(): Array<{ path: string; meta: PageMeta }> {
  return Object.entries(PAGES)
    .filter(([, meta]) => !meta.noindex)
    .map(([slug, meta]) => ({ path: slug === 'home' ? '/' : '/' + slug, meta }))
    .sort((a, b) => (b.meta.priority ?? 0) - (a.meta.priority ?? 0));
}
