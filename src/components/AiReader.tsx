import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Copy, Download, PencilLine } from 'lucide-react';
import { AI_PATH, chapterOf, chapters, lessonPath, levelName, library, type LessonInfo } from '../data/aiLibrary';
import { lessons } from '../data/aiLessons';
import { sources } from '../data/aiSources';
import { AiLab } from './AiLab';
import { AiRealWorld, AiScene } from './AiScene';
import { scenes } from '../data/aiScenes';

interface ReaderProps {
  item: LessonInfo;
  completed: boolean;
  temporary: boolean;
  complete: () => void;
}

export default function AiReader({item, completed, temporary, complete}: ReaderProps) {
  const {id, level, title, hook} = item;
  const article = lessons[id];
  const scene = scenes[id];
  const [choice, setChoice] = useState<number>();
  const [draft, setDraft] = useState('');
  const [reveal, setReveal] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const promptRef = useRef<HTMLParagraphElement>(null);
  const correct = choice === article.answer;
  const previous = library.find(l => l.id === id - 1);
  const next = library.find(l => l.id === id + 1);
  const back = '/' + AI_PATH + '#bai-' + id;

  async function copy() {
    try {
      await navigator.clipboard.writeText(article.prompt);
      setCopyStatus('Đã chép câu lệnh.');
    } catch {
      if (promptRef.current) window.getSelection()?.selectAllChildren(promptRef.current);
      setCopyStatus('Em chọn Sao chép trên thiết bị để chép phần văn bản đã chọn nhé.');
    }
  }
  function download() {
    const text = [title, article.exercise, 'Bài làm của em', draft, 'Gợi ý tự kiểm tra', article.check, location.href].join('\n\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', text], {type:'text/plain;charset=utf-8'}));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hoc-cung-ai-bai-' + id + '.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <article className="ai-reader">
    <header>
      <div className="ai-kicker">Bài {String(id).padStart(2,'0')} / {library.length} · {levelName(level)} · 5–10 phút</div>
      <h1>{title}</h1>
      <p className="ai-lead">{hook}</p>
      <p>{article.story}</p>
    </header>
    {scene && <AiScene scene={scene}/>}
    <AiLab id={id}/>
    <section className="ai-box" id="ai-quiz">
      <h2>Em chọn cách nào?</h2>
      <fieldset>
        <legend>{article.question}</legend>
        {article.choices.map((option,i)=><label key={option} className={choice===i ? (correct?'right':'retry'):''}>
          <input type="radio" name="answer" checked={choice===i} onChange={()=>setChoice(i)}/>
          <span>{option}</span>
        </label>)}
      </fieldset>
      <div role="status">
        {choice!==undefined && <p className="ai-feedback"><strong>{correct ? 'Đúng rồi! ' : 'Em thử lại nhé. '}</strong>{correct ? article.reason : article.check}</p>}
      </div>
    </section>
    <section>
      <h2>Thử hỏi AI</h2>
      <p>Em có thể nhờ một bạn đóng vai trợ lý và trả lời yêu cầu dưới đây. Nếu lớp cho phép dùng AI, hãy chọn công cụ phù hợp với độ tuổi và chỉ dùng dữ liệu mẫu.</p>
      <div className="ai-prompt">
        <p ref={promptRef}>{article.prompt}</p>
        <button onClick={copy}><Copy size={16}/> Chép câu lệnh</button>
        <small role="status">{copyStatus}</small>
      </div>
      <p><b>Em tự kiểm tra</b> · {article.check}</p>
    </section>
    <section className="ai-box">
      <h2><PencilLine size={23}/> Đến lượt em</h2>
      <p>{article.exercise}</p>
      <label htmlFor="ai-draft"><b>Bài làm của em</b></label>
      <textarea id="ai-draft" rows={5} value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Viết dự đoán, phép thử hoặc lời giải thích của em…" aria-describedby="ai-note"/>
      <small id="ai-note">Em cũng có thể làm trên giấy. Bản nháp chỉ ở trang này. Hãy tải bài làm trước khi rời trang nếu muốn giữ lại.</small>
      <div className="ai-actions">
        <button className="ai-btn" aria-expanded={reveal} aria-controls="ai-solution" onClick={()=>setReveal(!reveal)}>
          {reveal ? 'Ẩn gợi ý' : 'Đối chiếu với thầy'}
        </button>
        <button className="ai-link" disabled={!draft.trim()} onClick={download}><Download size={17}/> Tải bài làm</button>
      </div>
      <div id="ai-solution" hidden={!reveal}>
        <p className="ai-feedback">{article.solution}</p>
        <p><b>Em đã có gì?</b> {article.output}</p>
        {!completed && !correct && <a className="ai-link" href="#ai-quiz">Trả lời đúng câu hỏi phía trên để ghi nhận hoàn thành ↑</a>}
      </div>
      <div role="status">
        {completed ? <p className="ai-done"><CheckCircle2 size={20}/> {temporary ? 'Đã hoàn thành. Trình duyệt không cho lưu tiến độ.' : 'Đã hoàn thành trên trình duyệt này.'}</p> :
          reveal && correct && <button className="ai-btn" onClick={complete}><CheckCircle2 size={18}/> Em đã tự đối chiếu, hoàn thành bài</button>}
      </div>
    </section>
    {scene && <AiRealWorld info={scene.realWorld}/>}
    {article.related && <a className="ai-link" href={'/kham-pha?try='+article.related}>Luyện thêm trong Góc khám phá <ArrowRight size={17}/></a>}
    <details className="ai-refs">
      <summary>Nguồn tham khảo và lưu ý</summary>
      <p>Tình huống và số liệu minh họa do TA Tech Academy biên soạn. Các tài liệu dưới đây gợi ý phương pháp học hoặc tính năng công cụ.</p>
      <ul>{article.sources.map(k=>{
        const [name,url,topic] = sources[k];
        return <li key={k}><a href={url} target="_blank" rel="noopener noreferrer">{name} · {topic} ↗</a></li>;
      })}</ul>
      <p><a href="https://support.claude.com/en/articles/13117299-minimum-age-requirement-access-restriction" target="_blank" rel="noopener noreferrer">Claude yêu cầu người dùng đủ 18 tuổi.</a> Nếu chưa đủ tuổi, em làm trên trang này hoặc xem giáo viên trình diễn.</p>
    </details>
    <nav className="ai-paging" aria-label="Chuyển bài">
      <a href={previous ? lessonPath(previous.id) : back}><ArrowLeft size={18}/> {previous ? 'Bài trước' : 'Mục lục'}</a>
      <a className="ai-btn" href={next ? lessonPath(next.id) : back}>{next ? 'Bài tiếp theo' : 'Về mục lục'} <ArrowRight size={18}/></a>
    </nav>
    <a className="ai-link" href={back}>Mục lục · {chapters[chapterOf(id)]}</a>
  </article>;
}
