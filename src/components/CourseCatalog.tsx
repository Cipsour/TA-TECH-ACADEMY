import React, { useState } from 'react';
import { COURSES_DATA } from '../data/coursesData';
import { Course } from '../types';
import { ScratchTrial } from './Admissions';
import type { Register } from '../data/programs';
import { BookOpen, CheckCircle2, Clock, Users, X } from 'lucide-react';

const scratchCourseId = 'course-middle-school-roadmap';

interface CourseCatalogProps {
  onOpenRegisterModal: Register;
}

export const CourseCatalog: React.FC<CourseCatalogProps> = ({ onOpenRegisterModal }) => {
  const [activeCategory, setActiveCategory] = useState<string>('Tất cả');
  const [selectedCourseForDetail, setSelectedCourseForDetail] = useState<Course | null>(null);
  const [showScratchTrial, setShowScratchTrial] = useState(false);

  const categories: Array<{ id: string; label: string }> = [
    { id: 'Tất cả', label: 'Tất cả khóa học' },
    { id: 'Cấp 1 & Cấp 2', label: 'Tiểu học & THCS' },
    { id: 'Office Skills', label: 'Chứng chỉ MOS & IC3' },
    { id: 'Programming', label: 'Lập trình Scratch & Python' },
    { id: 'Applied AI', label: 'Ứng dụng AI Thực chiến' },
  ];

  const categoryLabels: Record<string, string> = {
    'Office Skills': 'Chứng chỉ Quốc tế MOS & IC3',
    Programming: 'Lập trình & Khoa học Máy tính',
    'Applied AI': 'Ứng dụng AI Thực chiến',
  };

  const filteredCourses =
    activeCategory === 'Tất cả'
      ? COURSES_DATA
      : COURSES_DATA.filter(
          (c) =>
            c.category === activeCategory ||
            (activeCategory === 'Cấp 1 & Cấp 2' &&
              (c.targetAge.includes('Tiểu học') || c.targetAge.includes('THCS'))),
        );

  return (
    <section id="courses" className="academy">
      <div className="academy-wrap" style={{ paddingTop: '28px', paddingBottom: '64px' }}>
        <div className="about-header">
          <span className="placement-pill">Chương trình đào tạo chuẩn</span>
          <h1>Danh mục Khóa học &amp; Chứng chỉ</h1>
          <p>
            Luyện thi chứng chỉ quốc tế Certiport IC3 Spark, Microsoft MOS, Lộ trình Lập trình 72 buổi THCS và Ứng dụng AI Thực chiến.
          </p>
          <div className="chips" style={{ marginTop: '14px' }}>
            <a href="/luyen-thi" className="secondary-hero-btn">
              🏆 Luyện thi HSG &amp; Olympic Tin học →
            </a>
            <a href="/huong-nghiep" className="secondary-hero-btn">
              🧭 Khám phá &amp; Định hướng Ngành Công nghệ →
            </a>
            <a href="/roadmap" className="secondary-hero-btn">
              🗺️ Xem Lộ trình 72 buổi liên thông →
            </a>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="chips" role="group" aria-label="Lọc danh mục khóa học" style={{ marginBottom: '22px' }}>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={activeCategory === cat.id}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Course Cards Grid */}
        <div className="catalog-grid">
          {filteredCourses.map((course) => (
            <article key={course.id} className="catalog-card">
              <div className="catalog-cover-wrap">
                <img
                  src={course.coverImage}
                  alt={course.title}
                  className="catalog-cover-img"
                  loading="lazy"
                />
                <span className="proof-project-badge catalog-cat-badge">
                  {categoryLabels[course.category] || course.category}
                </span>
                <a
                  href={'/lop-dang-mo?program=' + encodeURIComponent(course.id)}
                  className="catalog-schedule-link"
                >
                  Xem ca học &amp; học phí →
                </a>
              </div>

              <div className="catalog-card-body">
                <h3>{course.title}</h3>
                <div className="catalog-meta-row">
                  <span>
                    <Users size={15} /> {course.targetAge}
                  </span>
                  <span>
                    <Clock size={15} /> {course.duration}
                  </span>
                </div>
                <p>{course.description}</p>

                <ul className="catalog-highlights">
                  {course.highlights.slice(0, 3).map((h, idx) => (
                    <li key={idx}>
                      <CheckCircle2 size={15} />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                {course.id === scratchCourseId && (
                  <button
                    type="button"
                    className="secondary-hero-btn"
                    style={{ width: '100%', marginTop: '10px' }}
                    onClick={() => {
                      setShowScratchTrial(true);
                      setSelectedCourseForDetail(course);
                    }}
                  >
                    Chơi thử &amp; xem sản phẩm em sẽ làm →
                  </button>
                )}

                <div className="catalog-card-actions">
                  <button
                    type="button"
                    className="secondary-hero-btn"
                    onClick={() => {
                      setShowScratchTrial(false);
                      setSelectedCourseForDetail(course);
                    }}
                  >
                    Xem khung chương trình
                  </button>
                  <button
                    type="button"
                    className="primary"
                    onClick={() => onOpenRegisterModal(course.title)}
                  >
                    Đăng ký khóa học
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Syllabus Detail Modal */}
      {selectedCourseForDetail && (
        <div className="catalog-modal-backdrop" role="dialog" aria-modal="true" aria-label={selectedCourseForDetail.title}>
          <div className="catalog-modal-box">
            <button
              type="button"
              onClick={() => setSelectedCourseForDetail(null)}
              className="catalog-modal-close"
              aria-label="Đóng"
            >
              <X size={20} />
            </button>

            <span className="placement-pill">
              Khung chương trình · {categoryLabels[selectedCourseForDetail.category] || selectedCourseForDetail.category}
            </span>
            <h2>{selectedCourseForDetail.title}</h2>
            <p>{selectedCourseForDetail.description}</p>

            {selectedCourseForDetail.id === scratchCourseId && (
              <div className="chips" role="group" aria-label="Nội dung khóa học" style={{ margin: '12px 0' }}>
                <button
                  type="button"
                  aria-pressed={showScratchTrial}
                  onClick={() => setShowScratchTrial(true)}
                >
                  Chơi thử &amp; sản phẩm
                </button>
                <button
                  type="button"
                  aria-pressed={!showScratchTrial}
                  onClick={() => setShowScratchTrial(false)}
                >
                  Khung chương trình 7 học phần
                </button>
              </div>
            )}

            {showScratchTrial ? (
              <div style={{ display: 'grid', gap: '14px' }}>
                <div className="academy scratch-preview">
                  <ScratchTrial
                    register={(goal, ctx) => {
                      setSelectedCourseForDetail(null);
                      onOpenRegisterModal(goal, ctx);
                    }}
                  />
                </div>
                <h3>Sản phẩm em có thể tự làm sau học phần Scratch</h3>
                <div className="placement-track-grid">
                  <div className="about-info-tile">
                    <strong>Hoạt cảnh tương tác</strong>
                    <p>Nhân vật do em chọn di chuyển, đổi trang phục và phản hồi khi bấm phím.</p>
                  </div>
                  <div className="about-info-tile">
                    <strong>Game né chướng ngại có điểm số</strong>
                    <p>Vật cản xuất hiện theo lượt, điểm tăng khi tránh được và kết thúc khi va chạm.</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="catalog-modules-list">
                {selectedCourseForDetail.modules.map((m) => (
                  <article key={m.id} className="catalog-module-item">
                    <strong>
                      <BookOpen size={16} /> {m.title}
                    </strong>
                    <ul>
                      {m.lessons.map((l) => (
                        <li key={l.id}>
                          <span>• {l.title}</span>
                          <small>{l.duration}</small>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            )}

            <div className="catalog-modal-footer">
              <button
                type="button"
                className="secondary-hero-btn"
                onClick={() => setSelectedCourseForDetail(null)}
              >
                Đóng
              </button>
              <button
                type="button"
                className="primary"
                onClick={() => {
                  const title = selectedCourseForDetail.title;
                  setSelectedCourseForDetail(null);
                  onOpenRegisterModal(title);
                }}
              >
                Đăng ký khóa học này
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
