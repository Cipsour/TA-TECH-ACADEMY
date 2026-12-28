/**
 * Case study "Worse and Worse". CẬP NHẬT = sửa file này (xem docs/cap-nhat-case-study.md).
 * Chỉ ghi điều có thật. Media của học sinh bắt buộc consentConfirmed: true.
 */
import { caseStudySchema, type CaseStudy } from '../schema';

const raw = {
  /** Đổi thành true SAU KHI phụ huynh đồng ý bằng tin nhắn/văn bản (mục 7 kế hoạch). */
  published: false,
  /** Bút danh phụ huynh đã đồng ý. null → trang chỉ ghi "một bạn lớp 6". */
  penName: null,
  gameName: 'Worse and Worse',
  startingPoint: [
    'Một cuốn sổ ý tưởng 5 trang vẽ chì: nhân vật chính Fish, nhóm nhân vật trong giấc mơ, hai chương truyện, phác thảo giao diện hội thoại và thanh chỉ số.',
    'Chưa từng lập trình và chưa dùng phần mềm vẽ trên máy tính.',
    'Muốn tự vẽ, tự code, không dùng AI.',
  ],
  scope: [
    { item: 'Bối cảnh', demo: 'Phòng ngủ, phòng khách, thế giới giấc mơ', later: 'Lớp học, các cảnh khác' },
    { item: 'Nhân vật', demo: 'Fish, mẹ, em trai, Clocky, Jeppy, Boisvert, Runner, Eyeless', later: 'Các nhân vật của chương sau' },
    { item: 'Hệ thống', demo: 'Đi 4 hướng, hội thoại có chân dung, 3 thanh chỉ số, lựa chọn, vòng ngày', later: 'Rượt đuổi, các cảnh lớp học' },
    { item: 'Câu chuyện', demo: 'Chương 1: 15 ngày, gộp thành 5 ngày chơi được', later: 'Chương 2' },
    { item: 'Kết thúc', demo: '1 kết thúc', later: 'Các kết thúc còn lại' },
  ],
  milestones: [
    { id: 'moc-1', name: 'Mốc 1 – Nhân vật trong phòng', sessionRange: [1, 4], goal: 'Fish đi 4 hướng quanh 2 phòng, không xuyên tường, chuyển phòng qua cửa', status: 'chua-bat-dau' },
    { id: 'moc-2', name: 'Mốc 2 – Biết nói chuyện', sessionRange: [5, 8], goal: 'Ngày đầu tiên có 3–4 đoạn hội thoại, có chân dung hai bên', status: 'chua-bat-dau' },
    { id: 'moc-3', name: 'Mốc 3 – Câu chuyện chạy liền', sessionRange: [9, 12], goal: 'Chơi liền từ ngày đầu đến cảnh giấc mơ, có thanh chỉ số và lựa chọn', status: 'chua-bat-dau' },
    { id: 'moc-4', name: 'Mốc 4 – Demo ra mắt', sessionRange: [13, 16], goal: 'Có âm thanh, menu, kết thúc; xuất bản Windows và bản chơi trên web', status: 'chua-bat-dau' },
  ],
  journal: [
    {
      date: '2026-12-15',
      title: 'Nhận sổ ý tưởng và lên lộ trình',
      body: 'Thầy đọc 5 trang sổ, chọn công cụ phù hợp cho người mới (Godot 4 và Krita), thu gọn ý tưởng thành bản demo chơi được và chia thành 16 buổi.',
      media: [],
    },
  ],
  cover: null,
  startingMedia: [],
};

export const WORSE_AND_WORSE: CaseStudy = caseStudySchema.parse(raw);
