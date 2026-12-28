/** Tô màu cú pháp rất nhẹ: chú thích, chuỗi, số, từ khóa. Không hiểu ngôn ngữ thì trả nguyên văn. */
export type Token = { text: string; kind: 'plain' | 'com' | 'str' | 'num' | 'kw' };

const STR = `"(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'`;
const NUM = `\\b\\d+(?:\\.\\d+)?\\b`;
const words = (s: string) => `\\b(?:${s.split(' ').join('|')})\\b`;

const PY_KW = 'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield match case';
const C_KW =
  'auto bool break case char class const continue default delete do double else enum export extern false float for from function if import int let long namespace new null nullptr private protected public return short signed sizeof static string struct switch template this true try catch throw typedef typename undefined unsigned using var vector void while async await of extends';

const PY = new RegExp(`(?<com>#.*)|(?<str>"""[\\s\\S]*?"""|'''[\\s\\S]*?'''|${STR})|(?<num>${NUM})|(?<kw>${words(PY_KW)})`, 'g');
const CLIKE = new RegExp(`(?<com>//.*|/\\*[\\s\\S]*?\\*/|^[ \\t]*#\\w+)|(?<str>${STR}|\`(?:\\\\.|[^\`\\\\])*\`)|(?<num>${NUM})|(?<kw>${words(C_KW)})`, 'gm');

const LANG: Record<string, RegExp> = {
  python: PY, py: PY, gdscript: PY, gd: PY,
  cpp: CLIKE, 'c++': CLIKE, c: CLIKE, arduino: CLIKE, ino: CLIKE, java: CLIKE,
  javascript: CLIKE, js: CLIKE, typescript: CLIKE, ts: CLIKE, jsx: CLIKE, tsx: CLIKE, json: CLIKE,
};

export function tokenize(code: string, lang: string): Token[] {
  const re = LANG[lang];
  if (!re || code.length > 20_000) return [{ text: code, kind: 'plain' }];
  const out: Token[] = [];
  let last = 0;
  for (const m of code.matchAll(re)) {
    if (m.index > last) out.push({ text: code.slice(last, m.index), kind: 'plain' });
    const g = m.groups ?? {};
    out.push({ text: m[0], kind: g.com !== undefined ? 'com' : g.str !== undefined ? 'str' : g.num !== undefined ? 'num' : 'kw' });
    last = m.index + m[0].length;
  }
  if (last < code.length) out.push({ text: code.slice(last), kind: 'plain' });
  return out;
}
