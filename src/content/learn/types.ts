/** Kiểu dữ liệu chung cho LỘ TRÌNH và TÀI LIỆU MIỄN PHÍ công khai trên web. */
import type { CourseId } from '../../data/offerings';

export type TrackGroup = 'lap-trinh' | 'chung-chi' | 'ai' | 'quoc-te' | 'stem-game';

export const TRACK_GROUP_LABEL: Record<TrackGroup, string> = {
  'lap-trinh': 'Lập trình',
  'chung-chi': 'Tin học & chứng chỉ',
  ai: 'AI ứng dụng',
  'quoc-te': 'Chương trình quốc tế',
  'stem-game': 'STEM & làm game',
};

export interface TrackSession {
  /** Số thứ tự buổi, liên tục 1..totalSessions trong cả lộ trình */
  n: number;
  title: string;
  /** Học xong buổi này làm được gì (2–4 ý, bắt đầu bằng động từ) */
  objectives: string[];
  /** Việc làm ngay trong buổi */
  practice: string;
  /** Bài tập về nhà, đủ cụ thể để giao luôn trên LMS */
  homework: string;
  /** slug tài liệu miễn phí đi kèm (phải tồn tại trong DOCS) */
  docSlugs?: string[];
}

export interface TrackPhase {
  title: string;
  goal: string;
  sessions: TrackSession[];
  /** Sản phẩm/bài kiểm tra chốt chặng */
  milestone: string;
}

export interface Track {
  /** URL: /lo-trinh/<slug> */
  slug: string;
  title: string;
  shortName: string;
  group: TrackGroup;
  /** 1 câu: học xong được gì */
  tagline: string;
  /** Mô tả SEO 120–160 ký tự */
  description: string;
  forWhom: string;
  prerequisites: string;
  /** 'open' = có trong OFFERINGS (học phí lấy từ đó, KHÔNG ghi số tiền ở đây); 'on-demand' = nhận 1-1/nhóm khi có yêu cầu */
  status: 'open' | 'on-demand';
  courseId?: CourseId;
  sessionMinutes: number;
  totalSessions: number;
  tools: string[];
  outcomes: string[];
  phases: TrackPhase[];
  finalProduct: string;
  /** Cách đánh giá: từng dòng */
  assessment: string[];
  /** Gợi ý chia nhịp học, vd. bản cấp tốc */
  pacing?: { label: string; detail: string }[];
  faq: { q: string; a: string }[];
}

export type DocGroup = 'python' | 'thuat-toan-cpp' | 'web' | 'scratch-game-stem' | 'van-phong-chung-chi' | 'ai' | 'khmt-quoc-te';

export const DOC_GROUP_LABEL: Record<DocGroup, string> = {
  python: 'Python',
  'thuat-toan-cpp': 'Thuật toán & C++',
  web: 'Lập trình web',
  'scratch-game-stem': 'Scratch, game & STEM',
  'van-phong-chung-chi': 'Tin học văn phòng & chứng chỉ',
  ai: 'AI ứng dụng',
  'khmt-quoc-te': 'Khoa học máy tính quốc tế',
};

export interface DocMeta {
  /** URL: /tai-lieu/<slug>; nội dung nằm ở content/tai-lieu/<slug>.md (KHÔNG có frontmatter, KHÔNG có H1) */
  slug: string;
  title: string;
  /** Mô tả SEO 120–160 ký tự */
  description: string;
  group: DocGroup;
  kind: 'bai-hoc' | 'cheat-sheet' | 'bai-tap' | 'huong-dan';
  level: 'Bắt đầu' | 'Cơ bản' | 'Nâng cao';
  readMinutes: number;
  /** YYYY-MM-DD */
  updated: string;
  trackSlugs: string[];
}
