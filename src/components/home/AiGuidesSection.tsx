import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ChevronDown, Link2, ShieldCheck, TriangleAlert } from 'lucide-react';
import { LESSON_DEMOS } from '../../data/ai/demos';
import { AI_LIBRARY } from '../../data/ai/library';
import { AI_LESSONS } from '../../data/ai/lessons';
import { AI_SOURCES } from '../../data/ai/sources';
import type { AiLesson, AiLevelFilter } from '../../data/ai/types';
import { buildAiHash, exercisesFor, lessonsForLevel, lessonStatus, parseAiHash, type LessonStatus } from '../../lib/aiCatalog';
import { useAiProgress } from '../../hooks/useAiProgress';
import { PATHS } from '../../lib/router';
import { buttonClass } from '../ui/Button';
import { Link } from '../ui/Link';
import { Section } from '../ui/Section';
import { CopyButton } from './ai/CopyPrompt';
import { ExercisePanel } from './ai/ExercisePanel';
import { LessonDemo } from './ai/LessonDemo';
import { LibraryList } from './ai/LibraryList';
import { LevelTabs } from './ai/LevelTabs';
import { SourcesList } from './ai/SourcesList';

const STATUS_LABEL: Readonly<Record<LessonStatus, string>> = { 'chua-hoc': 'Chưa học', 'dang-lam': 'Đang làm', 'da-xong': 'Đã xong' };
const LESSON_IDS: ReadonlySet<string> = new Set(AI_LESSONS.map((l) => l.id));

/** Giữ để các nơi khác (và test cũ) vẫn lọc được bài theo cấp. */
export function filterGuides(guides: readonly AiLesson[], f: AiLevelFilter): readonly AiLesson[] {
  return lessonsForLevel(guides, f);
}

export const AiGuidesSection: React.FC = () => {
  const [level, setLevel] = useState<AiLevelFilter>('Tất cả');
  const [openId, setOpenId] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState<string | null>(null);
  const { progress, persisted, saveExercise, markRead } = useAiProgress(LESSON_IDS);

  const applyHash = useCallback(() => {
    const t = parseAiHash(window.location.hash, AI_LESSONS);
    if (!t) return;
    setLevel(t.level);
    if (t.lessonId) {
      setOpenId(t.lessonId);
      window.setTimeout(() => {
        const el = document.getElementById(`ai-lesson-${t.lessonId}`);
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        el?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }, 0);
    }
  }, []);

  useEffect(() => {
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, [applyHash]);

  const syncHash = (lv: AiLevelFilter, id: string | null) => {
    try {
      window.history.replaceState(null, '', buildAiHash(lv, id));
    } catch {
      /* môi trường chặn history: bỏ qua */
    }
  };

  const list = useMemo(() => lessonsForLevel(AI_LESSONS, level), [level]);
  const doneCount = list.filter((l) => lessonStatus(l, level, progress) === 'da-xong').length;

  const copyLink = async (id: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}${buildAiHash(level, id)}`);
      setLinkCopied(id);
      window.setTimeout(() => setLinkCopied(null), 2000);
    } catch {
      setLinkCopied(null);
    }
  };

  return (
    <Section
      id="hoc-cung-ai"
      eyebrow="Miễn phí"
      title="Học cùng AI, nhưng vẫn tự nghĩ"
      highlight="tự nghĩ"
      intro="Lộ trình ngắn cho từng cấp: học cách dùng AI, làm bài tập nhỏ và tự chấm. Tiến độ chỉ lưu trên máy bạn."
    >
      <p className="mb-6 flex max-w-[900px] items-start gap-2 rounded-[12px] border border-rule bg-card p-4 text-ink-soft">
        <TriangleAlert className="mt-0.5 w-5 h-5 shrink-0 text-accent-ink" aria-hidden="true" />
        <span>
          Mỗi công cụ AI có giới hạn độ tuổi riêng (thường từ 13 hoặc 18 tuổi). Học sinh nhỏ tuổi nên làm cùng bố mẹ hoặc thầy cô và dùng tài khoản do người lớn quản lý. Không nhập tên thật, địa chỉ, số điện thoại.
        </span>
      </p>

      <LevelTabs
        value={level}
        onChange={(v) => {
          setLevel(v);
          setOpenId(null);
          syncHash(v, null);
        }}
      />

      <div id="ai-panel" role="tabpanel" aria-label="Danh sách bài" className="max-w-[900px] pb-24 sm:pb-0">
        <p className="mb-3 font-semibold text-ink" aria-live="polite">
          Đã xong {doneCount}/{list.length} bài
        </p>
        {!persisted && (
          <p role="status" className="mb-3 text-ink-muted">
            Không lưu được tiến độ trên trình duyệt này. Bạn vẫn làm bài bình thường.
          </p>
        )}
        <div className="grid gap-3">
          {list.map((g) => {
            const open = openId === g.id;
            const status = lessonStatus(g, level, progress);
            const exs = exercisesFor(g, level);
            const demo = LESSON_DEMOS[g.id];
            const sources = AI_SOURCES.filter((s) => g.sourceIds.includes(s.id));
            return (
              <div key={g.id} id={`ai-lesson-${g.id}`} className="rounded-[14px] border border-rule bg-card scroll-mt-24">
                <h3>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`ai-body-${g.id}`}
                    onClick={() => {
                      const next = open ? null : g.id;
                      setOpenId(next);
                      syncHash(level, next);
                    }}
                    className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-3 px-5 py-3 text-left"
                  >
                    <span className="flex flex-col gap-1">
                      <span className="text-lg font-semibold text-ink">{g.title}</span>
                      <span className="text-sm text-ink-muted">
                        {g.levels.join(' · ')} · {g.minutes} phút{exs.length > 0 ? ` · ${exs.length} bài tập` : ''}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 text-sm font-semibold text-ink-soft">
                      {status === 'da-xong' && <CheckCircle2 className="w-5 h-5 text-accent-ink" aria-hidden="true" />}
                      {STATUS_LABEL[status]}
                      <ChevronDown className={`w-5 h-5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </span>
                  </button>
                </h3>
                {open && (
                  <div id={`ai-body-${g.id}`} className="px-5 pb-5 grid gap-4 text-ink-soft leading-relaxed">
                    <p>{g.summary}</p>
                    {demo && <LessonDemo demo={demo} originalUrl={sources.find((s) => s.id.startsWith('nhatanh-'))?.url} />}
                    <ol className="list-decimal pl-5 grid gap-1">
                      {g.steps.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                    <blockquote className="rounded-[10px] bg-paper-sunken p-4 text-ink">{g.prompt}</blockquote>
                    <div className="flex flex-wrap gap-2">
                      <CopyButton text={g.prompt} label="Chép prompt mẫu" />
                      <button
                        type="button"
                        onClick={() => copyLink(g.id)}
                        className="inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-rule bg-card px-4 font-semibold text-accent-ink hover:bg-paper-sunken cursor-pointer"
                      >
                        <Link2 className="w-4 h-4" aria-hidden="true" />
                        {linkCopied === g.id ? 'Đã chép link' : 'Chép link bài này'}
                      </button>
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
                    {exs.map((e) => (
                      <ExercisePanel
                        key={`${level}-${e.id}`}
                        exercise={e}
                        saved={progress.lessons[g.id]?.exercises[e.id]}
                        onSave={(rec) => saveExercise(g.id, e.id, rec)}
                      />
                    ))}
                    {exs.length === 0 && (
                      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-ink">
                        <input
                          type="checkbox"
                          checked={progress.lessons[g.id]?.read === true}
                          onChange={(ev) => markRead(g.id, ev.target.checked)}
                          className="h-5 w-5"
                        />
                        Mình đã đọc và thử bài này
                      </label>
                    )}
                    {sources.length > 0 && (
                      <p className="text-sm text-ink-muted">
                        Tham khảo thêm: {sources.map((s) => s.publisher).filter((p, i, a) => a.indexOf(p) === i).join(', ')}. Xem mục Nguồn tham khảo bên dưới.
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <LibraryList items={AI_LIBRARY} />
        <SourcesList sources={AI_SOURCES} />
        <p className="mt-4 text-sm text-ink-muted">Tiến độ được lưu ngay trên trình duyệt này, không gửi đi đâu.</p>
      </div>
      <div className="mt-6">
        <Link href={PATHS.aiLibrary} className={buttonClass('outline', 'lg')}>Học thêm: thư viện 48 bài ngắn</Link>
      </div>
    </Section>
  );
};
