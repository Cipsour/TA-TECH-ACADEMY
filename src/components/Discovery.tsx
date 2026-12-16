import React, { useEffect, useRef, useState } from 'react';
import { ChartColumnIncreasing, CodeXml, Gamepad2, Network, Play, Rocket, Sparkles, Trophy, X } from 'lucide-react';
import { Example, ScratchTrial } from './Admissions';
import './discovery.css';
import { Game2dActivity } from './course/Game2dActivity';

const activities = [
  { id: 'phithuyen', title: 'Phi thuyền né thiên thạch', ages: ['THCS'], kind: 'Chơi', time: '3 phút', description: 'Lái tàu qua 3 chướng ngại rồi tìm hiểu cách tính điểm trong Scratch.' },
  { id: 'scratch', title: 'Đổi luật một game Scratch', ages: ['THCS'], kind: 'Tự làm', time: '15 phút', description: 'Mở dự án mẫu, đổi nhân vật hoặc cách tính điểm rồi chạy lại.' },
  { id: 'game2d', title: 'Từ trang vẽ tay đến game 2D', ages: ['THCS'], kind: 'Tự làm', time: '5 phút', description: 'Vẽ nhân vật bằng bút chì rồi tự code cho nhân vật đi và nói chuyện trong game của em.' },
  { id: 'timduong', title: 'Tìm đường ngắn nhất', ages: ['THCS', 'THPT'], kind: 'Luyện thi', time: '5 phút', description: 'So sánh hai tuyến đường và kiểm tra đáp án ngay trên trang.' },
  { id: 'python', title: 'Viết game đoán số bằng Python', ages: ['THCS', 'THPT'], kind: 'Tự làm', time: '20 phút', description: 'Dùng điều kiện để báo số em đoán quá cao, quá thấp hay chính xác.' },
  { id: 'dulieu', title: 'Một bảng dữ liệu, ba phát hiện', ages: ['THCS', 'THPT'], kind: 'Tự làm', time: '15 phút', description: 'Đọc bảng mượn sách minh họa và tìm tuần đọc nhiều nhất.' },
  { id: 'vnoj', title: 'Thử thách thuật toán với VNOJ', ages: ['THPT'], kind: 'Luyện thi', time: '20 phút', description: 'Tự viết bộ kiểm thử cho bài tìm số lớn nhất trước khi làm bài trên VNOJ.' },
  { id: 'hsg', title: 'Lộ trình luyện HSG Tin học', ages: ['THCS', 'THPT'], kind: 'Luyện thi', time: '15 phút', description: 'Học theo chuyên đề tiếng Việt, bắt đầu với tìm kiếm nhị phân.' },
  { id: 'ioi', title: 'Đọc và luyện đề Olympic quốc tế', ages: ['THPT'], kind: 'Luyện thi', time: '30 phút', description: 'Mở đề IOI công khai và chọn nhóm điểm đầu tiên để thử sức.' },
  { id: 'word', title: 'MOS Word · MO-110', ages: ['THCS', 'THPT'], kind: 'Luyện thi', time: '20 phút', description: 'Tạo báo cáo có kiểu tiêu đề, bảng và mục lục tự động.' },
  { id: 'excel', title: 'MOS Excel · MO-210', ages: ['THCS', 'THPT'], kind: 'Luyện thi', time: '20 phút', description: 'Tạo bảng chi tiêu, tính tổng, lọc dữ liệu và vẽ biểu đồ.' },
  { id: 'powerpoint', title: 'MOS PowerPoint · MO-310', ages: ['THCS', 'THPT'], kind: 'Luyện thi', time: '20 phút', description: 'Tạo bộ slide giới thiệu dự án với bố cục rõ ràng.' },
  { id: 'spark', title: 'IC3 Spark · Kỹ năng số nền tảng', ages: ['THCS', 'THPT'], kind: 'Luyện thi', time: '10 phút', description: 'Ôn quản lý tệp, chia sẻ an toàn và làm quen giao diện thi.' },
  { id: 'gs6', title: 'IC3 Digital Literacy · GS6', ages: ['THCS', 'THPT'], kind: 'Luyện thi', time: '10 phút', description: 'Xem hướng dẫn Level 1–3 và luyện đánh giá độ tin cậy của nguồn.' },
];
const pythonStarter = 'secret = 7\nguess = int(input("Đoán một số từ 1 đến 10: "))\n# Viết điều kiện để in gợi ý ở đây';
const pythonSolution = 'if guess < secret:\n    print("Cao hơn")\nelif guess > secret:\n    print("Thấp hơn")\nelse:\n    print("Chính xác!")';
const activityIcons = {
  phithuyen: Rocket, scratch: Gamepad2, game2d: Gamepad2, timduong: Network,
  python: CodeXml, dulieu: ChartColumnIncreasing, vnoj: Trophy,
  hsg: Network, ioi: Trophy, word: CodeXml, excel: ChartColumnIncreasing,
  powerpoint: Sparkles, spark: Gamepad2, gs6: Network,
};
const olympiadIds = ['timduong', 'vnoj', 'hsg', 'ioi'];
const certificateIds = ['word', 'excel', 'powerpoint', 'spark', 'gs6'];
const mosMaterials = 'https://learn.microsoft.com/en-us/training/educator-center/instructor-materials/microsoft-365-apps-certification-preparation-materials';
const examTutorials = 'https://certiport.pearsonvue.com/Educator-resources/Exam-details/Exam-tutorials/';
const examPractice = {
  word: {
    task: 'Viết báo cáo một trang về câu lạc bộ. Thêm hai mục dùng Heading 1, một bảng ba hàng và số trang. Chèn mục lục tự động.',
    check: 'Đổi tên một tiêu đề rồi cập nhật mục lục. Kiểm tra mục lục hiển thị tên mới, bảng đủ ba hàng và số trang xuất hiện ở chân trang.',
    link: mosMaterials, label: 'Tài liệu Word MO-110 của Microsoft (tiếng Anh)',
  },
  excel: {
    task: 'Nhập ba khoản Chi sách 25.000, Chi bút 12.000 và Chi vở 18.000 vào Excel. Chuyển dữ liệu thành bảng, dùng SUM tính tổng rồi tạo biểu đồ cột.',
    check: 'Tổng là 55.000. Thử sắp xếp giảm dần và kiểm tra Chi sách đứng đầu. Tên khoản chi phải xuất hiện trên trục của biểu đồ.',
    link: mosMaterials, label: 'Tài liệu Excel MO-210 của Microsoft (tiếng Anh)',
  },
  powerpoint: {
    task: 'Tạo ba slide cho một dự án: giới thiệu, cách hoạt động và kết quả. Dùng một chủ đề, chèn một ảnh do em chọn và thêm mô tả thay thế cho ảnh.',
    check: 'Chạy trình chiếu từ đầu. Kiểm tra ba slide dùng cùng phong cách, ảnh không bị kéo méo và nội dung vẫn đọc được khi trình chiếu.',
    link: mosMaterials, label: 'Tài liệu PowerPoint MO-310 của Microsoft (tiếng Anh)',
  },
  spark: {
    task: 'Tạo thư mục BaiTap và lưu một bản chính, một bản sao dự phòng. Nếu cần cho bạn xem bài, chọn quyền chỉ xem hay quyền chỉnh sửa?',
    check: 'Nếu bạn chỉ cần đọc, chọn quyền chỉ xem. Kiểm tra người nhận và quyền truy cập trước khi gửi. Giữ bản sao ở vị trí riêng để có thể khôi phục.',
    link: examTutorials + 'IC3_GS5_Spark_Office16_Tutorial_C8.pdf', label: 'Hướng dẫn giao diện IC3 GS5 Spark Office 2016 của Certiport (PDF tiếng Anh)',
  },
  gs6: {
    task: 'Hai bài đăng đưa ra số liệu khác nhau. Một bài có tác giả, ngày cập nhật và liên kết báo cáo gốc. Bài kia chỉ có ảnh chụp. Em sẽ kiểm tra gì trước khi chia sẻ?',
    check: 'Mở báo cáo gốc, đối chiếu thời gian, phạm vi và đơn vị của số liệu. Tìm thêm nguồn độc lập nếu hai con số vẫn khác nhau.',
    link: examTutorials + 'IC3-GS6-L1_Tutorial.pdf', label: 'Hướng dẫn giao diện IC3 GS6 Level 1–3 của Certiport (PDF tiếng Anh)',
  },
};

import type { Register } from '../data/programs';

function Activity({ id, register }: { id: string; register?: Register }) {
  const practice = examPractice[id as keyof typeof examPractice];
  if (practice) return <>
    <aside className="discovery-practice"><h3>Bài tự luyện miễn phí</h3><p>{practice.task}</p></aside>
    <details><summary>Đối chiếu kết quả</summary><p>{practice.check}</p></details>
    <a href={practice.link} target="_blank" rel="noreferrer">{practice.label}</a>
    {practice.link === mosMaterials && <a href="https://support.microsoft.com/en-gb/office/foundations-experiences/try-it-with-templates" target="_blank" rel="noreferrer">Mẫu thực hành Word, Excel và PowerPoint của Microsoft</a>}
    <p>Khi muốn thi lấy chứng chỉ, hãy hỏi điểm thi về mã bài thi, phiên bản và lệ phí.</p>
  </>;
  switch (id) {
    case 'phithuyen':
      return <>
        <ScratchTrial showClasses={false} showTitle={false} register={register}/>
        <aside className="discovery-practice">
          <h3>Tự làm tiếp bằng Scratch</h3>
          <p>Dùng biến <strong>điểm</strong>, cộng 100 mỗi khi phi thuyền né được vật cản. Sau đó đổi thành 50 điểm và chạy lại để xem điều gì thay đổi.</p>
        </aside>
      </>;
    case 'scratch':
      return <><ol><li>Chọn một dự án trong nhóm Games.</li><li>Chạy thử và quan sát điểm tăng khi nào.</li><li>Đổi một luật tính điểm rồi thử lại hai lượt.</li></ol><a href="https://scratch.mit.edu/help/starter_projects/" target="_blank" rel="noreferrer">Mở dự án mẫu của Scratch ↗</a><p>Nguồn có tiếng Anh. Nên dùng máy tính để chỉnh khối lệnh.</p></>;
    case 'game2d':
      return <Game2dActivity/>;
    case 'timduong':
      return <><Example register={register}/><p>Thử tiếp: nếu đường AC chỉ dài 6 km, em sẽ chọn đường nào?</p><details><summary>Xem đáp án nâng cao</summary><p>Đi thẳng từ A đến C dài 6 km, ngắn hơn tuyến qua B dài 7 km.</p></details></>;
    case 'python':
      return <><p>Sao chép đoạn khởi đầu vào Python 3. Thử các giá trị 3, 7 và 9. Kết quả em mong đợi là gì?</p><pre><code>{pythonStarter}</code></pre><details><summary>Xem gợi ý</summary><p>So sánh guess với secret bằng if, elif và else. Nếu đoán thấp hơn số bí mật, hướng dẫn người chơi đoán cao hơn.</p></details><details><summary>Xem lời giải</summary><pre><code>{pythonSolution}</code></pre></details><a href="https://cs50.harvard.edu/python/" target="_blank" rel="noreferrer">Học tiếp Python với CS50P (tiếng Anh) ↗</a></>;
    case 'dulieu':
      return <><p>Dữ liệu giả lập về số lượt mượn sách theo tuần.</p><table><thead><tr><th scope="col">Tuần</th><th scope="col">Lượt mượn</th></tr></thead><tbody>{[12,18,15,24].map((count,i)=><tr key={i}><th scope="row">{i+1}</th><td>{count}</td></tr>)}</tbody></table><p>Tuần nào cao nhất? Tuần nào giảm so với tuần trước? Tuần cuối có số lượt mượn gấp mấy lần tuần đầu?</p><details><summary>Đối chiếu kết quả</summary><p>Tuần 4 cao nhất với 24 lượt. Tuần 3 giảm từ 18 xuống 15. Tuần 4 gấp hai lần tuần 1.</p></details><a download="muon-sach-gia-lap.csv" href={'data:text/csv;charset=utf-8,'+encodeURIComponent('tuan,luot_muon\n1,12\n2,18\n3,15\n4,24\n')}>Tải CSV để vẽ biểu đồ</a></>;
    case 'vnoj':
      return <><p>Tìm số lớn nhất trong một dãy có ít nhất một phần tử. Tự chọn kết quả cho ba dãy [4, 1, 8], [-8, -2, -5] và [6].</p><details><summary>Xem kết quả và gợi ý</summary><p>Kết quả lần lượt là 8, −2 và 6. Hãy lấy phần tử đầu làm giá trị lớn nhất ban đầu để xử lý được dãy toàn số âm.</p></details><a href="https://oj.vnoi.info/problems/" target="_blank" rel="noreferrer">Tìm bài luyện tiếp trên VNOJ ↗</a></>;
    case 'hsg':
      return <><p>Bắt đầu với mảng, sắp xếp và tìm kiếm. Khi đã viết được lời giải và tự kiểm thử, chuyển sang đồ thị hoặc quy hoạch động.</p>
        <aside className="discovery-practice"><h3>Thử tìm kiếm nhị phân</h3><p>Trong dãy đã sắp xếp [2, 4, 7, 9, 12, 16, 21], hãy ghi lại các giá trị ở giữa mà em so sánh để tìm 16.</p></aside>
        <details><summary>Xem gợi ý</summary><p>So sánh 16 với 9 rồi bỏ nửa bên trái. Phần còn lại là [12, 16, 21] và giá trị ở giữa là 16.</p></details>
        <a href="https://wiki.vnoi.info/roadmap/general-roadmap" target="_blank" rel="noreferrer">Xem lộ trình VNOI Wiki (tiếng Việt)</a>
        <a href="https://wiki.vnoi.info/algo/basic/Binary-Search" target="_blank" rel="noreferrer">Đọc chuyên đề tìm kiếm nhị phân</a></>;
    case 'ioi':
      return <><p>Chọn một đề IOI, đọc ví dụ và ghi lại dữ liệu vào, dữ liệu ra cùng giới hạn. Tìm nhóm điểm (subtask) nhỏ để viết lời giải trước.</p>
        <aside className="discovery-practice"><h3>Trước khi xem lời giải</h3><p>Tự tạo một ví dụ nhỏ và tính đáp án bằng tay. Sau khi chương trình chạy đúng ví dụ đó, kiểm tra giới hạn của nhóm điểm tiếp theo để xem có cần đổi thuật toán không.</p></aside>
        <a href="https://ioi.te.lv/locations/ioi25/contest/index.shtml" target="_blank" rel="noreferrer">Mở đề IOI 2025 công khai (tiếng Anh)</a>
        <a href="https://ioinformatics.org/files/ioi-syllabus-2025.pdf" target="_blank" rel="noreferrer">Xem phạm vi kiến thức IOI 2025 (PDF tiếng Anh)</a></>;
    default: return null;
  }
}

export function Discovery({ register }: { register?: Register } = {}) {
  const [age, setAge] = useState('');
  const [kind, setKind] = useState('');
  const [topic, setTopic] = useState<'all' | 'olympiad' | 'certificate'>('all');
  const [selected, setSelected] = useState<(typeof activities)[number] | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const SelectedIcon = selected ? activityIcons[selected.id as keyof typeof activityIcons] : null;
  const visible = activities.filter(activity =>
    (!age || activity.ages.includes(age)) &&
    (!kind || activity.kind === kind) &&
    (topic === 'all' || (topic === 'olympiad' ? olympiadIds : certificateIds).includes(activity.id)),
  );
  useEffect(() => {
    if (selected && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [selected]);
  function openActivity(activity: (typeof activities)[number]) {
    setSelected(activity);
  }
  function clearFilters() {
    setAge('');
    setKind('');
    setTopic('all');
  }

  return <section className="academy discovery">
    <div className="discovery-shell">
      <header className="discovery-hero">
        <div className="discovery-intro">
          <h1>Góc khám phá <em>Tin học</em></h1>
          <p>Điều khiển phi thuyền, sửa luật một game hoặc giải thử bài thuật toán. Chọn một việc em muốn thử ngay hôm nay.</p>
          <div className="discovery-hero-actions">
            <button className="discovery-play" type="button" onClick={()=>openActivity(activities[0])}><Play size={18} aria-hidden="true"/> Chơi phi thuyền</button>
            <a href="#hoat-dong">Xem tất cả hoạt động</a>
          </div>
          <small>Miễn phí · Không cần tài khoản</small>
        </div>
        <div className="discovery-hero-art" aria-hidden="true">
          <div className="discovery-orbit"/>
          <div className="discovery-planet"/>
          <Sparkles className="discovery-sparks" size={38}/>
          <Rocket className="discovery-rocket" size={116} strokeWidth={1.25}/>
        </div>
      </header>

      <section id="hoat-dong" className="discovery-library" aria-labelledby="discovery-library-title">
        <div className="discovery-library-heading">
          <h2 id="discovery-library-title">Em muốn thử gì?</h2>
          <label className="discovery-level">Cấp học
            <select value={age} onChange={e=>setAge(e.target.value)}><option value="">Tất cả cấp học</option><option>THCS</option><option>THPT</option></select>
          </label>
        </div>
        <div className="discovery-pills discovery-topics" role="group" aria-label="Chủ đề học tập">
          <button type="button" aria-pressed={topic==='all'} onClick={()=>setTopic('all')}>Mọi chủ đề</button>
          <button type="button" aria-pressed={topic==='olympiad'} onClick={()=>{setTopic('olympiad');setKind('');}}>HSG &amp; Olympic Tin học</button>
          <button type="button" aria-pressed={topic==='certificate'} onClick={()=>{setTopic('certificate');setKind('');}}>MOS &amp; IC3</button>
        </div>
        <div className="discovery-filter-row">
          {topic==='all' && <div className="discovery-pills" role="group" aria-label="Lọc theo hoạt động">
            {['', 'Chơi', 'Tự làm', 'Luyện thi'].map(label=><button key={label} type="button" aria-pressed={kind===label} onClick={()=>setKind(label)}>{label || 'Tất cả'}</button>)}
          </div>}
          <span role="status">{visible.length} hoạt động</span>
        </div>
        <div className="discovery-grid">
          {visible.map(activity=>{
            const Icon = activityIcons[activity.id as keyof typeof activityIcons];
            return <article className="discovery-card" key={activity.id}>
              <div className={'discovery-art discovery-art-'+activity.id} aria-hidden="true"><Icon size={46} strokeWidth={1.5}/></div>
              <div className="discovery-card-body">
                <div className="discovery-meta"><span>{activity.ages.join(' / ')}</span><span>{activity.time}</span></div>
                <h3>{activity.title}</h3>
                <p>{activity.description}</p>
                <button type="button" className="discovery-card-action" onClick={()=>openActivity(activity)}
                  aria-label={(activity.kind==='Chơi'?'Chơi ngay':'Mở bài')+': '+activity.title}>
                  {activity.kind==='Chơi'?'Chơi ngay':'Mở bài'}
                </button>
              </div>
            </article>;
          })}
        </div>
        {!visible.length && <div className="discovery-empty"><p>Chưa có bài phù hợp với bộ lọc này.</p><button type="button" onClick={clearFilters}>Xóa bộ lọc</button></div>}
      </section>
    </div>
    <dialog className="discovery-dialog" ref={dialog} aria-labelledby="discovery-dialog-title" onClose={()=>setSelected(null)}>
      {selected && <>
        <header className={'discovery-dialog-header discovery-art-'+selected.id}>
          <div className="discovery-dialog-title">
            {SelectedIcon && <SelectedIcon size={32} aria-hidden="true"/>}
            <div>
              <div className="discovery-lesson-meta">{selected.kind} · {selected.ages.join(' / ')} · {selected.time}</div>
              <h2 id="discovery-dialog-title">{selected.title}</h2>
            </div>
          </div>
          <button type="button" aria-label="Đóng hoạt động" onClick={()=>dialog.current?.close()}><X size={22} aria-hidden="true"/></button>
        </header>
        <div className="discovery-content" key={selected.id}><Activity id={selected.id} register={register ? (goal, ctx) => { dialog.current?.close(); register(goal, ctx); } : undefined}/></div>
      </>}
    </dialog>
  </section>;
}
