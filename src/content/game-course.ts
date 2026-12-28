/**
 * Dữ liệu trang khóa học Lập trình game 2D. Nguồn: "Kế hoạch dạy lập trình game 2D – Worse and Worse" (16 buổi).
 * Component chỉ hiển thị; sửa chữ/số ở đây. Mục `null` = chưa được thầy xác nhận (xem scripts/check-content.ts).
 */
import { z } from 'zod';
import { PATHS } from '../lib/router';
import { faqSchema, mediaSchema, phaseSchema, type Faq, type Media, type Phase } from './schema';

export const COURSE_PATH = PATHS.gameCourse;
export const CASE_STUDY_PATH = PATHS.caseStudy;
export const SITE_ORIGIN = 'https://www.tuananhtinhoc.info.vn';

/** Hình thức học, dùng chung cho mọi trang. */
export const LEARNING_MODE = { platform: 'Google Meet', maxClassSize: 5 } as const;

export const SESSION_COUNT = 16;
export const SESSION_MINUTES = 90;

/** Các mục chưa xác nhận: null → trang hiện câu dẫn Zalo trung thực thay vì tự điền. */
export const COURSE_PENDING = {
  /** Học phí và hình thức đóng */
  fee: null as string | null,
  /** Lịch / khai giảng / số buổi mỗi tuần */
  schedule: null as string | null,
  /** Cấu hình máy tối thiểu */
  minSpec: null as string | null,
  /** Có gửi báo cáo tiến độ cho phụ huynh không, bao lâu một lần */
  parentReport: null as string | null,
  /** Độ tuổi: đề xuất lớp 6–9, chờ thầy xác nhận */
  gradesConfirmed: false,
};

export const GRADES = '6–9';

const S = (
  number: number,
  title: string,
  learn: string,
  concept: string,
  output: string,
  homework?: string,
  milestone = false,
) => ({ number, title, learn, concept, output, homework, milestone });

const rawPhases = [
  {
    id: 'lam-quen',
    name: 'Làm quen',
    result: 'Nhân vật do con vẽ đi được quanh hai căn phòng, không đi xuyên tường, quay đúng hướng khi đi.',
    sessions: [
      S(1, 'Cài Godot, đặt nhân vật lên màn hình', 'Cài phần mềm, hiểu một cảnh game gồm những gì', 'Node, Scene, tọa độ x/y', 'Tranh Fish đứng giữa màn hình', 'Vẽ nhân vật 4 hướng trên giấy trắng'),
      S(2, 'Nhân vật đi bằng phím', 'Điều khiển nhân vật bằng WASD hoặc mũi tên', 'Biến, kiểu float, Vector2, _physics_process, Input Map', 'Fish đi khắp màn hình', 'Vẽ nền phòng ngủ'),
      S(3, 'Không đi xuyên tường', 'Làm giường, bàn thành vật cản', 'CharacterBody2D, CollisionShape2D, move_and_slide()', 'Fish đi trong phòng, bị chặn bởi giường và bàn', 'Vẽ phòng khách và hai nhân vật phụ'),
      S(4, 'Quay đúng hướng, sang phòng khác', 'Nhân vật đổi hình theo hướng đi, qua cửa sang phòng mới', 'if / elif / else, hàm tự viết, AnimatedSprite2D', 'Mốc 1: đi quanh 2 phòng, chuyển phòng qua cửa', 'Vẽ chân dung nhân vật chính 3 biểu cảm', true),
    ],
  },
  {
    id: 'noi-chuyen',
    name: 'Nói chuyện',
    result: 'Nhân vật nói chuyện được với nhau trong hộp thoại có chân dung; con tự viết kịch bản mà không cần sửa code.',
    sessions: [
      S(5, 'Hộp thoại đầu tiên', 'Hiện một câu thoại trong khung do con vẽ', 'CanvasLayer, Panel, Label, @onready', 'Hộp thoại đúng mẫu con vẽ', 'Vẽ khung hộp thoại'),
      S(6, 'Hội thoại nhiều câu', 'Bấm Space để sang câu tiếp theo', 'Array, chỉ số, Dictionary', 'Đoạn mở đầu của ngày đầu tiên', 'Vẽ chân dung hai nhân vật phụ'),
      S(7, 'Đến gần và bấm E để nói chuyện', 'Nhân vật phụ biết khi nào con đến gần', 'Area2D, signal, group', 'Nói chuyện được với hai nhân vật phụ, có chân dung hai bên', 'Vẽ thêm hai nhân vật mới'),
      S(8, 'Tự viết kịch bản', 'Con viết lời thoại vào file, game tự đọc', 'Đọc file JSON, vòng lặp for', 'Mốc 2: ngày đầu tiên có 3–4 đoạn hội thoại', 'Vẽ ba nhân vật mới', true),
    ],
  },
  {
    id: 'he-thong',
    name: 'Hệ thống game',
    result: 'Game có thanh chỉ số, lựa chọn làm thay đổi câu chuyện, chuyển ngày và một cảnh giấc mơ; chơi liền được nhiều ngày.',
    sessions: [
      S(9, 'Thanh chỉ số', 'Ba thanh chỉ số đổi theo diễn biến', 'Autoload (singleton), clampi, ProgressBar, signal', 'Thanh chỉ số có khung vẽ tay', 'Vẽ khung ba thanh và biểu tượng'),
      S(10, 'Lựa chọn thay đổi chỉ số', 'Mỗi lựa chọn trong hội thoại làm các thanh thay đổi', 'Hàm có tham số, match', 'Chọn khác nhau thì chỉ số đổi khác nhau', 'Vẽ nền cảnh giấc mơ'),
      S(11, 'Vòng ngày', 'Đi ngủ rồi sang ngày mới, nhớ dữ liệu giữa các cảnh', 'Chuyển scene, giữ dữ liệu qua scene', 'Chơi nối nhiều ngày, có màn chuyển ngày', 'Vẽ khung cửa sổ'),
      S(12, 'Cảnh giấc mơ', 'Cảnh đặc biệt chỉ xuất hiện vào đúng ngày', 'CanvasModulate, Tween, điều kiện theo ngày', 'Mốc 3: chơi liền từ ngày đầu đến cảnh giấc mơ', 'Vẽ màn hình tiêu đề', true),
    ],
  },
  {
    id: 'hoan-thien',
    name: 'Hoàn thiện & ra mắt',
    result: 'Game có âm thanh tự thu, menu, kết thúc, lưu game; xuất ra Windows và web để bạn bè chơi thử.',
    sessions: [
      S(13, 'Nhân vật có hành vi riêng', 'Mỗi nhân vật trong giấc mơ hành động khác nhau', 'distance_to, hướng nhìn, Timer', 'Mỗi nhân vật có một kiểu hành động riêng', 'Vẽ màn kết thúc'),
      S(14, 'Âm thanh và không khí', 'Thu tiếng động bằng điện thoại, thêm hiệu ứng ánh sáng', 'AudioStreamPlayer, AnimationPlayer', 'Game có tiếng do con tự thu', 'Vẽ bìa game'),
      S(15, 'Menu, kết thúc, lưu game', 'Game có màn đầu và màn cuối, lưu được tiến độ', 'ConfigFile, Button', 'Game có đầu có cuối'),
      S(16, 'Ra mắt', 'Xuất game, cho bạn bè chơi thử, sửa lỗi', 'Export Windows / Web', 'Mốc 4: bản demo hoàn chỉnh, buổi ra mắt', 'Lên ý tưởng cho phần tiếp theo', true),
    ],
  },
] satisfies unknown[];

export const PHASES: Phase[] = z.array(phaseSchema).parse(rawPhases);

export const ALL_SESSIONS = PHASES.flatMap((p) => p.sessions);

/**
 * Video dạy thử / video màn hình của học sinh. Để trống → mục "Xem con học" ẩn hẳn.
 * Thêm: { kind: 'video', src: '/case-study/worse-and-worse/hoc-thu.mp4' (hoặc link YouTube dạng /embed/ID),
 *         alt: 'Mô tả', consentConfirmed: true }. Bắt buộc có đồng ý của phụ huynh.
 */
export const TRIAL_MEDIA: Media[] = ([] as unknown[]).map((m) => mediaSchema.parse(m));

export const OUTCOMES: string[] = [
  'Một game 2D của riêng con: nhân vật và bối cảnh do con vẽ tay, chạy được trên máy tính Windows và trình duyệt.',
  'Biết viết code thật bằng GDScript (cú pháp gần Python): biến, điều kiện, vòng lặp, hàm, sự kiện.',
  'Biết đọc thông báo lỗi và tự tìm chỗ sai, thay vì chờ người khác sửa.',
  'Một cuốn nhật ký dev ghi lại 16 buổi: hồ sơ để khoe, và nền tảng để học tiếp Python.',
];

export const METHODS: { title: string; body: string }[] = [
  { title: 'Không dùng AI làm hộ', body: 'Con tự vẽ, tự gõ từng dòng code. Thầy giải thích và gợi ý, không gõ thay.' },
  { title: 'Thẻ code giấy', body: 'Mỗi buổi có thẻ 10–30 dòng, chú thích tiếng Việt. Con đọc rồi tự gõ, không copy-paste.' },
  { title: 'Buổi nào cũng có thứ chơi được', body: 'Mỗi buổi thêm 10–30 dòng code mới và kết thúc bằng một sản phẩm chạy được.' },
  { title: 'Hỏi thay vì sửa hộ', body: 'Khi có lỗi, thầy hỏi "Dòng đỏ nói gì?" để con tập đọc lỗi và tự sửa.' },
  { title: 'Tranh vẽ là bài về nhà', body: 'Vẽ chì trên giấy, chụp bằng điện thoại, đưa vào game. Buổi sau luôn có hình mới.' },
  { title: 'Nhật ký dev mỗi buổi', body: 'Con ghi hôm nay học gì, lỗi nào khó nhất, và sao lưu dự án sau mỗi buổi.' },
];

export const SESSION_RHYTHM: { minutes: number; label: string }[] = [
  { minutes: 10, label: 'Xem tranh mới, đưa vào game' },
  { minutes: 15, label: 'Thầy giải thích khái niệm bằng ví dụ trong chính game của con' },
  { minutes: 45, label: 'Con tự gõ theo thẻ code' },
  { minutes: 15, label: 'Chơi thử, tự tìm và sửa 1 lỗi' },
  { minutes: 5, label: 'Ghi nhật ký dev và sao lưu' },
];

export const TOOLS: { name: string; use: string; free: boolean }[] = [
  { name: 'Godot 4', use: 'Làm game và viết code GDScript', free: true },
  { name: 'Krita', use: 'Làm sạch tranh chì, tách nền trong suốt', free: true },
  { name: 'Microsoft Lens / Adobe Scan', use: 'Chụp tranh bằng điện thoại', free: true },
];

export const SUPPLIES = ['Máy tính Windows có micro và Internet ổn định', 'Điện thoại để chụp tranh', 'Giấy trắng trơn A4 (không dùng giấy kẻ ô)', 'Bút chì 2B–4B'];

export const BRIDGE: { step: string; code: string }[] = [
  { step: 'Cho nhân vật đi sang phải mỗi khung hình', code: 'position.x += speed * delta' },
  { step: 'Ghi nhớ tốc độ của nhân vật', code: 'const SPEED: float = 220.0' },
  { step: 'Nếu bấm phím thì làm gì đó', code: 'if Input.is_action_pressed("interact"):' },
  { step: 'Hiện câu thoại', code: 'text_label.text = "Xin chào"' },
];

export const FAQS: Faq[] = z.array(faqSchema).parse([
  { q: 'Con chưa biết gì về lập trình có học được không?', a: 'Được. Con bắt đầu từ buổi 1 bằng việc đặt nhân vật lên màn hình, mỗi buổi chỉ thêm 10–30 dòng code mới, có thẻ code giấy để đọc rồi tự gõ.' },
  { q: 'Con thích vẽ hơn thích code thì sao?', a: 'Rất hợp. Toàn bộ hình ảnh trong game là tranh chì con tự vẽ, và bài về nhà mỗi tuần là một bức tranh mới.' },
  { q: 'Có dùng AI để làm game không?', a: 'Không. Con tự vẽ và tự gõ code để thật sự hiểu và làm lại được. Thầy gợi ý, không gõ thay.' },
  { q: 'Bao lâu thì có game chơi được?', a: 'Buổi nào cũng có một thứ chơi được. Học 1 buổi mỗi tuần thì bản demo hoàn chỉnh ở buổi 16, khoảng 4 tháng. Học 2 buổi mỗi tuần thì còn khoảng 2 tháng.' },
  { q: 'Học online có hiệu quả không?', a: `Lớp tối đa ${LEARNING_MODE.maxClassSize} bạn, thầy xem màn hình của từng bạn qua ${LEARNING_MODE.platform} và hỏi ngay khi con gặp lỗi.` },
  { q: 'Nếu con thấy quá khó khi gõ code thì sao?', a: 'Sau buổi 4 thầy cùng phụ huynh xem lại. Nếu cần có thể đổi sang công cụ kéo thả cho phần đầu; tranh vẽ dùng lại được nguyên vẹn.' },
  { q: 'Học phí và lịch học thế nào?', a: COURSE_PENDING.fee ?? 'Nhắn Zalo để nhận học phí và lịch mới nhất. Thầy trả lời trong ngày.' },
  { q: 'Máy tính cần cấu hình gì?', a: COURSE_PENDING.minSpec ?? 'Máy Windows phổ thông có micro và Internet ổn định. Thầy sẽ xác nhận cấu hình cụ thể khi con học thử.' },
]);

/** Câu trả lời ngắn cho 3 câu phụ huynh hỏi đầu tiên. */
export function quickAnswers(): { label: string; value: string }[] {
  return [
    { label: 'Học phí', value: COURSE_PENDING.fee ?? 'Hỏi học phí qua Zalo, trả lời trong ngày' },
    { label: 'Lịch học', value: COURSE_PENDING.schedule ?? 'Xếp lịch theo nhóm, giữ chỗ qua Zalo' },
    { label: 'Học ở đâu', value: `Online qua ${LEARNING_MODE.platform}, tối đa ${LEARNING_MODE.maxClassSize} bạn/lớp` },
  ];
}

export const COURSE_META = {
  title: 'Khóa học lập trình game 2D cho học sinh – TA Tech Academy',
  description: `Con tự làm game 2D từ tranh vẽ của mình bằng Godot: ${SESSION_COUNT} buổi online nhóm ${LEARNING_MODE.maxClassSize} bạn, không cần biết lập trình trước. Học thử miễn phí.`,
  heading: 'Con tự làm game từ chính tranh vẽ của mình',
};
