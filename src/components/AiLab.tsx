import { useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { cases } from '../data/aiCases';
import { trials, type MarksData } from '../data/aiTrials';

// Each mark represents one response, company, or tile in the selected example.
function Marks({data}:{data:MarksData}) {
  const [filled,total,columns,unit] = data;
  return <div>
    <div className="lab-marks" aria-hidden="true" style={{gridTemplateColumns:'repeat('+columns+', 1fr)',maxWidth:columns*24}}>
      {Array.from({length:total},(_,n)=><motion.b key={n} initial={{scale:0}} animate={{scale:1}}
        transition={{delay:n*.018}}>{n<filled?'●':'○'}</motion.b>)}
    </div>
    <small>{unit==='ô vuông'?columns+' × 3 = '+total:filled+'/'+total} {unit}</small>
  </div>;
}

function ComparePaths({id}:{id:number}) {
  const [steps, show] = useState<number[]>([]);
  const trial = trials[id];
  if (!trial) return null;
  return <>
    <p>{trial.task}</p>
    <small>Em đoán trước, rồi thử cả hai cách để so sánh.</small>
    {trial.paths.map(([action],i)=><button key={action} type="button"
      aria-pressed={steps.includes(i)} onClick={()=>show(steps.includes(i) ? steps.filter(n=>n!==i) : [...steps,i])}>
      {steps.includes(i)?'− ':'＋ '}{action}
    </button>)}
    <div aria-live="polite" className="lab-paths">
      {steps.map(i=>{
        const [action,result,hint,marks] = trial.paths[i];
        return <div key={action}>
          <strong>{action}</strong>
          <div className="lab-route">{result.split(' → ').map((part,j)=>
            <motion.span key={j} initial={{y:8,scale:.94}} animate={{y:0,scale:1}} transition={{delay:j*.12}}>
              {j>0 && '→ '}{part}
            </motion.span>)}</div>
          {marks && <Marks data={marks}/>}
          <p>{hint}</p>
        </div>;
      })}
    </div>
    {steps.length===2 && <button type="button" onClick={()=>show([])}>Che kết quả để thử lại</button>}
  </>;
}

function Preview({privacy}:{privacy:boolean}) {
  const [mask, change] = useState(privacy ? 15 : 0);
  const lines = privacy
    ? ['Tên học sinh', 'Mã vào lớp', 'Vườn hình chữ nhật dài 8 m, rộng 5 m. Tính diện tích.', 'Số điện thoại']
    : ['Ôn tệp và thư mục.', 'Em có 5 phút.', 'Em hay nhầm đuôi tên với loại mục.', 'Hỏi từng câu và chờ em trả lời.'];
  const included = (i:number) => Boolean(mask & (1<<i));
  const hint = privacy
    ? mask & 11 ? 'Còn thông tin riêng. Em bỏ những dòng không ảnh hưởng đến phép tính nhé.'
      : mask===0 ? 'Thiếu đề toán. Em giữ lại kích thước và câu hỏi nhé.'
      : 'Đủ dữ kiện! Em vẽ 5 hàng, mỗi hàng 8 ô vuông 1 m² để kiểm tra kết quả.'
    : !included(0) ? 'Trợ lý chưa biết em muốn ôn chủ đề gì.'
      : !included(2) ? 'Thêm lỗi em hay mắc để bài ôn tập trung hơn.'
      : !included(3) ? 'Trợ lý có thể đưa luôn đáp án. Em muốn nó dừng ở đâu?'
      : !included(1) ? 'Em còn bao lâu trước giờ học?'
      : 'Thử lượt đầu nhé. Một thư mục có thể mang tên Hoa.jpg không? Em thử đặt tên cho một thư mục trống để kiểm tra.';
  return <>
    <p>{privacy?'Em bỏ các dòng riêng tư khỏi ảnh giả lập. Không có dữ liệu nào được gửi đi.':'Em ghép lời nhờ ôn bài để có thời gian tự trả lời.'}</p>
    {lines.map((line,i)=><button type="button" key={line} aria-pressed={included(i)}
      onClick={()=>change(mask ^ (1<<i))}>{included(i)?'✓ ':'＋ '}{line}</button>)}
    <strong>Bản xem trước</strong>
    <div role="status">
      {mask===0 && <p>{privacy?'Chưa có nội dung':'Ôn giúp em.'}</p>}
      {lines.map((line,i)=>included(i) && <motion.div key={line} initial={{x:-10}} animate={{x:0}}>• {line}</motion.div>)}
      <p>{hint}</p>
    </div>
  </>;
}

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
    <p role="status">Vẫn 18 lượt mượn. Có {9-value} bạn mượn hai lần, {2*value} bạn mượn một lần. Mỗi ô là một bạn. Em đếm chấm rồi so số ô ở hai đầu thanh kéo.</p>
  </> : id===23 ? <>
    {range('Sĩ số lớp',1,45,31)}
    <div className="lab-dots">{Array.from({length:groups},(_,i)=><motion.b layout key={i} initial={{scale:0}} animate={{scale:1}}>{'●'.repeat(Math.ceil((count-i)/groups))}</motion.b>)}</div>
    <p role="status">{groups} nhóm, tối đa 5 bạn mỗi nhóm. Bớt một nhóm chỉ còn {5*(groups-1)} chỗ, thiếu {count-5*(groups-1)} chỗ. Em đếm chấm để kiểm tra.</p>
  </> : id===18 ? <>
    {[48,50].map(n=><div className="lab-bar" key={n}><motion.b animate={{width:((n-base)/(50-base)*85)+'%'}}/>{n}</div>)}
    <button onClick={()=>toggle(!flip)}>Đổi mốc từ {base} sang {flip?46:0}</button>
    <p>Khoảng cách vẫn là 2 lượt. Mốc {base} khiến cột thứ hai dài gấp {flip?'1,04':'2'} lần cột đầu.</p>
  </> : id===1 ? <>
    {range('Số bi lấy ra bên phải',0,10,0)}
    <div className="lab-scale"><motion.div animate={{rotate:(5-value)*3}}>15 viên <span>{20-value} viên</span></motion.div>▲</div>
    <p role="status">{value===5?'Cân bằng! Chia 15 viên vào 3 túi rồi thử thay số bi mỗi túi vào đề ban đầu.':
      'Thầy đã bớt 5 viên bên trái. Bên phải đang ' + (value<5?'thừa ':'thiếu ') + Math.abs(5-value) + ' viên. Em chỉnh lại nhé.'}</p>
  </> : id===2 ? <>
    <p>Thầy chia bánh thành 12 miếng bằng nhau. 4 miếng xanh là phần em đã ăn. Em thêm bao nhiêu miếng vàng để được thêm ¼ chiếc bánh?</p>
    {range('Số miếng ăn thêm',0,8,0)}
    <div className="lab-cake" aria-hidden="true">{Array.from({length:12},(_,i)=>
      <motion.b key={i} animate={{backgroundColor:i<4?'#d8f2ad':i<4+value?'#ffcc75':'#275852'}}>{i<4?'●':i<4+value?'+':''}</motion.b>)}</div>
    <p role="status">Tổng là {4+value}/12. {value===3?'Đúng rồi! 4 nhóm 3 miếng vừa đủ một chiếc bánh. 7/12 lớn hơn 1/3.':
      'Nếu chia bánh thành 4 phần như phần em thêm, em sẽ có '+4*value+' miếng. '+(value<3?'Còn thiếu so với 12.':'Đã vượt quá 12.')}</p>
    <p>Em vẽ lại trên giấy, khoanh từng nhóm 3 miếng rồi giải thích vì sao 2/7 không thể đúng.</p>
  </> : id===3 || id===4 ? <Preview privacy={id===3}/> : id===30 ? <>
    {range('Bạn B bắt đầu rảnh lúc',12,17,15)}
    {[[14,16],[15+value,17]].map(([a,b],i)=><div key={i}>{i?'B':'A'} · {a}–{b} giờ<motion.div className="lab-time" animate={{marginLeft:(a-12)*20+'%',width:(b-a)*20+'%'}}/></div>)}
    <p role="status">Cả hai cùng rảnh {Math.max(0,16-Math.max(14,15+value))*60} phút. {value>=1?'Khi B rảnh thì A đã hết giờ.':'Em tô đoạn chung từ '+Math.max(14,15+value)+' giờ đến 16 giờ trên giấy để kiểm tra.'}</p>
  </> : id===48 || id===15 ? <>
    <motion.button animate={{rotateX:flip?[70,0]:[0,0]}} onClick={()=>toggle(!flip)}>
      {(id===15?[['Thiết bị nhập chữ','Bàn phím'],['Hiển thị hình ảnh','Màn hình'],['Phát âm thanh','Loa']]:[['Lưu điểm hiện tại','Biến'],['Chọn thắng hay thua','Điều kiện'],['Lặp động tác mười lần','Vòng lặp']])[value][Number(flip)]} · Lật thẻ</motion.button>
    <p role="status">{flip?(id===15?['Em gõ chữ để đưa dữ liệu vào máy.','Màn hình đưa hình ảnh ra cho em xem.','Loa đưa âm thanh ra tai người nghe.']:['Điểm thay đổi khi em ghi bàn.','Kết quả phụ thuộc vào điều kiện thắng.','Một lệnh lặp giúp em tránh viết mười dòng giống nhau.'])[value]:'Em nói đáp án trước khi lật rồi đối chiếu với vở.'}</p>
    <button onClick={()=>{toggle(false);set((value+1)%3)}}>Thẻ tiếp theo →</button>
  </> : <ComparePaths id={id}/>;
  return <MotionConfig reducedMotion="user"><section className="ai-lab">
    <small>THỬ TÀI BIÊN TẬP · {scene.title}</small>
    <h2>Chạm vào câu AI cần sửa</h2>
    {scene.lines.map((line,i)=><motion.button key={line} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:i*.18}} aria-pressed={pick===i} onClick={()=>choose(i)}>{line}</motion.button>)}
    <div aria-live="polite">{pick!==-1 && <motion.p key={pick} initial={{opacity:0}} animate={{opacity:1}}>{pick===scene.wrong?'✓ Em tìm đúng rồi. '+scene.reason:'Câu này phù hợp với tình huống. Em kiểm tra câu còn lại nhé.'}</motion.p>}</div>
    <div key={id} className="lab-demo"><h2>Thử ngay trên mô hình</h2>{trial}</div>
  </section></MotionConfig>;
}
