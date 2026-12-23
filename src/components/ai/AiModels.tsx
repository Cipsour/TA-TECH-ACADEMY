/** Mô hình kéo thử của một số bài (cân, lịch, biểu đồ, chia nhóm, thẻ ôn). */
import React, { useState } from 'react';
import { Button } from '../ui/Button';

const Range: React.FC<{ label: string; min: number; max: number; value: number; onValue: (n: number) => void }> = ({ label, min, max, value, onValue }) => (
  <label className="block font-semibold text-ink">
    {label}: {value}
    <input type="range" min={min} max={max} value={value} onChange={(e) => onValue(Number(e.target.value))} className="mt-2 block h-11 w-full max-w-[420px] cursor-pointer accent-accent" />
  </label>
);
const Dots: React.FC<{ cells: number[] }> = ({ cells }) => (
  <div aria-hidden="true" className="my-3 flex flex-wrap gap-2">
    {cells.map((n, i) => <span key={i} className="rounded-lg border border-rule bg-card px-2 py-1 text-accent-ink">{'●'.repeat(n)}</span>)}
  </div>
);
const Bar: React.FC<{ label: string; left?: number; width: number }> = ({ label, left = 0, width }) => (
  <div className="mt-3">
    <p className="text-ink">{label}</p>
    <div className="mt-1 h-7 rounded-lg bg-card">
      <div className="h-full rounded-lg bg-accent transition-all duration-300 motion-reduce:transition-none" style={{ marginLeft: `${left}%`, width: `${width}%` }} />
    </div>
  </div>
);

const Scale: React.FC = () => {
  const [taken, setTaken] = useState(0);
  return (
    <>
      <Range label="Số bi lấy ra bên phải" min={0} max={10} value={taken} onValue={setTaken} />
      <div aria-hidden="true" className="mx-auto my-6 max-w-[320px] text-center text-ink">
        <div className="flex justify-between rounded-lg border-b-4 border-accent px-2 pb-2 transition-transform duration-300 motion-reduce:transition-none" style={{ transform: `rotate(${(5 - taken) * 2}deg)` }}>
          <span>15 viên</span><span>{20 - taken} viên</span>
        </div>
        ▲
      </div>
      <p role="status">{taken === 5 ? 'Cân bằng. Chia đều 15 viên cho 3 túi.' : 'Bên trái đã bớt 5 viên. Kéo để cân bằng hai bên.'}</p>
    </>
  );
};
const Borrowers: React.FC = () => {
  const [people, setPeople] = useState(9);
  const twice = 18 - people;
  return (
    <>
      <Range label="Số bạn đến thư viện thứ Ba" min={9} max={18} value={people} onValue={setPeople} />
      <Dots cells={Array.from({ length: people }, (_, i) => (i < twice ? 2 : 1))} />
      <p>Vẫn 18 lượt mượn: {twice} bạn mượn hai lần, {people - twice} bạn mượn một lần. Mỗi ô là một bạn.</p>
    </>
  );
};
const Axis: React.FC = () => {
  const [zero, setZero] = useState(false);
  const base = zero ? 0 : 46;
  return (
    <>
      {[48, 50].map((n) => <Bar key={n} label={`${n} lượt`} width={((n - base) / (50 - base)) * 100} />)}
      <Button variant="outline" className="my-4" onClick={() => setZero(!zero)}>Đổi mốc từ {base} sang {zero ? 46 : 0}</Button>
      <p>Hai giá trị vẫn chênh 2 lượt. Với mốc {base}, thanh thứ hai dài gấp {zero ? '1,04' : '2'} lần thanh đầu.</p>
    </>
  );
};
const Groups: React.FC = () => {
  const [size, setSize] = useState(31);
  const groups = Math.ceil(size / 5);
  return (
    <>
      <Range label="Sĩ số lớp" min={1} max={45} value={size} onValue={setSize} />
      <Dots cells={Array.from({ length: groups }, (_, i) => Math.ceil((size - i) / groups))} />
      <p>{groups} nhóm, tối đa 5 bạn mỗi nhóm. Thử chuyển từ 30 sang 31 xem điều gì xảy ra.</p>
    </>
  );
};
const Schedule: React.FC = () => {
  const [start, setStart] = useState(15);
  const at = (h: number) => (h - 12) * 20;
  // Bạn B rảnh tới 17 giờ; bắt đầu lúc 17 thì không còn khung nào
  const common = Math.max(0, 16 - Math.max(14, start)) * 60;
  return (
    <>
      <Range label="Bạn B bắt đầu rảnh lúc (giờ)" min={12} max={16} value={start} onValue={setStart} />
      <Bar label="A: 14–16 giờ" left={at(14)} width={40} />
      <Bar label={`B: ${start}–17 giờ`} left={at(start)} width={(17 - start) * 20} />
      <p className="mt-3">Cả hai cùng rảnh {common} phút.</p>
    </>
  );
};
const Cards: React.FC<{ cards: readonly (readonly [string, string])[] }> = ({ cards }) => {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="grid max-w-[420px] gap-3">
      <button type="button" onClick={() => setFlipped(!flipped)} className="min-h-28 cursor-pointer rounded-[14px] border-2 border-accent bg-card p-4 text-xl font-semibold text-ink">
        <span aria-live="polite">{cards[i]![flipped ? 1 : 0]}</span>
        <span className="mt-2 block text-base font-normal text-ink-muted">Chạm để lật thẻ</span>
      </button>
      <Button variant="outline" onClick={() => { setFlipped(false); setI((i + 1) % cards.length); }}>Thẻ tiếp theo</Button>
    </div>
  );
};

const MODELS: Readonly<Record<number, React.ReactElement>> = {
  1: <Scale />,
  15: <Cards cards={[['Thiết bị nhập chữ', 'Bàn phím'], ['Hiển thị hình ảnh', 'Màn hình'], ['Phát âm thanh', 'Loa']]} />,
  17: <Borrowers />,
  18: <Axis />,
  23: <Groups />,
  30: <Schedule />,
  48: <Cards cards={[['Lưu điểm hiện tại', 'Biến'], ['Chọn thắng hay thua', 'Điều kiện'], ['Lặp động tác mười lần', 'Vòng lặp']]} />,
};

export const AiModel: React.FC<{ id: number }> = ({ id }) => {
  const model = MODELS[id];
  return model ? (
    <section aria-labelledby="mo-hinh" className="rounded-[20px] border border-rule bg-paper-sunken p-4 sm:p-6 text-ink-soft no-print">
      <h2 id="mo-hinh" className="mb-3 text-xl font-semibold text-ink">Thử ngay trên mô hình</h2>
      {model}
    </section>
  ) : null;
};
