import { useRef, useState } from 'react';
import { ChevronRight, Clock, Copy, Lightbulb, ShieldCheck, Zap } from 'lucide-react';
import { AI_GUIDES, GUIDE_FILTERS, filterGuides, type AiGuide, type GuideFilter } from '../data/aiGuides';
import { lessonPath, library } from '../data/aiLibrary';

/** Nội dung một hướng dẫn: các bước, prompt mẫu, câu hỏi nghi ngờ, kiểm chứng, bài liên quan. */
function GuideBody({ guide }: { guide: AiGuide }) {
  const promptRef = useRef<HTMLParagraphElement>(null);
  const [status, setStatus] = useState('');
  const related = guide.related
    .map((id) => library.find((l) => l.id === id))
    .filter((l): l is (typeof library)[number] => Boolean(l));

  async function copy() {
    try {
      await navigator.clipboard.writeText(guide.prompt);
      setStatus('Đã chép prompt mẫu.');
    } catch {
      if (promptRef.current) window.getSelection()?.selectAllChildren(promptRef.current);
      setStatus('Em chọn Sao chép trên thiết bị để chép phần văn bản đã chọn nhé.');
    }
  }

  return (
    <div className="ai-guide-body">
      <ol>
        {guide.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <div className="ai-prompt">
        <p ref={promptRef}>{guide.prompt}</p>
        <button type="button" onClick={copy}>
          <Copy size={16} /> Chép prompt mẫu
        </button>
        <small role="status">{status}</small>
      </div>
      <p className="ai-guide-think">
        <Lightbulb size={18} aria-hidden="true" />
        <span>
          <b>Nghĩ trước khi tin:</b> {guide.thinkFirst}
        </span>
      </p>
      <div className="ai-guide-verify">
        <b>
          <ShieldCheck size={18} aria-hidden="true" /> Kiểm chứng
        </b>
        <ul>
          {guide.verify.map((v) => (
            <li key={v}>{v}</li>
          ))}
        </ul>
      </div>
      {related.length > 0 && (
        <div className="ai-guide-related">
          <b>Học sâu hơn:</b>
          {related.map((l) => (
            <a key={l.id} href={lessonPath(l.id)}>
              Bài {String(l.id).padStart(2, '0')}: {l.title} <ChevronRight size={15} />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

/** Mục "Bắt đầu nhanh": 6 hướng dẫn 5–10 phút, đặt đầu trang thư viện Học cùng AI. */
export default function AiGuides() {
  const [filter, setFilter] = useState<GuideFilter>('Tất cả');
  const list = filterGuides(AI_GUIDES, filter);
  return (
    <section className="ai-guides" aria-labelledby="ai-guides-title" id="bat-dau-nhanh">
      <div className="ai-guides-head">
        <div>
          <span className="ai-kicker">
            <Zap size={17} /> Bắt đầu nhanh · {AI_GUIDES.length} hướng dẫn miễn phí
          </span>
          <h2 id="ai-guides-title">Dùng AI hiệu quả, nhưng vẫn tự nghĩ</h2>
          <p>Mỗi hướng dẫn 4–10 phút: các bước làm, prompt mẫu để chép, và cách kiểm tra câu trả lời của AI.</p>
        </div>
        <div className="ai-guides-filter" role="group" aria-label="Lọc theo đối tượng">
          {GUIDE_FILTERS.map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="ai-guides-list">
        {list.map((g) => (
          <details key={g.id} id={'huong-dan-' + g.id}>
            <summary>
              <span>
                <b>{g.title}</b>
                <small>{g.summary}</small>
              </span>
              <span className="ai-guide-meta">
                <Clock size={14} aria-hidden="true" /> {g.minutes} phút · {g.audience.join(', ')}
              </span>
            </summary>
            <GuideBody guide={g} />
          </details>
        ))}
      </div>
    </section>
  );
}
