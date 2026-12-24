import React from 'react';
import { ArrowRight, PlayCircle } from 'lucide-react';
import './intro-video.css';

type Props = { register: import('../data/programs').Register };

const VIDEO_SRC = '/assets/videos/gioi-thieu-khoa-hoc.mp4';
const POSTER_SRC = '/assets/videos/gioi-thieu-khoa-hoc-poster.jpg';

// Bám theo 4 lộ trình được giới thiệu trong video.
const TRACKS: ReadonlyArray<readonly [string, string]> = [
  ['Scratch & Python', 'Tự làm game 2D, viết phần mềm'],
  ['HSG & Olympic Tin học', 'Luyện theo từng chuyên đề thuật toán'],
  ['MOS / IC3 Spark', 'Luyện đề chứng chỉ quốc tế trên GMetrix'],
  ['AI thực chiến', 'Prompt, AI Agent, tự động hóa cho người đi làm'],
];

export function IntroVideo({ register }: Props) {
  return (
    <section id="video-gioi-thieu" className="academy-block intro-video" aria-labelledby="intro-video-title">
      <div className="intro-video-text">
        <span className="intro-video-badge"><PlayCircle size={16} aria-hidden="true" /> Video 1 phút</span>
        <h2 id="intro-video-title">Thầy Tuấn Anh giới thiệu 4 lộ trình học</h2>
        <p>Xem nhanh các lớp đang dạy, sản phẩm học viên đã làm và cách bắt đầu bằng bài test đầu vào.</p>
        <ol className="intro-video-tracks">
          {TRACKS.map(([title, copy]) => (
            <li key={title}><strong>{title}</strong><span>{copy}</span></li>
          ))}
        </ol>
        <div className="academy-actions">
          <a className="primary" href="#placement-test">Làm bài Test đầu vào <ArrowRight size={18} aria-hidden="true" /></a>
          <button type="button" onClick={() => register('Tư vấn sau khi xem video giới thiệu')}>Đăng ký tư vấn</button>
        </div>
      </div>
      <div className="intro-video-frame">
        <video
          src={VIDEO_SRC}
          poster={POSTER_SRC}
          controls
          playsInline
          preload="metadata"
          aria-label="Video giới thiệu khóa học TA Tech Academy"
        >
          Trình duyệt không hỗ trợ phát video. <a href={VIDEO_SRC}>Tải video</a>.
        </video>
      </div>
    </section>
  );
}
