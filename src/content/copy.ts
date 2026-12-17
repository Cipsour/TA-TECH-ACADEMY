/**
 * Copy trang chủ. Đổi ACTIVE_HERO để thử từng phương án (A/B/C).
 * Số liệu chưa có bằng chứng KHÔNG đưa vào đây (xem data/offerings.ts → CLAIMS).
 */

export interface HeroCopy {
  eyebrow: string;
  /** Tiêu đề H1 – `highlight` phải là một cụm nằm trong `title` */
  title: string;
  highlight: string;
  sub: string;
  primaryCta: string;
  secondaryCta: string;
}

export const HERO_VARIANTS = {
  A: {
    eyebrow: 'Tin học · Lập trình · Chứng chỉ — Lớp 3–12',
    title: 'Con học Tin học đúng lộ trình.',
    highlight: 'đúng lộ trình',
    sub: 'IC3, MOS, lập trình THCS, HSG Tin và AI ứng dụng. Học online qua Google Meet, lớp tối đa 5 bạn, thầy Tuấn Anh kèm từng bạn và mỗi học phần có sản phẩm cụ thể.',
    primaryCta: 'Cho con làm test 4 phút',
    secondaryCta: 'Hỏi qua Zalo',
  },
  B: {
    eyebrow: 'Online qua Google Meet · Tối đa 5 bạn/lớp',
    title: 'Học Tin học bằng cách làm sản phẩm thật.',
    highlight: 'làm sản phẩm thật',
    sub: 'Từ chứng chỉ IC3/MOS đến lập trình game, app Python và luyện thi HSG. Thầy theo sát từng bạn trong lớp nhỏ.',
    primaryCta: 'Xem con hợp khóa nào (4 phút)',
    secondaryCta: 'Hỏi lịch & học phí qua Zalo',
  },
  C: {
    eyebrow: 'Test đầu vào miễn phí · Học thử miễn phí',
    title: 'Chưa biết con hợp khóa nào? Làm test 4 phút.',
    highlight: 'Làm test 4 phút',
    sub: '12 câu ngắn: hồ sơ và thử thách hình ảnh kiểu Scratch, Python. Có gợi ý khóa học ngay khi làm xong.',
    primaryCta: 'Làm test đầu vào miễn phí',
    secondaryCta: 'Nhắn thầy qua Zalo',
  },
} as const satisfies Record<string, HeroCopy>;

export type HeroVariant = keyof typeof HERO_VARIANTS;
export const ACTIVE_HERO: HeroVariant = 'A';

export const TEST_RESULT_CTA = {
  primary: 'Nhận lộ trình qua Zalo',
  // Phương án khác: 'Gửi kết quả cho thầy qua Zalo' | 'Nhận lộ trình chi tiết cho con'
  secondary: 'Để lại SĐT, thầy gọi lại',
} as const;

export const FLOATING_ZALO_LABEL = 'Hỏi thầy qua Zalo';
