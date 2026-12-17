import { useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { cases } from '../data/aiCases';

export function AiLab({id}:{id:number}) {
  const scene = cases[id-1];
  const [pick, choose] = useState(-1);
  const [value, set] = useState(0);
  const [flip, toggle] = useState(false);
  const range = (label:string,min:number,max:number,initial:number) => <label>{label} <b>{initial+value}</b>
    <input type="range" min={min} max={max} value={initial+value} onChange={e=>set(Number(e.target.value)-initial)}/></label>;
  const count = 31+value, groups = Math.ceil(count/5);
  const base = flip?0:46;
  const trial = id===17 ? <>
    {range('Số bạn đến thư viện thứ Ba',9,18,9)}
    <div className="lab-dots">{Array.from({length:9+value},(_,i)=><motion.b layout key={i} initial={{scale:0}} animate={{scale:1}}>{i<9-value?'●●':'●'}</motion.b>)}</div>
    <p>Vẫn 18 lượt mượn. Có {9-value} bạn mượn hai lần, {2*value} bạn mượn một lần. Mỗi ô là một bạn.</p>
  </> : id===23 ? <>
    {range('Sĩ số lớp',1,45,31)}
    <div className="lab-dots">{Array.from({length:groups},(_,i)=><motion.b layout key={i} initial={{scale:0}} animate={{scale:1}}>{'●'.repeat(Math.ceil((count-i)/groups))}</motion.b>)}</div>
    <p>{groups} nhóm, tối đa 5 bạn mỗi nhóm. Thử chuyển từ 30 sang 31 xem điều gì xảy ra.</p>
  </> : id===18 ? <>
    {[48,50].map(n=><div className="lab-bar" key={n}><motion.b animate={{width:((n-base)/(50-base)*85)+'%'}}/>{n}</div>)}
    <button onClick={()=>toggle(!flip)}>Đổi mốc từ {base} sang {flip?46:0}</button>
    <p>Khoảng cách vẫn là 2 lượt. Mốc {base} khiến cột thứ hai dài gấp {flip?'1,04':'2'} lần cột đầu.</p>
  </> : id===1 ? <>
    {range('Số bi lấy ra bên phải',0,10,0)}
    <div className="lab-scale"><motion.div animate={{rotate:(5-value)*3}}>15 viên <span>{20-value} viên</span></motion.div>▲</div>
    <p>{value===5?'Cân bằng! Chia đều 15 viên cho 3 túi.':'Thầy đã bớt 5 viên bên trái. Em kéo để cân bằng hai bên.'}</p>
  </> : id===30 ? <>
    {range('Bạn B bắt đầu rảnh lúc',12,17,15)}
    {[[14,16],[15+value,17]].map(([a,b],i)=><div key={i}>{i?'B':'A'} · {a}–{b} giờ<motion.div className="lab-time" animate={{marginLeft:(a-12)*20+'%',width:(b-a)*20+'%'}}/></div>)}
    <p>Cả hai cùng rảnh {Math.max(0,16-Math.max(14,15+value))*60} phút.</p>
  </> : id===48 || id===15 ? <>
    <motion.button key={String(flip)+value} initial={{rotateX:75}} animate={{rotateX:0}} onClick={()=>toggle(!flip)}>
      {(id===15?[['Thiết bị nhập chữ','Bàn phím'],['Hiển thị hình ảnh','Màn hình'],['Phát âm thanh','Loa']]:[['Lưu điểm hiện tại','Biến'],['Chọn thắng hay thua','Điều kiện'],['Lặp động tác mười lần','Vòng lặp']])[value][Number(flip)]} · Lật thẻ</motion.button>
    <button onClick={()=>{toggle(false);set((value+1)%3)}}>Thẻ tiếp theo →</button>
  </> : null;
  return <MotionConfig reducedMotion="user"><section className="ai-lab">
    <small>THỬ TÀI BIÊN TẬP · {scene.title}</small>
    <h2>Chạm vào câu AI cần sửa</h2>
    {scene.lines.map((line,i)=><motion.button key={line} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:i*.18}} aria-pressed={pick===i} onClick={()=>choose(i)}>{line}</motion.button>)}
    <div aria-live="polite">{pick!==-1 && <motion.p key={pick} initial={{opacity:0}} animate={{opacity:1}}>{pick===scene.wrong?'✓ Em tìm đúng rồi. '+scene.reason:'Câu này phù hợp với tình huống. Em kiểm tra câu còn lại nhé.'}</motion.p>}</div>
    {trial && <div className="lab-demo"><h2>Thử ngay trên mô hình</h2>{trial}</div>}
  </section></MotionConfig>;
}
