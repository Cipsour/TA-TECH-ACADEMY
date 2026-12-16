import React, { useEffect, useId, useReducer, useState } from 'react';
import { ArrowRight, BookOpen, Compass, Trophy, Route, Rocket, RotateCcw, Sparkles, CheckCircle2, Award, Code2, ShieldCheck } from 'lucide-react';
import './admissions.css';
// Hai khối nặng dưới đây tải theo nhu cầu để trang chủ vẽ sớm hơn.
const OpenClasses = React.lazy(() => import('./School').then(m => ({ default: m.OpenClasses })));
const PlacementTest = React.lazy(() => import('./PlacementTest').then(m => ({ default: m.PlacementTest })));
const InteractiveLessonPlayer = React.lazy(() =>
  import('./InteractiveLessonPlayer').then(m => ({ default: m.InteractiveLessonPlayer })),
);
import { STUDENT_PROJECTS_DATA } from '../data/projectsData';
import { aiCareers } from '../data/articles';
import { HOME_TRIAL_CARDS, INTERACTIVE_LESSONS } from '../data/interactiveLessons';
import { CLASS_POLICIES, PARENT_EXPERIENCES } from '../data/trustData';

type Props = { register: import('../data/programs').Register };
export const career = 'Khám phá ngành học công nghệ';
export const olympic = 'Luyện thi Olympic & HSG Tin học';
export const pages = [
  { path: 'courses', title: 'Lập trình, AI & chứng chỉ', copy: 'Học qua dự án hoặc chuẩn bị cho chứng chỉ IC3, MOS.', icon: BookOpen, action: 'Xem khóa học' },
  { path: 'luyen-thi', title: 'Olympic & HSG Tin học', copy: 'Rèn tư duy thuật toán và luyện đề theo mục tiêu thi.', icon: Trophy, action: 'Xem lộ trình ôn thi' },
  { path: 'huong-nghiep', title: 'Khám phá ngành công nghệ', copy: 'Tìm hiểu ngành học qua những việc em thích làm.', icon: Compass, action: 'Khám phá ngành phù hợp' },
];

const diagnosticQuestions: Array<{
  q: string;
  options: Array<{ label: string; score: number; tag?: string; program?: string; title?: string }>;
}> = [
  {
    q: 'Câu 1/3 (Nền tảng): Em đã từng viết lệnh hay kéo thả khối lệnh bao giờ chưa?',
    options: [
      { label: 'Chưa từng, em mới bắt đầu', score: 1, tag: 'Mới bắt đầu' },
      { label: 'Đã từng ghép khối Scratch / làm game nhỏ', score: 2, tag: 'Đã biết Scratch' },
      { label: 'Đã từng viết code Python / C++ cơ bản', score: 3, tag: 'Đã biết Code' },
    ],
  },
  {
    q: 'Câu 2/3 (Tư duy vòng lặp): Nếu nhân vật bước 3 bước mỗi lần lặp và lặp 4 lần, nhân vật đi được bao nhiêu bước?',
    options: [
      { label: '7 bước (3 + 4)', score: 0, tag: 'Cần rèn tư duy lặp' },
      { label: '12 bước (3 × 4)', score: 2, tag: 'Hiểu rõ vòng lặp' },
      { label: '34 bước', score: 0, tag: 'Cần rèn tư duy lặp' },
    ],
  },
  {
    q: 'Câu 3/3 (Mục tiêu ưu tiên): Trong 3 tháng tới, em hào hứng nhất với mục tiêu nào?',
    options: [
      { label: 'Tự làm Game & Ứng dụng sáng tạo (Scratch / Python)', score: 1, tag: 'Làm Game & App', program: 'course-middle-school-roadmap', title: 'Lộ trình Lập trình THCS (Scratch & Python)' },
      { label: 'Rèn thuật toán & Thi Học sinh giỏi / Olympic Tin học', score: 3, tag: 'Thi HSG / Olympic', program: 'hsg', title: 'Luyện thi Olympic & HSG Tin học' },
      { label: 'Đạt chứng chỉ Tin học Quốc tế IC3 / MOS điểm cao', score: 2, tag: 'Chứng chỉ MOS / IC3', program: 'course-mos-mastery', title: 'Luyện thi Chứng chỉ Quốc tế MOS / IC3' },
    ],
  },
];

export function Example({ compact = false, register }: { compact?: boolean; register?: import('../data/programs').Register }) {
  const [open, setOpen] = useState(false);
  const [answer,setAnswer]=useState(''); const [attempt,setAttempt]=useState('');
  const isCorrect = Number(attempt) === 7;
  return <div className="exercise">
    <div className="exercise-label"><Route size={18}/> Bài tập thuật toán</div>
    <h2>Tìm đường đi ngắn nhất</h2>
    <p>Từ A đến C, đi theo đường nào để quãng đường ngắn nhất?</p>
    <svg viewBox="0 0 330 110" role="img" aria-label="Tam giác có cạnh AB dài 3 km, BC dài 4 km, AC dài 9 km">
      <path d="M38 79 L165 25 L292 79 Z" fill="none" stroke="#82b6a7" strokeWidth="2"/>
      {[[38,79,'A'],[165,25,'B'],[292,79,'C']].map(([x,y,t])=><g key={t}><circle cx={x} cy={y} r="16" fill="#d8f6ad"/><text x={x} y={Number(y)+5} textAnchor="middle" fill="#153e34">{t}</text></g>)}
      <g fill="#fff" textAnchor="middle" fontSize="14"><text x="91" y="40">3 km</text><text x="237" y="40">4 km</text><text x="165" y="100">9 km</text></g>
    </svg>
    {!compact && <form onSubmit={e=>{e.preventDefault();setAttempt(answer.trim());setOpen(true);}}><label>Đường ngắn nhất dài bao nhiêu km?<input type="number" min="0" required value={answer} onChange={e=>setAnswer(e.target.value)}/></label><button>Kiểm tra đáp án →</button></form>}
    {attempt && <p role="status">{isCorrect ? 'Chính xác! Em có tư duy tối ưu đường đi (Thuật toán Dijkstra cơ bản).' : 'Hãy so sánh cả hai tuyến đường.'}</p>}
    <button aria-expanded={open} onClick={()=>setOpen(!open)}>{open ? 'Thu gọn lời giải' : 'Xem lời giải'} <ArrowRight size={16}/></button>
    {open && <p role="status">Đi qua B dài 3 + 4 = 7 km, ngắn hơn đường trực tiếp dài 9 km.{!compact && ' Hãy thử đổi AC thành 6 km. Khi đó em sẽ chọn đường nào?'}</p>}
    {isCorrect && register && (
      <div className="diagnostic-pass-box">
        <p><Sparkles size={16}/> Em đã giải đúng bài toán đồ thị cơ bản! Đăng ký nhận lộ trình luyện thuật toán phù hợp ngay:</p>
        <button type="button" className="diagnostic-cta-btn" onClick={() => register(olympic, { notes: 'Test đầu vào Thuật toán: Giải đúng bài toán Đường đi ngắn nhất (7km)' })}>
          Nhận lộ trình & Giữ chỗ lớp Thuật toán →
        </button>
      </div>
    )}
  </div>;
}

const obstacles = [1, 2, 0];
const flightTime = 850;
type TrialState = { lane: number; passed: number; phase: 'ready' | 'flying' | 'crashed' | 'finished' };
type TrialAction = { type: 'pick'; lane: number } | { type: 'move'; delta: number } | { type: 'launch' | 'arrive' | 'restart' };
const initialTrial: TrialState = { lane: 1, passed: 0, phase: 'ready' };

function runTrial(state: TrialState, action: TrialAction): TrialState {
  switch (action.type) {
    case 'pick':
    case 'move':
      if (state.phase !== 'ready' && state.phase !== 'flying') return state;
      return { ...state, lane: action.type === 'pick' ? action.lane : Math.max(0, Math.min(2, state.lane + action.delta)) };
    case 'launch':
      return state.phase === 'ready' ? { ...state, phase: 'flying' } : state;
    case 'arrive': {
      if (state.phase !== 'flying') return state;
      if (state.lane === obstacles[state.passed]) return { ...state, phase: 'crashed' };
      const passed = state.passed + 1;
      return { ...state, passed, phase: passed === obstacles.length ? 'finished' : 'ready' };
    }
    case 'restart':
      return initialTrial;
  }
}

export function ScratchTrial({
  showClasses = true,
  showTitle = true,
  register,
}: {
  showClasses?: boolean;
  showTitle?: boolean;
  register?: import('../data/programs').Register;
} = {}) {
  const [{lane, passed, phase}, dispatch] = useReducer(runTrial, initialTrial);
  const [quizOpen, setQuizOpen] = useState(false);
  const [answers, setAnswers] = useState<number[]>([]);
  const headingId = useId();
  const flying = phase === 'flying';
  const crashed = phase === 'crashed';
  const finished = phase === 'finished';
  const shipPosition = {left: (lane + .5) * 100 / 3 + '%'};
  useEffect(() => {
    if (!flying) return;
    const timer = window.setTimeout(() => dispatch({type:'arrive'}), window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : flightTime);
    return () => window.clearTimeout(timer);
  }, [flying]);

  const quizDone = answers.length === diagnosticQuestions.length;
  const totalScore = answers.reduce((acc, ansIdx, qIdx) => acc + (diagnosticQuestions[qIdx].options[ansIdx]?.score || 0), 0);
  const chosenGoalOption = diagnosticQuestions[2].options[answers[2]] as { label: string; program?: string; title?: string } | undefined;
  const recommendedLevel = totalScore >= 6 ? 'Lớp Tăng tốc / Đội tuyển Thuật toán (Python & C++)' : totalScore >= 4 ? 'Lớp Phát triển Dự án Game & Python Thực chiến' : 'Lớp Nền tảng Tư duy Lập trình & Scratch Sáng tạo';
  const diagnosticSummary = quizDone
    ? `Test đầu vào: Vượt 3/3 chướng ngại vật (300đ) | Trắc nghiệm: ${totalScore}/8 điểm (${diagnosticQuestions[0].options[answers[0]]?.tag}, ${diagnosticQuestions[1].options[answers[1]]?.tag}) | Đề xuất: ${recommendedLevel}`
    : '';

  return <section className="exercise scratch-trial" aria-labelledby={showTitle ? headingId : undefined} aria-label={showTitle ? undefined : "Trò chơi phi thuyền"}
    onKeyDown={event=>{
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      dispatch({type:'move', delta:event.key==='ArrowLeft'?-1:1});
    }}>
    {showTitle && <h2 id={headingId}>Phi thuyền né thiên thạch</h2>}
    <p>Chọn làn trống rồi bấm <strong>Tiến lên</strong>. Dùng các nút hoặc phím ← → để đổi làn.</p>
    <div className={'scratch-stage is-'+phase} style={{'--flight-time': flightTime+'ms'} as React.CSSProperties} aria-hidden="true">
      <div className="scratch-hud"><span>ĐIỂM <b>{passed * 100}</b></span><span>ĐÃ NÉ <b>{passed}/{obstacles.length}</b></span></div>
      <div className="scratch-planet"/>
      {!finished && !crashed && <div className="scratch-meteor-track" style={{left: (obstacles[passed] + .5) * 100 / 3 + '%'}}><div className="scratch-meteor"/></div>}
      <div className="scratch-ship" style={shipPosition}><Rocket size={38}/></div>
      {crashed && <>
        <div className="scratch-impact" style={shipPosition}/>
        <strong className="scratch-stage-result">Va chạm!</strong>
      </>}
      {finished && <strong className="scratch-stage-result">Hoàn thành!</strong>}
    </div>
    <div className="scratch-lanes" role="group" aria-label="Chọn làn di chuyển">
      {["Trái", "Giữa", "Phải"].map((label, index) => <button key={label} type="button"
        aria-pressed={lane === index} disabled={finished || crashed} onClick={() => dispatch({type:'pick', lane:index})}>
        {label}<span>{!finished && obstacles[passed] === index ? "Có vật cản" : "Đường trống"}</span>
        {lane === index && <span>Vị trí của em</span>}
      </button>)}
    </div>
    <p role="status">{finished ? "Em đạt 300 điểm! Trong Scratch, em có thể dùng sự kiện để đổi làn và điều kiện để kiểm tra va chạm."
      : crashed ? "Em đã chạm vật cản. Thử đổi làn trước khi thiên thạch đến tàu." : "Đã vượt qua " + passed + "/3 chướng ngại."}</p>
    <div className="scratch-controls">
      {!(finished || crashed) && <button type="button" disabled={flying} onClick={() => dispatch({type:'launch'})}>{flying?"Đang bay…":"Tiến lên"} <ArrowRight size={16}/></button>}
      <button type="button" disabled={phase==='ready' && passed===0 && lane===1} onClick={() => { dispatch({type:'restart'}); setQuizOpen(false); setAnswers([]); }}><RotateCcw size={16}/> Chơi lại</button>
    </div>

    {finished && !quizOpen && (
      <div className="diagnostic-pass-box">
        <p><Sparkles size={16}/> <strong>Tuyệt vời! Em đã nắm được tư duy Sự kiện & Điều kiện.</strong> Làm tiếp 3 câu chẩn đoán nhanh (30 giây) để xem em hợp lớp Cơ bản hay Tăng tốc nhé!</p>
        <div className="diagnostic-actions">
          <button type="button" className="diagnostic-cta-btn" onClick={() => { setQuizOpen(true); setAnswers([]); }}>
            Chẩn đoán năng lực xếp lớp (3 câu) →
          </button>
          {register && (
            <button type="button" onClick={() => register('Tư vấn xếp lớp sau thử thách Scratch', { notes: 'Test đầu vào: Đạt 300/300 điểm trò chơi tư duy Phi thuyền' })}>
              Giữ chỗ học thử ngay
            </button>
          )}
        </div>
      </div>
    )}

    {finished && quizOpen && !quizDone && (
      <div className="diagnostic-quiz-card" role="region" aria-label="Chẩn đoán năng lực 3 câu">
        <div className="diagnostic-quiz-header">
          <span>Bước {answers.length + 1} / {diagnosticQuestions.length}</span>
          <strong>Chẩn đoán nhanh trình độ đầu vào</strong>
        </div>
        <p className="diagnostic-question">{diagnosticQuestions[answers.length].q}</p>
        <div className="diagnostic-options">
          {diagnosticQuestions[answers.length].options.map((opt, idx) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setAnswers(prev => [...prev, idx])}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    )}

    {finished && quizDone && (
      <div className="diagnostic-result-card" role="status">
        <div className="diagnostic-badge"><CheckCircle2 size={18}/> <span>Kết quả đánh giá đầu vào: {totalScore}/8 điểm năng lực</span></div>
        <h3>Đề xuất cho em: {recommendedLevel}</h3>
        <p>
          Dựa trên việc vượt qua thử thách điều khiển phi thuyền (300đ) và câu trả lời của em ({(diagnosticQuestions[0].options[answers[0]]?.tag || '').toLowerCase()}, {(diagnosticQuestions[1].options[answers[1]]?.tag || '').toLowerCase()}), hệ thống đã chọn sẵn lộ trình phù hợp nhất:
        </p>
        <div className="diagnostic-actions">
          {register && (
            <button
              type="button"
              className="diagnostic-cta-btn"
              onClick={() =>
                register(chosenGoalOption?.title || recommendedLevel, {
                  notes: diagnosticSummary,
                })
              }
            >
              Giữ chỗ & Nhận lộ trình lớp này →
            </button>
          )}
          <a className="scratch-next" href={`/lop-dang-mo?program=${chosenGoalOption?.program || 'course-middle-school-roadmap'}`}>
            Xem ca học thực tế đang mở →
          </a>
        </div>
      </div>
    )}

    {showClasses && !finished && <a className="scratch-next" href="/lop-dang-mo?program=course-middle-school-roadmap">Xem lớp lập trình có Scratch →</a>}
  </section>;
}

export function AdmissionsHome({register}:Props) {
  return <div className="academy academy-home"><div className="home-reading-progress" aria-hidden="true"/><div className="academy-wrap">
    <div className="academy-hero"><div><h1>Học lập trình, luyện thi và khám phá ngành công nghệ</h1>
    <p>Cùng thầy Tuấn Anh làm game với Scratch, học Python hoặc luyện thi HSG &amp; Olympic Tin học theo mục tiêu của em.</p>
    <div className="academy-actions"><a className="primary" href="/lop-dang-mo">Xem lớp đang mở <ArrowRight size={18}/></a><a className="secondary-hero-btn" href="/kham-pha?try=python">Học thử Python ngay</a><a className="secondary-hero-btn" href="#placement-test">Làm bài Test đầu vào (3 phút)</a><button onClick={()=>register()}>Đăng ký tư vấn</button></div></div><ScratchTrial register={register}/></div>
    <div id="hoc-thu" className="academy-block home-scroll-reveal">
      <div className="proof-header">
        <div>
          <h2>Học thử miễn phí ngay trên trình duyệt</h2>
          <p>Mở bài, tự sửa code hoặc kiểm tra đáp án và nhận phản hồi từng trường hợp trước khi gia đình chọn lớp.</p>
        </div>
        <a href="/kham-pha">Mở toàn bộ Góc khám phá →</a>
      </div>
      <div className="goal-grid">
        {HOME_TRIAL_CARDS.map((card) => (
          <a className="goal-card" href={card.href} key={card.id}>
            <span className="proof-project-badge">{card.badge}</span>
            <h3>{card.title}</h3>
            <p>{card.description}</p>
            <strong>{card.cta}</strong>
          </a>
        ))}
      </div>
    </div>
    <div id="programs" className="academy-block"><h2>Chọn mục tiêu học tập</h2><div className="goal-grid">{pages.map(({path,title,copy,icon:Icon,action})=><a className="goal-card home-scroll-reveal" href={'/'+path} key={path}><Icon size={25}/><h3>{title}</h3><p>{copy}</p><strong>{action} →</strong></a>)}</div></div>
    <a className="career-reading" href={'/' + aiCareers.slug}>
      <Compass aria-hidden="true"/> <span>Đọc miễn phí · {aiCareers.title}</span> <ArrowRight aria-hidden="true"/>
    </a>
    <div id="placement-test" className="academy-block home-scroll-reveal">
      <PlacementTest register={register}/>
    </div>
    <div className="academy-block home-scroll-reveal">
      <div className="proof-header">
        <div>
          <h2>Thành tựu &amp; Sản phẩm học viên tiêu biểu</h2>
          <p>Học thật – Làm sản phẩm thật – Thi đạt điểm cao dưới sự kèm cặp trực tiếp của Thầy Nguyễn Tuấn Anh.</p>
        </div>
        <a href="/projects">Xem toàn bộ dự án học viên →</a>
      </div>
      <div className="proof-metrics">
        <article className="proof-stat-card">
          <Award size={22}/>
          <strong>900+ / 1000</strong>
          <span>Điểm chuẩn đầu ra chứng chỉ quốc tế MOS &amp; IC3 Spark trên GMetrix</span>
        </article>
        <article className="proof-stat-card">
          <Trophy size={22}/>
          <strong>Kèm cặp 1-1 &amp; Nhóm nhỏ</strong>
          <span>Ôn luyện đội tuyển HSG &amp; Olympic Tin học theo từng chuyên đề thuật toán</span>
        </article>
        <article className="proof-stat-card">
          <Code2 size={22}/>
          <strong>100% Có sản phẩm</strong>
          <span>Học viên tự tay hoàn thiện Game 2D Scratch, Phần mềm Python &amp; AI Agent</span>
        </article>
      </div>
      <div className="goal-grid proof-projects-grid">
        {STUDENT_PROJECTS_DATA.map((proj) => (
          <article key={proj.id} className="goal-card proof-project-card">
            <img
              src={proj.thumbnail}
              alt={proj.title}
              className="proof-project-thumb"
              loading="lazy"
            />
            <span className="proof-project-badge">{proj.projectType}</span>
            <h3>{proj.title}</h3>
            <p className="proof-student-meta">
              Học viên: <b>{proj.studentName}</b> ({proj.studentAge} tuổi)
            </p>
            <p>{proj.description}</p>
            <div className="proof-tech-tags">
              {proj.techStack.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
    <OpenClasses register={register} compact/>
    <div className="academy-block home-scroll-reveal">
      <div className="proof-header">
        <div>
          <h2>Chính sách lớp học minh bạch &amp; Góc nhìn gia đình</h2>
          <p>Học bù rõ ràng, sĩ số nhỏ 8–12 học viên và phụ huynh theo dõi tiến độ bảo mật từng buổi.</p>
        </div>
        <a href="/about">Xem hồ sơ Thầy Tuấn Anh &amp; chi tiết →</a>
      </div>
      <div className="trust-policy-grid">
        {CLASS_POLICIES.map((pol) => (
          <article key={pol.id} className="about-info-tile trust-policy-card">
            <strong>
              <CheckCircle2 size={16} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} aria-hidden="true"/>
              {pol.title}
            </strong>
            <p>{pol.summary}</p>
          </article>
        ))}
      </div>
      <div className="goal-grid" style={{ marginTop: 18 }}>
        {PARENT_EXPERIENCES.map((fb) => (
          <article key={fb.id} className="goal-card trust-quote-card">
            <span className="proof-project-badge">{fb.programTag}</span>
            <p className="trust-quote-text">“{fb.quote}”</p>
            <p className="trust-quote-outcome">{fb.outcome}</p>
            <div className="trust-quote-author">
              <strong>{fb.author}</strong>
              <span>{fb.context}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
    <div className="family home-scroll-reveal"><div><h2>Thông tin cho phụ huynh &amp; Cam kết đào tạo</h2><p>Thầy Nguyễn Tuấn Anh trực tiếp đánh giá đầu vào, xây dựng lộ trình và đồng hành sát sao cùng từng học viên.</p>
      <div className="teacher-cred-card">
        <ShieldCheck size={22}/>
        <div>
          <strong>Thầy Nguyễn Tuấn Anh · Giáo viên Tin học Trường Quốc tế Á Châu</strong>
          <p>Chuyên luyện thi HSG/Olympic Tin học, Chứng chỉ Quốc tế MOS/IC3 (GMetrix) và Lập trình Thực chiến Scratch, Python, AI ứng dụng.</p>
          <a href="/about">Xem hồ sơ giảng viên, bằng cấp &amp; phương pháp sư phạm →</a>
        </div>
      </div>
    </div><div>{[
      ['Con chưa biết lập trình thì bắt đầu ở đâu?', 'Con có thể mở Góc khám phá để thử ngay bài Scratch hoặc Python Đoán số trong 5 phút, sau đó làm Test đầu vào để Thầy gợi ý lớp phù hợp.'],
      ['Học phí, lịch và địa điểm học thế nào?', 'Gia đình chọn chương trình quan tâm và để lại số liên hệ. Giáo viên sẽ xác nhận học phí, lịch và hình thức học của lớp trước khi gia đình quyết định.'],
      ['Làm sao phụ huynh theo dõi được tiến độ của con?', 'Mỗi học viên có tài khoản Cổng học viên riêng để xem bài giảng, nộp bài tập và nhận lời phê của Thầy. Phụ huynh tra cứu tiến độ bảo mật bằng Số điện thoại kết hợp Mã tra cứu riêng (TA-XXXX-XXXX) tại Cổng học viên.'],
    ].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></div>
  </div></div>;
}

const interests = [
  ['Giải đố', 'Khoa học máy tính', 'Thiết kế cách giải và kiểm tra xem máy tính có thể thực hiện hiệu quả hay không.', 'Em thích tìm quy luật và so sánh nhiều cách giải.', 'Vẽ bản đồ có ba điểm và tìm đường đi ngắn nhất giữa hai điểm.'],
  ['Làm trò chơi', 'Phát triển phần mềm trò chơi', 'Lập trình luật chơi, chuyển động và phản hồi của nhân vật.', 'Em có thể biến ý tưởng về một trò chơi thành thứ người khác chơi được.', 'Vẽ ba màn hình trò chơi rồi viết quy tắc tính điểm.'],
  ['Xây ứng dụng', 'Kỹ thuật phần mềm', 'Tìm hiểu nhu cầu người dùng, xây dựng và kiểm thử ứng dụng.', 'Em thích tạo công cụ để giải quyết một việc cụ thể.', 'Phác thảo ứng dụng ghi bài tập và nhờ một bạn thử dùng.'],
  ['Tìm quy luật trong số liệu', 'Khoa học dữ liệu', 'So sánh số liệu, tìm xu hướng và trình bày kết quả bằng biểu đồ.', 'Em tò mò những con số có thể kể câu chuyện gì.', 'Nhập lượng mưa từng tháng vào bảng tính, tìm tháng mưa nhiều nhất và vẽ biểu đồ.'],
  ['Em chưa rõ', 'Khám phá kỹ thuật phần mềm và khoa học dữ liệu', 'Một hướng tạo ra ứng dụng, hướng còn lại dùng dữ liệu để tìm câu trả lời.', 'Hai trải nghiệm ngắn giúp em nhận ra mình thích thiết kế hay phân tích hơn.', 'Thử vẽ giao diện theo dõi điểm, sau đó dùng bảng tính để so sánh điểm giữa các tuần.'],
];
const activities:Record<string,{question:string;options:string[];correct:number;why:string}>={
  'Tìm quy luật trong số liệu':{question:'Lượng mưa tháng 6, 7, 8 lần lượt là 90, 180, 120 mm. Tháng nào mưa nhiều nhất?',options:['Tháng 6','Tháng 7','Tháng 8'],correct:1,why:'180 mm là giá trị lớn nhất, thuộc tháng 7.'},
  'Giải đố':{question:'Dãy 2, 4, 8, 16 tiếp tục theo quy luật nhân đôi. Số kế tiếp là gì?',options:['18','24','32'],correct:2,why:'Mỗi bước nhân hai, nên 16 nhân 2 bằng 32.'},
  'Làm trò chơi':{question:'Em muốn cộng điểm đúng lúc nhân vật nhặt đồng xu. Chọn sự kiện nào?',options:['Khi mở trò chơi','Khi chạm đồng xu','Mỗi giây'],correct:1,why:'Va chạm với đồng xu là sự kiện trực tiếp để cộng điểm và ẩn đồng xu.'},
  'Xây ứng dụng':{question:'Một bạn hay quên nộp bài. Em sẽ thử tính năng nào đầu tiên?',options:['Nhắc trước hạn nộp','Đổi màu nền','Đếm lượt mở'],correct:0,why:'Lời nhắc đúng lúc giải quyết trực tiếp việc quên hạn.'},
};
export function Careers({register}:Props) {
  const [grade,setGrade] = useState('');
  const [choice,setChoice] = useState('');
  const [picked,setPicked]=useState('');
  const activity=activities[choice]||activities['Xây ứng dụng'];
  const context=()=>({grade,notes:[choice && 'Sở thích: '+choice,result && 'Hướng khám phá: '+result[1],picked && 'Hoạt động: '+activity.question+' • Trả lời: '+picked].filter(Boolean).join(' | ')});
  const result = interests.find(([key])=>key===choice);
  return <div className="academy"><div className="academy-inner"><a href="/">← Trang chủ</a><h1>{career}</h1><p>Chọn hai câu trả lời để khám phá ngành học và thử một hoạt động trước khi quyết định.</p>
    <a className="career-reading" href={'/' + aiCareers.slug}>
      <Compass aria-hidden="true"/> <span>Đọc miễn phí · {aiCareers.title}</span> <ArrowRight aria-hidden="true"/>
    </a>
    <button className="primary" onClick={()=>register(career,context())}>Đăng ký tư vấn với giáo viên</button>
    <div className="worksheet">{[['Em đang học lớp mấy?', ['Tiểu học','THCS','THPT','Khác'],grade,setGrade],['Em thích làm việc gì?',interests.map(i=>i[0]),choice,setChoice]].map(([label,items,value,change])=><fieldset key={String(label)}><legend>{String(label)}</legend><div className="chips">{(items as string[]).map(item=><button key={item} aria-pressed={item===value} onClick={()=>{setPicked('');(change as (s:string)=>void)(item);}}>{item}</button>)}</div></fieldset>)}</div>
    <div aria-live="polite">{grade && result && <article className="result"><h2>{result[1]}</h2><p>{result[2]}</p><h3>Vì sao em có thể thích?</h3><p>{result[3]}</p><h3>Em thử nhé</h3><p>{result[4]} {grade==='Tiểu học' ? 'Em có thể nhờ người lớn cùng thực hiện.' : grade==='THPT' ? 'Viết thêm vài dòng giải thích quyết định của em.' : 'Chia sẻ kết quả với một người bạn.'}</p><h3>Thử ngay trên trang</h3><p>{activity.question}</p><div className="chips">{activity.options.map(option=><button key={option} aria-pressed={picked===option} onClick={()=>setPicked(option)}>{option}</button>)}</div>
    {picked&&<p role="status">{picked===activity.options[activity.correct]?'Chính xác. ':'Em thử suy nghĩ thêm nhé. '}{activity.why}</p>}
    <div className="academy-actions"><button className="primary" onClick={()=>register(career,context())}>Trao đổi với giáo viên</button><a href="/courses">Tìm khóa học liên quan →</a></div></article>}</div>
  </div></div>;
}

const HSG_CLUSTER_IDS = ['timduong', 'vnoj', 'hsg', 'ioi'] as const;

export function ExamPrep({register}:Props) {
  const [activeId, setActiveId] = useState<string>('timduong');
  const [doneIds, setDoneIds] = useState<string[]>([]);
  const activeLesson = INTERACTIVE_LESSONS[activeId] || INTERACTIVE_LESSONS.timduong;

  return <div className="academy"><div className="academy-inner"><a href="/">← Trang chủ</a><h1>{olympic}</h1><p>Rèn cách phân tích đề, thiết kế thuật toán và tự kiểm tra lời giải. Giáo viên tư vấn từ nền tảng hiện tại và kỳ thi em hướng tới.</p>
    <button className="primary" onClick={()=>register(olympic, { notes: doneIds.length ? `Cụm luyện thi HSG: Đã hoàn thành ${doneIds.length}/${HSG_CLUSTER_IDS.length} bài mẫu` : undefined })}>Đăng ký tư vấn lớp luyện thi</button>
    <h2>Em nên bắt đầu từ đâu?</h2><div className="worksheet">{[
      ['Mới làm quen','Tập đọc đề, xác định dữ liệu vào và kết quả cần tìm. Viết chương trình với điều kiện, vòng lặp, mảng và chuỗi.'],
      ['Đã biết lập trình','Luyện thuật toán theo chuyên đề, so sánh các cách giải và tự tạo bộ kiểm thử.'],
      ['Đang chuẩn bị thi','Chọn chuyên đề theo khối lớp và kỳ thi HSG hoặc Olympic cụ thể. Làm đề giới hạn thời gian và chữa từng lỗi sau buổi thi thử.'],
    ].map(([title,copy])=><article key={title}><h3>{title}</h3><p>{copy}</p></article>)}</div>
    <h2>Cụm 4 bài thử sức HSG &amp; Thuật toán ({doneIds.length}/{HSG_CLUSTER_IDS.length} hoàn thành)</h2>
    <div className="chips" role="group" aria-label="Chọn bài trong cụm HSG" style={{ marginBottom: 14 }}>
      {HSG_CLUSTER_IDS.map((lessonId, idx) => {
        const item = INTERACTIVE_LESSONS[lessonId];
        const done = doneIds.includes(lessonId);
        return (
          <button
            key={lessonId}
            type="button"
            aria-pressed={activeId === lessonId}
            onClick={() => setActiveId(lessonId)}
          >
            {done ? '✓ ' : `${idx + 1}. `}{item.shortTitle}
          </button>
        );
      })}
    </div>
    <div className="worksheet">
      <React.Suspense fallback={<p role="status">Đang tải bài luyện tập…</p>}>
        <InteractiveLessonPlayer
          key={activeLesson.id}
          lesson={activeLesson}
          register={register}
          mode="discovery"
          onComplete={(id) => setDoneIds((prev) => (prev.includes(id) ? prev : [...prev, id]))}
          onOpenNextLesson={(nextId) => {
            if (HSG_CLUSTER_IDS.includes(nextId as (typeof HSG_CLUSTER_IDS)[number])) {
              setActiveId(nextId);
            }
          }}
        />
      </React.Suspense>
    </div>
    <p>Giáo viên sẽ xác nhận kỳ thi mục tiêu, ngôn ngữ lập trình, lịch học và học phí khi trao đổi với gia đình.</p>
  </div></div>;
}

