import React from 'react';

const KEYWORDS = new Set(['for', 'in', 'if', 'else', 'print', 'range', 'def', 'while', 'return']);

type TokenKind = 'keyword' | 'number' | 'string' | 'plain';

const TOKEN_CLASS: Record<TokenKind, string> = {
  keyword: 'text-sky-300 font-bold',
  number: 'text-amber-300',
  string: 'text-emerald-300',
  plain: 'text-slate-100',
};

function classify(token: string): TokenKind {
  if (KEYWORDS.has(token)) return 'keyword';
  if (/^\d+$/.test(token)) return 'number';
  if (/^["'].*["']$/.test(token)) return 'string';
  return 'plain';
}

/** Tách dòng code thành token đơn giản: giữ nguyên khoảng trắng để thụt lề đúng. */
function tokenize(line: string): string[] {
  return line.split(/(\s+|[():,=+*<>[\]"'.-])/).filter((t) => t.length > 0);
}

/** Khung code Python có số dòng và tô màu từ khóa, số, chuỗi. */
export const PythonSnippet: React.FC<{ lines: string[] }> = ({ lines }) => (
  <div
    role="img"
    aria-label={`Đoạn code Python: ${lines.join(' ; ')}`}
    className="overflow-x-auto rounded-2xl bg-slate-900 p-4 font-mono text-base leading-relaxed"
  >
    {lines.map((line, i) => (
      <div key={i} className="flex gap-3 whitespace-pre">
        <span className="w-6 shrink-0 select-none text-right text-slate-500">{i + 1}</span>
        <span>
          {tokenize(line).map((tok, j) => (
            <span key={j} className={TOKEN_CLASS[classify(tok)]}>
              {tok}
            </span>
          ))}
        </span>
      </div>
    ))}
  </div>
);
