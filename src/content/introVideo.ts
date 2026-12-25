/** Video giới thiệu trên trang chủ (chuyển từ PR #8 của nhánh vps-live, 25/12/2026). */
export const INTRO_VIDEO = {
  src: '/assets/videos/gioi-thieu-khoa-hoc.mp4',
  poster: '/assets/videos/gioi-thieu-khoa-hoc-poster.jpg',
  badge: 'Video 56 giây',
  /** Tiêu đề chia 3 phần: phần giữa được tô nổi (quy ước mỗi tiêu đề 1 cụm .mark) */
  title: { before: 'Thầy Tuấn Anh giới thiệu ', mark: '4 lộ trình học', after: '' },
  intro: 'Xem nhanh 4 lộ trình học, sản phẩm học viên đã làm và cách bắt đầu bằng bài test đầu vào.',
  /** Theo chữ trên màn hình và phụ đề của video (lộ trình 01–04) */
  tracks: [
    { title: 'Scratch & Python', copy: 'Tự làm game 2D, viết phần mềm' },
    { title: 'HSG & Olympic Tin học', copy: 'Theo từng chuyên đề thuật toán' },
    { title: 'MOS / IC3 Spark', copy: 'Chứng chỉ quốc tế, luyện đề trên GMetrix' },
    { title: 'AI thực chiến', copy: 'Cho người đi làm: viết prompt, AI Agent, tự động hóa' },
  ],
  testCta: 'Làm bài test đầu vào',
  zaloCta: 'Nhắn Zalo hỏi thêm',
  videoLabel: 'Video giới thiệu khóa học TA Tech Academy',
  fallback: 'Trình duyệt không hỗ trợ phát video.',
  download: 'Tải video',
} as const;
