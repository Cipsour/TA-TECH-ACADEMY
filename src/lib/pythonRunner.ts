/**
 * Bộ thông dịch Python cơ bản chạy an toàn hoàn toàn trong trình duyệt (không dùng eval/Function,
 * tương thích CSP strict). Hỗ trợ biến, biểu thức số học/so sánh/logic, list, dict, chuỗi,
 * slicing, method cơ bản, import math, def/return (có giới hạn đệ quy),
 * if / elif / else, for / while (có giới hạn bước), input(), print() và hàm dựng sẵn cơ bản.
 */

export interface PythonRunResult {
  ok: boolean;
  stdout: string[];
  error?: string;
  line?: number;
}

export interface PythonTestCase {
  id: string;
  label: string;
  inputs: string[];
  expectedOutput: string;
  hintOnFail?: string;
}

export interface PythonTestResult {
  id: string;
  label: string;
  passed: boolean;
  actualOutput: string;
  expectedOutput: string;
  error?: string;
  line?: number;
  hint?: string;
}

interface PyFunction {
  __kind: "function";
  name: string;
  params: string[];
  body: BlockLine[];
}

interface PyModule {
  __kind: "module";
  name: string;
}

export interface PyDict {
  [key: string]: PyValue;
}

export type PyValue =
  | number
  | string
  | boolean
  | null
  | PyValue[]
  | PyDict
  | PyFunction
  | PyModule;

class PyRuntimeError extends Error {
  constructor(message: string, readonly line?: number) {
    super(message);
  }
}

class BreakSignal {}
class ContinueSignal {}
class ReturnSignal {
  constructor(readonly value: PyValue) {}
}

interface BlockLine {
  lineNo: number;
  indent: number;
  text: string;
}

function isPyDict(v: PyValue): v is PyDict {
  return (
    typeof v === "object" &&
    v !== null &&
    !Array.isArray(v) &&
    !("__kind" in v)
  );
}

function isPyFunction(v: PyValue): v is PyFunction {
  return typeof v === "object" && v !== null && !Array.isArray(v) && (v as PyFunction).__kind === "function";
}

function isPyModule(v: PyValue): v is PyModule {
  return typeof v === "object" && v !== null && !Array.isArray(v) && (v as PyModule).__kind === "module";
}

function stripInlineComment(line: string): string {
  let quote: '"' | "'" | null = null;
  let escaped = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (quote) {
      if (ch === "\\") escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "#") return line.slice(0, i);
  }
  return line;
}

function preprocessLines(code: string): BlockLine[] {
  const rawLines = code.replace(/\r\n/g, "\n").split("\n");
  const lines: BlockLine[] = [];
  for (let i = 0; i < rawLines.length; i++) {
    const expanded = rawLines[i].replace(/\t/g, "    ");
    const withoutComment = stripInlineComment(expanded);
    const trimmed = withoutComment.trim();
    if (!trimmed) continue;
    const indent = expanded.length - expanded.trimStart().length;
    lines.push({ lineNo: i + 1, indent, text: trimmed });
  }
  return lines;
}

type TokenType = "NUMBER" | "STRING" | "IDENT" | "OP" | "PUNC" | "EOF";

interface Token {
  type: TokenType;
  value: string;
}

const MULTI_OPS = new Set(["==", "!=", "<=", ">=", "//", "**"]);
const SINGLE_OPS = new Set(["+", "-", "*", "/", "%", "<", ">"]);
const PUNCS = new Set(["(", ")", "[", "]", "{", "}", ",", ":", "."]);

function tokenize(expr: string, lineNo: number): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (ch === " " || ch === "\t") {
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let str = "";
      i++;
      let closed = false;
      while (i < expr.length) {
        const c = expr[i];
        if (c === "\\" && i + 1 < expr.length) {
          const nxt = expr[i + 1];
          if (nxt === "n") str += "\n";
          else if (nxt === "t") str += "\t";
          else str += nxt;
          i += 2;
          continue;
        }
        if (c === quote) {
          closed = true;
          i++;
          break;
        }
        str += c;
        i++;
      }
      if (!closed) {
        throw new PyRuntimeError(
          `Dòng ${lineNo}: Chuỗi ký tự chưa được đóng dấu ngoặc ${quote}.`,
          lineNo,
        );
      }
      tokens.push({ type: "STRING", value: str });
      continue;
    }
    if (/[0-9]/.test(ch) || (ch === "." && i + 1 < expr.length && /[0-9]/.test(expr[i + 1]))) {
      let num = "";
      let dotCount = 0;
      while (i < expr.length && (/[0-9]/.test(expr[i]) || expr[i] === ".")) {
        if (expr[i] === ".") dotCount++;
        if (dotCount > 1) {
          throw new PyRuntimeError(`Dòng ${lineNo}: Số thực không hợp lệ.`, lineNo);
        }
        num += expr[i++];
      }
      tokens.push({ type: "NUMBER", value: num });
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let ident = "";
      while (i < expr.length && /[A-Za-z0-9_]/.test(expr[i])) {
        ident += expr[i++];
      }
      tokens.push({ type: "IDENT", value: ident });
      continue;
    }
    const two = expr.slice(i, i + 2);
    if (MULTI_OPS.has(two)) {
      tokens.push({ type: "OP", value: two });
      i += 2;
      continue;
    }
    if (SINGLE_OPS.has(ch)) {
      tokens.push({ type: "OP", value: ch });
      i++;
      continue;
    }
    if (PUNCS.has(ch)) {
      tokens.push({ type: "PUNC", value: ch });
      i++;
      continue;
    }
    if (ch === "=") {
      throw new PyRuntimeError(
        `Dòng ${lineNo}: Dùng "==" để so sánh bằng trong điều kiện thay vì một dấu "=".`,
        lineNo,
      );
    }
    throw new PyRuntimeError(
      `Dòng ${lineNo}: Ký tự "${ch}" chưa hợp lệ trong biểu thức Python.`,
      lineNo,
    );
  }
  tokens.push({ type: "EOF", value: "" });
  return tokens;
}

function isTruthy(val: PyValue): boolean {
  if (val === null || val === false) return false;
  if (val === true) return true;
  if (typeof val === "number") return val !== 0;
  if (typeof val === "string") return val.length > 0;
  if (Array.isArray(val)) return val.length > 0;
  if (isPyDict(val)) return Object.keys(val).length > 0;
  return Boolean(val);
}

function formatPyValue(val: PyValue): string {
  if (val === null) return "None";
  if (val === true) return "True";
  if (val === false) return "False";
  if (typeof val === "string") return val;
  if (typeof val === "number") {
    return Object.is(val, -0) ? "0" : String(val);
  }
  if (Array.isArray(val)) {
    return (
      "[" +
      val
        .map((item) => (typeof item === "string" ? `'${item}'` : formatPyValue(item)))
        .join(", ") +
      "]"
    );
  }
  if (isPyDict(val)) {
    return (
      "{" +
      Object.entries(val)
        .map(([k, v]) => `'${k}': ${typeof v === "string" ? `'${v}'` : formatPyValue(v)}`)
        .join(", ") +
      "}"
    );
  }
  if (isPyFunction(val)) return `<function ${val.name}>`;
  if (isPyModule(val)) return `<module '${val.name}'>`;
  return String(val);
}

function valuesEqual(a: PyValue, b: PyValue): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, idx) => valuesEqual(v, b[idx]));
  }
  if (isPyDict(a) && isPyDict(b)) {
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    return ka.length === kb.length && ka.every((k) => k in b && valuesEqual(a[k], b[k]));
  }
  if (typeof a === "boolean" && typeof b === "number") return Number(a) === b;
  if (typeof a === "number" && typeof b === "boolean") return a === Number(b);
  return a === b;
}

function asNumber(val: PyValue, lineNo: number, op: string): number {
  if (typeof val === "number") return val;
  if (typeof val === "boolean") return val ? 1 : 0;
  throw new PyRuntimeError(
    `Dòng ${lineNo}: Không thể dùng toán tử "${op}" với dữ liệu dạng chuỗi, danh sách hoặc từ điển.`,
    lineNo,
  );
}

function gcdInt(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

interface ExecContext {
  inputs: string[];
  inputCursor: { index: number };
  stdout: string[];
  steps: { count: number };
  callDepth: { count: number };
  globalEnv: Map<string, PyValue>;
  callUserFunction: (fn: PyFunction, args: PyValue[], lineNo: number) => PyValue;
}

class ExpressionEvaluator {
  private pos = 0;

  constructor(
    private readonly tokens: Token[],
    private readonly env: Map<string, PyValue>,
    private readonly ctx: ExecContext,
    private readonly lineNo: number,
  ) {}

  private peek(offset = 0): Token {
    return this.tokens[this.pos + offset] || { type: "EOF", value: "" };
  }

  private consume(): Token {
    return this.tokens[this.pos++];
  }

  private expect(type: TokenType, value?: string): Token {
    const tok = this.peek();
    if (tok.type !== type || (value !== undefined && tok.value !== value)) {
      throw new PyRuntimeError(
        `Dòng ${this.lineNo}: Cú pháp chưa đúng${value ? ` (cần "${value}")` : ""}.`,
        this.lineNo,
      );
    }
    return this.consume();
  }

  parse(): PyValue {
    const val = this.parseOr();
    if (this.peek().type !== "EOF") {
      throw new PyRuntimeError(
        `Dòng ${this.lineNo}: Biểu thức dư ký tự "${this.peek().value}".`,
        this.lineNo,
      );
    }
    return val;
  }

  private parseArgs(): PyValue[] {
    this.expect("PUNC", "(");
    const args: PyValue[] = [];
    if (!(this.peek().type === "PUNC" && this.peek().value === ")")) {
      args.push(this.parseOr());
      while (this.peek().type === "PUNC" && this.peek().value === ",") {
        this.consume();
        if (this.peek().type === "PUNC" && this.peek().value === ")") break;
        args.push(this.parseOr());
      }
    }
    this.expect("PUNC", ")");
    return args;
  }

  private parseOr(): PyValue {
    let left = this.parseAnd();
    while (this.peek().type === "IDENT" && this.peek().value === "or") {
      this.consume();
      const right = this.parseAnd();
      left = isTruthy(left) ? left : right;
    }
    return left;
  }

  private parseAnd(): PyValue {
    let left = this.parseNot();
    while (this.peek().type === "IDENT" && this.peek().value === "and") {
      this.consume();
      const right = this.parseNot();
      left = isTruthy(left) ? right : left;
    }
    return left;
  }

  private parseNot(): PyValue {
    if (this.peek().type === "IDENT" && this.peek().value === "not") {
      this.consume();
      return !isTruthy(this.parseNot());
    }
    return this.parseComparison();
  }

  private parseComparison(): PyValue {
    let left = this.parseAddSub();
    const ops: Array<{ op: string; right: PyValue }> = [];
    while (true) {
      const tok = this.peek();
      if (tok.type === "OP" && ["<", "<=", ">", ">=", "==", "!="].includes(tok.value)) {
        this.consume();
        ops.push({ op: tok.value, right: this.parseAddSub() });
      } else if (tok.type === "IDENT" && tok.value === "in") {
        this.consume();
        ops.push({ op: "in", right: this.parseAddSub() });
      } else if (
        tok.type === "IDENT" &&
        tok.value === "not" &&
        this.peek(1).type === "IDENT" &&
        this.peek(1).value === "in"
      ) {
        this.consume();
        this.consume();
        ops.push({ op: "not in", right: this.parseAddSub() });
      } else {
        break;
      }
    }
    if (!ops.length) return left;
    let current = left;
    for (const { op, right } of ops) {
      let ok = false;
      if (op === "==") ok = valuesEqual(current, right);
      else if (op === "!=") ok = !valuesEqual(current, right);
      else if (op === "in" || op === "not in") {
        if (typeof right === "string" && typeof current === "string") {
          ok = right.includes(current);
        } else if (Array.isArray(right)) {
          ok = right.some((item) => valuesEqual(item, current));
        } else if (isPyDict(right)) {
          ok = Object.prototype.hasOwnProperty.call(right, formatPyValue(current));
        } else {
          throw new PyRuntimeError(
            `Dòng ${this.lineNo}: Toán tử "${op}" cần dùng với chuỗi, danh sách hoặc từ điển.`,
            this.lineNo,
          );
        }
        if (op === "not in") ok = !ok;
      } else {
        if (typeof current === "string" && typeof right === "string") {
          ok =
            op === "<"
              ? current < right
              : op === "<="
                ? current <= right
                : op === ">"
                  ? current > right
                  : current >= right;
        } else {
          const a = asNumber(current, this.lineNo, op);
          const b = asNumber(right, this.lineNo, op);
          ok =
            op === "<"
              ? a < b
              : op === "<="
                ? a <= b
                : op === ">"
                  ? a > b
                  : a >= b;
        }
      }
      if (!ok) return false;
      current = right;
    }
    return true;
  }

  private parseAddSub(): PyValue {
    let left = this.parseMulDiv();
    while (this.peek().type === "OP" && (this.peek().value === "+" || this.peek().value === "-")) {
      const op = this.consume().value;
      const right = this.parseMulDiv();
      if (op === "+" && typeof left === "string" && typeof right === "string") {
        left = left + right;
      } else if (op === "+" && Array.isArray(left) && Array.isArray(right)) {
        left = [...left, ...right];
      } else {
        const a = asNumber(left, this.lineNo, op);
        const b = asNumber(right, this.lineNo, op);
        left = op === "+" ? a + b : a - b;
      }
    }
    return left;
  }

  private parseMulDiv(): PyValue {
    let left = this.parseUnary();
    while (
      this.peek().type === "OP" &&
      ["*", "/", "//", "%"].includes(this.peek().value)
    ) {
      const op = this.consume().value;
      const right = this.parseUnary();
      if (op === "*" && typeof left === "string" && typeof right === "number") {
        left = left.repeat(Math.max(0, Math.min(200, Math.trunc(right))));
        continue;
      }
      const a = asNumber(left, this.lineNo, op);
      const b = asNumber(right, this.lineNo, op);
      if (op === "*") left = a * b;
      else if (op === "/") {
        if (b === 0) throw new PyRuntimeError(`Dòng ${this.lineNo}: Không thể chia cho 0.`, this.lineNo);
        left = a / b;
      } else if (op === "//") {
        if (b === 0) throw new PyRuntimeError(`Dòng ${this.lineNo}: Không thể chia lấy nguyên cho 0.`, this.lineNo);
        left = Math.floor(a / b);
      } else {
        if (b === 0) throw new PyRuntimeError(`Dòng ${this.lineNo}: Không thể chia lấy dư cho 0.`, this.lineNo);
        left = ((a % b) + b) % b;
      }
    }
    return left;
  }

  private parseUnary(): PyValue {
    if (this.peek().type === "OP" && (this.peek().value === "-" || this.peek().value === "+")) {
      const op = this.consume().value;
      const val = asNumber(this.parseUnary(), this.lineNo, op);
      return op === "-" ? -val : +val;
    }
    return this.parsePower();
  }

  private parsePower(): PyValue {
    const left = this.parsePostfix();
    if (this.peek().type === "OP" && this.peek().value === "**") {
      this.consume();
      const right = this.parseUnary();
      return Math.pow(asNumber(left, this.lineNo, "**"), asNumber(right, this.lineNo, "**"));
    }
    return left;
  }

  private parsePostfix(): PyValue {
    let value = this.parsePrimary();
    while (true) {
      if (this.peek().type === "PUNC" && this.peek().value === "[") {
        this.consume();
        let isSlice = false;
        let firstVal: PyValue | undefined;
        let secondVal: PyValue | undefined;

        if (this.peek().type === "PUNC" && this.peek().value === ":") {
          isSlice = true;
          this.consume();
          if (!(this.peek().type === "PUNC" && this.peek().value === "]")) {
            secondVal = this.parseOr();
          }
        } else {
          firstVal = this.parseOr();
          if (this.peek().type === "PUNC" && this.peek().value === ":") {
            isSlice = true;
            this.consume();
            if (!(this.peek().type === "PUNC" && this.peek().value === "]")) {
              secondVal = this.parseOr();
            }
          }
        }
        this.expect("PUNC", "]");

        if (isSlice) {
          const start = firstVal === undefined ? undefined : Math.trunc(asNumber(firstVal, this.lineNo, "[:]"));
          const end = secondVal === undefined ? undefined : Math.trunc(asNumber(secondVal, this.lineNo, "[:]"));
          if (Array.isArray(value)) {
            value = value.slice(start, end);
          } else if (typeof value === "string") {
            value = value.slice(start, end);
          } else {
            throw new PyRuntimeError(`Dòng ${this.lineNo}: Chỉ có thể cắt đoạn [:] trên chuỗi hoặc danh sách.`, this.lineNo);
          }
          continue;
        }

        if (isPyDict(value)) {
          const key = formatPyValue(firstVal ?? null);
          if (!Object.prototype.hasOwnProperty.call(value, key)) {
            throw new PyRuntimeError(`Dòng ${this.lineNo}: Không tìm thấy khóa "${key}" trong từ điển.`, this.lineNo);
          }
          value = value[key];
          continue;
        }

        const idx = asNumber(firstVal ?? null, this.lineNo, "[]");
        if (!Number.isInteger(idx)) {
          throw new PyRuntimeError(`Dòng ${this.lineNo}: Chỉ số danh sách phải là số nguyên.`, this.lineNo);
        }
        if (Array.isArray(value)) {
          const resolved = idx < 0 ? value.length + idx : idx;
          if (resolved < 0 || resolved >= value.length) {
            throw new PyRuntimeError(`Dòng ${this.lineNo}: Chỉ số ${idx} vượt quá kích thước danh sách.`, this.lineNo);
          }
          value = value[resolved];
        } else if (typeof value === "string") {
          const resolved = idx < 0 ? value.length + idx : idx;
          if (resolved < 0 || resolved >= value.length) {
            throw new PyRuntimeError(`Dòng ${this.lineNo}: Chỉ số ${idx} vượt quá độ dài chuỗi.`, this.lineNo);
          }
          value = value[resolved];
        } else {
          throw new PyRuntimeError(`Dòng ${this.lineNo}: Không thể truy cập chỉ số [] trên kiểu dữ liệu này.`, this.lineNo);
        }
        continue;
      }

      if (this.peek().type === "PUNC" && this.peek().value === ".") {
        this.consume();
        const attr = this.expect("IDENT").value;
        const isCall = this.peek().type === "PUNC" && this.peek().value === "(";
        const args = isCall ? this.parseArgs() : null;
        value = this.resolveAttr(value, attr, args);
        continue;
      }

      if (this.peek().type === "PUNC" && this.peek().value === "(" && isPyFunction(value)) {
        const args = this.parseArgs();
        value = this.ctx.callUserFunction(value, args, this.lineNo);
        continue;
      }

      break;
    }
    return value;
  }

  private resolveAttr(target: PyValue, attr: string, args: PyValue[] | null): PyValue {
    if (isPyModule(target) && target.name === "math") {
      if (args === null) {
        if (attr === "pi") return Math.PI;
        if (attr === "e") return Math.E;
        throw new PyRuntimeError(`Dòng ${this.lineNo}: Thư viện math chưa có hằng số "${attr}".`, this.lineNo);
      }
      if (attr === "sqrt") {
        if (args.length !== 1) throw new PyRuntimeError(`Dòng ${this.lineNo}: math.sqrt() cần 1 tham số.`, this.lineNo);
        const n = asNumber(args[0], this.lineNo, "math.sqrt");
        if (n < 0) throw new PyRuntimeError(`Dòng ${this.lineNo}: Không thể lấy căn bậc hai số âm.`, this.lineNo);
        return Math.sqrt(n);
      }
      if (attr === "isqrt") {
        if (args.length !== 1) throw new PyRuntimeError(`Dòng ${this.lineNo}: math.isqrt() cần 1 tham số.`, this.lineNo);
        const n = asNumber(args[0], this.lineNo, "math.isqrt");
        if (n < 0) throw new PyRuntimeError(`Dòng ${this.lineNo}: Không thể lấy căn bậc hai số âm.`, this.lineNo);
        return Math.floor(Math.sqrt(Math.trunc(n)));
      }
      if (attr === "floor") return Math.floor(asNumber(args[0] ?? 0, this.lineNo, "math.floor"));
      if (attr === "ceil") return Math.ceil(asNumber(args[0] ?? 0, this.lineNo, "math.ceil"));
      if (attr === "fabs") return Math.abs(asNumber(args[0] ?? 0, this.lineNo, "math.fabs"));
      if (attr === "gcd") {
        if (args.length !== 2) throw new PyRuntimeError(`Dòng ${this.lineNo}: math.gcd() cần 2 số nguyên.`, this.lineNo);
        return gcdInt(asNumber(args[0], this.lineNo, "math.gcd"), asNumber(args[1], this.lineNo, "math.gcd"));
      }
      throw new PyRuntimeError(`Dòng ${this.lineNo}: Hàm math.${attr}() chưa được hỗ trợ.`, this.lineNo);
    }

    if (Array.isArray(target) && args !== null) {
      if (attr === "append") {
        if (args.length !== 1) throw new PyRuntimeError(`Dòng ${this.lineNo}: append() cần 1 phần tử.`, this.lineNo);
        target.push(args[0]);
        return null;
      }
      if (attr === "pop") {
        if (!target.length) throw new PyRuntimeError(`Dòng ${this.lineNo}: Danh sách rỗng, không thể pop().`, this.lineNo);
        return target.pop() ?? null;
      }
      if (attr === "sort") {
        target.sort((a, b) => asNumber(a, this.lineNo, "sort") - asNumber(b, this.lineNo, "sort"));
        return null;
      }
    }

    if (typeof target === "string" && args !== null) {
      if (attr === "lower") return target.toLowerCase();
      if (attr === "upper") return target.toUpperCase();
      if (attr === "strip") return target.trim();
      if (attr === "split") {
        if (args.length === 0) return target.trim() ? target.trim().split(/\s+/) : [];
        const sep = String(args[0]);
        return target.split(sep);
      }
    }

    if (isPyDict(target) && args !== null) {
      if (attr === "get") {
        const k = formatPyValue(args[0] ?? null);
        return Object.prototype.hasOwnProperty.call(target, k) ? target[k] : (args[1] ?? null);
      }
      if (attr === "keys") return Object.keys(target);
      if (attr === "values") return Object.values(target);
    }

    throw new PyRuntimeError(
      `Dòng ${this.lineNo}: Phương thức hoặc thuộc tính ".${attr}" chưa được hỗ trợ trên kiểu dữ liệu này.`,
      this.lineNo,
    );
  }

  private parsePrimary(): PyValue {
    const tok = this.peek();
    if (tok.type === "NUMBER") {
      this.consume();
      return Number(tok.value);
    }
    if (tok.type === "STRING") {
      this.consume();
      return tok.value;
    }
    if (tok.type === "PUNC" && tok.value === "(") {
      this.consume();
      const val = this.parseOr();
      this.expect("PUNC", ")");
      return val;
    }
    if (tok.type === "PUNC" && tok.value === "[") {
      this.consume();
      const list: PyValue[] = [];
      if (!(this.peek().type === "PUNC" && this.peek().value === "]")) {
        list.push(this.parseOr());
        while (this.peek().type === "PUNC" && this.peek().value === ",") {
          this.consume();
          if (this.peek().type === "PUNC" && this.peek().value === "]") break;
          list.push(this.parseOr());
        }
      }
      this.expect("PUNC", "]");
      return list;
    }
    if (tok.type === "PUNC" && tok.value === "{") {
      this.consume();
      const obj: Record<string, PyValue> = {};
      if (!(this.peek().type === "PUNC" && this.peek().value === "}")) {
        const parsePair = () => {
          const k = formatPyValue(this.parseOr());
          this.expect("PUNC", ":");
          const v = this.parseOr();
          obj[k] = v;
        };
        parsePair();
        while (this.peek().type === "PUNC" && this.peek().value === ",") {
          this.consume();
          if (this.peek().type === "PUNC" && this.peek().value === "}") break;
          parsePair();
        }
      }
      this.expect("PUNC", "}");
      return obj;
    }
    if (tok.type === "IDENT") {
      this.consume();
      if (tok.value === "True") return true;
      if (tok.value === "False") return false;
      if (tok.value === "None") return null;

      if (this.peek().type === "PUNC" && this.peek().value === "(") {
        const args = this.parseArgs();
        const existing = this.env.has(tok.value)
          ? this.env.get(tok.value)
          : this.ctx.globalEnv.get(tok.value);
        if (existing && isPyFunction(existing)) {
          return this.ctx.callUserFunction(existing, args, this.lineNo);
        }
        return this.callBuiltin(tok.value, args);
      }

      if (this.env.has(tok.value)) return this.env.get(tok.value)!;
      if (this.ctx.globalEnv.has(tok.value)) return this.ctx.globalEnv.get(tok.value)!;

      throw new PyRuntimeError(
        `Dòng ${this.lineNo}: Biến "${tok.value}" chưa được gán giá trị trước khi dùng.`,
        this.lineNo,
      );
    }
    throw new PyRuntimeError(
      `Dòng ${this.lineNo}: Biểu thức chưa hoàn chỉnh.`,
      this.lineNo,
    );
  }

  private callBuiltin(name: string, args: PyValue[]): PyValue {
    switch (name) {
      case "print": {
        this.ctx.stdout.push(args.map(formatPyValue).join(" "));
        return null;
      }
      case "input": {
        if (this.ctx.inputCursor.index >= this.ctx.inputs.length) {
          throw new PyRuntimeError(
            `Dòng ${this.lineNo}: Lệnh input() cần dữ liệu đầu vào nhưng chưa có giá trị truyền vào.`,
            this.lineNo,
          );
        }
        return this.ctx.inputs[this.ctx.inputCursor.index++];
      }
      case "int": {
        if (args.length !== 1) throw new PyRuntimeError(`Dòng ${this.lineNo}: int() cần đúng 1 tham số.`, this.lineNo);
        const v = args[0];
        if (typeof v === "boolean") return v ? 1 : 0;
        if (typeof v === "number") return Math.trunc(v);
        if (typeof v === "string") {
          const parsed = Number.parseInt(v.trim(), 10);
          if (!/^[+-]?\d+$/.test(v.trim()) || Number.isNaN(parsed)) {
            throw new PyRuntimeError(`Dòng ${this.lineNo}: Không thể đổi "${v}" sang số nguyên int().`, this.lineNo);
          }
          return parsed;
        }
        throw new PyRuntimeError(`Dòng ${this.lineNo}: Không thể chuyển kiểu sang int().`, this.lineNo);
      }
      case "float": {
        if (args.length !== 1) throw new PyRuntimeError(`Dòng ${this.lineNo}: float() cần đúng 1 tham số.`, this.lineNo);
        const parsed = Number(args[0]);
        if (Number.isNaN(parsed)) {
          throw new PyRuntimeError(`Dòng ${this.lineNo}: Không thể đổi giá trị sang số thực float().`, this.lineNo);
        }
        return parsed;
      }
      case "str": {
        return args.length ? formatPyValue(args[0]) : "";
      }
      case "bool": {
        return args.length ? isTruthy(args[0]) : false;
      }
      case "len": {
        if (args.length !== 1) throw new PyRuntimeError(`Dòng ${this.lineNo}: len() cần 1 tham số.`, this.lineNo);
        const v = args[0];
        if (typeof v === "string" || Array.isArray(v)) return v.length;
        if (isPyDict(v)) return Object.keys(v).length;
        throw new PyRuntimeError(`Dòng ${this.lineNo}: len() chỉ dùng cho chuỗi, danh sách hoặc từ điển.`, this.lineNo);
      }
      case "abs": {
        if (args.length !== 1) throw new PyRuntimeError(`Dòng ${this.lineNo}: abs() cần 1 tham số.`, this.lineNo);
        return Math.abs(asNumber(args[0], this.lineNo, "abs"));
      }
      case "round": {
        if (args.length < 1 || args.length > 2) {
          throw new PyRuntimeError(`Dòng ${this.lineNo}: round() nhận 1 hoặc 2 tham số.`, this.lineNo);
        }
        const n = asNumber(args[0], this.lineNo, "round");
        const digits = args.length === 2 ? Math.trunc(asNumber(args[1], this.lineNo, "round")) : 0;
        const factor = Math.pow(10, digits);
        return Math.round(n * factor) / factor;
      }
      case "min":
      case "max": {
        const items = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
        if (!items.length) {
          throw new PyRuntimeError(`Dòng ${this.lineNo}: ${name}() cần ít nhất 1 phần tử.`, this.lineNo);
        }
        const nums = items.map((x) => asNumber(x, this.lineNo, name));
        return name === "min" ? Math.min(...nums) : Math.max(...nums);
      }
      case "sum": {
        if (args.length !== 1 || !Array.isArray(args[0])) {
          throw new PyRuntimeError(`Dòng ${this.lineNo}: sum() cần một danh sách số.`, this.lineNo);
        }
        return args[0].reduce<number>((acc, x) => acc + asNumber(x, this.lineNo, "sum"), 0);
      }
      case "sorted": {
        if (args.length !== 1 || !Array.isArray(args[0])) {
          throw new PyRuntimeError(`Dòng ${this.lineNo}: sorted() cần một danh sách.`, this.lineNo);
        }
        return [...args[0]].sort((a, b) => asNumber(a, this.lineNo, "sorted") - asNumber(b, this.lineNo, "sorted"));
      }
      case "range": {
        let start = 0;
        let stop = 0;
        let step = 1;
        if (args.length === 1) stop = asNumber(args[0], this.lineNo, "range");
        else if (args.length === 2) {
          start = asNumber(args[0], this.lineNo, "range");
          stop = asNumber(args[1], this.lineNo, "range");
        } else if (args.length === 3) {
          start = asNumber(args[0], this.lineNo, "range");
          stop = asNumber(args[1], this.lineNo, "range");
          step = asNumber(args[2], this.lineNo, "range");
        } else {
          throw new PyRuntimeError(`Dòng ${this.lineNo}: range() nhận từ 1 đến 3 tham số số nguyên.`, this.lineNo);
        }
        if (step === 0) throw new PyRuntimeError(`Dòng ${this.lineNo}: Bước nhảy của range() không thể bằng 0.`, this.lineNo);
        const list: PyValue[] = [];
        for (let k = start; step > 0 ? k < stop : k > stop; k += step) {
          list.push(k);
          if (list.length > 2000) {
            throw new PyRuntimeError(`Dòng ${this.lineNo}: range() quá lớn cho môi trường học thử (tối đa 2000 phần tử).`, this.lineNo);
          }
        }
        return list;
      }
      default:
        throw new PyRuntimeError(
          `Dòng ${this.lineNo}: Hàm "${name}()" chưa được hỗ trợ trong trình chạy nhanh này.`,
          this.lineNo,
        );
    }
  }
}

function evalExpr(
  expr: string,
  env: Map<string, PyValue>,
  ctx: ExecContext,
  lineNo: number,
): PyValue {
  const tokens = tokenize(expr, lineNo);
  return new ExpressionEvaluator(tokens, env, ctx, lineNo).parse();
}

function findAssignmentOperator(stmt: string): { target: string; op: string; expr: string } | null {
  let quote: '"' | "'" | null = null;
  let depth = 0;
  for (let i = 0; i < stmt.length; i++) {
    const ch = stmt[i];
    if (quote) {
      if (ch === "\\") { i++; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === "(" || ch === "[" || ch === "{") { depth++; continue; }
    if (ch === ")" || ch === "]" || ch === "}") { depth--; continue; }
    if (depth !== 0) continue;

    for (const op of ["//=", "+=", "-=", "*=", "/=", "%="]) {
      if (stmt.startsWith(op, i)) {
        return { target: stmt.slice(0, i).trim(), op, expr: stmt.slice(i + op.length).trim() };
      }
    }
    if (ch === "=") {
      const prev = stmt[i - 1] || "";
      const next = stmt[i + 1] || "";
      if (!["=", "!", "<", ">"].includes(prev) && next !== "=") {
        return { target: stmt.slice(0, i).trim(), op: "=", expr: stmt.slice(i + 1).trim() };
      }
    }
  }
  return null;
}

export function runPython(
  code: string,
  options: { inputs?: string[]; presetVars?: Record<string, PyValue> } = {},
): PythonRunResult {
  const inputs = options.inputs || [];
  const stdout: string[] = [];
  const globalEnv = new Map<string, PyValue>();
  if (options.presetVars) {
    for (const [k, v] of Object.entries(options.presetVars)) {
      globalEnv.set(k, Array.isArray(v) ? [...v] : isPyDict(v) ? { ...v } : v);
    }
  }
  const inputCursor = { index: 0 };
  const steps = { count: 0 };
  const callDepth = { count: 0 };
  const MAX_STEPS = 2500;
  const MAX_CALL_DEPTH = 60;

  function collectBlockFrom(
    scopeLines: BlockLine[],
    startIndex: number,
    parentIndent: number,
    headerLineNo: number,
  ): { body: BlockLine[]; nextIndex: number } {
    if (startIndex >= scopeLines.length || scopeLines[startIndex].indent <= parentIndent) {
      throw new PyRuntimeError(
        `Dòng ${headerLineNo}: Sau dấu ":" cần ít nhất một dòng lệnh thụt lề vào trong (ví dụ 4 dấu cách).`,
        headerLineNo,
      );
    }
    const blockIndent = scopeLines[startIndex].indent;
    const body: BlockLine[] = [];
    let idx = startIndex;
    while (idx < scopeLines.length && scopeLines[idx].indent >= blockIndent) {
      body.push(scopeLines[idx]);
      idx++;
    }
    if (idx < scopeLines.length && scopeLines[idx].indent > parentIndent && scopeLines[idx].indent < blockIndent) {
      throw new PyRuntimeError(
        `Dòng ${scopeLines[idx].lineNo}: Thụt lề không thẳng hàng với các dòng lệnh trước đó.`,
        scopeLines[idx].lineNo,
      );
    }
    return { body, nextIndex: idx };
  }

  const ctx: ExecContext = {
    inputs,
    inputCursor,
    stdout,
    steps,
    callDepth,
    globalEnv,
    callUserFunction(fn: PyFunction, args: PyValue[], lineNo: number): PyValue {
      if (args.length !== fn.params.length) {
        throw new PyRuntimeError(
          `Dòng ${lineNo}: Hàm ${fn.name}() cần ${fn.params.length} tham số nhưng nhận ${args.length}.`,
          lineNo,
        );
      }
      if (++callDepth.count > MAX_CALL_DEPTH) {
        throw new PyRuntimeError(
          `Dòng ${lineNo}: Hàm ${fn.name}() gọi đệ quy quá sâu (vượt giới hạn ${MAX_CALL_DEPTH} tầng).`,
          lineNo,
        );
      }
      const localEnv = new Map<string, PyValue>();
      fn.params.forEach((p, idx) => localEnv.set(p, args[idx]));
      try {
        executeBlock(fn.body, fn.body[0].indent, localEnv);
        return null;
      } catch (sig) {
        if (sig instanceof ReturnSignal) return sig.value;
        throw sig;
      } finally {
        callDepth.count--;
      }
    },
  };

  function executeBlock(block: BlockLine[], expectedIndent: number, env: Map<string, PyValue>): void {
    let i = 0;
    while (i < block.length) {
      if (++steps.count > MAX_STEPS) {
        throw new PyRuntimeError(
          "Chương trình chạy quá nhiều bước (có thể đang bị vòng lặp vô hạn).",
          block[i].lineNo,
        );
      }
      const cur = block[i];
      if (cur.indent !== expectedIndent) {
        throw new PyRuntimeError(
          `Dòng ${cur.lineNo}: Lỗi thụt lề — dòng lệnh này không cùng mức lề với khối hiện tại.`,
          cur.lineNo,
        );
      }
      const text = cur.text;

      if (/^import\s+math$/.test(text)) {
        env.set("math", { __kind: "module", name: "math" });
        i++;
        continue;
      }

      if (/^def\b/.test(text)) {
        const defMatch = text.match(/^def\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)\s*:$/);
        if (!defMatch) {
          throw new PyRuntimeError(
            `Dòng ${cur.lineNo}: Khai báo hàm cần viết dạng "def ten_ham(tham_so):" (nhớ dấu hai chấm ":").`,
            cur.lineNo,
          );
        }
        const [, fnName, rawParams] = defMatch;
        const params = rawParams.trim()
          ? rawParams.split(",").map((p) => {
              const clean = p.trim();
              if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(clean)) {
                throw new PyRuntimeError(`Dòng ${cur.lineNo}: Tham số hàm "${clean}" chưa hợp lệ.`, cur.lineNo);
              }
              return clean;
            })
          : [];
        const cursor = collectBlockFrom(block, i + 1, expectedIndent, cur.lineNo);
        env.set(fnName, { __kind: "function", name: fnName, params, body: cursor.body });
        i = cursor.nextIndex;
        continue;
      }

      if (/^return\b/.test(text)) {
        const expr = text.slice(6).trim();
        const val = expr ? evalExpr(expr, env, ctx, cur.lineNo) : null;
        throw new ReturnSignal(val);
      }

      if (/^if\b/.test(text)) {
        const branches: Array<{ cond: string | null; body: BlockLine[]; lineNo: number }> = [];
        const headerMatch = text.match(/^if\s+(.+):$/);
        if (!headerMatch) {
          throw new PyRuntimeError(
            `Dòng ${cur.lineNo}: Câu lệnh if cần viết đúng dạng "if <điều kiện>:" (nhớ có dấu hai chấm ":" ở cuối).`,
            cur.lineNo,
          );
        }
        let cursor = collectBlockFrom(block, i + 1, expectedIndent, cur.lineNo);
        branches.push({ cond: headerMatch[1].trim(), body: cursor.body, lineNo: cur.lineNo });
        i = cursor.nextIndex;

        while (i < block.length && block[i].indent === expectedIndent) {
          const nextText = block[i].text;
          if (/^elif\b/.test(nextText)) {
            const elifMatch = nextText.match(/^elif\s+(.+):$/);
            if (!elifMatch) {
              throw new PyRuntimeError(
                `Dòng ${block[i].lineNo}: Câu lệnh elif cần viết dạng "elif <điều kiện>:" (nhớ dấu hai chấm ":").`,
                block[i].lineNo,
              );
            }
            cursor = collectBlockFrom(block, i + 1, expectedIndent, block[i].lineNo);
            branches.push({ cond: elifMatch[1].trim(), body: cursor.body, lineNo: block[i].lineNo });
            i = cursor.nextIndex;
          } else if (/^else\b/.test(nextText)) {
            if (!/^else\s*:$/.test(nextText)) {
              throw new PyRuntimeError(
                `Dòng ${block[i].lineNo}: Câu lệnh else chỉ viết "else:" (không kèm điều kiện, nhớ dấu hai chấm ":").`,
                block[i].lineNo,
              );
            }
            cursor = collectBlockFrom(block, i + 1, expectedIndent, block[i].lineNo);
            branches.push({ cond: null, body: cursor.body, lineNo: block[i].lineNo });
            i = cursor.nextIndex;
            break;
          } else {
            break;
          }
        }

        for (const br of branches) {
          if (br.cond === null || isTruthy(evalExpr(br.cond, env, ctx, br.lineNo))) {
            executeBlock(br.body, br.body[0].indent, env);
            break;
          }
        }
        continue;
      }

      if (/^(elif|else)\b/.test(text)) {
        throw new PyRuntimeError(
          `Dòng ${cur.lineNo}: "${text.split(/\s|:/)[0]}" phải đi ngay sau một khối "if" cùng mức thụt lề.`,
          cur.lineNo,
        );
      }

      if (/^for\b/.test(text)) {
        const forMatch = text.match(/^for\s+([A-Za-z_][A-Za-z0-9_]*)\s+in\s+(.+):$/);
        if (!forMatch) {
          throw new PyRuntimeError(
            `Dòng ${cur.lineNo}: Vòng lặp for cần viết dạng "for x in danh_sach:" (nhớ dấu hai chấm ":").`,
            cur.lineNo,
          );
        }
        const [, loopVar, iterableExpr] = forMatch;
        const cursor = collectBlockFrom(block, i + 1, expectedIndent, cur.lineNo);
        i = cursor.nextIndex;
        const iterable = evalExpr(iterableExpr.trim(), env, ctx, cur.lineNo);
        const items: PyValue[] = Array.isArray(iterable)
          ? iterable
          : typeof iterable === "string"
            ? [...iterable]
            : isPyDict(iterable)
              ? Object.keys(iterable)
              : (() => {
                  throw new PyRuntimeError(
                    `Dòng ${cur.lineNo}: Vòng lặp for cần duyệt qua một danh sách, range(), từ điển hoặc chuỗi.`,
                    cur.lineNo,
                  );
                })();
        for (const item of items) {
          env.set(loopVar, item);
          try {
            executeBlock(cursor.body, cursor.body[0].indent, env);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
        continue;
      }

      if (/^while\b/.test(text)) {
        const whileMatch = text.match(/^while\s+(.+):$/);
        if (!whileMatch) {
          throw new PyRuntimeError(
            `Dòng ${cur.lineNo}: Vòng lặp while cần viết dạng "while <điều kiện>:" (nhớ dấu hai chấm ":").`,
            cur.lineNo,
          );
        }
        const cursor = collectBlockFrom(block, i + 1, expectedIndent, cur.lineNo);
        i = cursor.nextIndex;
        while (isTruthy(evalExpr(whileMatch[1].trim(), env, ctx, cur.lineNo))) {
          if (++steps.count > MAX_STEPS) {
            throw new PyRuntimeError(
              `Dòng ${cur.lineNo}: Vòng lặp while chạy quá giới hạn (kiểm tra lại điều kiện dừng).`,
              cur.lineNo,
            );
          }
          try {
            executeBlock(cursor.body, cursor.body[0].indent, env);
          } catch (sig) {
            if (sig instanceof BreakSignal) break;
            if (sig instanceof ContinueSignal) continue;
            throw sig;
          }
        }
        continue;
      }

      if (text === "pass") {
        i++;
        continue;
      }
      if (text === "break") throw new BreakSignal();
      if (text === "continue") throw new ContinueSignal();

      const assign = findAssignmentOperator(text);
      if (assign) {
        const rhs = evalExpr(assign.expr, env, ctx, cur.lineNo);
        const indexAssign = assign.target.match(/^([A-Za-z_][A-Za-z0-9_]*)\[(.+)\]$/);
        if (indexAssign) {
          const [, containerName, keyExpr] = indexAssign;
          const container = env.has(containerName) ? env.get(containerName) : globalEnv.get(containerName);
          if (!container) {
            throw new PyRuntimeError(`Dòng ${cur.lineNo}: Biến "${containerName}" chưa được khai báo.`, cur.lineNo);
          }
          const keyVal = evalExpr(keyExpr, env, ctx, cur.lineNo);
          if (isPyDict(container)) {
            const k = formatPyValue(keyVal);
            if (assign.op === "=") container[k] = rhs;
            else {
              const curV = container[k];
              if (curV === undefined) throw new PyRuntimeError(`Dòng ${cur.lineNo}: Khóa "${k}" chưa tồn tại.`, cur.lineNo);
              container[k] = applyCompoundOp(curV, rhs, assign.op, cur.lineNo);
            }
          } else if (Array.isArray(container)) {
            const idx = Math.trunc(asNumber(keyVal, cur.lineNo, "[]"));
            const resolved = idx < 0 ? container.length + idx : idx;
            if (resolved < 0 || resolved >= container.length) {
              throw new PyRuntimeError(`Dòng ${cur.lineNo}: Chỉ số ${idx} vượt quá kích thước danh sách.`, cur.lineNo);
            }
            container[resolved] = assign.op === "=" ? rhs : applyCompoundOp(container[resolved], rhs, assign.op, cur.lineNo);
          } else {
            throw new PyRuntimeError(`Dòng ${cur.lineNo}: Không thể gán phần tử cho kiểu dữ liệu này.`, cur.lineNo);
          }
          i++;
          continue;
        }

        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(assign.target)) {
          throw new PyRuntimeError(
            `Dòng ${cur.lineNo}: Tên biến "${assign.target}" chưa hợp lệ.`,
            cur.lineNo,
          );
        }
        if (assign.op === "=") {
          env.set(assign.target, rhs);
        } else {
          const curVal = env.has(assign.target) ? env.get(assign.target) : globalEnv.get(assign.target);
          if (curVal === undefined) {
            throw new PyRuntimeError(
              `Dòng ${cur.lineNo}: Biến "${assign.target}" chưa được khởi tạo trước khi dùng "${assign.op}".`,
              cur.lineNo,
            );
          }
          env.set(assign.target, applyCompoundOp(curVal, rhs, assign.op, cur.lineNo));
        }
        i++;
        continue;
      }

      evalExpr(text, env, ctx, cur.lineNo);
      i++;
    }
  }

  function applyCompoundOp(curVal: PyValue, rhs: PyValue, op: string, lineNo: number): PyValue {
    if (op === "+=" && typeof curVal === "string" && typeof rhs === "string") {
      return curVal + rhs;
    }
    const a = asNumber(curVal, lineNo, op);
    const b = asNumber(rhs, lineNo, op);
    if (op === "+=") return a + b;
    if (op === "-=") return a - b;
    if (op === "*=") return a * b;
    if (op === "/=") {
      if (b === 0) throw new PyRuntimeError(`Dòng ${lineNo}: Không thể chia cho 0.`, lineNo);
      return a / b;
    }
    if (op === "//=") {
      if (b === 0) throw new PyRuntimeError(`Dòng ${lineNo}: Không thể chia lấy nguyên cho 0.`, lineNo);
      return Math.floor(a / b);
    }
    if (b === 0) throw new PyRuntimeError(`Dòng ${lineNo}: Không thể chia lấy dư cho 0.`, lineNo);
    return ((a % b) + b) % b;
  }

  try {
    const lines = preprocessLines(code);
    if (!lines.length) {
      return { ok: true, stdout: [] };
    }
    if (lines[0].indent !== 0) {
      throw new PyRuntimeError(
        `Dòng ${lines[0].lineNo}: Dòng lệnh đầu tiên không nên thụt lề vào trong.`,
        lines[0].lineNo,
      );
    }
    executeBlock(lines, 0, globalEnv);
    return { ok: true, stdout };
  } catch (err) {
    if (err instanceof PyRuntimeError) {
      return { ok: false, stdout, error: err.message, line: err.line };
    }
    if (err instanceof BreakSignal || err instanceof ContinueSignal) {
      return {
        ok: false,
        stdout,
        error: "Lệnh break/continue chỉ được dùng bên trong vòng lặp for hoặc while.",
      };
    }
    if (err instanceof ReturnSignal) {
      return {
        ok: false,
        stdout,
        error: "Lệnh return chỉ được dùng bên trong một hàm (def).",
      };
    }
    return {
      ok: false,
      stdout,
      error: "Không thể chạy đoạn mã này. Em kiểm tra lại cú pháp nhé.",
    };
  }
}

export function normalizeOutput(text: string): string {
  return text
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("vi");
}

export function runPythonTests(
  code: string,
  tests: PythonTestCase[],
  presetVarsPerTest?: Array<Record<string, PyValue>>,
): PythonTestResult[] {
  return tests.map((tc, idx) => {
    const result = runPython(code, {
      inputs: tc.inputs,
      presetVars: presetVarsPerTest?.[idx],
    });
    const actualOutput = result.stdout.join("\n").trim();
    const passed =
      result.ok &&
      normalizeOutput(actualOutput) === normalizeOutput(tc.expectedOutput);
    return {
      id: tc.id,
      label: tc.label,
      passed,
      actualOutput,
      expectedOutput: tc.expectedOutput,
      error: result.error,
      line: result.line,
      hint: passed ? undefined : tc.hintOnFail,
    };
  });
}
