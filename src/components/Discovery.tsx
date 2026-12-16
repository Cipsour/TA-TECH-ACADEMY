import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpenCheck,
  ChartColumnIncreasing,
  CheckCircle2,
  Compass,
  CodeXml,
  Gamepad2,
  Network,
  Play,
  Rocket,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { ScratchTrial } from './Admissions';
import { InteractiveLessonPlayer } from './InteractiveLessonPlayer';
import { INTERACTIVE_LESSONS, LESSON_CLUSTERS } from '../data/interactiveLessons';
import { AI_PATH, library } from '../data/aiLibrary';
import { aiCareers } from '../data/articles';
import type { Register } from '../data/programs';
import { trackTrialEvent } from '../utils/trialAnalytics';
import './discovery.css';

const PROGRESS_STORAGE_KEY = 'ta_discovery_done_v1';

const activities = [
  { id: 'python', title: 'Viết game đoán số bằng Python', ages: ['THCS', 'THPT'], kind: 'Tự làm', time: '5–10 phút', description: 'Sửa trực tiếp code khung, chạy thử với 3, 7, 9 và xem chấm từng test case ngay trên trình duyệt.' },
  { id: 'phithuyen', title: 'Phi thuyền né thiên thạch', ages: ['THCS'], kind: 'Chơi', time: '3 phút', description: 'Lái tàu qua 3 chướng ngại rồi tìm hiểu cách tính điểm trong Scratch.' },
  { id: 'timduong', title: 'HSG 1/4 · Tìm đường ngắn nhất', ages: ['THCS', 'THPT'], kind: 'Luyện thi', time: '5 phút', description: 'So sánh tuyến đường trên đồ thị nhỏ và kiểm tra đáp án + thử thách ngay trên trang.' },
  { id: 'vnoj', title: 'HSG 2/4 · Tìm số lớn nhất & bẫy số âm', ages: ['THCS', 'THPT'], kind: 'Luyện thi', time: '10 phút', description: 'Chạy code Python thật trên 3 bộ test VNOJ để tự phát hiện lỗi khởi tạo best = 0.' },
  { id: 'hsg', title: 'HSG 3/4 · Tìm kiếm nhị phân từng bước', ages: ['THCS', 'THPT'], kind: 'Luyện thi', time: '8 phút', description: 'Trực tiếp bấm chọn phần tử giữa mid ở từng bước và theo dõi dãy thu hẹp.' },
  { id: 'ioi', title: 'HSG 4/4 · Chia nhóm điểm (Subtask)', ages: ['THCS', 'THPT'], kind: 'Luyện thi', time: '10 phút', description: 'Phân tích giới hạn N để chọn giữa duyệt O(N²) và mảng cộng dồn O(N).' },
  { id: 'excel', title: 'MOS Excel · MO-210 Thực hành', ages: ['THCS', 'THPT'], kind: 'Luyện thi', time: '10–15 phút', description: 'Tải tệp đầu vào & sản phẩm mẫu Excel (.xls), xem biểu đồ chuẩn và chấm 3 tiêu chí MOS.' },
  { id: 'word', title: 'MOS Word · MO-110 Thực hành', ages: ['THCS', 'THPT'], kind: 'Luyện thi', time: '10 phút', description: 'Tải khung báo cáo mẫu, tự kiểm Heading/Bảng/Mục lục và làm 2 câu chấm nhanh chuẩn MOS.' },
  { id: 'powerpoint', title: 'MOS PowerPoint · MO-310 Thực hành', ages: ['THCS', 'THPT'], kind: 'Luyện thi', time: '10 phút', description: 'Thực hành 3 tiêu chí bộ slide chuẩn và kiểm tra nhanh Slide Master & Alt Text.' },
  { id: 'spark', title: 'IC3 Spark · Quản lý tệp & An toàn', ages: ['THCS', 'THPT'], kind: 'Luyện thi', time: '5 phút', description: 'Giải 2 tình huống thực tế về phân quyền chia sẻ và sao lưu dự phòng chuẩn IC3 Spark.' },
  { id: 'gs6', title: 'IC3 Digital Literacy · GS6', ages: ['THCS', 'THPT'], kind: 'Luyện thi', time: '5 phút', description: 'Tình huống kiểm chứng nguồn số liệu và nhận diện email lừa đảo theo chuẩn IC3 GS6.' },
  { id: 'scratch', title: 'Đổi luật một game Scratch', ages: ['THCS'], kind: 'Tự làm', time: '10 phút', description: 'Hướng dẫn 3 bước sửa game Scratch mẫu và chấm nhanh 2 câu tư duy biến điểm & vòng lặp.' },
  { id: 'dulieu', title: 'Một bảng dữ liệu, ba phát hiện', ages: ['THCS', 'THPT'], kind: 'Tự làm', time: '5–8 phút', description: 'Đọc bảng mượn sách, tải CSV vẽ biểu đồ và trả lời 2 câu kiểm tra phân tích dữ liệu.' },
];

const activityIcons = {
  phithuyen: Rocket,
  scratch: Gamepad2,
  timduong: Network,
  python: CodeXml,
  dulieu: ChartColumnIncreasing,
  vnoj: Trophy,
  hsg: Network,
  ioi: Trophy,
  word: CodeXml,
  excel: ChartColumnIncreasing,
  powerpoint: Sparkles,
  spark: Gamepad2,
  gs6: Network,
};
const olympiadIds = ['timduong', 'vnoj', 'hsg', 'ioi'];
const certificateIds = ['word', 'excel', 'powerpoint', 'spark', 'gs6'];

function loadCompletedIds(): string[] {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function ScratchPhiThuyenActivity({
  register,
  onComplete,
  onOpenActivityById,
}: {
  register?: Register;
  onComplete: (lessonId: string) => void;
  onOpenActivityById: (activityId: string) => void;
}) {
  useEffect(() => {
    trackTrialEvent('phithuyen', 'open', 'course-middle-school-roadmap');
  }, []);

  return (
    <>
      <div
        onClick={() => trackTrialEvent('phithuyen', 'run', 'course-middle-school-roadmap')}
      >
        <ScratchTrial showClasses={false} showTitle={false} register={register} />
      </div>
      <aside className="discovery-practice">
        <h3>Tự làm tiếp bằng Scratch hoặc sang bài Python</h3>
        <p>
          Dùng biến <strong>điểm</strong>, cộng 100 mỗi khi phi thuyền né được vật cản. Sau đó thử chuyển sang bài Python Đoán số để viết dòng code thật đầu tiên.
        </p>
      </aside>
      <div className="discovery-next-bar">
        <button
          type="button"
          className="discovery-next-primary"
          onClick={() => {
            trackTrialEvent('phithuyen', 'complete', 'course-middle-school-roadmap');
            onComplete('phithuyen');
            onOpenActivityById('python');
          }}
        >
          Làm bài tiếp theo: Python Game đoán số <ArrowRight size={16} aria-hidden="true" />
        </button>
        <a
          href="/lop-dang-mo?program=course-middle-school-roadmap"
          onClick={() => trackTrialEvent('phithuyen', 'view_classes', 'course-middle-school-roadmap')}
        >
          Xem lớp Scratch &amp; Python →
        </a>
      </div>
    </>
  );
}

function Activity({
  id,
  register,
  onComplete,
  onOpenActivityById,
}: {
  id: string;
  register?: Register;
  onComplete: (lessonId: string) => void;
  onOpenActivityById: (activityId: string) => void;
}) {
  const interactive = INTERACTIVE_LESSONS[id];
  if (interactive) {
    return (
      <InteractiveLessonPlayer
        lesson={interactive}
        register={register}
        mode="discovery"
        onComplete={(lessonId) => onComplete(lessonId)}
        onOpenNextLesson={(nextId) => onOpenActivityById(nextId)}
      />
    );
  }

  if (id === 'phithuyen') {
    return (
      <ScratchPhiThuyenActivity
        register={register}
        onComplete={onComplete}
        onOpenActivityById={onOpenActivityById}
      />
    );
  }
  return null;
}

export function Discovery({ register }: { register?: Register } = {}) {
  const [age, setAge] = useState('');
  const [kind, setKind] = useState('');
  const [topic, setTopic] = useState<'all' | 'olympiad' | 'certificate'>('all');
  const [selected, setSelected] = useState<(typeof activities)[number] | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>(() => loadCompletedIds());
  const dialog = useRef<HTMLDialogElement>(null);

  const SelectedIcon = selected ? activityIcons[selected.id as keyof typeof activityIcons] : null;
  const visible = activities.filter(
    (activity) =>
      (!age || activity.ages.includes(age)) &&
      (!kind || activity.kind === kind) &&
      (topic === 'all' || (topic === 'olympiad' ? olympiadIds : certificateIds).includes(activity.id)),
  );

  useEffect(() => {
    const tryId = new URLSearchParams(location.search).get('try');
    if (tryId) {
      const target = activities.find((a) => a.id === tryId);
      if (target) setSelected(target);
    }
  }, []);

  useEffect(() => {
    if (selected && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [selected]);

  function openActivity(activity: (typeof activities)[number]) {
    setSelected(activity);
  }

  function openActivityById(activityId: string) {
    const target = activities.find((a) => a.id === activityId);
    if (target) setSelected(target);
  }

  function markCompleted(lessonId: string) {
    setCompletedIds((prev) => {
      if (prev.includes(lessonId)) return prev;
      const next = [...prev, lessonId];
      try {
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }

  function clearFilters() {
    setAge('');
    setKind('');
    setTopic('all');
  }

  return (
    <section className="academy discovery">
      <div className="discovery-shell">
        <header className="discovery-hero">
          <div className="discovery-intro">
            <h1>
              Góc khám phá <em>Tin học</em>
            </h1>
            <p>
              Thử sức với Python, Scratch, thuật toán, MOS và IC3 hoặc học cách đặt câu hỏi và tự kiểm chứng câu trả lời của AI.
            </p>
            <div className="discovery-hero-actions">
              <button className="discovery-play" type="button" onClick={() => openActivityById('python')}>
                <CodeXml size={18} aria-hidden="true" /> Học thử Python ngay
              </button>
              <button className="discovery-play discovery-play-alt" type="button" onClick={() => openActivityById('phithuyen')}>
                <Play size={18} aria-hidden="true" /> Chơi phi thuyền Scratch
              </button>
              <a href={'/' + AI_PATH}>Học cùng AI miễn phí →</a>
              <a href="#hoat-dong">Xem tất cả hoạt động</a>
            </div>
            <small>
              Không cần cài phần mềm · Đã hoàn thành {completedIds.length}/{activities.length} hoạt động Tin học trên trình duyệt này
            </small>
          </div>
          <div className="discovery-hero-art" aria-hidden="true">
            <div className="discovery-orbit" />
            <div className="discovery-planet" />
            <Sparkles className="discovery-sparks" size={38} />
            <Rocket className="discovery-rocket" size={116} strokeWidth={1.25} />
          </div>
        </header>

        <a className="discovery-ai" href={'/' + AI_PATH}>
          <BookOpenCheck size={38} aria-hidden="true"/>
          <div>
            <span>{library.length} bài miễn phí · Từ lớp 6 đến đại học</span>
            <h2>Học cùng AI</h2>
            <p>AI nói thêm 6 lượt mượn sách nghĩa là có thêm 6 bạn đọc. Em có đồng ý không?</p>
          </div>
          <strong>Khám phá bài học <ArrowRight size={18} aria-hidden="true"/></strong>
        </a>
        <a className="discovery-ai" href={'/' + aiCareers.slug}>
          <Compass size={38} aria-hidden="true"/>
          <div>
            <span>{aiCareers.category} · Bài đọc miễn phí</span>
            <h2>{aiCareers.title}</h2>
            <p>{aiCareers.teaser}</p>
          </div>
          <strong>Đọc bài viết <ArrowRight size={18} aria-hidden="true"/></strong>
        </a>
        <section className="discovery-clusters" aria-labelledby="discovery-clusters-title">
          <div className="discovery-library-heading">
            <h2 id="discovery-clusters-title">Học thử theo cụm có lộ trình</h2>
            <span className="discovery-cluster-hint">Mỗi cụm gồm bài mở đầu, bài luyện tiếp và tiêu chí hoàn thành rõ ràng</span>
          </div>
          <div className="discovery-cluster-grid">
            {LESSON_CLUSTERS.map((cluster) => {
              const doneCount = cluster.lessonIds.filter((id) => completedIds.includes(id)).length;
              const firstUnfinished =
                cluster.lessonIds.find((id) => !completedIds.includes(id)) || cluster.lessonIds[0];
              return (
                <article key={cluster.id} className="discovery-cluster-card">
                  <div className="discovery-meta">
                    <span>{cluster.lessonIds.length} bài nối tiếp</span>
                    <span>
                      Hoàn thành {doneCount}/{cluster.lessonIds.length}
                    </span>
                  </div>
                  <h3>{cluster.title}</h3>
                  <p>{cluster.subtitle}</p>
                  <div className="discovery-cluster-actions">
                    <button
                      type="button"
                      className="discovery-next-primary"
                      onClick={() => openActivityById(firstUnfinished)}
                    >
                      {doneCount > 0 ? 'Học tiếp cụm này' : 'Bắt đầu cụm bài'} →
                    </button>
                    <a
                      href={`/lop-dang-mo?program=${encodeURIComponent(cluster.programId)}`}
                      onClick={() => trackTrialEvent(firstUnfinished, 'view_classes', cluster.programId)}
                    >
                      Xem lớp phù hợp
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="hoat-dong" className="discovery-library" aria-labelledby="discovery-library-title">
          <div className="discovery-library-heading">
            <h2 id="discovery-library-title">Em muốn thử gì?</h2>
            <label className="discovery-level">
              Cấp học
              <select value={age} onChange={(e) => setAge(e.target.value)}>
                <option value="">Tất cả cấp học</option>
                <option>THCS</option>
                <option>THPT</option>
              </select>
            </label>
          </div>
          <div className="discovery-pills discovery-topics" role="group" aria-label="Chủ đề học tập">
            <button type="button" aria-pressed={topic === 'all'} onClick={() => setTopic('all')}>
              Mọi chủ đề
            </button>
            <button
              type="button"
              aria-pressed={topic === 'olympiad'}
              onClick={() => {
                setTopic('olympiad');
                setKind('');
              }}
            >
              HSG &amp; Olympic Tin học
            </button>
            <button
              type="button"
              aria-pressed={topic === 'certificate'}
              onClick={() => {
                setTopic('certificate');
                setKind('');
              }}
            >
              MOS &amp; IC3
            </button>
          </div>
          <div className="discovery-filter-row">
            {topic === 'all' && (
              <div className="discovery-pills" role="group" aria-label="Lọc theo hoạt động">
                {['', 'Chơi', 'Tự làm', 'Luyện thi'].map((label) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={kind === label}
                    onClick={() => setKind(label)}
                  >
                    {label || 'Tất cả'}
                  </button>
                ))}
              </div>
            )}
            <span role="status">{visible.length} hoạt động</span>
          </div>
          <div className="discovery-grid">
            {visible.map((activity) => {
              const Icon = activityIcons[activity.id as keyof typeof activityIcons];
              const isDone = completedIds.includes(activity.id);
              return (
                <article className="discovery-card" key={activity.id}>
                  <div className={'discovery-art discovery-art-' + activity.id} aria-hidden="true">
                    <Icon size={46} strokeWidth={1.5} />
                  </div>
                  <div className="discovery-card-body">
                    <div className="discovery-meta">
                      <span>{activity.ages.join(' / ')}</span>
                      <span>{activity.time}</span>
                      <span className="discovery-tag-live">Tương tác trực tiếp</span>
                      {isDone && (
                        <span className="discovery-tag-done">
                          <CheckCircle2 size={14} aria-hidden="true" /> Đã hoàn thành
                        </span>
                      )}
                    </div>
                    <h3>{activity.title}</h3>
                    <p>{activity.description}</p>
                    <button
                      type="button"
                      className="discovery-card-action"
                      onClick={() => openActivity(activity)}
                      aria-label={(activity.kind === 'Chơi' ? 'Chơi ngay' : 'Mở bài') + ': ' + activity.title}
                    >
                      {activity.kind === 'Chơi' ? 'Chơi ngay' : 'Làm bài ngay'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          {!visible.length && (
            <div className="discovery-empty">
              <p>Chưa có bài phù hợp với bộ lọc này.</p>
              <button type="button" onClick={clearFilters}>
                Xóa bộ lọc
              </button>
            </div>
          )}
        </section>
      </div>
      <dialog
        className="discovery-dialog"
        ref={dialog}
        aria-labelledby="discovery-dialog-title"
        onClose={() => setSelected(null)}
      >
        {selected && (
          <>
            <header className={'discovery-dialog-header discovery-art-' + selected.id}>
              <div className="discovery-dialog-title">
                {SelectedIcon && <SelectedIcon size={32} aria-hidden="true" />}
                <div>
                  <div className="discovery-lesson-meta">
                    {selected.kind} · {selected.ages.join(' / ')} · {selected.time}
                  </div>
                  <h2 id="discovery-dialog-title">{selected.title}</h2>
                </div>
              </div>
              <button type="button" aria-label="Đóng hoạt động" onClick={() => dialog.current?.close()}>
                <X size={22} aria-hidden="true" />
              </button>
            </header>
            <div className="discovery-content" key={selected.id}>
              <Activity
                id={selected.id}
                onComplete={markCompleted}
                onOpenActivityById={openActivityById}
                register={
                  register
                    ? (goal, ctx) => {
                        dialog.current?.close();
                        register(goal, ctx);
                      }
                    : undefined
                }
              />
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
