import React from 'react';
import { PlayCircle, CheckCircle2, ArrowRight } from 'lucide-react';

interface IntroVideoProps {
  onOpenRegisterModal: (courseName?: string) => void;
}

const VIDEO_SRC = '/assets/videos/gioi-thieu-khoa-hoc.mp4';
const POSTER_SRC = '/assets/videos/gioi-thieu-khoa-hoc-poster.jpg';

const HIGHLIGHTS: readonly string[] = [
  'Lộ trình học rõ ràng theo từng độ tuổi',
  'Học qua dự án thực tế: game, AI, web',
  'Lớp nhỏ, giáo viên kèm sát từng học viên',
];

export const IntroVideo: React.FC<IntroVideoProps> = ({ onOpenRegisterModal }) => {
  return (
    <section
      id="video-gioi-thieu"
      aria-labelledby="intro-video-title"
      className="py-16 sm:py-20 bg-slate-950 border-b border-slate-800"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Video dọc 9:16 */}
          <div className="order-1 md:order-2 flex justify-center">
            <div className="w-full max-w-[340px] rounded-3xl p-2 bg-slate-900 border border-slate-800 shadow-2xl shadow-cyan-500/10">
              <video
                className="w-full aspect-[9/16] rounded-2xl bg-black object-cover"
                src={VIDEO_SRC}
                poster={POSTER_SRC}
                controls
                playsInline
                preload="metadata"
                aria-label="Video giới thiệu khóa học TA Tech Academy"
              >
                Trình duyệt của bạn không hỗ trợ phát video.
              </video>
            </div>
          </div>

          {/* Nội dung */}
          <div className="order-2 md:order-1 space-y-5 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-800/50 text-cyan-400 text-xs font-medium">
              <PlayCircle className="w-4 h-4" />
              <span>Video 1 phút</span>
            </div>
            <h2
              id="intro-video-title"
              className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white"
            >
              Giới thiệu khóa học tại TA Tech Academy
            </h2>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              Xem nhanh cách Thầy Tuấn Anh tổ chức lớp học, các lộ trình đang mở và những sản phẩm học viên làm được sau khóa học.
            </p>
            <ul className="space-y-3 text-sm sm:text-base text-slate-300 max-w-md mx-auto md:mx-0 text-left">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => onOpenRegisterModal()}
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
            >
              <span>Đăng Ký Học Thử Miễn Phí</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
