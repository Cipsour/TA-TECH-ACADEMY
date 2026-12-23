import React, { useState } from 'react';
import {
  Award,
  Building2,
  CheckCircle2,
  ExternalLink,
  Globe,
  GraduationCap,
  Lock,
  Mail,
  MessageSquareQuote,
  PhoneCall,
  QrCode,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { ZaloQrCode } from './ZaloQrCode';
import {
  CLASS_POLICIES,
  INSTRUCTOR_PROFILE,
  LMS_PREVIEW_HIGHLIGHTS,
  PARENT_EXPERIENCES,
} from '../data/trustData';

interface AboutUsProps {
  onOpenRegisterModal: () => void;
}

export const AboutUs: React.FC<AboutUsProps> = ({ onOpenRegisterModal }) => {
  const [avatarFailed, setAvatarFailed] = useState(false);

  return (
    <div className="academy">
      <div className="academy-wrap" style={{ paddingTop: '36px', paddingBottom: '64px' }}>
        <div className="about-header">
          <span className="placement-pill">
            <Building2 size={16} /> Giới thiệu về TA Tech Academy
          </span>
          <h1>Học lập trình, luyện thi và ứng dụng AI cùng thầy Tuấn Anh</h1>
          <p>
            TA Tech Academy đồng hành cùng học sinh từ Tiểu học, THCS, THPT đến Sinh viên và Người đi làm trong hành trình rèn tư duy thuật toán, thi đạt chứng chỉ quốc tế và làm chủ công nghệ AI.
          </p>
        </div>

        {/* Founder / Key Instructor Spotlight */}
        <article className="about-instructor-card">
          <div className="about-avatar-box">
            {!avatarFailed ? (
              <img
                src={INSTRUCTOR_PROFILE.avatarUrl}
                alt={`Chân dung ${INSTRUCTOR_PROFILE.fullName}`}
                className="about-avatar-photo"
                onError={() => setAvatarFailed(true)}
              />
            ) : (
              <UserCheck size={48} aria-hidden="true" />
            )}
          </div>
          <div className="about-instructor-body">
            <span className="enroll-badge">
              <Award size={16} /> Giảng viên sáng lập &amp; trực tiếp giảng dạy
            </span>
            <h2>{INSTRUCTOR_PROFILE.fullName}</h2>
            <p className="about-role-line">{INSTRUCTOR_PROFILE.roleTitle}</p>
            <p>{INSTRUCTOR_PROFILE.bio}</p>
            <div className="about-contact-row">
              <a href={`tel:${INSTRUCTOR_PROFILE.phone.replace(/\s+/g, '')}`}>
                <PhoneCall size={16} /> Zalo / Điện thoại: <strong>{INSTRUCTOR_PROFILE.phone}</strong>
              </a>
              <a href={`mailto:${INSTRUCTOR_PROFILE.email}`}>
                <Mail size={16} /> {INSTRUCTOR_PROFILE.email}
              </a>
            </div>
          </div>
        </article>

        {/* Instructor Credentials & Expertise */}
        <section className="academy-block" aria-labelledby="credentials-title">
          <div className="proof-header">
            <div>
              <h2 id="credentials-title">
                <GraduationCap size={22} style={{ display: 'inline', verticalAlign: '-4px', marginRight: 8 }} aria-hidden="true" />
                Nền tảng chuyên môn, kinh nghiệm &amp; chuẩn đào tạo
              </h2>
              <p>Hồ sơ giảng dạy rõ ràng giúp phụ huynh và học viên yên tâm trước khi lựa chọn lộ trình.</p>
            </div>
            <a href="/test-dau-vao">Làm Test đầu vào 4 phút →</a>
          </div>
          <div className="trust-policy-grid">
            {INSTRUCTOR_PROFILE.credentials.map((item) => (
              <article key={item.id} className="goal-card">
                <span className="proof-project-badge">{item.category}</span>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
                {item.verifyUrl && (
                  <a href={item.verifyUrl} target="_blank" rel="noreferrer" className="trust-verify-link">
                    Xem xác thực chứng chỉ <ExternalLink size={14} aria-hidden="true" />
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* 4 Core Pillars */}
        <div className="about-pillars-grid">
          <article className="goal-card">
            <ShieldCheck size={24} />
            <h3>Chứng chỉ Quốc tế MOS &amp; IC3</h3>
            <p>
              Luyện thi chuẩn Certiport &amp; Microsoft (IC3 Spark, IC3 GS6, MOS Word/Excel/PowerPoint) thực hành trực tiếp trên phần mềm giả lập GMetrix.
            </p>
          </article>

          <article className="goal-card">
            <Users size={24} />
            <h3>Lộ trình Lập trình 72 buổi</h3>
            <p>
              Chương trình bài bản cho học sinh phổ thông gồm 7 học phần: từ Tư duy thuật toán, làm Game 2D Scratch đến lập trình Python và tích hợp AI.
            </p>
          </article>

          <article className="goal-card">
            <Sparkles size={24} />
            <h3>Cổng học tập &amp; Trợ lý AI</h3>
            <p>
              Mỗi học viên có tài khoản theo dõi tiến độ bài học, nộp bài tập tương tác, nhận lời phê chi tiết của Thầy sau từng buổi và hỏi đáp với Trợ lý AI.
            </p>
          </article>

          <article className="goal-card">
            <Award size={24} />
            <h3>Ứng dụng AI Thực chiến</h3>
            <p>
              Trang bị cho sinh viên và người đi làm kỹ năng Prompt Engineering, khai thác ChatGPT, Gemini, Claude và tự động hóa quy trình công việc.
            </p>
          </article>
        </div>

        {/* Transparent Class Policies */}
        <section className="academy-block" aria-labelledby="policies-title">
          <h2 id="policies-title">Chính sách lớp học minh bạch &amp; hỗ trợ học bù</h2>
          <p>Những quy định rõ ràng để gia đình chủ động lịch học mà không lo con bị hổng kiến thức.</p>
          <div className="trust-policy-grid">
            {CLASS_POLICIES.map((pol) => (
              <article key={pol.id} className="about-info-tile trust-policy-card">
                <strong>
                  <CheckCircle2 size={17} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} aria-hidden="true" />
                  {pol.title}
                </strong>
                <p>{pol.summary}</p>
              </article>
            ))}
          </div>
        </section>

        {/* LMS & Secure Parent Tracking Preview */}
        <section className="academy-block" aria-labelledby="lms-preview-title">
          <div className="proof-header">
            <div>
              <h2 id="lms-preview-title">
                <Lock size={20} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 8 }} aria-hidden="true" />
                Phụ huynh nhìn thấy gì sau mỗi buổi học?
              </h2>
              <p>Toàn bộ quá trình học tập được lưu minh bạch trên Cổng học viên và bảo vệ quyền riêng tư học sinh.</p>
            </div>
            <a href="/cong-hoc-vien">Mở Cổng học viên &amp; Tra cứu phụ huynh →</a>
          </div>
          <div className="goal-grid">
            {LMS_PREVIEW_HIGHLIGHTS.map((item) => (
              <article key={item.id} className="goal-card">
                <span className="proof-project-badge">{item.badge}</span>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Parent & Student Feedback */}
        <section className="academy-block" aria-labelledby="parent-feedback-title">
          <h2 id="parent-feedback-title">
            <MessageSquareQuote size={22} style={{ display: 'inline', verticalAlign: '-4px', marginRight: 8 }} aria-hidden="true" />
            Ghi nhận thực tế từ hành trình học tập
          </h2>
          <div className="goal-grid">
            {PARENT_EXPERIENCES.map((fb) => (
              <article key={fb.id} className="goal-card trust-quote-card">
                <span className="proof-project-badge">{fb.programTag}</span>
                <p className="trust-quote-text">“{fb.quote}”</p>
                <p className="trust-quote-outcome">{fb.outcome}</p>
                <div className="trust-quote-author">
                  <strong>{fb.author}</strong>
                  <span>{fb.context}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Training Modes & Zalo QR */}
        <section className="about-hybrid-box">
          <div className="about-hybrid-top">
            <div>
              <h2>
                <Globe size={22} /> Hình thức học linh hoạt (Nhóm nhỏ &amp; Kèm 1-1)
              </h2>
              <p>
                Học trực tiếp hoặc trực tuyến tương tác cao, sĩ số giới hạn 8–12 học viên/lớp để Thầy kèm sát từng em.
              </p>
            </div>
            <button type="button" className="primary" onClick={onOpenRegisterModal}>
              Đặt lịch đánh giá &amp; tư vấn cùng Thầy
            </button>
          </div>

          <div className="about-hybrid-grid">
            <div className="about-info-tile">
              <strong>Kèm sát từng học viên</strong>
              <p>Đánh giá đầu vào miễn phí để xếp đúng trình độ, theo dõi sát sao bài nộp và phụ đạo kịp thời khi học viên cần hỗ trợ.</p>
            </div>

            <div className="about-info-tile">
              <strong>Phụ huynh theo dõi bảo mật</strong>
              <p>Tra cứu điểm danh, tiến độ hoàn thành giáo trình và nhận xét của Thầy tại Cổng học viên bằng Số điện thoại kết hợp Mã tra cứu riêng (TA-XXXX-XXXX).</p>
            </div>

            <div className="about-qr-tile">
              <ZaloQrCode className="w-24 h-24 shrink-0" />
              <div>
                <strong>
                  <QrCode size={15} /> Zalo Thầy Tuấn Anh: {INSTRUCTOR_PROFILE.phone}
                </strong>
                <p>Quét mã QR hoặc bấm bên dưới để nhắn Zalo trao đổi trực tiếp với Thầy.</p>
                <a href={INSTRUCTOR_PROFILE.zaloUrl} target="_blank" rel="noreferrer">
                  Chat Zalo trực tiếp →
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
