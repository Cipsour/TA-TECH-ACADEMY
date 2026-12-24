import { StudentProject } from '../types';

/**
 * Sản phẩm học viên THẬT. Chỉ thêm khi:
 *  1. có link/video sản phẩm (demoUrl),
 *  2. phụ huynh đồng ý (parentConsent: true).
 * Tên nhập đầy đủ, site tự hiển thị dạng viết tắt "Minh N.".
 * Danh sách trống → khối "Sản phẩm học viên" tự ẩn ở trang chủ.
 */
export const STUDENT_PROJECTS_DATA: StudentProject[] = [];

export const CUSTOM_FAQS = [
  {
    q: "Khóa học Lập trình THCS 72 buổi có yêu cầu kiến thức đầu vào không?",
    a: "Không, lộ trình 72 buổi hoàn toàn không yêu cầu kiến thức đầu vào. Các em học sinh sẽ được hướng dẫn từ nền tảng tư duy lập trình căn bản (học phần 1, 10 buổi) trước khi đi sâu vào thực hành sáng tạo."
  },
  {
    q: "Các chứng chỉ như IC3 hay MOS dành cho độ tuổi nào?",
    a: "Chứng chỉ IC3 Spark dành cho học sinh Tiểu học; IC3 Digital Literacy phù hợp cho cả học sinh Tiểu học và THCS; còn chứng chỉ MOS (Microsoft Office Specialist) dành riêng cho sinh viên và người đi làm."
  },
  {
    q: "Nền tảng học tập của TA Tech Academy có gì đặc biệt?",
    a: "Hệ thống học tập được thiết kế theo mô hình Game hóa (Gamified Coding Academy). Học viên làm nhiệm vụ, nhận điểm kinh nghiệm (EXP), thăng cấp, vinh danh trên Bảng xếp hạng (Hall of Fame) và tương tác với AI Mentor 24/7."
  },
  {
    q: "Làm sao để đăng ký học hoặc nhận tư vấn từ Thầy Nguyễn Tuấn Anh?",
    a: "Học viên hoặc phụ huynh có thể để lại thông tin qua Form đăng ký trên website, hoặc quét mã QR / liên hệ trực tiếp qua số Zalo 0901315275 để gặp trực tiếp Thầy Nguyễn Tuấn Anh."
  }
];
