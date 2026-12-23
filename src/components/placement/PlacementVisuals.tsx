import type {
  ChallengeVisual as Visual,
  ScratchBlock,
} from "../../data/placementChallenges";

const ROBOT_COLS = "ABCDEFGH";
const PY_KEYWORDS = new Set(["for", "in", "if", "else", "print", "range", "def", "while", "return"]);

type TokenKind = "kw" | "num" | "str" | "plain";

function classify(token: string): TokenKind {
  if (PY_KEYWORDS.has(token)) return "kw";
  if (/^\d+$/.test(token)) return "num";
  if (/^["'].*["']$/.test(token)) return "str";
  return "plain";
}

/** Tách dòng code thành token đơn giản, giữ khoảng trắng để thụt lề đúng. */
function tokenize(line: string): string[] {
  return line.split(/(\s+|[():,=+*<>[\]"'.-])/).filter((t) => t.length > 0);
}

function ScratchBlocks({ blocks }: { blocks: ScratchBlock[] }) {
  return (
    <div
      role="img"
      aria-label={`Khối lệnh Scratch: ${blocks.map((b) => b.text).join(", ")}`}
      className="pv-scratch"
    >
      {blocks.map((b, i) => (
        <div key={i} className={`pv-block pv-${b.color} pv-indent-${b.indent}`}>
          {b.text}
        </div>
      ))}
    </div>
  );
}

function PythonSnippet({ lines }: { lines: string[] }) {
  return (
    <div role="img" aria-label={`Đoạn code Python: ${lines.join(" ; ")}`} className="pv-code">
      {lines.map((line, i) => (
        <div key={i} className="pv-code-line">
          <span className="pv-ln" aria-hidden="true">{i + 1}</span>
          <span>
            {tokenize(line).map((tok, j) => (
              <span key={j} className={`pv-${classify(tok)}`}>
                {tok}
              </span>
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Lưới robot: cột A,B,C… trái sang phải; hàng 1 ở dưới cùng. Chỉ hiện ô xuất phát, không hiện đích. */
function RobotGrid({ size, start, commands }: { size: number; start: string; commands: string[] }) {
  const cell = 52;
  const pad = 28;
  const width = pad + size * cell;
  const startCol = ROBOT_COLS.indexOf(start[0] ?? "A");
  const startRow = Number(start.slice(1)) || 1;
  const cx = pad + startCol * cell + cell / 2;
  const cy = pad + (size - startRow) * cell + cell / 2;

  return (
    <div className="pv-robot">
      <svg
        viewBox={`0 0 ${width} ${width}`}
        role="img"
        aria-label={`Lưới ${size}×${size}, robot ở ô ${start}. Lệnh: ${commands.join(" ")}`}
      >
        {Array.from({ length: size }, (_, c) => (
          <text key={`c${c}`} x={pad + c * cell + cell / 2} y={pad - 8} textAnchor="middle" className="pv-axis">
            {ROBOT_COLS[c]}
          </text>
        ))}
        {Array.from({ length: size }, (_, r) => (
          <text key={`r${r}`} x={pad - 10} y={pad + r * cell + cell / 2 + 5} textAnchor="end" className="pv-axis">
            {size - r}
          </text>
        ))}
        {Array.from({ length: size * size }, (_, i) => (
          <rect
            key={`g${i}`}
            x={pad + (i % size) * cell}
            y={pad + Math.floor(i / size) * cell}
            width={cell}
            height={cell}
            className="pv-cell"
          />
        ))}
        <g transform={`translate(${cx}, ${cy})`} className="pv-bot">
          <rect x={-16} y={-16} width={32} height={28} rx={8} className="pv-bot-body" />
          <circle cx={-6} cy={-4} r={3} className="pv-bot-ink" />
          <circle cx={6} cy={-4} r={3} className="pv-bot-ink" />
          <rect x={-8} y={4} width={16} height={3} rx={1.5} className="pv-bot-ink" />
          <line x1={0} y1={-16} x2={0} y2={-24} className="pv-bot-line" />
          <circle cx={0} cy={-26} r={3} className="pv-bot-ink" />
        </g>
      </svg>
      <p className="pv-commands">
        Lệnh: <span>{commands.join(" ")}</span>
      </p>
    </div>
  );
}

function StepList({ steps }: { steps: string[] }) {
  return (
    <ol className="pv-steps" aria-label="Các bước thuật toán">
      {steps.map((s, i) => (
        <li key={i}>{s}</li>
      ))}
    </ol>
  );
}

function NumberSequence({ numbers }: { numbers: number[] }) {
  return (
    <div role="img" aria-label={`Dãy số: ${numbers.join(", ")}, ?`} className="pv-numbers">
      {numbers.map((n, i) => (
        <span key={i}>{n}</span>
      ))}
      <span className="pv-missing">?</span>
    </div>
  );
}

/** Chọn đúng hình minh họa theo loại thử thách. */
export function ChallengeVisual({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case "scratch":
      return <ScratchBlocks blocks={visual.blocks} />;
    case "code":
      return <PythonSnippet lines={visual.lines} />;
    case "robot":
      return <RobotGrid size={visual.size} start={visual.start} commands={visual.commands} />;
    case "steps":
      return <StepList steps={visual.steps} />;
    case "numbers":
      return <NumberSequence numbers={visual.numbers} />;
  }
}
