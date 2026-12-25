import React, { useEffect } from 'react';
import { ArrowRight, PlayCircle } from 'lucide-react';
import './intro-video.css';

type Props = { register: import('../data/programs').Register };

const VIDEO_SRC = '/assets/videos/gioi-thieu-khoa-hoc.mp4';
const POSTER_SRC = '/assets/videos/gioi-thieu-khoa-hoc-poster.jpg';
// Cờ trên <html> để CSS ẩn nút chat nổi (mobile) khi video đang phát, tránh che thanh điều khiển.
const PLAYING_ATTR = 'data-intro-video-playing';
const setPlaying = (on: boolean) => document.documentElement.toggleAttribute(PLAYING_ATTR, on);

// Lấy theo chữ trên màn hình và phụ đề của video (lộ trình 01–04).
const TRACKS: ReadonlyArray<readonly [string, string]> = [
  ['Scratch & Python', 'Tự làm game 2D, viết phần mềm'],
  ['HSG & Olympic Tin học', 'Theo từng chuyên đề thuật toán'],
  ['MOS / IC3 Spark', 'Chứng chỉ quốc tế, luyện đề trên GMetrix'],
  ['AI thực chiến', 'Cho người đi làm: viết prompt, AI Agent, tự động hóa'],
];

export function IntroVideo({ register }: Props) {
  useEffect(() => () => setPlaying(false), []);
  return (
    <section id="video-gioi-thieu" className="academy-block intro-video" aria-labelledby="intro-video-title">
      <div className="intro-video-text">
        <span className="intro-video-badge"><PlayCircle size={16} aria-hidden="true" /> Video 56 giây</span>
        <h2 id="intro-video-title">Thầy Tuấn Anh giới thiệu 4 lộ trình học</h2>
        <p>Xem nhanh 4 lộ trình học, sản phẩm học viên đã làm và cách bắt đầu bằng bài test đầu vào 3 phút.</p>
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
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          aria-label="Video giới thiệu khóa học TA Tech Academy"
        >
          Trình duyệt không hỗ trợ phát video. <a href={VIDEO_SRC}>Tải video</a>.
        </video>
      </div>
    </section>
  );
}
