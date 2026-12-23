import React, { useState } from 'react';
import { Check, Copy, ShieldCheck } from 'lucide-react';
import { AI_GUIDES, type AiAudience, type AiGuide } from '../../data/aiGuides';
import { PATHS } from '../../lib/router';
import { buttonClass } from '../ui/Button';
import { Link } from '../ui/Link';
import { Section } from '../ui/Section';

type Filter = 'Tất cả' | AiAudience;
const FILTERS: readonly Filter[] = ['Tất cả', 'THCS', 'THPT', 'Sinh viên'];

export function filterGuides(guides: readonly AiGuide[], f: Filter): readonly AiGuide[] {
  return f === 'Tất cả' ? guides : guides.filter((g) => g.audience.includes(f));
}

const CopyPrompt: React.FC<{ text: string }> = ({ text }) => {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      window.setTimeout(() => setDone(false), 2000);
    } catch {
      setDone(false);
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-rule bg-card px-4 font-semibold text-accent-ink hover:bg-paper-sunken cursor-pointer"
    >
      {done ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
      {done ? 'Đã chép' : 'Chép prompt mẫu'}
    </button>
  );
};

export const AiGuidesSection: React.FC = () => {
  const [filter, setFilter] = useState<Filter>('Tất cả');
  const list = filterGuides(AI_GUIDES, filter);
  return (
    <Section
      id="hoc-cung-ai"
      eyebrow="Miễn phí"
      title="Học cùng AI, nhưng vẫn tự nghĩ"
      highlight="tự nghĩ"
      intro="Hướng dẫn ngắn cho học sinh và sinh viên: dùng AI hiệu quả và biết kiểm tra câu trả lời của nó."
    >
      <div role="group" aria-label="Lọc theo đối tượng" className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`min-h-11 rounded-full border px-4 font-semibold cursor-pointer ${
              filter === f ? 'border-ink bg-ink text-paper' : 'border-rule bg-card text-ink hover:bg-paper-sunken'
            }`}
          >
            {f}
          </button>
        ))}
      </div>
      <div className="grid gap-3 max-w-[900px]">
        {list.map((g) => (
          <details key={g.id} className="group rounded-[14px] border border-rule bg-card">
            <summary className="flex min-h-16 cursor-pointer list-none flex-col gap-1 px-5 py-3 [&::-webkit-details-marker]:hidden">
              <span className="text-lg font-semibold text-ink">{g.title}</span>
              <span className="text-sm text-ink-muted">
                {g.audience.join(' · ')} · {g.minutes} phút
              </span>
            </summary>
            <div className="px-5 pb-5 grid gap-4 text-ink-soft leading-relaxed">
              <p>{g.summary}</p>
              <ol className="list-decimal pl-5 grid gap-1">
                {g.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              <blockquote className="rounded-[10px] bg-paper-sunken p-4 text-ink">{g.prompt}</blockquote>
              <div>
                <CopyPrompt text={g.prompt} />
              </div>
              <p className="font-semibold text-ink">Tự hỏi: {g.thinkFirst}</p>
              <div>
                <p className="flex items-center gap-2 font-semibold text-ink">
                  <ShieldCheck className="w-5 h-5 text-accent-ink" aria-hidden="true" /> Kiểm chứng trước khi tin
                </p>
                <ul className="mt-1 list-disc pl-5">
                  {g.verify.map((v) => (
                    <li key={v}>{v}</li>
                  ))}
                </ul>
              </div>
              <p>
                Học sâu hơn:{' '}
                {g.related.map((id, i) => (
                  <React.Fragment key={id}>
                    {i > 0 && ', '}
                    <Link href={PATHS.aiLesson(id)} className="inline-flex min-h-11 items-center font-semibold text-accent-ink underline underline-offset-4">bài {id}</Link>
                  </React.Fragment>
                ))}
              </p>
            </div>
          </details>
        ))}
      </div>
      <div className="mt-6"><Link href={PATHS.aiLibrary} className={buttonClass('outline', 'lg')}>Xem đủ 48 bài Học cùng AI</Link></div>
    </Section>
  );
};
