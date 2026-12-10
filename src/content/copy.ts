/**
 * Copy trang chủ. Đổi ACTIVE_HERO để thử từng phương án (A/B/C).
 * Số liệu chưa có bằng chứng KHÔNG đưa vào đây (xem data/offerings.ts → CLAIMS).
 */

export interface HeroCopy {
  eyebrow: string;
  headline: string;
  highlight: string;
  sub: string;
  primaryCta: string;
  secondaryCta: string;
}

export const HERO_VARIANTS = {
  A: {
    eyebrow: 'Lớp online tối đa 5 bạn · Học thử miễn phí',
    headline: 'Con tự làm game và app đầu tiên –',
    highlight: 'học Tin học cùng thầy Tuấn Anh',
    sub: 'IC3, MOS, Lập trình THCS, HSG Tin và AI ứng dụng. Học qua Google Meet, thầy kèm từng bạn, mỗi học phần có sản phẩm cụ thể.',
    primaryCta: 'Cho con làm test 3 phút',
    secondaryCta: 'Hỏi qua Zalo',
  },
  B: {
    eyebrow: 'Online qua Google Meet · Tối đa 5 bạn/lớp',
    headline: 'Học Tin học bằng cách',
    highlight: 'làm sản phẩm thật',
    sub: 'Từ chứng chỉ IC3/MOS đến lập trình game, app Python và luyện thi HSG. Thầy theo sát từng bạn trong lớp nhỏ.',
    primaryCta: 'Xem con hợp khóa nào (3 phút)',
    secondaryCta: 'Hỏi lịch & học phí qua Zalo',
  },
  C: {
    eyebrow: 'Test đầu vào miễn phí · Học thử miễn phí',
    headline: 'Chưa biết con hợp khóa nào?',
    highlight: 'Làm test 3 phút, thầy gợi ý lộ trình',
    sub: '6 câu hỏi ngắn về khối lớp, mục tiêu và nền tảng của con. Có gợi ý khóa học ngay khi làm xong.',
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
