/**
 * NGUỒN DỮ LIỆU DUY NHẤT cho học phí, hình thức học, sĩ số và lịch khai giảng.
 * Giá trị `null` = chưa xác nhận:
 *   - dev: hiện nhãn đỏ [CẦN XÁC NHẬN]
 *   - production: ẩn hoặc hiện câu dự phòng trung thực.
 * Ngày dùng dạng 'YYYY-MM-DD' theo giờ Việt Nam.
 */

export type CourseId =
  | 'course-ic3-spark'
  | 'course-middle-school-roadmap'
  | 'course-mos-mastery'
  | 'course-applied-ai-pro'
  | 'course-hsg-tin';

export interface Intake {
  id: string;
  /** Tên ngắn hiển thị và đưa vào tin nhắn Zalo, ví dụ "Học phần 1 – 02/01" */
  label: string;
  startDate: string;
  endDate: string | null;
  /** Ví dụ "T7 & CN · 14:00–15:30" */
  schedule: string;
  note?: string;
  /** Số chỗ còn lại, chỉ có khi lịch lấy từ máy chủ (src/lib/openings.ts) */
  seatsLeft?: number;
}

export type Audience = 'primary' | 'thcs' | 'thpt' | 'adult';

export const AUDIENCE_LABEL: Record<Audience, string> = {
  primary: 'Tiểu học',
  thcs: 'THCS (lớp 6–9)',
  thpt: 'THPT',
  adult: 'Sinh viên & người đi làm',
};

export interface Offering {
  courseId: CourseId;
  shortName: string;
  /** 1 câu: học xong được gì – dùng trên thẻ khóa học */
  tagline: string;
  /** Hiển thị "Dành cho …" */
  forWhom: string;
  audiences: Audience[];
  /** Học phí (VNĐ) cho 1 đơn vị tính */
  fee: number;
  /** Ví dụ "học phần 10 buổi", "môn", "tháng (8 buổi)" */
  feeUnit: string;
  sessionsPerUnit: number;
  sessionMinutes: number;
  totalSessions: number;
  extraFeeLines?: string[];
  grades: string[];
  outcome: string;
  intakes: Intake[];
}

export const LEARNING_MODE = {
  online: true,
  offline: false,
  platform: 'Google Meet',
  maxClassSize: 5,
  freeTrial: true,
  /** Đủ bao nhiêu bạn thì mở lớp. */
  minClassSize: null as number | null,
} as const;

/** Ưu đãi đóng trước nhiều học phần THCS – chưa chốt. */
export const PREPAY_DISCOUNT: string | null = null;

/** HSG: tỉnh và tháng thi – chưa chốt (cần để căn 24 buổi). */
export const HSG_EXAM: { province: string | null; month: string | null } = { province: null, month: null };

const GRADES_PRIMARY = ['Lớp 3', 'Lớp 4', 'Lớp 5'];
const GRADES_THCS = ['Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'];
const GRADES_THPT = ['Lớp 10', 'Lớp 11', 'Lớp 12'];

/**
 * `intakes` ở đây chỉ dùng cho lần chạy đầu và khi máy chủ lỗi.
 * Sau đó thầy đổi lịch ở /quan-tri, mục "Lớp mở"; sửa ở đây không còn tác dụng.
 */
export const OFFERINGS: Offering[] = [
  {
    courseId: 'course-ic3-spark',
    shortName: 'IC3 Spark',
    tagline: 'Làm quen máy tính an toàn và có chứng chỉ quốc tế đầu tiên',
    forWhom: 'Lớp 3–7',
    audiences: ['primary', 'thcs'],
    fee: 1_500_000,
    feeUnit: 'khóa 10 buổi',
    sessionsPerUnit: 10,
    sessionMinutes: 90,
    totalSessions: 10,
    extraFeeLines: ['Lệ phí thi IIG nộp riêng, khoảng 700–750 nghìn đồng/cấp độ'],
    grades: [...GRADES_PRIMARY, 'Lớp 6', 'Lớp 7'],
    outcome: 'Dùng máy tính an toàn, sẵn sàng thi IC3 Spark',
    intakes: [
      { id: 'ic3-2612', label: 'Khai giảng 26/12', startDate: '2026-12-26', endDate: '2027-01-24', schedule: 'T7 & CN · 08:00–09:30' },
    ],
  },
  {
    courseId: 'course-middle-school-roadmap',
    shortName: 'Lập trình THCS',
    tagline: 'Từ Scratch đến Python – mỗi học phần con làm ra 1 sản phẩm',
    forWhom: 'Lớp 6–9',
    audiences: ['thcs'],
    fee: 2_000_000,
    feeUnit: 'học phần 10 buổi',
    sessionsPerUnit: 10,
    sessionMinutes: 90,
    totalSessions: 72,
    extraFeeLines: ['7 học phần: HP1–HP6 mỗi phần 10 buổi; HP7 12 buổi – 2.400.000đ'],
    grades: GRADES_THCS,
    outcome: 'Cuối mỗi học phần con có 1 sản phẩm chạy được (game Scratch, app Python…)',
    intakes: [
      { id: 'thcs-hp1-0201', label: 'Học phần 1 – 02/01', startDate: '2027-01-02', endDate: '2027-01-31', schedule: 'T7 & CN · 14:00–15:30' },
    ],
  },
  {
    courseId: 'course-mos-mastery',
    shortName: 'MOS',
    tagline: 'Dùng Word, Excel, PowerPoint thành thạo theo chuẩn đề MOS',
    forWhom: 'Lớp 8–12, sinh viên, người đi làm',
    audiences: ['thcs', 'thpt', 'adult'],
    fee: 1_500_000,
    feeUnit: 'môn (10 buổi)',
    sessionsPerUnit: 10,
    sessionMinutes: 90,
    totalSessions: 10,
    extraFeeLines: ['Lệ phí thi IIG nộp riêng, khoảng 900–960 nghìn đồng/môn'],
    grades: [...GRADES_THCS.slice(2), ...GRADES_THPT, 'Sinh viên / Người đi làm'],
    outcome: 'Làm chủ Word/Excel/PowerPoint theo đề MOS',
    intakes: [
      { id: 'mos-0401', label: 'Khai giảng 04/01', startDate: '2027-01-04', endDate: '2027-02-03', schedule: 'T2 & T4 · 19:30–21:00' },
    ],
  },
  {
    courseId: 'course-applied-ai-pro',
    shortName: 'Applied AI',
    tagline: 'Dùng AI để làm nhanh việc học và việc văn phòng hằng ngày',
    forWhom: 'THPT, sinh viên, người đi làm',
    audiences: ['thpt', 'adult'],
    fee: 3_000_000,
    feeUnit: 'khóa 12 buổi',
    sessionsPerUnit: 12,
    sessionMinutes: 90,
    totalSessions: 12,
    grades: [...GRADES_THPT, 'Sinh viên / Người đi làm'],
    outcome: 'Tự dựng quy trình làm việc có AI cho công việc của mình',
    intakes: [
      {
        id: 'ai-0501',
        label: 'Khai giảng 05/01',
        startDate: '2027-01-05',
        endDate: '2027-02-18',
        schedule: 'T3 & T5 · 19:30–21:00',
        note: 'Nghỉ Tết 05–14/02',
      },
    ],
  },
  {
    courseId: 'course-hsg-tin',
    shortName: 'HSG Tin học',
    tagline: 'Luyện thuật toán và đề thi học sinh giỏi Tin',
    forWhom: 'Lớp 6–12, đã biết lập trình cơ bản',
    audiences: ['thcs', 'thpt'],
    fee: 2_000_000,
    feeUnit: 'tháng (8 buổi)',
    sessionsPerUnit: 8,
    sessionMinutes: 90,
    totalSessions: 24,
    grades: [...GRADES_THCS, ...GRADES_THPT],
    outcome: 'Luyện thuật toán và đề thi HSG Tin bằng Python/C++',
    intakes: [
      { id: 'hsg-1812', label: 'Khai giảng 18/12', startDate: '2026-12-18', endDate: null, schedule: 'T6 & CN · 20:00–21:30' },
    ],
  },
];

export function getOffering(courseId: string): Offering | undefined {
  return OFFERINGS.find((o) => o.courseId === courseId);
}

/** Ngày hôm nay theo giờ Việt Nam, dạng YYYY-MM-DD. */
export function todayVN(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(now);
}

export type IntakeStatus = 'upcoming' | 'arranging';

/** Qua ngày khai giảng → "Đang xếp lớp" (thêm đợt mới vào `intakes`). */
export function intakeStatus(intake: Intake, today: string = todayVN()): IntakeStatus {
  return intake.startDate > today ? 'upcoming' : 'arranging';
}

export function nextIntake(o: Offering, today: string = todayVN()): Intake | undefined {
  return [...o.intakes].sort((a, b) => a.startDate.localeCompare(b.startDate)).find((i) => i.startDate > today);
}

export function formatVnd(n: number): string {
  return `${n.toLocaleString('vi-VN')}đ`;
}

export function perSessionFee(o: Offering): number {
  return Math.round(o.fee / o.sessionsPerUnit / 1000) * 1000;
}

const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
/** '2027-01-02' → 'T7 02/01' */
export function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const wd = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${wd} ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`;
}

/* ------------------------------------------------------------------ */
/* CLAIM: chỉ hiện khi có bằng chứng; chưa có thì hiện câu thay thế.   */
/* ------------------------------------------------------------------ */

export interface Claim {
  id: 'cert-score' | 'project-rate' | 'ai-productivity' | 'ai-analysis';
  claim: string;
  /** Link/ghi chú bằng chứng. null = chưa có → dùng `fallback`. */
  evidence: string | null;
  fallback: string;
  howToProve: string;
}

export const CLAIMS: Claim[] = [
  {
    id: 'cert-score',
    claim: 'Học viên đạt 900+/1000 điểm IC3/MOS',
    evidence: null,
    fallback: 'Luyện đề sát format thi Certiport trước khi đăng ký thi',
    howToProve: 'Sau mỗi đợt thi chụp bảng điểm Certiport (che tên), ghi "4/5 bạn đạt ≥ 700 – đợt 01/2027".',
  },
  {
    id: 'project-rate',
    claim: '100% học viên có sản phẩm',
    evidence: null,
    fallback: 'Mỗi học phần kết thúc bằng 1 sản phẩm con tự làm',
    howToProve: 'Lưu link + video 30 giây của từng bạn cuối học phần; đủ 1 lớp mới ghi "5/5 bạn hoàn thành".',
  },
  {
    id: 'ai-productivity',
    claim: 'x10 hiệu suất công việc',
    evidence: null,
    fallback: 'Rút ngắn các việc lặp lại như soạn email, tóm tắt tài liệu, làm báo cáo',
    howToProve: 'Bấm giờ cùng một việc thật ở buổi 1 và buổi 12, ghi số đo thật.',
  },
  {
    id: 'ai-analysis',
    claim: 'Hệ thống AI phân tích năng lực',
    evidence: null,
    fallback: 'Bài test tự chấm, gợi ý khóa học phù hợp',
    howToProve: 'Bài test hiện chấm theo luật, nên giữ câu thay thế.',
  },
];

export function claimText(id: Claim['id']): string {
  const c = CLAIMS.find((x) => x.id === id);
  if (!c) return '';
  return c.evidence ? c.claim : c.fallback;
}

/** Học phí thấp nhất trong các khóa – dùng cho câu "Học phí từ …" */
export function minFee(list: Offering[] = OFFERINGS): number {
  return Math.min(...list.map((o) => o.fee));
}

/** Khai giảng sớm nhất còn sắp tới */
export function earliestUpcoming(list: Offering[] = OFFERINGS, today: string = todayVN()): string | undefined {
  return list
    .map((o) => nextIntake(o, today)?.startDate)
    .filter((d): d is string => d !== undefined)
    .sort()[0];
}

export function offeringsFor(audience: Audience | 'all', list: Offering[] = OFFERINGS): Offering[] {
  return audience === 'all' ? list : list.filter((o) => o.audiences.includes(audience));
}

export interface ScheduleRow {
  offering: Offering;
  intake: Intake;
}

/** Các đợt khai giảng còn sắp tới, sớm nhất trước – dùng cho hero và section Lịch khai giảng. */
export function upcomingSchedule(list: Offering[] = OFFERINGS, today: string = todayVN()): ScheduleRow[] {
  return list
    .flatMap((offering) => offering.intakes.filter((i) => intakeStatus(i, today) === 'upcoming').map((intake) => ({ offering, intake })))
    .sort((a, b) => a.intake.startDate.localeCompare(b.intake.startDate) || a.offering.shortName.localeCompare(b.offering.shortName, 'vi'));
}

/** Khóa chưa có đợt sắp tới (đang xếp lớp mới). */
export function arrangingOfferings(list: Offering[] = OFFERINGS, today: string = todayVN()): Offering[] {
  return list.filter((o) => !nextIntake(o, today));
}

/** 1500000 → "1,5 triệu"; 2400000 → "2,4 triệu"; 900000 → "900 nghìn". Dùng cho số liệu ngắn. */
export function formatMillions(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '';
  if (n < 1_000_000) return `${Math.round(n / 1000).toLocaleString('vi-VN')} nghìn`;
  const m = Math.round((n / 1_000_000) * 10) / 10;
  return `${m.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} triệu`;
}

/** '2026-12-26' → '26/12' */
export function formatDayMonth(iso: string): string {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}
