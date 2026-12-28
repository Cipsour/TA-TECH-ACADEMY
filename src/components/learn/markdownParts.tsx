/**
 * Phần lõi hiển thị Markdown, KHÔNG import react-markdown trực tiếp:
 * trình duyệt import tĩnh (ui/Markdown.tsx), máy chủ import động (server/seo.ts) vì react-markdown chỉ có bản ESM.
 */
import React, { useEffect, useState } from 'react';
import type ReactMarkdown from 'react-markdown';
import type { Components, Options } from 'react-markdown';
import { AlertTriangle, Check, Copy } from 'lucide-react';
import { Link } from '../ui/Link';
import { tokenize } from './highlight';
import { normalizeVi } from './search';

export interface TocItem {
  id: string;
  text: string;
}

/** Mục lục từ các tiêu đề "## ", bỏ qua dòng nằm trong khối code. */
export function extractToc(md: string): TocItem[] {
  const used = new Map<string, number>();
  const out: TocItem[] = [];
  let fence: string | null = null;
  for (const line of md.split(/\r?\n/)) {
    const f = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (f) {
      if (fence === null) fence = f[1];
      else if (f[1][0] === fence[0] && f[1].length >= fence.length && f[2].trim() === '') fence = null;
      continue;
    }
    if (fence !== null) continue;
    const h = /^ {0,3}##\s+(.+?)\s*#*\s*$/.exec(line);
    if (!h) continue;
    const text = h[1].replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '').trim();
    const base = normalizeVi(text).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'muc';
    const n = (used.get(base) ?? 0) + 1;
    used.set(base, n);
    out.push({ id: n === 1 ? base : `${base}-${n}`, text });
  }
  return out;
}

/* ---- Cây hast tối giản, đủ cho plugin dưới đây ---- */
interface HNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  data?: { meta?: unknown };
  children?: HNode[];
}
const textOf = (n: HNode): string => (n.type === 'text' ? (n.value ?? '') : (n.children ?? []).map(textOf).join(''));

/** Gắn id cho H2 theo mục lục và gói phần "### Đáp án…" (tới H2/H3 kế tiếp) vào <details> đóng. */
export function rehypeDoc(options: { toc: TocItem[] }) {
  return (tree: HNode): void => {
    let h2 = 0;
    let details: HNode | null = null;
    const out: HNode[] = [];
    for (const node of tree.children ?? []) {
      const heading = node.tagName === 'h2' || node.tagName === 'h3';
      if (heading) details = null;
      if (node.tagName === 'h2') {
        const item = options.toc[h2++];
        if (item) node.properties = { ...node.properties, id: item.id };
      }
      if (node.tagName === 'h3' && normalizeVi(textOf(node)).startsWith('dap an')) {
        details = {
          type: 'element',
          tagName: 'details',
          properties: { className: ['answer'] },
          children: [{ type: 'element', tagName: 'summary', properties: {}, children: node.children }],
        };
        out.push(details);
        continue;
      }
      (details?.children ?? out).push(node);
    }
    tree.children = out;
  };
}

const LANG_LABEL: Record<string, string> = {
  python: 'Python', py: 'Python', cpp: 'C++', 'c++': 'C++', c: 'C', js: 'JavaScript', javascript: 'JavaScript', ts: 'TypeScript', typescript: 'TypeScript',
  html: 'HTML', css: 'CSS', json: 'JSON', bash: 'Lệnh', sh: 'Lệnh', powershell: 'PowerShell', arduino: 'Arduino', ino: 'Arduino', gdscript: 'GDScript', excel: 'Công thức Excel', csv: 'CSV',
};

const CodeBlock: React.FC<{ code: string; lang: string; note: string }> = ({ code, lang, note }) => {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  useEffect(() => {
    if (state === 'idle') return;
    const id = window.setTimeout(() => setState('idle'), 2000);
    return () => window.clearTimeout(id);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setState('ok');
    } catch {
      setState('fail');
    }
  };
  const isOutput = note === 'ket-qua';
  const isError = note === 'loi';
  const label = isOutput ? 'Kết quả' : note === 'nhap' ? 'Dữ liệu nhập' : isError ? 'Đoạn này cố ý lỗi' : (LANG_LABEL[lang] ?? '');

  return (
    <figure className={`code-block ${isOutput ? 'is-output' : ''} ${isError ? 'is-error' : ''}`}>
      <figcaption>
        <span className="code-label">
          {isError && <AlertTriangle className="w-4 h-4" aria-hidden="true" />}
          {label}
        </span>
        {!isOutput && (
          <button type="button" onClick={copy} className="code-copy no-print">
            {state === 'ok' ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
            <span aria-live="polite">{state === 'ok' ? 'Đã chép' : state === 'fail' ? 'Chưa chép được' : 'Sao chép'}</span>
          </button>
        )}
      </figcaption>
      <pre tabIndex={0} aria-label={label ? `Khối ${label}` : 'Khối code'}>
        <code>
          {isOutput
            ? code
            : tokenize(code, lang).map((t, i) => (t.kind === 'plain' ? t.text : <span key={i} className={`tok-${t.kind}`}>{t.text}</span>))}
        </code>
      </pre>
    </figure>
  );
};

const COMPONENTS: Components = {
  a: ({ node: _node, href = '', ...rest }) =>
    href.startsWith('/') && !href.startsWith('//') ? (
      <Link href={href} {...rest} />
    ) : href.startsWith('#') ? (
      <a href={href} {...rest} />
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest} />
    ),
  table: ({ node: _node, ...rest }) => (
    <div className="table-scroll" role="region" aria-label="Bảng (cuộn ngang nếu rộng)" tabIndex={0}>
      <table {...rest} />
    </div>
  ),
  img: ({ node: _node, alt = '', ...rest }) => <img alt={alt} loading="lazy" {...rest} />,
  pre: ({ node, children }) => {
    const code = (node as unknown as HNode | undefined)?.children?.[0];
    if (!code || code.tagName !== 'code') return <pre>{children}</pre>;
    const cls = code.properties?.className;
    const lang = (Array.isArray(cls) ? cls.map(String) : []).find((c) => c.startsWith('language-'))?.slice(9).toLowerCase() ?? '';
    const note = typeof code.data?.meta === 'string' ? code.data.meta.trim().split(/\s+/)[0] : '';
    return <CodeBlock code={textOf(code).replace(/\n$/, '')} lang={lang} note={note} />;
  },
};

export interface MarkdownBaseProps {
  engine: typeof ReactMarkdown;
  gfm: NonNullable<Options['remarkPlugins']>[number];
  children: string;
  className?: string;
  /** Có mục lục (trang tài liệu) → gắn id cho H2 và gập đáp án */
  toc?: TocItem[];
}

export const MarkdownBase: React.FC<MarkdownBaseProps> = ({ engine: Engine, gfm, children, className = '', toc }) => (
  <div className={`prose-ta ${className}`}>
    <Engine remarkPlugins={[gfm]} rehypePlugins={toc ? [[rehypeDoc, { toc }]] : []} components={COMPONENTS}>
      {children}
    </Engine>
  </div>
);
