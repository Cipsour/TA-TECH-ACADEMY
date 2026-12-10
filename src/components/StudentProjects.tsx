import React from 'react';
import { STUDENT_PROJECTS_DATA } from '../data/projectsData';
import { abbreviateName } from '../lib/names';
import { Play, User } from 'lucide-react';

interface StudentProjectsProps {
  /** Trang chủ: ẩn hẳn khi chưa có sản phẩm thật. Tab "Sản phẩm": hiện thông báo. */
  hideWhenEmpty?: boolean;
}

export const StudentProjects: React.FC<StudentProjectsProps> = ({ hideWhenEmpty = false }) => {
  const projects = STUDENT_PROJECTS_DATA.filter((p) => p.parentConsent && p.demoUrl.trim() !== '');

  if (projects.length === 0 && hideWhenEmpty) return null;

  return (
    <section className="py-20 bg-slate-950 border-b border-slate-800 text-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950 border border-cyan-800 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
            Sản Phẩm Học Viên
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Dự Án Do <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">Học Viên Tự Làm</span>
          </h2>
        </div>

        {projects.length === 0 ? (
          <p className="mx-auto max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center text-slate-300">
            Sản phẩm của học viên sẽ được cập nhật sau khi lớp đầu tiên hoàn thành học phần, kèm link chạy thử và sự đồng ý của phụ huynh.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project) => (
              <article
                key={project.id}
                className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden hover:border-slate-700 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-48 overflow-hidden">
                    <img src={project.thumbnail} alt={project.title} loading="lazy" className="w-full h-full object-cover opacity-90" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-slate-950/90 border border-slate-800 text-cyan-400 text-[10px] font-mono font-bold">
                      {project.projectType}
                    </span>
                  </div>
                  <div className="p-5 space-y-3">
                    <h3 className="font-bold text-base text-white">{project.title}</h3>
                    <div className="flex items-center gap-2 text-xs text-slate-300">
                      <User className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span className="font-medium">{abbreviateName(project.studentName)}</span>
                      <span>•</span>
                      <span>{project.studentAge} tuổi</span>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed">{project.description}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {project.techStack.map((tech) => (
                        <span key={tech} className="text-[10px] bg-slate-950 border border-slate-800 px-2 py-0.5 rounded text-cyan-300 font-mono">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="p-5 pt-0">
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 font-semibold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3 h-3 text-cyan-400 fill-cyan-400" />
                    <span>Xem sản phẩm</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
