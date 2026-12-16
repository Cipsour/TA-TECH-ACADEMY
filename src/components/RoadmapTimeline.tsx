import React, { useState } from 'react';
import { ROADMAP_DATA } from '../data/roadmapData';
import { CheckCircle2, Clock, Code2, Compass, UserCheck } from 'lucide-react';

interface RoadmapTimelineProps {
  onOpenRegisterModal: (courseName?: string) => void;
}

export const RoadmapTimeline: React.FC<RoadmapTimelineProps> = ({ onOpenRegisterModal }) => {
  const [selectedItem, setSelectedItem] = useState(ROADMAP_DATA[0]);

  return (
    <section className="academy">
      <div className="academy-wrap" style={{ paddingTop: '36px', paddingBottom: '64px' }}>
        <div className="about-header">
          <span className="placement-pill">
            <Compass size={16} /> Lộ trình học tập liên thông
          </span>
          <h1>Lộ trình đào tạo Lập trình &amp; AI 72 buổi</h1>
          <p>
            Xây dựng nền tảng từ tư duy logic thuật toán, làm game Scratch 2D đến lập trình Python nâng cao và tích hợp Gemini AI. Bấm chọn từng học phần để xem chi tiết.
          </p>
        </div>

        {/* Stage Selector Buttons */}
        <div className="roadmap-steps-bar" role="group" aria-label="Chọn học phần">
          {ROADMAP_DATA.map((item) => {
            const isSelected = selectedItem.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedItem(item)}
                className="roadmap-step-btn"
              >
                <span className="roadmap-step-tag">
                  <Code2 size={14} /> Học phần {item.stageNumber}
                </span>
                <strong>{item.title.replace(/^HP\d+:\s*/, '')}</strong>
                <small>{item.duration}</small>
              </button>
            );
          })}
        </div>

        {/* Selected Stage Detail Panel */}
        <article className="roadmap-detail-card">
          <div className="roadmap-detail-main">
            <div className="roadmap-meta-row">
              <span className="enroll-badge">Học phần {selectedItem.stageNumber} / 7</span>
              <span>
                <UserCheck size={15} /> Đối tượng: <strong>{selectedItem.targetAge}</strong>
              </span>
              <span>
                <Clock size={15} /> Thời lượng: <strong>{selectedItem.duration}</strong>
              </span>
            </div>

            <h2>{selectedItem.title}</h2>
            <p>{selectedItem.description}</p>

            <div>
              <strong>Kiến thức &amp; kỹ năng đạt được sau học phần:</strong>
              <div className="roadmap-skills-list">
                {selectedItem.skillsLearned.map((skill, i) => (
                  <span key={i} className="roadmap-skill-chip">
                    <CheckCircle2 size={15} /> {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <aside className="roadmap-detail-cta">
            <strong>Đăng ký học phần này</strong>
            <h3>{selectedItem.title}</h3>
            <p>
              Học theo nhóm nhỏ (8–12 học viên) hoặc kèm 1-1 cùng Thầy Nguyễn Tuấn Anh. Kiểm tra đầu vào để có thể học vượt lên đúng học phần phù hợp.
            </p>
            <button
              type="button"
              className="primary"
              style={{ width: '100%' }}
              onClick={() => onOpenRegisterModal(selectedItem.title)}
            >
              Đăng ký tư vấn Học phần {selectedItem.stageNumber}
            </button>
            <a href="/lop-dang-mo?program=course-middle-school-roadmap">
              Xem lịch khai giảng thực tế đang mở →
            </a>
          </aside>
        </article>
      </div>
    </section>
  );
};
