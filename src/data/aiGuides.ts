/**
 * 6 hướng dẫn nhanh "Học cùng AI" (5–10 phút), đặt đầu trang thư viện 48 bài.
 * Viết lại bằng lời riêng; nguồn chỉ để tham khảo. Mỗi hướng dẫn nối tới bài học sâu hơn qua `related`.
 */

export type AiAudience = 'THCS' | 'THPT' | 'Sinh viên';

export interface AiGuide {
  readonly id: string;
  readonly title: string;
  readonly audience: readonly AiAudience[];
  readonly minutes: number;
  /** 1–2 câu: bài này giúp làm được gì */
  readonly summary: string;
  readonly steps: readonly string[];
  /** Prompt mẫu để copy; [ngoặc vuông] là chỗ cần thay */
  readonly prompt: string;
  /** Câu hỏi giúp học sinh nghi ngờ đúng chỗ */
  readonly thinkFirst: string;
  /** Các bước kiểm chứng câu trả lời của AI */
  readonly verify: readonly string[];
  /** Số bài trong thư viện 48 bài (aiLibrary) để học sâu hơn */
  readonly related: readonly number[];
}

export const AI_GUIDES: readonly AiGuide[] = [
  {
    id: 'hoi-dung-cach',
    title: 'Hỏi AI sao cho ra câu trả lời dùng được',
    audience: ['THCS', 'THPT', 'Sinh viên'],
    minutes: 5,
    summary: 'Câu hỏi càng rõ bối cảnh, AI càng ít đoán mò. Mẫu 4 phần: bạn là ai, cần gì, giới hạn, dạng kết quả.',
    steps: [
      'Nói bạn là ai và đang học gì (ví dụ: học sinh lớp 8, đang học Scratch).',
      'Nói việc cần làm bằng một câu, kèm giới hạn (ngắn, dễ hiểu, không quá 5 dòng).',
      'Yêu cầu dạng kết quả: bảng, danh sách, hay từng bước.',
      'Đọc xong, hỏi tiếp "Chỗ nào bạn không chắc?" để AI tự chỉ ra phần dễ sai.',
    ],
    prompt:
      'Mình là [học sinh lớp 8, đang học Scratch]. Mình cần [hiểu vòng lặp "lặp lại 10 lần"]. Giải thích bằng ví dụ đời thường, tối đa 5 dòng, rồi cho mình 1 bài tập nhỏ. Cuối cùng cho biết chỗ nào bạn không chắc.',
    thinkFirst: 'Nếu mình hỏi mơ hồ, AI đang trả lời câu hỏi của mình hay câu hỏi AI tự đoán?',
    verify: ['So ví dụ AI đưa ra với sách giáo khoa hoặc bài thầy cô dạy.', 'Chạy thử bài tập AI cho; nếu không chạy được thì AI sai, không phải bạn.'],
    related: [4, 27, 1],
  },
  {
    id: 'kiem-chung-thong-tin',
    title: 'Kiểm chứng thông tin AI đưa ra trong 3 phút',
    audience: ['THCS', 'THPT', 'Sinh viên'],
    minutes: 6,
    summary: 'AI viết rất tự tin kể cả khi sai. Quy tắc: số liệu, tên người, ngày tháng, trích dẫn đều phải có nguồn kiểm được.',
    steps: [
      'Gạch dưới mọi con số, tên riêng, năm và trích dẫn trong câu trả lời.',
      'Hỏi AI: "Nguồn của từng ý là gì? Cho đường link."',
      'Tự mở link. Link không mở được hoặc không có nội dung đó thì bỏ ý đó.',
      'Tìm thêm 1 nguồn độc lập (báo, trang chính thức) cho ý quan trọng nhất.',
    ],
    prompt:
      'Với câu trả lời vừa rồi, liệt kê từng số liệu, tên riêng và năm. Với mỗi mục, cho biết nguồn cụ thể, và đánh dấu mục nào bạn không chắc hoặc có thể đã nhớ sai.',
    thinkFirst: 'Một câu nghe rất trôi chảy có nghĩa là đúng không?',
    verify: ['Link thật sự mở được và nói đúng điều AI viết.', 'Ít nhất 2 nguồn độc lập cùng xác nhận.', 'Con số có năm và đơn vị rõ ràng.'],
    related: [5, 2, 18],
  },
  {
    id: 'hoc-bai-khong-chep',
    title: 'Dùng AI để hiểu bài, không phải để chép bài',
    audience: ['THCS', 'THPT'],
    minutes: 7,
    summary: 'Cách dùng đúng: nhờ AI hỏi ngược lại bạn. Bạn tự trả lời trước, AI chỉ chấm và gợi ý, không đưa đáp án ngay.',
    steps: [
      'Tự làm bài trước, kể cả làm sai.',
      'Dán bài làm và nhờ AI chỉ ra chỗ sai, không viết lại cho bạn.',
      'Nhờ AI ra 3 câu hỏi tương tự để bạn tự luyện.',
      'Cuối buổi, tự giải thích lại bài bằng lời của mình, không nhìn màn hình.',
    ],
    prompt:
      'Đây là bài mình làm: [dán bài]. Đừng đưa đáp án. Hãy chỉ ra dòng nào có thể sai và gợi ý cho mình một câu hỏi để tự sửa. Sau đó ra 3 bài tương tự, khó dần.',
    thinkFirst: 'Nếu mai không có AI, mình có làm lại được bài này không?',
    verify: ['Tự làm lại một bài mới không nhìn gợi ý.', 'Hỏi thầy cô nếu AI và sách giáo khoa nói khác nhau.'],
    related: [1, 8, 7],
  },
  {
    id: 'debug-code-voi-ai',
    title: 'Nhờ AI tìm lỗi code mà vẫn học được',
    audience: ['THPT', 'Sinh viên'],
    minutes: 8,
    summary: 'Đưa AI đúng 3 thứ: code, thông báo lỗi, điều bạn mong muốn. Rồi hiểu từng dòng sửa trước khi dán vào.',
    steps: [
      'Copy đủ thông báo lỗi và đoạn code liên quan (không dán cả dự án).',
      'Nói rõ bạn mong chương trình làm gì và đang ra kết quả gì.',
      'Yêu cầu AI giải thích nguyên nhân trước khi đưa code mới.',
      'Chạy thử với 1 đầu vào bình thường và 1 đầu vào bất thường (rỗng, số âm).',
    ],
    prompt:
      'Python 3. Mình mong chương trình [tính trung bình điểm], nhưng đang báo lỗi: [dán lỗi]. Code: [dán code]. Giải thích nguyên nhân bằng 2 câu, rồi mới đề xuất cách sửa và nói mình học được gì từ lỗi này.',
    thinkFirst: 'AI sửa chạy được rồi, nhưng mình đã hiểu vì sao trước đó nó sai chưa?',
    verify: ['Chạy thử với đầu vào rỗng, số âm, số rất lớn.', 'Không dán đoạn code nào bạn không đọc hiểu.', 'Không đưa mật khẩu, API key vào prompt.'],
    related: [22, 23],
  },
  {
    id: 'bao-ve-thong-tin-ca-nhan',
    title: 'Điều không nên gõ vào AI',
    audience: ['THCS', 'THPT', 'Sinh viên'],
    minutes: 4,
    summary: 'Nội dung bạn gõ có thể được lưu lại. Tên đầy đủ, địa chỉ, số điện thoại, ảnh bạn bè, mật khẩu: không nhập.',
    steps: [
      'Thay tên thật bằng ký hiệu (bạn A, trường X) trước khi hỏi.',
      'Không dán mật khẩu, API key, mã OTP, ảnh giấy tờ.',
      'Kiểm tra mục cài đặt riêng tư của công cụ đang dùng.',
      'Hỏi bố mẹ hoặc thầy cô nếu công cụ yêu cầu độ tuổi hoặc tài khoản.',
    ],
    prompt: 'Giúp mình viết lại đoạn sau cho không còn thông tin cá nhân (thay tên, địa chỉ, số điện thoại bằng ký hiệu): [dán đoạn văn].',
    thinkFirst: 'Nếu người lạ đọc được đoạn mình vừa gõ, có sao không?',
    verify: ['Đọc lại tin nhắn trước khi bấm gửi.', 'Biết công cụ nào yêu cầu từ 13 hoặc 18 tuổi trước khi tạo tài khoản.'],
    related: [3, 13, 30],
  },
  {
    id: 'lam-du-an-nho',
    title: 'Làm dự án nhỏ cùng AI: từ ý tưởng tới bản chạy thử',
    audience: ['THPT', 'Sinh viên'],
    minutes: 10,
    summary: 'Chia dự án thành bước nhỏ: ý tưởng, tính năng tối thiểu, làm, thử, sửa. Bạn quyết định, AI hỗ trợ.',
    steps: [
      'Viết 1 câu: ứng dụng cho ai, giải quyết việc gì.',
      'Chọn 3 tính năng tối thiểu, bỏ phần còn lại để sau.',
      'Nhờ AI chia thành các bước nhỏ rồi làm từng bước, chạy thử sau mỗi bước.',
      'Nhờ bạn bè dùng thử và ghi lại 3 điều họ vướng.',
    ],
    prompt:
      'Mình muốn làm [web điểm danh lớp] cho [giáo viên chủ nhiệm]. Chọn giúp 3 tính năng tối thiểu, chia thành 5 bước nhỏ, mỗi bước kèm cách mình kiểm tra là đã chạy đúng.',
    thinkFirst: 'Phần nào của dự án là quyết định của mình, và không nên giao cho AI?',
    verify: ['Chạy thử sau mỗi bước, không dồn đến cuối.', 'Có người thật dùng thử.', 'Ghi lại phần nào do AI viết để trung thực khi nộp bài.'],
    related: [42, 44, 46],
  },
];

export type GuideFilter = 'Tất cả' | AiAudience;
export const GUIDE_FILTERS: readonly GuideFilter[] = ['Tất cả', 'THCS', 'THPT', 'Sinh viên'];

export function filterGuides(guides: readonly AiGuide[], f: GuideFilter): readonly AiGuide[] {
  return f === 'Tất cả' ? guides : guides.filter((g) => g.audience.includes(f));
}
