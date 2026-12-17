import { useEffect, useRef, useState } from 'react';
import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import { Briefcase, Home, Pause, Play, RotateCcw, SkipForward, Target } from 'lucide-react';
import type { AiScene as Scene, RealWorld } from '../data/aiScenes';

/** Thời gian mỗi khung hiển thị trước khi sang khung tiếp (ms). */
const FRAME_MS = 2600;

/** Đoạn minh họa phát lần lượt từng khung, như một mẩu truyện tranh ngắn. */
export function AiScene({scene}: {scene: Scene}) {
  const reduce = useReducedMotion() ?? false;
  const total = scene.frames.length;
  const [shown, setShown] = useState(reduce ? total : 1);
  const [playing, setPlaying] = useState(false);
  const started = useRef(false);
  const box = useRef<HTMLElement>(null);
  const done = shown >= total;

  // Sang bài khác hoặc người dùng bật giảm chuyển động: đặt lại từ đầu.
  // Giảm chuyển động thì hiện đủ các khung và không tự phát.
  useEffect(() => {
    started.current = false;
    setPlaying(false);
    setShown(reduce ? total : 1);
  }, [scene, reduce, total]);

  // Tự phát khi cuộn tới đoạn minh họa lần đầu, trừ khi người dùng bật giảm chuyển động.
  useEffect(() => {
    if (reduce || !box.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        setPlaying(true);
      }
    }, {threshold: 0.45});
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [reduce, scene]);

  useEffect(() => {
    if (!playing) return;
    if (done) { setPlaying(false); return; }
    const timer = window.setTimeout(() => setShown(n => Math.min(n + 1, total)), FRAME_MS);
    return () => window.clearTimeout(timer);
  }, [playing, shown, done, total]);

  function replay() {
    started.current = true;
    setShown(1);
    setPlaying(!reduce);
  }

  return <MotionConfig reducedMotion="user"><section className="ai-scene" ref={box} aria-labelledby="ai-scene-title">
    <small>MINH HỌA · {shown}/{total}</small>
    <h2 id="ai-scene-title">{scene.title}</h2>
    <ol aria-live="polite">
      {scene.frames.slice(0, shown).map((frame, i) =>
        <motion.li key={i} className={['scene-' + (frame.who ?? 'note'), frame.tone ? 'scene-' + frame.tone : ''].join(' ')}
          initial={{opacity: 0, y: 14, scale: .96}} animate={{opacity: 1, y: 0, scale: 1}} transition={{duration: .45}}>
          <motion.span className="scene-icon" aria-hidden="true"
            initial={{rotate: -14, scale: .4}} animate={{rotate: 0, scale: 1}} transition={{type: 'spring', stiffness: 260, damping: 14, delay: .1}}>
            {frame.icon}
          </motion.span>
          <p>
            {frame.who && <b className="scene-who">{frame.who === 'em' ? 'Em' : 'Trợ lý AI'}</b>}
            {frame.text}
          </p>
        </motion.li>)}
    </ol>
    <div className="scene-bar">
      <div className="scene-dots" aria-hidden="true">
        {scene.frames.map((_, i) => <span key={i} className={i < shown ? 'on' : ''}/>)}
      </div>
      {done
        ? <button onClick={replay}><RotateCcw size={17}/> Xem lại</button>
        : <>
          <button onClick={() => setPlaying(!playing)} aria-pressed={playing}>
            {playing ? <><Pause size={17}/> Tạm dừng</> : <><Play size={17}/> Phát</>}
          </button>
          <button onClick={() => { setPlaying(false); setShown(n => Math.min(n + 1, total)); }}>
            <SkipForward size={17}/> Khung tiếp
          </button>
        </>}
    </div>
  </section></MotionConfig>;
}

/** Khối "Ngoài lớp học": tình huống thật, ai dùng kỹ năng này, thử thách trong tuần. */
export function AiRealWorld({info}: {info: RealWorld}) {
  const rows = [
    {Icon: Home, label: 'Tình huống thật', text: info.situation},
    {Icon: Briefcase, label: 'Ai dùng kỹ năng này', text: info.people},
    {Icon: Target, label: 'Thử trong tuần này', text: info.challenge},
  ];
  return <section className="ai-real" aria-labelledby="ai-real-title">
    <h2 id="ai-real-title">Ngoài lớp học</h2>
    <ul>{rows.map(({Icon, label, text}) => <li key={label}>
      <Icon size={22} aria-hidden="true"/>
      <p><b>{label}</b>{text}</p>
    </li>)}</ul>
  </section>;
}
