import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronRight, Search } from 'lucide-react';
import { AI_PATH, chapterOf, chapters, lessonPath, levelName, library, searchLessons } from '../data/aiLibrary';
import AiReader from './AiReader';
import AiGuides from './AiGuides';
import './ai-learning.css';

const progressKey = 'ta_ai_completed_v1';
function readProgress(): number[] {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey) || '[]');
    return Array.isArray(saved) ? library.filter(l => saved.includes(l.id)).map(l => l.id) : [];
  } catch { return []; }
}

function Notebook() {
  return <svg className="ai-art" aria-hidden="true" viewBox="0 0 320 228" fill="none">
    <g stroke="#d9efad" strokeWidth="2" strokeLinecap="round">
      <path d="M30 71h18m-9-9v18m235 81h22m-11-11v22M248 20h14m-7-7v14"/>
      <path d="M22 166q-7 33 44 31m-11-8 11 8-9 9" strokeDasharray="4 5"/>
    </g>
    <g transform="rotate(-9 150 110)">
      <rect x="75" y="28" width="151" height="184" rx="12" fill="#7ab795"/>
      <rect x="65" y="18" width="152" height="185" rx="12" fill="#fff9e8"/>
      <path d="M90 18v185" stroke="#e7a28b"/>
      {[50,82,114,146,178].map(y=><path key={y} d={'M58 '+y+'h18'} stroke="#2b8977" strokeWidth="7" strokeLinecap="round"/>)}
      {[58,80,102,124,146,168].map(y=><path key={y} d={'M94 '+y+'h114'} stroke="#bad5cb"/>)}
      <path d="M107 52h47m-47 22h91m-91 22h75m-75 22h52" stroke="#265749" strokeWidth="6" strokeLinecap="round"/>
      <path d="M103 139l8 8 16-20" stroke="#458046" strokeWidth="6" strokeLinecap="round"/>
    </g>
    <path d="M223 137l52 58" stroke="#102e28" strokeWidth="24" strokeLinecap="round"/>
    <path d="M223 133l52 58" stroke="#ffc566" strokeWidth="16" strokeLinecap="round"/>
    <circle cx="204" cy="107" r="49" fill="#154b43" stroke="#cff39c" strokeWidth="9"/>
    <path d="M186 96c0-22 37-22 37-2 0 14-19 11-19 26" stroke="#fffbe8" strokeWidth="8" strokeLinecap="round"/>
    <circle cx="204" cy="134" r="4.8" fill="#fffbe8"/>
  </svg>;
}

export default function AiLearning({slug}: {slug: string}) {
  const [done, setDone] = useState(readProgress);
  const [temporary, setTemporary] = useState(false);
  useEffect(() => {
    const refresh = () => setDone(readProgress());
    const restore = (e: PageTransitionEvent) => { if (e.persisted) refresh(); };
    window.addEventListener('pageshow', restore);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('pageshow', restore);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  function complete(id: number) {
    const next = [...new Set([...readProgress(), ...done, id])];
    setDone(next);
    try { localStorage.setItem(progressKey, JSON.stringify(next)); }
    catch { setTemporary(true); }
  }
  const item = library.find(l => lessonPath(l.id) === '/' + slug);
  return <div className="ai-study"><div className="ai-wrap">
    <nav className="ai-crumb" aria-label="Đường dẫn">
      <a href="/kham-pha"><ArrowLeft size={17}/> Góc khám phá</a>
      {item && <><ChevronRight size={16}/><a href={'/' + AI_PATH + '#bai-' + item.id}>Học cùng AI</a></>}
    </nav>
    {item ? <AiReader item={item} complete={() => complete(item.id)} completed={done.includes(item.id)} temporary={temporary}/> : <Library done={done}/>}
  </div></div>;
}

function Library({done}: {done: number[]}) {
  const [q, setQ] = useState('');
  const [level, setLevel] = useState('');
  const [group, setGroup] = useState('');
  const [pending, setPending] = useState(false);
  const list = searchLessons(q, level, group).filter(l => !pending || !done.includes(l.id));
  const next = library.find(l => !done.includes(l.id));
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'center'});
  }, []);
  function reset() { setQ(''); setGroup(''); setLevel(''); setPending(false); }
  return <>
    <section className="ai-banner">
      <div>
        <div className="ai-kicker"><BookOpen size={18}/> {library.length} bài miễn phí · Từ lớp 6 đến đại học</div>
        <h1>Học cùng <em>AI</em></h1>
        <p>AI trả lời rất tự tin. Em sẽ kiểm tra bằng cách nào? Thử một tình huống, tự tìm bằng chứng rồi đối chiếu với thầy.</p>
        <a className="ai-btn" href={lessonPath(next?.id ?? 1)}>{!next ? 'Ôn lại từ đầu' : done.length ? 'Học tiếp bài ' + next.id : 'Bắt đầu bài 01'} <ArrowRight size={18}/></a>
      </div>
      <Notebook/>
    </section>
    <div className="ai-progress">
      <span><b>{done.length}/{library.length}</b> bài đã hoàn thành trên trình duyệt này</span>
      <progress aria-label="Tiến độ học" value={done.length} max={library.length}/>
      <span>Không cần tài khoản AI</span>
    </div>
    <AiGuides/>
    <section aria-label="Danh sách bài học" className="ai-lessons">
      <div className="ai-filters">
        <label><Search size={18}/><input type="search" aria-label="Tìm bài học" placeholder="Tìm số bài, từ khóa…" value={q} onChange={e=>setQ(e.target.value)}/></label>
        <select aria-label="Lọc theo mức bắt đầu" value={level} onChange={e=>setLevel(e.target.value)}>
          <option value="">Mọi trình độ</option>
          {['6','8','10','SV'].map(l=><option key={l} value={l}>{levelName(l)}</option>)}
        </select>
        <select aria-label="Lọc chủ đề" value={group} onChange={e=>setGroup(e.target.value)}>
          <option value="">Tất cả chủ đề</option>
          {chapters.map((c,i)=><option key={c} value={i+1}>{i+1}. {c}</option>)}
        </select>
      </div>
      <div className="ai-filter-info">
        <span role="status">{list.length} bài học</span>
        <label><input type="checkbox" checked={pending} onChange={e=>setPending(e.target.checked)}/> Chưa hoàn thành</label>
        {(q || level || group || pending) && <button onClick={reset}>Xóa bộ lọc</button>}
      </div>
      {!list.length && <p className="ai-empty">{pending && !next ? 'Em đã hoàn thành tất cả các bài!' : 'Chưa tìm thấy bài phù hợp. Em thử từ khóa khác hoặc xóa bộ lọc nhé.'}</p>}
      {chapters.map((name,i)=>{
        const items = list.filter(l => chapterOf(l.id)===i);
        return items.length > 0 && <section className="ai-group" key={name}>
          <h2><span>Chủ đề {i+1}</span>{name}</h2>
          <div className="ai-grid">{items.map(l=><a id={'bai-'+l.id} key={l.id} href={lessonPath(l.id)}>
            <span className="ai-number">{String(l.id).padStart(2,'0')}</span>
            <span><b>{l.title}</b><small>{levelName(l.level)} · 5–10 phút {done.includes(l.id) && ' · Đã hoàn thành'}</small></span>
            {done.includes(l.id) ? <CheckCircle2 size={20}/> : <ChevronRight size={19}/>}
          </a>)}</div>
        </section>;
      })}
    </section>
  </>;
}
