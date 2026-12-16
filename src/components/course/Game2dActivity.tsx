import React from 'react';
import { CASE_STUDY_PATH, COURSE_PATH, PHASES, SESSION_COUNT, SESSION_MINUTES } from '../../content/game-course';
import { WORSE_AND_WORSE } from '../../content/case-studies/worse-and-worse';
import { MediaGrid } from '../case-study/MediaFigure';
import { TRIAL_MEDIA } from '../../content/game-course';

/** Nội dung hộp thoại "Góc khám phá": giới thiệu ngắn, dẫn sang trang khóa học và case study. */
export const Game2dActivity: React.FC = () => (
  <>
    <p>
      Em vẽ nhân vật bằng bút chì, chụp bằng điện thoại, rồi tự viết code để nhân vật đi, nói chuyện và chọn đường trong game của mình.
      Khóa học có {SESSION_COUNT} buổi × {SESSION_MINUTES} phút, không dùng AI làm hộ.
    </p>
    <ol>
      {PHASES.map((p) => (
        <li key={p.id}><strong>{p.name}</strong> (buổi {p.sessions[0].number}–{p.sessions[p.sessions.length - 1].number}): {p.result}</li>
      ))}
    </ol>
    <aside className="discovery-practice">
      <h3>Thử ngay tại nhà</h3>
      <p>Vẽ một nhân vật đứng thẳng trên giấy trắng, cao khoảng 8–10 cm. Chụp ảnh và nghĩ xem nhân vật sẽ đi về hướng nào đầu tiên.</p>
    </aside>
    <MediaGrid items={TRIAL_MEDIA} />
    <a href={COURSE_PATH}>Xem lộ trình {SESSION_COUNT} buổi và đăng ký học thử</a>
    {WORSE_AND_WORSE.published && <a href={CASE_STUDY_PATH}>Xem hành trình làm game của một bạn lớp 6</a>}
  </>
);
