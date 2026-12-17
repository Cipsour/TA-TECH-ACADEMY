/**
 * Dữ liệu hồ sơ giảng viên, bằng cấp/chứng chỉ, chính sách minh bạch lớp học
 * và phản hồi phụ huynh/học viên (nguồn sự thật cho AboutUs & Trang chủ).
 *
 * Mẹo cập nhật nhanh cho Thầy Tuấn Anh:
 * - Đặt ảnh chân dung tại: public/assets/images/teacher-tuan-anh.jpg (tự động hiển thị).
 * - Cập nhật tên trường đại học, mã chứng chỉ Credly/Certiport và nhận xét thật ngay trong file này.
 */

export interface CredentialItem {
  id: string;
  category: "Giảng dạy" | "Chứng chỉ quốc tế" | "Học vấn & Chuyên môn" | "Định hướng thực hành";
  title: string;
  detail: string;
  verifyUrl?: string;
}

export interface ClassPolicyItem {
  id: string;
  title: string;
  summary: string;
}

export interface ParentFeedbackItem {
  id: string;
  author: string;
  context: string;
  programTag: string;
  quote: string;
  outcome: string;
}

export const INSTRUCTOR_PROFILE = {
  fullName: "Thầy Nguyễn Tuấn Anh",
  roleTitle: "Giáo viên Tin học · Trường Quốc tế Á Châu (Asian International School)",
  avatarUrl: "/assets/images/teacher-tuan-anh.jpg",
  phone: "0901 315 275",
  zaloUrl: "https://zalo.me/0901315275",
  email: "nguyentuananh.career@gmail.com",
  bio: "Trực tiếp xây dựng giáo trình, đánh giá đầu vào và đồng hành cùng từng học viên trong các mảng Lập trình Scratch & Python, Thuật toán HSG/Olympic, Chứng chỉ Quốc tế IC3/MOS (GMetrix) và Ứng dụng AI thực chiến.",
  credentials: [
    {
      id: "cred-school",
      category: "Giảng dạy",
      title: "Giáo viên Tin học tại Trường Quốc tế Á Châu",
      detail: "Kinh nghiệm giảng dạy trực tiếp cho học sinh phổ thông (Tiểu học, THCS, THPT), nắm rõ tâm lý lứa tuổi và chuẩn đầu ra chương trình quốc tế.",
    },
    {
      id: "cred-mos-ic3",
      category: "Chứng chỉ quốc tế",
      title: "Chuyên đào tạo chuẩn Certiport & Microsoft (IC3 Spark, IC3 GS6, MOS)",
      detail: "Hướng dẫn thực hành sát đề thi thật trên hệ thống giả lập GMetrix, hướng tới mức điểm chuẩn 900+/1000 cho Word, Excel, PowerPoint.",
    },
    {
      id: "cred-algo",
      category: "Học vấn & Chuyên môn",
      title: "Huấn luyện Tư duy Thuật toán, Python & Đội tuyển HSG Tin học",
      detail: "Rèn phương pháp phân tích bài toán, thiết kế bộ kiểm thử (test cases), xử lý trường hợp biên và chiến thuật chia Subtask cho kỳ thi HSG/Olympic.",
    },
    {
      id: "cred-ai",
      category: "Định hướng thực hành",
      title: "Học qua sản phẩm thật & Ứng dụng AI có trách nhiệm",
      detail: "100% học viên lập trình hoàn thiện sản phẩm cá nhân (Game Scratch 2D, ứng dụng Python, công cụ AI) và được chấm chữa chi tiết sau từng buổi.",
    },
  ] as CredentialItem[],
};

export const CLASS_POLICIES: ClassPolicyItem[] = [
  {
    id: "policy-makeup",
    title: "Hỗ trợ học bù & xem lại bài giảng",
    summary: "Khi học viên bận lịch thi học kỳ hoặc việc gia đình, Thầy gửi lại toàn bộ tài liệu, bài tập trên Cổng học viên và sắp xếp hướng dẫn bù để không bị hổng kiến thức.",
  },
  {
    id: "policy-trial",
    title: "Đánh giá năng lực & tư vấn rõ trước khi đóng phí",
    summary: "Gia đình trải nghiệm bài học thử, làm Test đầu vào 3 phút và nghe tư vấn rõ lộ trình, sĩ số, học phí trọn khóa trước khi quyết định đăng ký.",
  },
  {
    id: "policy-privacy",
    title: "Sĩ số nhỏ (8–12 em) & tra cứu phụ huynh bảo mật",
    summary: "Thầy theo sát từng dòng code và thao tác thực hành. Phụ huynh xem điểm danh, bài nộp và lời phê bằng Số điện thoại kết hợp Mã tra cứu riêng (TA-XXXX-XXXX).",
  },
  {
    id: "policy-setup",
    title: "Hình thức linh hoạt Online / Offline & thiết bị gọn nhẹ",
    summary: "Học viên chỉ cần máy tính xách tay hoặc máy bàn có kết nối mạng ổn định; các bài thực hành khởi đầu có thể chạy trực tiếp ngay trên trình duyệt.",
  },
];

export const LMS_PREVIEW_HIGHLIGHTS = [
  {
    id: "lms-progress",
    badge: "Tiến độ rõ ràng",
    title: "Theo dõi % hoàn thành giáo trình theo từng học phần",
    detail: "Biết chính xác con đã học qua chuyên đề nào, còn bao nhiêu buổi trong lộ trình 72 buổi hoặc khóa luyện thi.",
  },
  {
    id: "lms-feedback",
    badge: "Chữa bài từng buổi",
    title: "Bài tập tương tác & lời phê chi tiết từ Thầy Tuấn Anh",
    detail: "Học sinh chạy thử và nộp bài trực tiếp trên Cổng học viên; Thầy chấm từng phiên bản bài làm và ghi rõ điểm mạnh/cần cải thiện.",
  },
  {
    id: "lms-parent",
    badge: "Bảo vệ dữ liệu học sinh",
    title: "Tra cứu phụ huynh có mã bảo mật riêng",
    detail: "Chỉ gia đình sở hữu SĐT đăng ký và mã hồ sơ (TA-XXXX-XXXX) mới xem được điểm danh, nhận xét và chứng nhận của con.",
  },
];

export const PARENT_EXPERIENCES: ParentFeedbackItem[] = [
  {
    id: "fb-scratch-python",
    author: "Gia đình học viên khối THCS (Lớp 7)",
    context: "Từ chưa biết code đến tự làm Game Scratch & sang Python",
    programTag: "Lộ trình Scratch & Python",
    quote: "Trước đây cháu chỉ thích chơi game trên máy tính. Sau khi thử bài kéo thả và viết game đoán số cùng Thầy Tuấn Anh, cháu hào hứng tự sửa luật chơi và biết cách chia nhỏ bài toán thay vì làm theo cảm tính.",
    outcome: "Đầu ra: Tự hoàn thiện Game 2D Scratch và bước sang lập trình Python cơ bản.",
  },
  {
    id: "fb-hsg",
    author: "Gia đình học viên ôn đội tuyển Tin học (Lớp 8–9)",
    context: "Rèn tư duy thuật toán & tự kiểm thử trường hợp biên",
    programTag: "HSG & Olympic Tin học",
    quote: "Điều gia đình yên tâm nhất là Thầy không chỉ đưa code mẫu mà tập cho con tự phân tích giới hạn bài toán, tự tìm test bẫy như dãy số âm hay giới hạn thời gian Subtask.",
    outcome: "Đầu ra: Vững tìm kiếm nhị phân, mảng cộng dồn và quy trình tự kiểm thử bài thi.",
  },
  {
    id: "fb-mos",
    author: "Gia đình học viên luyện thi MOS / IC3 (THCS & THPT)",
    context: "Luyện thao tác chuẩn trên GMetrix, không học vẹt",
    programTag: "Chứng chỉ Quốc tế MOS & IC3",
    quote: "Thầy chỉ rất kỹ các lỗi hay mất điểm khi thi thật như tạo Table, dùng công thức SUM hay Heading làm mục lục tự động, nhờ vậy con làm bài thực hành nhanh và tự tin khi bước vào phòng thi.",
    outcome: "Đầu ra: Nắm chắc thao tác chuẩn Microsoft Office và tự tin thi đạt chuẩn điểm cao.",
  },
];
