import { useState } from 'react';
import { motion } from 'motion/react';

function LibraryStory() {
  const [selected, select] = useState<number[]>([]);
  const details = ['ở kệ cuối', 'về sao Hỏa', 'hay nhất thế giới', 'đến hết giờ ra chơi'];
  const has = (index:number) => selected.includes(index);
  return <>
    <p>“Em tìm được một cuốn sách.” Em thử thêm chi tiết rồi đối chiếu từng cụm với lời kể ở đầu bài.</p>
    {details.map((detail,i)=><button type="button" key={detail} aria-pressed={has(i)}
      onClick={()=>select(has(i)?selected.filter(n=>n!==i):[...selected,i])}>
      {has(i)?'− ':'＋ '}{detail}
    </button>)}
    <div role="status">
      <p>Em tìm được một cuốn sách{[1,2,0,3].map(i=>has(i) &&
        <motion.mark key={i} initial={{opacity:.5}} animate={{opacity:1}}>
          {' '}{i===3?'và ngồi đọc ':''}{details[i]}
        </motion.mark>)}.</p>
      {has(2)?'Bạn chưa hề xếp hạng cuốn sách. Em bỏ cụm khen quá lời hoặc hỏi lại bạn nhé.':
        selected.length===3?'Em đã giữ cả ba chi tiết. Hãy viết lại theo cách của em rồi nhờ bạn xác nhận.':
        'Em tìm thêm chi tiết về vị trí, chủ đề sách hoặc thời gian đọc nhé.'}
    </div>
  </>;
}

function Rectangle() {
  const [width, resize] = useState(3);
  return <>
    <p>“Cứ có bốn góc vuông thì là hình vuông.” Em thử tìm một hình bác bỏ câu này.</p>
    <label>Cạnh ngang · {width} ô
      <input type="range" min={1} max={7} value={width} onChange={e=>resize(Number(e.target.value))}/>
    </label>
    <div className="lab-tiles" aria-hidden="true">
      <motion.div animate={{width:width*100/7+'%'}}/>
    </div>
    <p role="status">{width} × 3 = {width*3} ô vuông. Chu vi bằng 2 × ({width} + 3) = {2*(width+3)} đơn vị.
      {width===3?' Hai cạnh kề bằng nhau. Em thử đổi một cạnh.':' Bốn góc vẫn vuông nhưng hai cạnh kề khác nhau. Em đã tìm được phản ví dụ!'}</p>
    <p>Em vẽ lại trên giấy ô ly và dùng góc tờ giấy kiểm tra cả bốn góc.</p>
  </>;
}

function SlideBudget() {
  const [decor, setDecor] = useState(6);
  const seconds = (15-decor)*20;
  return <>
    <p>Em có 15 phút làm ba trang về tiết kiệm điện. Nếu dành thêm một phút để trang trí, mỗi trang còn bao lâu?</p>
    <label>Trang trí · {decor} phút
      <input type="range" min={0} max={15} value={decor} onChange={e=>setDecor(Number(e.target.value))}/>
    </label>
    <div className="lab-budget" aria-hidden="true">{[decor*60,seconds,seconds,seconds].map((time,i)=>
      <motion.b key={i} animate={{width:time/9+'%'}}>{time>=100?(i||'✦'):''}</motion.b>)}</div>
    <small>✦ Trang trí · 1 Lớp trống · 2 Tắt đèn · 3 Kiểm tra</small>
    <p role="status">Mỗi trang còn {Math.floor(seconds/60)} phút {seconds%60} giây.
      {seconds===0?' Hết giờ trước khi vẽ! Em giảm thời gian trang trí nhé.':' Thêm một phút trang trí sẽ lấy mất 20 giây của mỗi trang.'}</p>
    <p>Em bấm giờ, vẽ thử một trang rồi che chữ và kể lại. Nhân thời gian thực tế với ba để kiểm tra kế hoạch.</p>
  </>;
}

function BackgroundTest() {
  const [cat, switchAnimal] = useState(true);
  const [blue, switchColor] = useState(true);
  return <>
    <p>Máy giả lập chỉ nhìn màu nền. Em dự đoán kết quả trước khi đổi từng yếu tố nhé.</p>
    <motion.div className="lab-animal" aria-hidden="true" animate={{backgroundColor:blue?'#286eaa':'#b53542'}}>
      {cat?'🐈':'🐕'}
    </motion.div>
    <div className="lab-stages">
      <button type="button" onClick={()=>switchAnimal(!cat)}>Đổi sang {cat?'chó':'mèo'}</button>
      <button type="button" onClick={()=>switchColor(!blue)}>Đổi nền {blue?'đỏ':'xanh'}</button>
    </div>
    <p role="status">Ảnh {cat?'mèo':'chó'}, nền {blue?'xanh':'đỏ'} → máy đoán {blue?'mèo':'không phải mèo'}.
      {cat===blue?' Đoán đúng lần này. Em thử giữ nguyên con vật và đổi nền.':
        ' Sai rồi! Máy cứ thấy nền xanh là báo mèo, không cần nhìn con vật.'}</p>
    <p>Em lập bảng hai con vật và hai màu nền. So bốn dự đoán với hình em thấy rồi đếm số lần máy sai.</p>
  </>;
}

export function AiExperiments({id}:{id:number}) {
  if (id===7) return <LibraryStory/>;
  if (id===8) return <Rectangle/>;
  if (id===9) return <SlideBudget/>;
  return <BackgroundTest/>;
}
