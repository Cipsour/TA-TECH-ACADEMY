import React from 'react';
import { Play, User } from 'lucide-react';
import { STUDENT_PROJECTS_DATA } from '../data/projectsData';
import { abbreviateName } from '../lib/names';
import { Section } from './ui/Section';

/**
 * Sản phẩm học viên thật (có link + phụ huynh đồng ý). Chưa có → không render gì,
 * để trang không có khối rỗng hoặc dữ liệu mẫu.
 */
export const StudentProjects: React.FC = () => {
  const projects = STUDENT_PROJECTS_DATA.filter((p) => p.parentConsent && p.demoUrl.trim() !== '');
  if (projects.length === 0) return null;

  return (
    <Section id="san-pham" eyebrow="Sản phẩm học viên" title="Các bạn đã tự làm được gì">
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <li key={p.id} className="rounded-3xl border border-line overflow-hidden flex flex-col">
            <img src={p.thumbnail} alt={p.title} loading="lazy" className="h-44 w-full object-cover" />
            <div className="p-5 flex-1 flex flex-col gap-2">
              <p className="text-sm font-bold text-brand-700">{p.projectType}</p>
              <h3 className="text-lg font-extrabold text-ink">{p.title}</h3>
              <p className="flex items-center gap-2 text-ink-muted">
                <User className="w-4 h-4" /> {abbreviateName(p.studentName)} · {p.studentAge} tuổi
              </p>
              <p className="text-ink-soft">{p.description}</p>
              <a href={p.demoUrl} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex min-h-11 items-center gap-2 font-bold text-brand-700 underline">
                <Play className="w-4 h-4" /> Xem sản phẩm
              </a>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
};
