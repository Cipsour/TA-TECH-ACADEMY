import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Laptop,
  Sparkles,
  Terminal,
  UserCheck,
} from 'lucide-react';

interface WorkflowSectionProps {
  onOpenRegisterModal: (courseName?: string) => void;
}

export const WorkflowSection: React.FC<WorkflowSectionProps> = ({ onOpenRegisterModal }) => {
  const [activeStep, setActiveStep] = useState<number>(1);

  const steps = [
    {
      id: 1,
      title: '1. Đánh giá năng lực & Đăng ký',
      shortTitle: '1. Đánh giá đầu vào',
      tag: 'Đầu vào',
      icon: UserCheck,
      description:
        'Học viên làm bài kiểm tra tư duy logic và kỹ năng máy tính ban đầu (4 phút, có thử thách hình ảnh) để xác định đúng trình độ và mục tiêu học tập.',
      highlights: [
        'Làm bài test đầu vào 12 câu trực tiếp trên website',
        'Tư vấn 1-1 cùng Thầy Nguyễn Tuấn Anh qua Zalo / Điện thoại',
        'Xác định rõ mục tiêu: Chứng chỉ IC3, MOS, Lập trình Scratch/Python, HSG hay AI',
      ],
      systemOutput: 'Tự động lưu hồ sơ năng lực vào hệ thống quản lý lớp học và gợi ý ca học phù hợp.',
    },
    {
      id: 2,
      title: '2. Xếp lớp & Lộ trình cá nhân hóa',
      shortTitle: '2. Xếp lớp & Lộ trình',
      tag: 'Thiết kế',
      icon: Compass,
      description:
        'Lộ trình đào tạo được sắp xếp phù hợp với độ tuổi (Tiểu học, THCS, THPT, Sinh viên & Người đi làm) và thời gian biểu của gia đình.',
      highlights: [
        'Học phần chia theo từng mốc mục tiêu từ 10 đến 72 buổi',
        'Lựa chọn học nhóm nhỏ (8–12 học viên) hoặc kèm 1-1',
        'Cấp tài khoản Cổng học viên riêng ngay khi xác nhận xếp lớp',
      ],
      systemOutput: 'Tự động khởi tạo tài khoản Cổng học viên (/cong-hoc-vien) và mở khóa giáo trình của lớp.',
    },
    {
      id: 3,
      title: '3. Học tập tương tác & Nộp bài trên LMS',
      shortTitle: '3. Học tập & Nộp bài',
      tag: 'Trải nghiệm',
      icon: Laptop,
      description:
        'Học viên tham gia buổi học trực tiếp cùng Thầy, theo dõi giáo trình, đánh dấu bài đã hoàn thành và nộp bài tập thực hành trên Cổng học viên.',
      highlights: [
        'Theo dõi % tiến độ hoàn thành từng mô-đun bài học trực quan',
        'Nộp bài tập và nhận lời phê, hướng dẫn sửa bài chi tiết từ Thầy',
        'Phụ huynh tra cứu điểm danh và nhận xét của con chỉ bằng Số điện thoại',
      ],
      systemOutput: 'Lưu tiến độ bài học theo thời gian thực và hiển thị thông báo khi Thầy chấm bài.',
    },
    {
      id: 4,
      title: '4. Thực hành dự án & Luyện đề sát thực tế',
      shortTitle: '4. Dự án & Luyện đề',
      tag: 'Thực chiến',
      icon: Terminal,
      description:
        'Tự tay xây dựng sản phẩm phần mềm, trò chơi Scratch/Python hoàn chỉnh hoặc luyện đề thi thử IC3/MOS trên phần mềm GMetrix.',
      highlights: [
        'Hoàn thiện sản phẩm công nghệ cá nhân (Game 2D, Ứng dụng Python, AI Agent)',
        'Luyện đề thi chuẩn cấu trúc Certiport IC3 Spark, IC3 GS6 và Microsoft MOS',
        'Rèn kỹ năng phân tích thuật toán và kiểm thử các trường hợp biên cho kỳ thi HSG',
      ],
      systemOutput: 'Đánh giá toàn diện kỹ năng thực hành và mức độ sẵn sàng trước kỳ thi chính thức.',
    },
    {
      id: 5,
      title: '5. Hoàn thành khóa học & Cấp chứng nhận',
      shortTitle: '5. Chứng nhận & Liên thông',
      tag: 'Đầu ra',
      icon: Award,
      description:
        'Học viên hoàn thành mục tiêu đầu ra, tải chứng nhận hoàn thành khóa học dạng PDF trên Cổng học viên và định hướng học phần nâng cao tiếp theo.',
      highlights: [
        'Sẵn sàng dự thi lấy chứng chỉ quốc tế Certiport & Microsoft hoặc kỳ thi HSG',
        'Giới thiệu sản phẩm tiêu biểu tại mục Sản phẩm học viên của Học viện',
        'Cấp chứng nhận hoàn thành PDF tải trực tiếp trên Cổng học viên',
      ],
      systemOutput: 'Cấp chứng nhận hoàn thành PDF trong hồ sơ học viên và gợi ý lộ trình nâng cao tiếp theo.',
    },
  ];

  const currentStepData = steps.find((s) => s.id === activeStep) || steps[0];

  return (
    <section className="academy">
      <div className="academy-wrap" style={{ paddingTop: '36px', paddingBottom: '64px' }}>
        <div className="about-header">
          <span className="placement-pill">
            <Sparkles size={16} /> Quy trình đào tạo 5 bước khép kín
          </span>
          <h1>Quy trình học tập tại TA Tech Academy</h1>
          <p>
            Từ bước đánh giá năng lực đầu vào miễn phí, xếp lớp cấp tài khoản học viên đến khi hoàn thiện sản phẩm thực tế và chinh phục các kỳ thi.
          </p>
        </div>

        {/* 5 Step Tabs */}
        <div className="roadmap-steps-bar" role="group" aria-label="Các bước quy trình đào tạo">
          {steps.map((step) => {
            const Icon = step.icon;
            const isActive = activeStep === step.id;
            return (
              <button
                key={step.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveStep(step.id)}
                className="roadmap-step-btn"
              >
                <span className="roadmap-step-tag">
                  <Icon size={14} /> {step.tag}
                </span>
                <strong>{step.shortTitle}</strong>
              </button>
            );
          })}
        </div>

        {/* Active Step Detail Card */}
        <article className="roadmap-detail-card">
          <div className="roadmap-detail-main">
            <div className="roadmap-meta-row">
              <span className="enroll-badge">Bước {currentStepData.id} / 5 · {currentStepData.tag}</span>
            </div>
            <h2>{currentStepData.title}</h2>
            <p>{currentStepData.description}</p>

            <div className="workflow-highlights-box">
              <strong>Hoạt động trọng tâm ở bước này:</strong>
              <ul>
                {currentStepData.highlights.map((item, idx) => (
                  <li key={idx}>
                    <CheckCircle2 size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="pipeline-note-box">
              <strong>Tự động hóa trên hệ thống:</strong> {currentStepData.systemOutput}
            </p>
          </div>

          <aside className="roadmap-detail-cta">
            <strong>Bắt đầu hành trình học tập</strong>
            <h3>{currentStepData.shortTitle}</h3>
            <p>
              Làm bài test đầu vào 4 phút ngay trên trang hoặc đăng ký để Thầy Nguyễn Tuấn Anh tư vấn lộ trình 1-1.
            </p>
            <button
              type="button"
              className="primary"
              style={{ width: '100%' }}
              onClick={() => onOpenRegisterModal(`Tư vấn lộ trình học - ${currentStepData.title}`)}
            >
              Đăng ký tư vấn ngay <ArrowRight size={16} />
            </button>
            <div className="workflow-step-nav">
              <button
                type="button"
                disabled={activeStep === 1}
                onClick={() => setActiveStep((prev) => Math.max(1, prev - 1))}
              >
                ← Bước trước
              </button>
              <button
                type="button"
                disabled={activeStep === 5}
                onClick={() => setActiveStep((prev) => Math.min(5, prev + 1))}
              >
                Bước tiếp →
              </button>
            </div>
          </aside>
        </article>
      </div>
    </section>
  );
};
