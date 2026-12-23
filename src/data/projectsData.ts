import { StudentProject } from '../types';

export const STUDENT_PROJECTS_DATA: StudentProject[] = [
  {
    id: "proj-1",
    title: "Game 2D Bắn Máy Bay Tránh Thiên Thạch",
    studentName: "Nguyễn Minh Triết",
    studentAge: 12,
    projectType: "LẬP TRÌNH GAME SCRATCH 2D",
    thumbnail: "/assets/images/space-shooter.jpg",
    description: "Trò chơi không gian với hiệu ứng va chạm nhân bản (cloning), lưu điểm cao kỷ lục và nhạc nền tự tạo.",
    techStack: ["Scratch 3.0", "Nhân bản (Cloning)", "Biến & Điểm số"],
    likesCount: 142
  },
  {
    id: "proj-2",
    title: "Phần Mềm Nhận Diện Học Sinh Đi Học Bằng Camera AI",
    studentName: "Trần Đức Hoàng",
    studentAge: 15,
    projectType: "LẬP TRÌNH PYTHON & AI",
    thumbnail: "/assets/images/face-recognize.jpg",
    description: "Sử dụng OpenCV Python và Gemini AI API để tự động điểm danh khuôn mặt học sinh và gửi tin nhắn báo về Zalo phụ huynh.",
    techStack: ["Python 3", "Thị giác máy tính OpenCV", "Gemini API"],
    likesCount: 289
  },
  {
    id: "proj-3",
    title: "Trợ Lý Ảo Ôn Thi Chứng Chỉ IC3 Spark",
    studentName: "Lê Ngọc Bảo An",
    studentAge: 10,
    projectType: "ỨNG DỤNG TRẮC NGHIỆM AI",
    thumbnail: "/assets/images/AI-assistant.jpg",
    description: "Ứng dụng trắc nghiệm kiến thức máy tính IC3 Spark tự động chấm điểm và đưa ra giải thích đáp án bằng AI.",
    techStack: ["Python", "Giao diện Tkinter", "Tích hợp AI"],
    likesCount: 198
  }
];

export const CUSTOM_FAQS = [
  {
    q: "Khóa học Lập trình THCS 72 buổi có yêu cầu kiến thức đầu vào không?",
    a: "Không, lộ trình 72 buổi không yêu cầu kiến thức lập trình trước. Học sinh mới bắt đầu sẽ được hướng dẫn từ nền tảng tư duy thuật toán căn bản (8 buổi đầu). Nếu đã có nền tảng, học viên có thể làm bài Test đầu vào để xếp vào học phần phù hợp."
  },
  {
    q: "Các chứng chỉ như IC3 hay MOS dành cho độ tuổi nào?",
    a: "Chứng chỉ IC3 Spark phù hợp cho học sinh Tiểu học & đầu THCS; IC3 Digital Literacy (GS6) dành cho học sinh THCS & THPT; còn chứng chỉ MOS (Microsoft Office Specialist: Word, Excel, PowerPoint) phù hợp cho học sinh THPT, sinh viên và người đi làm."
  },
  {
    q: "Nền tảng Cổng học viên của TA Tech Academy hỗ trợ học tập như thế nào?",
    a: "Mỗi học viên khi xếp lớp được cấp tài khoản Cổng học viên riêng để xem giáo trình, đánh dấu bài đã hoàn thành, nộp bài tập, nhận lời phê chi tiết của Thầy Tuấn Anh sau mỗi buổi và tải chứng nhận PDF. Phụ huynh có thể tra cứu tiến độ bảo mật bằng Số điện thoại kết hợp Mã tra cứu riêng của gia đình."
  },
  {
    q: "Làm sao để đăng ký học hoặc nhận tư vấn từ Thầy Nguyễn Tuấn Anh?",
    a: "Phụ huynh và học viên có thể làm bài Test đầu vào (4 phút, 12 câu) ngay trên website, để lại thông tin giữ chỗ trên ca học đang mở, hoặc liên hệ trực tiếp qua Zalo 0901 315 275 để trao đổi cùng Thầy Nguyễn Tuấn Anh."
  }
];
