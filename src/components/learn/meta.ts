/** Tiêu đề, mô tả và URL chuẩn của từng trang – dùng chung cho trình duyệt (head.ts) và máy chủ (server/seo.ts). */
import type { DocMeta, Track } from '../../content/learn/types';
import type { LessonInfo } from '../../content/ai/library';
import { PATHS } from '../../lib/router';
import { WORSE_AND_WORSE } from '../../content/case-studies/worse-and-worse';
import { COURSE_META } from '../../content/game-course';

export const SITE_URL = 'https://www.tuananhtinhoc.info.vn';
export const SITE_NAME = 'TA Tech Academy';

export interface PageMeta {
  title: string;
  description: string;
  /** Đường dẫn chuẩn; null = trang không cho lập chỉ mục */
  path: string | null;
}

export const HOME_META: PageMeta = {
  title: 'TA Tech Academy – Lớp Tin học online cùng thầy Tuấn Anh',
  description:
    'Lớp Tin học online cùng thầy Tuấn Anh: IC3 Spark, MOS, lập trình Scratch & Python THCS, luyện thi HSG Tin, AI ứng dụng. Tối đa 5 bạn/lớp, học thử miễn phí.',
  path: PATHS.home,
};
export const TRACKS_META: PageMeta = {
  title: `Lộ trình học Tin học và lập trình online | ${SITE_NAME}`,
  description:
    'Lộ trình từng buổi cho Python, C++, web, IC3, MOS, AI và Tin học quốc tế: học gì, thực hành gì, bài về nhà và sản phẩm cuối khóa. Học online cùng thầy Tuấn Anh.',
  path: PATHS.tracks,
};
export const DOCS_META: PageMeta = {
  title: `Tài liệu Tin học và lập trình miễn phí | ${SITE_NAME}`,
  description:
    'Bài học, bài tập có đáp án và bảng tra nhanh về Python, C++, web, Scratch, Word, Excel và AI. Đọc miễn phí, không cần tài khoản, viết bằng tiếng Việt.',
  path: PATHS.docs,
};
export const LEARN_ONLINE_META: PageMeta = {
  title: `Học online với thầy Tuấn Anh như thế nào | ${SITE_NAME}`,
  description:
    'Các bước học online: trao đổi đầu vào, chọn lộ trình, nhận tài khoản, vào lớp qua Google Meet, nộp bài trên khu học viên, thầy chấm và nhận xét từng bài.',
  path: PATHS.learnOnline,
};
export const CAREERS_META: PageMeta = {
  title: `Hướng nghiệp công nghệ cho học sinh | ${SITE_NAME}`,
  description:
    'Em thích giải đố, làm game, xây ứng dụng hay đọc số liệu? Xem hướng ngành phù hợp, làm thử một việc nhỏ và biết nên học gì trước. Miễn phí, không cần tài khoản.',
  path: PATHS.careers,
};
export const AI_LIBRARY_META: PageMeta = {
  title: `Học cùng AI: 48 bài miễn phí cho học sinh, sinh viên | ${SITE_NAME}`,
  description:
    '48 bài ngắn dạy cách hỏi AI, kiểm chứng câu trả lời, giữ dữ liệu riêng tư và làm dự án. Mỗi bài có tình huống, câu hỏi, bài tập và lời giải, học miễn phí.',
  path: PATHS.aiLibrary,
};
export const PRACTICE_META: PageMeta = {
  title: `Học thử miễn phí: Python, thuật toán HSG, MOS | ${SITE_NAME}`,
  description:
    'Bài học thử tương tác chạy ngay trên trình duyệt: viết code Python có chấm tự động, luyện tư duy thuật toán HSG, thực hành MOS và IC3. Không cần tài khoản.',
  path: PATHS.practice,
};
export const GAME_COURSE_META: PageMeta = {
  title: COURSE_META.title,
  description: COURSE_META.description,
  path: PATHS.gameCourse,
};
/** Case study chưa công bố thì không cho lập chỉ mục (path = null). */
export const CASE_STUDY_META: PageMeta = WORSE_AND_WORSE.published
  ? {
      title: 'Case study: học sinh lớp 6 tự làm game từ tranh vẽ tay',
      description: 'Hành trình thật của một bạn lớp 6 biến 5 trang sổ vẽ chì thành game chơi được, cập nhật sau từng mốc học.',
      path: PATHS.caseStudy,
    }
  : { title: `Case study đang tạm ẩn | ${SITE_NAME}`, description: 'Case study đang được cập nhật. Xem khóa học lập trình game 2D.', path: null };
export const PARENT_META: PageMeta = { title: `Phụ huynh xem kết quả học | ${SITE_NAME}`, description: 'Nhập mã thầy gửi để xem điểm danh, bài tập và nhận xét của con.', path: null };
export const PRIVACY_META: PageMeta = {
  title: `Quyền riêng tư của học viên và phụ huynh | ${SITE_NAME}`,
  description: 'TA Tech Academy lưu thông tin gì khi đăng ký và học, dùng làm gì, ai xem được, và cách phụ huynh yêu cầu xem, sửa hoặc xóa thông tin của con.',
  path: PATHS.privacy,
};
export const RESET_PASSWORD_META: PageMeta = { title: `Đặt mật khẩu mới | ${SITE_NAME}`, description: 'Đặt mật khẩu mới cho tài khoản học viên bằng liên kết trong email.', path: null };
export const NOT_FOUND_META: PageMeta = {
  title: `Không tìm thấy trang | ${SITE_NAME}`,
  description: 'Đường dẫn này không có trên trang. Xem các lộ trình học hoặc tài liệu miễn phí của TA Tech Academy.',
  path: null,
};
export const STUDENT_META: PageMeta = { title: `Khu học viên | ${SITE_NAME}`, description: 'Khu vực dành cho học viên đã có tài khoản.', path: null };
export const STAFF_META: PageMeta = { title: `Quản trị | ${SITE_NAME}`, description: 'Khu vực dành cho giáo viên.', path: null };

export const trackMeta = (t: Track): PageMeta => ({
  title: `${t.title} – ${t.totalSessions} buổi | ${SITE_NAME}`,
  description: t.description,
  path: PATHS.track(t.slug),
});
export const docMeta = (d: DocMeta): PageMeta => ({ title: `${d.title} | ${SITE_NAME}`, description: d.description, path: PATHS.doc(d.slug) });

export const aiLessonMeta = (l: LessonInfo): PageMeta => ({
  title: `${l.title} | Học cùng AI`,
  description: `${l.hook} Bài ${l.id} trong bộ Học cùng AI: tình huống, bài tập và lời giải của thầy, miễn phí.`,
  path: PATHS.aiLesson(l.id),
});

export const practiceLessonMeta = (l: { id: string; title: string; goal: string }): PageMeta => ({
  title: `${l.title} | Học thử ${SITE_NAME}`,
  description: `${l.goal} Bài học thử miễn phí, làm ngay trên trình duyệt.`,
  path: PATHS.practiceLesson(l.id),
});

/** '2026-12-23' → '23/12/2026' */
export function formatDate(iso: string): string {
  return iso.split('-').reverse().join('/');
}
