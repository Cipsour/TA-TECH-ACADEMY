import React, { useEffect, useState } from 'react';
import { ArrowLeft, Clock, BarChart3, Lightbulb, AlertTriangle, Copy, Check } from 'lucide-react';
import { DOCS, findDoc, type DocBlock } from '../../data/docs';
import { BrandMark } from '../layout/BrandMark';
import { ThemeToggle } from '../ui/ThemeToggle';
import { useTheme } from '../../hooks/useTheme';

const Header: React.FC<{ back: { href: string; label: string } }> = ({ back }) => {
  const { theme, toggle } = useTheme();
  return (
    <header className="sticky top-0 z-50 border-b border-rule bg-paper/90 backdrop-blur-md">
      <div className="mx-auto max-w-[860px] px-4 sm:px-6 h-16 flex items-center gap-3">
        <a href={back.href} className="min-h-12 inline-flex items-center gap-2 font-semibold text-ink hover:text-accent-ink">
          <ArrowLeft className="w-5 h-5" aria-hidden="true" /> {back.label}
        </a>
        <span className="ml-auto flex items-center gap-2">
          <span className="hidden sm:flex items-center gap-2 text-ink-muted text-[15px]">
            <BrandMark /> TA Tech Academy
          </span>
          <ThemeToggle theme={theme} onToggle={toggle} />
        </span>
      </div>
    </header>
  );
};

const CodeBlock: React.FC<Extract<DocBlock, { kind: 'code' }>> = ({ title, code, explain }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard bị chặn: bỏ qua, học sinh vẫn tự gõ được */
    }
  };
  return (
    <figure className="my-6 rounded-[14px] border border-rule bg-card overflow-hidden">
      <figcaption className="flex items-center justify-between gap-3 px-4 py-2 border-b border-rule bg-paper-sunken">
        <span className="font-semibold text-ink text-[15px]">{title}</span>
        <button type="button" onClick={copy} className="min-h-11 inline-flex items-center gap-1.5 px-2 text-sm text-ink-muted hover:text-ink cursor-pointer">
          {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
          {copied ? 'Đã chép' : 'Chép'}
        </button>
      </figcaption>
      <pre className="overflow-x-auto p-4 text-[14px] leading-relaxed font-mono text-ink" tabIndex={0}>
        <code>{code}</code>
      </pre>
      {explain && (
        <ul className="list-disc pl-9 pr-4 py-3 border-t border-rule space-y-1 text-ink-soft text-[15px]">
          {explain.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
    </figure>
  );
};

const Block: React.FC<{ b: DocBlock }> = ({ b }) => {
  switch (b.kind) {
    case 'h2':
      return <h2 className="font-display text-2xl sm:text-[28px] font-semibold text-ink mt-12 mb-3">{b.text}</h2>;
    case 'p':
      return <p className="my-3 text-[17px] leading-[1.75] text-ink-soft">{b.text}</p>;
    case 'list': {
      const Tag = b.ordered ? 'ol' : 'ul';
      return (
        <Tag className={`my-3 pl-6 space-y-2 text-[17px] leading-[1.7] text-ink-soft ${b.ordered ? 'list-decimal' : 'list-disc'}`}>
          {b.items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </Tag>
      );
    }
    case 'code':
      return <CodeBlock {...b} />;
    case 'table':
      return (
        <div className="my-6 overflow-x-auto rounded-[14px] border border-rule" tabIndex={0}>
          <table className="w-full text-left text-[15px] min-w-[560px]">
            <thead className="bg-paper-sunken text-ink">
              <tr>
                {b.head.map((h) => (
                  <th key={h} scope="col" className="px-3 py-2.5 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-ink-soft">
              {b.rows.map((r) => (
                <tr key={r.join('|')} className="border-t border-rule align-top">
                  {r.map((c, i) => (
                    <td key={i} className={`px-3 py-2.5 ${i === 0 ? 'font-semibold text-ink' : ''}`}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'callout': {
      const warn = b.tone === 'warn';
      const Icon = warn ? AlertTriangle : Lightbulb;
      return (
        <aside className={`my-6 rounded-[14px] p-4 sm:p-5 flex gap-3 ${warn ? 'bg-warn-soft text-ink' : 'bg-accent-soft text-ink'}`}>
          <Icon className={`w-6 h-6 shrink-0 mt-0.5 ${warn ? 'text-warn' : 'text-accent-ink'}`} aria-hidden="true" />
          <div>
            <p className="font-semibold">{b.title}</p>
            <p className="mt-1 text-[16px] leading-[1.7]">{b.text}</p>
          </div>
        </aside>
      );
    }
    case 'checklist':
      return (
        <section className="my-4 rounded-[14px] border border-rule bg-card p-4">
          <h3 className="font-semibold text-ink mb-2">{b.title}</h3>
          <ul className="space-y-1">
            {b.items.map((i) => (
              <li key={i}>
                <label className="flex items-start gap-3 min-h-11 py-1.5 cursor-pointer text-ink-soft text-[16px]">
                  <input type="checkbox" className="mt-1 w-5 h-5 shrink-0 accent-[var(--color-accent)]" />
                  <span>{i}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      );
  }
};

export const DocsIndex: React.FC = () => {
  useEffect(() => {
    document.title = 'Tài liệu học tập | TA Tech Academy';
  }, []);
  return (
    <>
      <Header back={{ href: '#', label: 'Trang chủ' }} />
      <main id="noi-dung" className="mx-auto max-w-[860px] px-4 sm:px-6 py-10 pb-24">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink">Tài liệu học tập</h1>
        <p className="mt-3 text-[17px] text-ink-soft">Bài viết dành cho các bạn đang học lập trình cùng thầy Tuấn Anh. Đọc trước buổi học hoặc xem lại khi cần.</p>
        <ul className="mt-8 grid gap-4">
          {DOCS.map((d) => (
            <li key={d.slug}>
              <a href={`#/tai-lieu/${d.slug}`} className="block rounded-[20px] border border-rule bg-card p-5 sm:p-6 hover:border-accent transition-colors">
                <div className="flex flex-wrap gap-2 mb-2">
                  {d.tags.map((t) => (
                    <span key={t} className="rounded-full bg-accent-soft text-accent-ink px-2.5 py-0.5 text-sm font-medium">
                      {t}
                    </span>
                  ))}
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-ink">{d.title}</h2>
                <p className="mt-2 text-ink-soft">{d.summary}</p>
                <p className="mt-3 text-sm text-ink-muted">
                  {d.level} · {d.duration}
                </p>
              </a>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
};

export const DocArticlePage: React.FC<{ slug: string }> = ({ slug }) => {
  const doc = findDoc(slug);
  useEffect(() => {
    document.title = doc ? `${doc.title} | TA Tech Academy` : 'Không tìm thấy bài | TA Tech Academy';
  }, [doc]);

  if (!doc) {
    return (
      <>
        <Header back={{ href: '#/tai-lieu', label: 'Tài liệu' }} />
        <main id="noi-dung" className="mx-auto max-w-[860px] px-4 sm:px-6 py-16">
          <h1 className="font-display text-3xl font-semibold text-ink">Không tìm thấy bài viết</h1>
          <p className="mt-3 text-ink-soft">
            Đường dẫn có thể đã đổi. <a className="text-accent-ink underline" href="#/tai-lieu">Xem danh sách tài liệu</a>.
          </p>
        </main>
      </>
    );
  }

  return (
    <>
      <Header back={{ href: '#/tai-lieu', label: 'Tài liệu' }} />
      <main id="noi-dung" className="mx-auto max-w-[860px] px-4 sm:px-6 py-10 pb-24">
        <article>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink leading-tight">{doc.title}</h1>
          <p className="mt-3 text-lg text-ink-soft">{doc.summary}</p>
          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-muted">
            <span className="inline-flex items-center gap-1.5"><BarChart3 className="w-4 h-4" aria-hidden="true" /> {doc.level}</span>
            <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4" aria-hidden="true" /> {doc.duration}</span>
          </p>
          {doc.blocks.map((b, i) => (
            <Block key={i} b={b} />
          ))}
        </article>
      </main>
    </>
  );
};
