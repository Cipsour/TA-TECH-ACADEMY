import React from 'react';
import { STUDENT_PROJECTS_DATA } from '../data/projectsData';
import { ArrowRight, Code2, Sparkles, User } from 'lucide-react';
import type { Register } from '../data/programs';

export const StudentProjects: React.FC<{ onOpenRegisterModal?: Register }> = ({ onOpenRegisterModal }) => {
  return (
    <section className="academy">
      <div className="academy-wrap" style={{ paddingTop: '36px', paddingBottom: '64px' }}>
        <div className="about-header">
          <span className="placement-pill">
            <Code2 size={16} /> Sản phẩm học viên tiêu biểu
          </span>
          <h1>Dự án do học viên tự lập trình</h1>
          <p>
            Từ trò chơi Scratch 2D sáng tạo đến phần mềm nhận diện hình ảnh Python và công cụ hỗ trợ ôn tập do các bạn học sinh tại TA Tech Academy thực hiện.
          </p>
        </div>

        <div className="goal-grid proof-projects-grid">
          {STUDENT_PROJECTS_DATA.map((project) => (
            <article key={project.id} className="goal-card proof-project-card">
              <img
                src={project.thumbnail}
                alt={project.title}
                className="proof-project-thumb"
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/assets/images/space-shooter.jpg';
                }}
              />
              <span className="proof-project-badge">{project.projectType}</span>
              <h3>{project.title}</h3>
              <p className="proof-student-meta">
                <User size={14} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: '4px' }} />
                Học viên: <b>{project.studentName}</b> ({project.studentAge} tuổi)
              </p>
              <p>{project.description}</p>
              <div className="proof-tech-tags">
                {project.techStack.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
              {onOpenRegisterModal && (
                <button
                  type="button"
                  onClick={() => onOpenRegisterModal(`Đăng ký học làm dự án như: ${project.title}`)}
                  className="primary"
                  style={{ marginTop: '14px', width: '100%' }}
                >
                  Học làm dự án này →
                </button>
              )}
            </article>
          ))}
        </div>

        <section className="about-hybrid-box" style={{ marginTop: '32px' }}>
          <div className="about-hybrid-top" style={{ borderBottom: 'none', paddingBottom: 0 }}>
            <div>
              <span className="placement-pill">
                <Sparkles size={15} /> Học thật · Làm sản phẩm thật
              </span>
              <h2>Em cũng muốn tự tay lập trình sản phẩm của riêng mình?</h2>
              <p>
                Làm bài đánh giá năng lực 3 phút để hệ thống chọn đúng lớp học phù hợp với độ tuổi của em, hoặc đăng ký để Thầy Nguyễn Tuấn Anh tư vấn lộ trình 1-1.
              </p>
            </div>
            <div className="academy-actions" style={{ marginTop: 0 }}>
              <a href="/test-dau-vao" className="primary">
                Làm bài Test đầu vào (3 phút) <ArrowRight size={17} />
              </a>
              {onOpenRegisterModal && (
                <button
                  type="button"
                  className="secondary-hero-btn"
                  onClick={() => onOpenRegisterModal('Tư vấn lộ trình làm sản phẩm lập trình & AI')}
                >
                  Đăng ký tư vấn với Thầy
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </section>
  );
};
