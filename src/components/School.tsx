import React, { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  programs,
  schedule,
  tuition,
  type AcademyClass,
  type Register,
} from "../data/programs";
import { COURSES_DATA } from "../data/coursesData";
import { INTERACTIVE_LESSONS, INTERACTIVE_LESSON_LIST, LESSON_LABELS } from "../data/interactiveLessons";
import { InteractiveLessonPlayer } from "./InteractiveLessonPlayer";
import type { Lead } from "../types";
import { ArrowUp, CalendarDays, MessageCircle, RotateCcw, ShieldCheck, SlidersHorizontal, X } from "lucide-react";
import "./school.css";

async function api<T>(
  path: string,
  token?: string | null,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const res = await fetch("/api/" + path, {
    method,
    headers: {
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error("Máy chủ chưa phản hồi dữ liệu JSON.");
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Không thể hoàn tất yêu cầu.");
  return data;
}
function useData<T>(path: string, token?: string | null) {
  const [data, set] = useState<T | null>(null),
    [error, setError] = useState("");
  const sequence = useRef(0);
  const refresh = useCallback(async () => {
    const request = ++sequence.current;
    try {
      const response = await api<T>(path, token);
      if (request !== sequence.current) return;
      set(response);
      setError("");
    } catch (e) {
      if (request !== sequence.current) return;
      setError(e instanceof Error ? e.message : "Không tải được dữ liệu.");
    }
  }, [path, token]);
  useEffect(() => {
    set(null);
    setError("");
    void refresh();
    const updates=path.split("?")[0]==="classes" ? new EventSource("/api/classes/events") : null;
    updates?.addEventListener("classes",refresh);
    const timer = window.setInterval(refresh, 20000);
    window.addEventListener("focus", refresh);
    window.addEventListener("academy:registration", refresh);
    return () => {
      sequence.current++;
      updates?.close();
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("academy:registration", refresh);
    };
  }, [refresh,path]);
  return { data, error, refresh };
}
type Fields = Record<string, string>;
function fields(form: HTMLFormElement): Fields {
  return Object.fromEntries(new FormData(form)) as Fields;
}
function ActionForm({
  children,
  save,
  button,
  reset = false,
}: {
  children: React.ReactNode;
  save: (values: Fields, form: HTMLFormElement) => Promise<void>;
  button: string;
  reset?: boolean;
}) {
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  return (
    <form
      className="school-form"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        const form = e.currentTarget;
        setBusy(true);
        setMessage("");
        try {
          await save(fields(form), form);
          if (reset) form.reset();
          setMessage("Đã lưu.");
        } catch (e) {
          setMessage(e instanceof Error ? e.message : "Vui lòng thử lại.");
        } finally {
          setBusy(false);
        }
      }}
    >
      {children}
      <button disabled={busy}>{busy ? "Đang lưu…" : button}</button>
      {message && <span role="status">{message}</span>}
    </form>
  );
}

const classDay = (iso: string) => new Date(Date.parse(iso) + 25200000).toISOString().slice(0, 10);

function ClassCalendar({classes, day, select}: {classes: AcademyClass[]; day: string; select: (day: string) => void}) {
  const [month, setMonth] = useState(() => classDay(classes.filter(c=>c.open && c.starts > new Date().toISOString()).map(c=>c.starts).sort()[0] ?? new Date().toISOString()).slice(0, 7));
  const [year, number] = month.split("-").map(Number);
  const monthCount = classes.filter(c=>classDay(c.starts).startsWith(month)).length;
  const today = classDay(new Date().toISOString());
  const offset = (new Date(Date.UTC(year, number-1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, number, 0)).getUTCDate();
  function move(delta: number) {
    setMonth(new Date(Date.UTC(year, number-1+delta, 1)).toISOString().slice(0,7));
    select("");
  }
  return <section className="class-calendar" aria-label="Lịch khai giảng">
    <div className="calendar-toolbar">
      <button type="button" onClick={()=>move(-1)} aria-label="Tháng trước">‹</button>
      <div><h3>Tháng {number}/{year}</h3><span aria-live="polite">{monthCount ? monthCount + " ca khai giảng" : "Chưa có ca trong tháng"}</span></div>
      <button type="button" onClick={()=>move(1)} aria-label="Tháng sau">›</button>
    </div>
    <div className="calendar-grid" key={month}>
      {["T2","T3","T4","T5","T6","T7","CN"].map(label=><strong key={label}>{label}</strong>)}
      {Array.from({length:offset},(_,i)=><span key={"empty"+i}/>)}
      {Array.from({length:days},(_,i)=>{
        const date = month + "-" + String(i+1).padStart(2,"0");
        const entries = classes.filter(c=>classDay(c.starts)===date);
        return entries.length
          ? <button type="button" key={date} aria-current={date===today?"date":undefined} aria-pressed={day===date} onClick={()=>select(day===date?"":date)} aria-label={date+" · "+entries.map(c=>c.title).join(", ")}><b>{i+1}</b><span>{entries.length} lớp</span><span className="calendar-class-name">{entries[0].title}</span></button>
          : <span className="calendar-day" key={date} aria-current={date===today?"date":undefined}>{i+1}</span>;
      })}
    </div>
    {day && <button type="button" onClick={()=>select("")}>Hiện mọi ngày</button>}
  </section>;
}

const PROGRAM_META: Record<string, { target: string; outcome: string }> = {
  hsg: {
    target: "Học sinh THCS & THPT ôn đội tuyển",
    outcome: "Đầu ra: Thành thạo thuật toán, cấu trúc dữ liệu & giải đề HSG/Olympic",
  },
  career: {
    target: "Học sinh phổ thông định hướng ngành",
    outcome: "Đầu ra: Hiểu rõ thế mạnh bản thân & lộ trình ngành CNTT phù hợp",
  },
  "course-ic3-spark": {
    target: "Học sinh Tiểu học & THCS",
    outcome: "Đầu ra: Làm chủ máy tính, an toàn mạng & thi đạt chứng chỉ quốc tế IC3 Spark",
  },
  "course-middle-school-roadmap": {
    target: "Học sinh THCS (Lớp 6 - 9) · Không cần biết code trước",
    outcome: "Đầu ra: Tự làm Game 2D Scratch, 5+ ứng dụng Python & tích hợp AI",
  },
  "course-mos-mastery": {
    target: "Học sinh THPT, Sinh viên & Người đi làm",
    outcome: "Đầu ra: Thi đạt chứng chỉ quốc tế MOS (Word/Excel/PowerPoint) điểm 900+",
  },
  "course-applied-ai-pro": {
    target: "Sinh viên & Người đi làm",
    outcome: "Đầu ra: Làm chủ Prompt Engineering, xây dựng AI Agent & tự động hóa công việc",
  },
};

export function OpenClasses({
  register,
  program,
  compact = false,
}: {
  register: Register;
  program?: string;
  compact?: boolean;
}) {
  const [applied,setApplied]=useState("");
  const [filterError,setFilterError]=useState("");
  const params = new URLSearchParams(applied);
  if (program && !params.get("program")) params.set("program",program);
  const [day,setDay]=useState("");
  const { data: classes, error, refresh } = useData<AcademyClass[]>("classes?" + params);
  const rows=classes?.filter(c=>!day||classDay(c.starts)===day);

  const activeProgram = params.get("program") || "";
  const activeDay = params.get("day") || "";
  const activeAvailable = params.get("available") === "1";

  function applyQuickChip(updates: Record<string, string | null>) {
    const next = new URLSearchParams(applied);
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    setDay("");
    setFilterError("");
    setApplied(next.toString());
  }

  return (
    <section className="school">
      <h2>{program ? "Ca học đã công bố" : "Lớp đang mở"}</h2>
      {error && (
        <p role="alert">
          {error} <button onClick={refresh}>Tải lại</button>
        </p>
      )}
      <div className="quick-filter-bar" role="group" aria-label="Lọc nhanh ca học 1 chạm">
        <button
          type="button"
          className="quick-chip"
          aria-pressed={!applied && !day}
          onClick={() => { setApplied(""); setDay(""); setFilterError(""); }}
        >
          Tất cả ca học
        </button>
        <button
          type="button"
          className="quick-chip"
          aria-pressed={activeDay === "weekend"}
          onClick={() => applyQuickChip({ day: activeDay === "weekend" ? null : "weekend" })}
        >
          Cuối tuần (T7 & CN)
        </button>
        <button
          type="button"
          className="quick-chip"
          aria-pressed={activeAvailable}
          onClick={() => applyQuickChip({ available: activeAvailable ? null : "1" })}
        >
          Chỉ lớp còn chỗ
        </button>
        {!program && (
          <>
            <button
              type="button"
              className="quick-chip"
              aria-pressed={activeProgram === "hsg"}
              onClick={() => applyQuickChip({ program: activeProgram === "hsg" ? null : "hsg" })}
            >
              Luyện thi HSG & Olympic
            </button>
            <button
              type="button"
              className="quick-chip"
              aria-pressed={activeProgram === "course-middle-school-roadmap"}
              onClick={() =>
                applyQuickChip({
                  program: activeProgram === "course-middle-school-roadmap" ? null : "course-middle-school-roadmap",
                })
              }
            >
              Scratch & Python THCS
            </button>
            <button
              type="button"
              className="quick-chip"
              aria-pressed={activeProgram === "course-mos-mastery"}
              onClick={() =>
                applyQuickChip({
                  program: activeProgram === "course-mos-mastery" ? null : "course-mos-mastery",
                })
              }
            >
              Chứng chỉ MOS / IC3
            </button>
          </>
        )}
      </div>
      {!compact && (
      <details><summary>Bộ lọc nâng cao (Theo ngày, khung giờ, học phí){applied ? " · Đang áp dụng" : ""}</summary>
      <form className="class-filters" aria-label="Bộ lọc lớp học" onReset={()=>{setApplied("");setDay("");setFilterError("");}} onSubmit={e=>{
        e.preventDefault();
        const values=fields(e.currentTarget);
        if (values.from && values.to && values.from > values.to) {setFilterError("Ngày đến phải bằng hoặc sau ngày từ.");return;}
        if (values.minFee && values.maxFee && Number(values.minFee)>Number(values.maxFee)) {setFilterError("Học phí tối đa phải bằng hoặc lớn hơn mức tối thiểu.");return;}
        setFilterError("");
        setDay("");
        setApplied(new URLSearchParams(Object.entries(values).filter(([,v])=>v!=="")).toString());
      }}>
        <h3><SlidersHorizontal size={18} aria-hidden="true"/> Bộ lọc lớp học</h3>
        <div className="class-filter-grid">
          <label>Khai giảng từ<input name="from" type="date"/></label>
          <label>Đến ngày<input name="to" type="date"/></label>
          <label>Ngày trong tuần<select name="day"><option value="">Tất cả các ngày</option><option value="weekend">Cuối tuần</option>
            {["Chủ nhật","Thứ hai","Thứ ba","Thứ tư","Thứ năm","Thứ sáu","Thứ bảy"].map((label,i)=><option key={label} value={i}>{label}</option>)}
          </select></label>
          <label>Giờ khai giảng<select name="period"><option value="">Tất cả khung giờ</option><option value="morning">Sáng · trước 12h</option><option value="afternoon">Chiều · 12h đến trước 18h</option><option value="evening">Tối · từ 18h</option></select></label>
          <label>Số buổi học<input type="number" name="sessions" min="1" max="1000" placeholder="Bất kỳ"/></label>
          <label>Học phí từ (đ)<input type="number" name="minFee" min="0" max="1000000000" placeholder="0"/></label>
          <label>Học phí đến (đ)<input type="number" name="maxFee" min="0" max="1000000000" placeholder="Không giới hạn"/></label>
          <label className="class-seat-filter"><input type="checkbox" name="available" value="1"/> Chỉ lớp còn chỗ</label>
        </div>
        {filterError && <p role="alert">{filterError}</p>}
        <div className="class-filter-actions"><button type="submit">Lọc lớp</button><button type="reset">Xóa bộ lọc</button>
        <span role="status">{rows ? rows.length+" lớp" : !error && "Đang tải lịch học…"}</span></div>
      </form>
      </details>
      )}
      {!compact && classes && <ClassCalendar classes={classes} day={day} select={setDay}/>}
      <h3>{day ? "Lớp khai giảng ngày "+day.split("-").reverse().join("/") : compact ? "Các ca học sắp khai giảng" : "Danh sách lớp"}</h3>
      {rows?.map((c) => {
        const taken = Math.max(0, c.capacity - c.available);
        const fillPercent = c.capacity > 0 ? Math.min(100, Math.round((taken / c.capacity) * 100)) : 100;
        const meta = PROGRAM_META[c.program];
        return (
          <article key={c.id} className="class-card-item">
            <div className="class-card-header">
              <h3>{c.title}</h3>
              <span className={`seat-badge ${c.available === 0 ? "is-full" : c.available <= 2 ? "is-low" : "is-open"}`}>
                {c.available ? (c.available <= 2 ? `Sắp đầy · Còn ${c.available} chỗ` : `Còn ${c.available}/${c.capacity} chỗ`) : "Đã đủ chỗ"}
              </span>
            </div>
            {meta && (
              <div className="class-meta-tags">
                <span className="class-target-tag">👤 Đối tượng: {meta.target}</span>
                <span className="class-outcome-tag">🎯 {meta.outcome}</span>
              </div>
            )}
            <p>
              {schedule(c.starts)} (giờ Việt Nam) · {c.location}
            </p>
            <p>
              Giáo viên: {c.teacher} · {c.sessions == null ? "Chưa cập nhật số buổi" : c.sessions+" buổi"} · <strong>{tuition(c.fee)}</strong> ·{" "}
              {c.available ? "Còn " + c.available + " chỗ" : "Đã đủ chỗ"}
            </p>
            <div className="seat-progress-track" aria-hidden="true">
              <div className="seat-progress-fill" style={{ width: `${fillPercent}%` }} />
            </div>
            <button
              onClick={() =>
                register(c.title, { classId: c.id, wait: c.available === 0 })
              }
            >
              {c.available ? "Giữ chỗ lớp này" : "Vào danh sách chờ"}
            </button>
          </article>
        );
      })}
      {rows?.length === 0 && (
        <p>
          {applied?'Chưa có ca phù hợp bộ lọc.':'Chưa có ca được công bố.'}{" "}
          <button
            onClick={() =>
              register(
                "Báo khi có lớp " +
                  (programs.find((p) => p.id === (program || activeProgram))?.title || "phù hợp")+(params.get('day')==='weekend'?' cuối tuần':''),
              )
            }
          >
            Báo tôi khi mở lớp
          </button>
        </p>
      )}
      <div className="tuition-commitment-box" aria-label="Chính sách học phí và cam kết đầu ra">
        <h3>🛡️ 3 Cam Kết Đào Tạo &amp; Học Phí Minh Bạch từ Thầy Tuấn Anh</h3>
        <div className="commitment-grid">
          <div>
            <strong>1. Sĩ số giới hạn (8 – 12 học viên/lớp)</strong>
            <p>Thầy trực tiếp theo sát từng dòng code, từng thao tác GMetrix và chấm bài chi tiết sau mỗi buổi học.</p>
          </div>
          <div>
            <strong>2. Đánh giá đầu vào &amp; Học thử định hướng</strong>
            <p>Kiểm tra năng lực miễn phí để xếp đúng trình độ. Tư vấn rõ lộ trình và mức học phí trước khi gia đình quyết định.</p>
          </div>
          <div>
            <strong>3. Cam kết đồng hành đến khi đạt mục tiêu</strong>
            <p>Hỗ trợ phụ đạo thêm cho học viên chưa theo kịp và ôn luyện sát đề đến khi hoàn thiện sản phẩm hoặc đạt chứng chỉ.</p>
          </div>
        </div>
      </div>
      <div className="class-bottom-links">
        {compact && <a href="/lop-dang-mo">Xem toàn bộ lịch tháng &amp; bộ lọc chi tiết →</a>}
        <a
          href={
            "/ai-center" +
            (program ? "?program=" + encodeURIComponent(program) : "")
          }
        >
          Hỏi trợ lý về lịch và học phí →
        </a>
      </div>
    </section>
  );
}

interface RecordLead extends Lead {
  classId: string | null;
  seat: string;
}
interface Enrollment {
  id: string;
  classId: string;
  name: string;
  assessment: string;
  attended: number;
  certified: number;
}
interface Task {
  id: string;
  classId: string;
  title: string;
  body: string;
  lessonId?: string | null;
  answer?: string;
  feedback?: string;
}
interface Answer {
  taskId: string;
  enrollmentId: string;
  answer: string;
  feedback: string;
  revision: number;
}
interface Dashboard {
  classes: AcademyClass[];
  requests: RecordLead[];
  enrolled: Enrollment[];
  tasks: Task[];
  answers: Answer[];
}
const seatLabel: Record<string, string> = {
  HELD: "Đang giữ chỗ",
  WAIT: "Danh sách chờ",
  INQUIRY: "Yêu cầu tư vấn",
  RELEASED: "Đã nhả chỗ",
  ENROLLED: "Đã xếp lớp",
};
function ClassEditor({
  c,
  save,
}: {
  c?: AcademyClass;
  save: (values: unknown) => Promise<void>;
}) {
  const { user } = useAuth();
  const local = c
    ? new Date(Date.parse(c.starts) + 7 * 36e5).toISOString().slice(0, 16)
    : "";
  return (
    <ActionForm
      button={c ? "Lưu thay đổi" : "Tạo lớp"}
      reset={!c}
      save={async (v) =>
        save({
          ...v,
          starts: new Date(v.starts + ":00+07:00").toISOString(),
          capacity: Number(v.capacity),
          sessions: v.sessions ? Number(v.sessions) : null,
          fee: Number(v.fee),
          open: v.open === "on",
        })
      }
    >
      <label>
        Chương trình
        <select name="program" defaultValue={c?.program}>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        Tên lớp
        <input name="title" required maxLength={150} defaultValue={c?.title} />
      </label>
      <label>
        Giáo viên
        <input name="teacher" required defaultValue={c?.teacher} />
      </label>
      {user?.role === "ADMIN" && (
        <label>
          Email tài khoản giáo viên phụ trách (tùy chọn)
          <input
            type="email"
            name="teacherEmail"
            placeholder="Để trống để giữ người phụ trách"
          />
        </label>
      )}
      <label>
        Buổi đầu / ca đánh giá (giờ Việt Nam)
        <input
          type="datetime-local"
          name="starts"
          required
          defaultValue={local}
        />
      </label>
      <label>
        Địa điểm hoặc hình thức
        <input name="location" required defaultValue={c?.location} />
      </label>
      <label>
        Học phí (đồng)
        <input
          type="number"
          min="0"
          name="fee"
          required
          defaultValue={c?.fee}
        />
      </label>
      <label>
        Số buổi học
        <input type="number" name="sessions" min="1" max="1000" defaultValue={c?.sessions ?? ""} placeholder="Chưa xác định"/>
      </label>
      <label>
        Số chỗ
        <input
          type="number"
          min="1"
          max="1000"
          name="capacity"
          required
          defaultValue={c?.capacity}
        />
      </label>
      <label>
        <input
          type="checkbox"
          name="open"
          defaultChecked={c ? Boolean(c.open) : true}
        />{" "}
        Mở đăng ký công khai
      </label>
    </ActionForm>
  );
}

interface TrialFunnelStageRow {
  stage: "open" | "run" | "complete" | "view_classes" | "register";
  count: number;
  rateFromOpen: number;
  stepRate: number;
}
interface TrialFunnelLessonRow {
  lessonId: string;
  open: number;
  run: number;
  complete: number;
  view_classes: number;
  register: number;
  completionRate: number;
}
interface TrialFunnelData {
  days: number | "all";
  totalEvents: number;
  totalSessions: number;
  stages: TrialFunnelStageRow[];
  lessons: TrialFunnelLessonRow[];
}
const FUNNEL_STAGE_LABEL: Record<TrialFunnelStageRow["stage"], string> = {
  open: "1. Mở bài học thử",
  run: "2. Chạy code / Làm bài",
  complete: "3. Hoàn thành bài",
  view_classes: "4. Bấm xem lớp phù hợp",
  register: "5. Gửi đăng ký tư vấn",
};

function TrialFunnelPanel({ token }: { token: string | null }) {
  const [days, setDays] = useState<"7" | "30" | "90" | "all">("30");
  const { data, error, refresh } = useData<TrialFunnelData>(
    "analytics/trial-funnel?days=" + days,
    token,
  );
  const maxCount = Math.max(1, ...(data?.stages.map((s) => s.count) || [1]));

  return (
    <div className="funnel-panel">
      <div className="pipeline-toolbar">
        <div className="quick-filter-bar" role="group" aria-label="Khoảng thời gian thống kê phễu">
          {(
            [
              ["7", "7 ngày gần đây"],
              ["30", "30 ngày gần đây"],
              ["90", "90 ngày"],
              ["all", "Toàn thời gian"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              className="quick-chip"
              aria-pressed={days === val}
              onClick={() => setDays(val)}
            >
              {label}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => void refresh()}>
          Làm mới số liệu
        </button>
      </div>

      {error && <p role="alert">{error}</p>}
      {!data && !error && <p>Đang tải số liệu phễu học thử…</p>}

      {data && (
        <>
          <p>
            Tổng cộng <strong>{data.totalSessions}</strong> phiên học thử ẩn danh ·{" "}
            <strong>{data.totalEvents}</strong> sự kiện ghi nhận.
          </p>

          <div className="funnel-bars" aria-label="Phễu chuyển đổi 5 bước">
            {data.stages.map((row) => {
              const widthPct = Math.max(row.count > 0 ? 6 : 0, Math.round((row.count / maxCount) * 100));
              return (
                <div key={row.stage} className="funnel-bar-row">
                  <div className="funnel-bar-head">
                    <strong>{FUNNEL_STAGE_LABEL[row.stage]}</strong>
                    <span>
                      <b>{row.count}</b> phiên · {row.rateFromOpen}% so với mở bài
                      {row.stage !== "open" ? ` (${row.stepRate}% từ bước trước)` : ""}
                    </span>
                  </div>
                  <div className="seat-progress-track funnel-track" aria-hidden="true">
                    <div className="seat-progress-fill" style={{ width: `${widthPct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <h3>Chi tiết theo từng bài học thử</h3>
          {data.lessons.length === 0 ? (
            <p>Chưa có lượt học thử nào trong khoảng thời gian này.</p>
          ) : (
            <div className="funnel-table-wrap">
              <table className="funnel-table">
                <thead>
                  <tr>
                    <th scope="col">Bài học</th>
                    <th scope="col">Mở bài</th>
                    <th scope="col">Làm / Chạy</th>
                    <th scope="col">Hoàn thành</th>
                    <th scope="col">Tỷ lệ hoàn thành</th>
                    <th scope="col">Xem lớp</th>
                    <th scope="col">Đăng ký</th>
                  </tr>
                </thead>
                <tbody>
                  {data.lessons.map((row) => (
                    <tr key={row.lessonId}>
                      <th scope="row">{LESSON_LABELS[row.lessonId] || row.lessonId}</th>
                      <td>{row.open}</td>
                      <td>{row.run}</td>
                      <td>{row.complete}</td>
                      <td>{row.completionRate}%</td>
                      <td>{row.view_classes}</td>
                      <td>{row.register}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function StaffSchool() {
  const { token, user } = useAuth();
  const { data, error, refresh } = useData<Dashboard>("school/staff", token);
  const [view, setView] = useState("Lớp học"),
    [selected, setSelected] = useState("");
  const [credentials, setCredentials] = useState(""),
    [search, setSearch] = useState(""),
    [pipelineFilter, setPipelineFilter] = useState("ALL");
  const [classSearch,setClassSearch]=useState("");
  const [staffDay,setStaffDay]=useState("");
  const [deleteMessage,setDeleteMessage]=useState("");
  const [removing,setRemoving]=useState(false);
  const [taskTemplateId, setTaskTemplateId] = useState("");
  const [taskTitleDraft, setTaskTitleDraft] = useState("");
  const [taskBodyDraft, setTaskBodyDraft] = useState("");
  const staffClasses=data?.classes.filter(c=>(c.title+" "+c.teacher).toLocaleLowerCase("vi").includes(classSearch.trim().toLocaleLowerCase("vi")));
  async function removeClass(c:AcademyClass) {
    if(removing || !window.confirm("Xóa lớp “"+c.title+"”?")) return;
    setRemoving(true);
    try {
      await save("classes/"+c.id,"DELETE",undefined);
      setDeleteMessage("Đã xóa lớp "+c.title+".");
    } catch (err) {
      setDeleteMessage(err instanceof Error ? err.message : "Chưa xóa được lớp.");
    } finally {setRemoving(false);}
  }
  async function save(path: string, method: string, body: unknown) {
    const result = await api<any>(path, token, method, body);
    await refresh();
    return result;
  }
  const active =
    data?.classes.find((c) => c.id === selected) || data?.classes[0];
  const enrolled = data?.enrolled.filter((e) => e.classId === active?.id) || [];
  return (
    <section className="school">
      <h1>Điều hành lớp học</h1>
      <p>Quản lý lịch công bố, hồ sơ xếp lớp và bài nộp.</p>
      {error && <p role="alert">{error}</p>}
      {data && (
        <>
          <div className="school-tabs">
            {["Lớp học", "Xếp lớp", "Buổi học và bài nộp", "Phễu học thử"].map((item) => (
              <button
                key={item}
                aria-pressed={view === item}
                onClick={() => setView(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <p>
            {data.requests.length} hồ sơ · {data.enrolled.length} đã xếp lớp ·{" "}
            {data.enrolled.filter((e) => e.attended).length} đã tham dự
          </p>
          {credentials && (
            <article role="status">
              <strong>Tài khoản vừa tạo</strong>
              <p>{credentials}</p>
              <button onClick={() => setCredentials("")}>Đã bàn giao</button>
            </article>
          )}
          {view === "Lớp học" && (
            <>
              {user?.role === "ADMIN" && (
                <details>
                  <summary>Cấp tài khoản giáo viên</summary>
                  <ActionForm
                    reset
                    button="Tạo tài khoản giáo viên"
                    save={async (v) => {
                      const r = await save("school/teachers", "POST", v);
                      setCredentials(r.email + " · Mật khẩu: " + r.password);
                    }}
                  >
                    <label>
                      Tên giáo viên
                      <input name="name" required />
                    </label>
                    <label>
                      Email giáo viên
                      <input type="email" name="email" required />
                    </label>
                  </ActionForm>
                </details>
              )}
              <details>
                <summary>Mở lớp mới</summary>
                <ClassEditor
                  save={async (body) => {
                    const r = await save("classes", "POST", body);
                    setSelected(r.id);
                  }}
                />
              </details>
              <label>Tìm lớp<input type="search" value={classSearch} onChange={e=>{setClassSearch(e.target.value);setStaffDay("");}} placeholder="Tên lớp hoặc giáo viên"/></label>
              {staffClasses && <ClassCalendar classes={staffClasses} day={staffDay} select={setStaffDay}/>}
              <h2>{staffDay ? "Quản lý lớp ngày "+staffDay.split("-").reverse().join("/") : "Danh sách quản lý lớp"}</h2>
              {deleteMessage && <p role="status">{deleteMessage}</p>}
              {!staffClasses?.length && <p>Không tìm thấy lớp.</p>}
              {staffClasses?.filter(c=>!staffDay||classDay(c.starts)===staffDay).map((c) => (
                <details key={c.id}>
                  <summary>
                    {c.title} · {c.open ? "Đã công bố" : "Đã đóng"} ·{" "}
                    {schedule(c.starts)}
                  </summary>
                  <p>
                    {c.capacity - c.available}/{c.capacity} chỗ đã giữ hoặc xếp
                    lớp
                  </p>
                  <ClassEditor
                    c={c}
                    save={(body) => save("classes/" + c.id, "PUT", body)}
                  />
                  {user?.role==="ADMIN" && <button className="remove-class" type="button" disabled={removing} onClick={()=>void removeClass(c)}>Xóa lớp</button>}
                </details>
              ))}
            </>
          )}
          {view === "Xếp lớp" && (
            <>
              <div className="pipeline-toolbar">
                <div className="quick-filter-bar" role="group" aria-label="Phễu tuyển sinh & xếp lớp">
                  {[
                    ["ALL", `Tất cả (${data.requests.length})`],
                    ["DIAGNOSED", `Đã làm Test / Học thử (${data.requests.filter(r => r.notes?.includes("Test đầu vào") || r.notes?.includes("Hoạt động:") || r.notes?.includes("Học thử") || r.notes?.includes("Cụm luyện thi")).length})`],
                    ["HELD", `Đang giữ chỗ (${data.requests.filter(r => r.seat === "HELD").length})`],
                    ["WAIT", `Danh sách chờ (${data.requests.filter(r => r.seat === "WAIT").length})`],
                    ["CONTACTED", `Đã tư vấn Zalo (${data.requests.filter(r => r.status === "CONTACTED").length})`],
                    ["ENROLLED", `Đã xếp lớp (${data.requests.filter(r => r.seat === "ENROLLED").length})`],
                  ].map(([code, label]) => (
                    <button
                      key={code}
                      type="button"
                      className="quick-chip"
                      aria-pressed={pipelineFilter === code}
                      onClick={() => setPipelineFilter(code)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {user?.role === "ADMIN" && (
                  <button
                    type="button"
                    onClick={() =>
                      window.open(
                        `/api/leads/export/csv?token=${encodeURIComponent(token || "")}`,
                        "_blank",
                      )
                    }
                  >
                    Xuất danh sách Excel (CSV)
                  </button>
                )}
              </div>
              <label>
                Tìm hồ sơ
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tên, số điện thoại, chương trình, kết quả test"
                />
              </label>

              {data.requests
                .filter((r) => {
                  if (pipelineFilter === "DIAGNOSED" && !(r.notes?.includes("Test đầu vào") || r.notes?.includes("Hoạt động:") || r.notes?.includes("Học thử") || r.notes?.includes("Cụm luyện thi"))) return false;
                  if (pipelineFilter === "HELD" && r.seat !== "HELD") return false;
                  if (pipelineFilter === "WAIT" && r.seat !== "WAIT") return false;
                  if (pipelineFilter === "CONTACTED" && r.status !== "CONTACTED") return false;
                  if (pipelineFilter === "ENROLLED" && r.seat !== "ENROLLED") return false;
                  return (r.name + " " + r.phone + " " + r.desiredCourse + " " + (r.notes || ""))
                    .toLowerCase()
                    .includes(search.toLowerCase());
                })
                .map((r) => {
                  const hasDiagnostic = r.notes?.includes("Test đầu vào") || r.notes?.includes("Hoạt động:") || r.notes?.includes("Học thử") || r.notes?.includes("Cụm luyện thi");
                  const cleanPhone = r.phone.replace(/[^0-9]/g, "");
                  const zaloChatLink = `https://zalo.me/${cleanPhone}`;
                  return (
                    <details key={r.id}>
                      <summary>
                        {r.name} · {r.desiredCourse} · {seatLabel[r.seat]}
                        {hasDiagnostic ? " · 🎯 Có kết quả Test/Học thử" : ""}
                      </summary>
                      <p>
                        <strong>SĐT:</strong> {r.phone} {r.grade ? `· Khối: ${r.grade}` : ""} ·{" "}
                        <a href={zaloChatLink} target="_blank" rel="noopener noreferrer">
                          Nhắn Zalo ngay ↗
                        </a>
                      </p>
                      <p>
                        <strong>Mã tra cứu phụ huynh:</strong>{" "}
                        {r.parentCode ? <code>{r.parentCode}</code> : <em>Chưa cấp mã</em>}
                      </p>
                      <ActionForm
                        button={r.parentCode ? "Đổi mã tra cứu phụ huynh" : "Cấp mã tra cứu phụ huynh"}
                        save={async () => {
                          const res = await save("requests/" + r.id + "/parent-code", "POST", {});
                          if (res?.parentCode) {
                            setCredentials(`Mã tra cứu phụ huynh của ${r.name}: ${res.parentCode}`);
                          }
                        }}
                      >
                        {null}
                      </ActionForm>
                      {r.notes && (
                        <p className="pipeline-note-box">
                          <strong>Hồ sơ năng lực / Ghi chú:</strong> {r.notes}
                        </p>
                      )}
                      {user?.role === "ADMIN" && r.seat !== "ENROLLED" && (
                        <ActionForm
                          button="Cập nhật trạng thái tư vấn"
                          save={async (v) => {
                            await save("leads/" + r.id, "PATCH", {
                              status: v.status,
                              notes: v.notes,
                            });
                          }}
                        >
                          <label>
                            Trạng thái chăm sóc
                            <select name="status" defaultValue={r.status || "NEW"}>
                              <option value="NEW">Mới đăng ký (Chờ liên hệ)</option>
                              <option value="CONTACTED">Đã tư vấn Zalo / Đã hẹn lịch</option>
                            </select>
                          </label>
                          <label>
                            Ghi chú tư vấn & kết quả test đầu vào
                            <input name="notes" defaultValue={r.notes || ""} />
                          </label>
                        </ActionForm>
                      )}
                      {r.seat !== "ENROLLED" && (
                        <ActionForm
                          button="Xác nhận xếp lớp"
                          save={async (v) => {
                            const result = await save(
                              "requests/" + r.id + "/enroll",
                              "POST",
                              v,
                            );
                            if (result.password)
                              setCredentials(
                                result.email + " · Mật khẩu: " + result.password,
                              );
                          }}
                        >
                          <label>
                            Lớp
                            <select
                              name="classId"
                              required
                              defaultValue={r.classId || ""}
                            >
                              <option value="">Chọn lớp</option>
                              {data.classes.map((c) => (
                                <option value={c.id} key={c.id}>
                                  {c.title} · {schedule(c.starts)}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label>
                            Tên học sinh
                            <input
                              name="studentName"
                              required
                              defaultValue={r.name}
                            />
                          </label>
                          <label>
                            Email đăng nhập học viên
                            <input
                              name="email"
                              type="email"
                              required
                              defaultValue={r.email}
                            />
                          </label>
                        </ActionForm>
                      )}
                      {["HELD", "WAIT"].includes(r.seat) && (
                        <ActionForm
                          button="Nhả chỗ / rút yêu cầu ca"
                          save={() =>
                            save("requests/" + r.id + "/release", "POST", {})
                          }
                        >
                          {null}
                        </ActionForm>
                      )}
                    </details>
                  );
                })}
            </>
          )}
          {view === "Buổi học và bài nộp" &&
            (active ? (
              <>
                <label>
                  Lớp phụ trách
                  <select
                    value={active.id}
                    onChange={(e) => setSelected(e.target.value)}
                  >
                    {data.classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </label>
                <details key={"assign" + active.id}>
                  <summary>Giao bài theo chuyên đề (hỗ trợ bài tương tác)</summary>
                  <ActionForm
                    button="Giao bài"
                    reset
                    save={async (body) => {
                      await save("classes/" + active.id + "/tasks", "POST", {
                        title: body.title,
                        body: body.body,
                        lessonId: taskTemplateId || null,
                      });
                      setTaskTemplateId("");
                      setTaskTitleDraft("");
                      setTaskBodyDraft("");
                    }}
                  >
                    <label>
                      Chọn từ thư viện bài tương tác (tùy chọn)
                      <select
                        name="lessonId"
                        value={taskTemplateId}
                        onChange={(e) => {
                          const id = e.target.value;
                          setTaskTemplateId(id);
                          const chosen = INTERACTIVE_LESSONS[id];
                          if (chosen) {
                            setTaskTitleDraft(chosen.title);
                            setTaskBodyDraft(`${chosen.goal}\n${chosen.summary}`);
                          }
                        }}
                      >
                        <option value="">-- Tự soạn bài tập mới --</option>
                        {INTERACTIVE_LESSON_LIST.map((lesson) => (
                          <option key={lesson.id} value={lesson.id}>
                            [{lesson.clusterStep}] {lesson.title}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Tên chuyên đề / bài tập
                      <input
                        name="title"
                        required
                        value={taskTitleDraft}
                        onChange={(e) => setTaskTitleDraft(e.target.value)}
                      />
                    </label>
                    <label>
                      Đề bài
                      <textarea
                        name="body"
                        required
                        value={taskBodyDraft}
                        onChange={(e) => setTaskBodyDraft(e.target.value)}
                      />
                    </label>
                  </ActionForm>
                </details>
                {data.tasks
                  .filter((t) => t.classId === active.id)
                  .map((t) => (
                    <article key={t.id}>
                      <h3>
                        {t.title}
                        {t.lessonId && INTERACTIVE_LESSONS[t.lessonId] ? " · ⚡ Bài tương tác" : ""}
                      </h3>
                      <p>{t.body}</p>
                      {data.answers.filter((a) => a.taskId === t.id).length} bài
                      đã nộp
                      {data.answers
                        .filter((a) => a.taskId === t.id)
                        .map((a) => (
                          <details key={a.enrollmentId}>
                            <summary>
                              {
                                enrolled.find((e) => e.id === a.enrollmentId)
                                  ?.name
                              }{" "}
                              · Bản {a.revision}
                            </summary>
                            <p>{a.answer}</p>
                            <ActionForm
                              button="Gửi nhận xét"
                              save={(v) =>
                                save("tasks/" + t.id + "/feedback", "PUT", {
                                  ...v,
                                  enrollmentId: a.enrollmentId,
                                  revision: a.revision,
                                })
                              }
                            >
                              <label>
                                Nhận xét bài nộp
                                <textarea
                                  key={a.revision}
                                  name="feedback"
                                  defaultValue={a.feedback}
                                  required
                                />
                              </label>
                            </ActionForm>
                          </details>
                        ))}
                    </article>
                  ))}
                <h3>Điểm danh và nhận xét buổi học</h3>
                {!enrolled.length && <p>Chưa có học sinh được xếp vào lớp.</p>}
                {enrolled.map((e) => (
                  <details key={e.id}>
                    <summary>
                      {e.name} · {e.attended ? "Đã tham dự" : "Chưa điểm danh"}
                    </summary>
                    <ActionForm
                      button="Lưu buổi học"
                      save={(v) =>
                        save("enrollments/" + e.id, "PATCH", {
                          attended: v.attended === "on",
                          assessment: v.assessment,
                        })
                      }
                    >
                      <label>
                        <input
                          type="checkbox"
                          name="attended"
                          defaultChecked={!!e.attended}
                        />{" "}
                        Đã tham dự buổi đầu
                      </label>
                      <label>
                        Nhận xét và bài tiếp theo
                        <textarea
                          name="assessment"
                          defaultValue={e.assessment}
                        />
                      </label>
                    </ActionForm>
                    <ActionForm
                      button="Cấp chứng nhận PDF"
                      save={async (_, form) => {
                        const file = (
                          form.elements.namedItem(
                            "certificate",
                          ) as HTMLInputElement
                        ).files?.[0];
                        if (!file || file.size > 1000000)
                          throw Error("Chọn tệp PDF tối đa 1 MB.");
                        const pdf = await new Promise<string>(
                          (resolve, reject) => {
                            const reader = new FileReader();
                            reader.onload = () =>
                              resolve(String(reader.result).split(",")[1]);
                            reader.onerror = () =>
                              reject(Error("Không đọc được PDF."));
                            reader.readAsDataURL(file);
                          },
                        );
                        await save("enrollments/" + e.id, "PATCH", { pdf });
                      }}
                    >
                      <label>
                        {e.certified
                          ? "Thay tệp chứng nhận"
                          : "Chứng nhận đã cấp"}
                        <input
                          type="file"
                          name="certificate"
                          accept="application/pdf"
                          required
                        />
                      </label>
                    </ActionForm>
                  </details>
                ))}
              </>
            ) : (
              <p>Tạo lớp để bắt đầu giao bài.</p>
            ))}
          {view === "Phễu học thử" && <TrialFunnelPanel token={token} />}
        </>
      )}
      {!data && !error && <p>Đang tải…</p>}
    </section>
  );
}

interface StudentClass extends AcademyClass {
  completed: string[];
  enrollmentId: string;
  assessment: string;
  attended: number;
  certified: number;
  tasks: Task[];
}
function TuitionTransferBox({
  studentName,
  classTitle,
  fee,
}: {
  studentName: string;
  classTitle: string;
  fee: number;
}) {
  if (!fee || fee <= 0) return null;
  const bankId = (import.meta as any).env?.VITE_BANK_ID || "";
  const accountNo = (import.meta as any).env?.VITE_BANK_ACCOUNT || "";
  const accountName = (import.meta as any).env?.VITE_BANK_ACCOUNT_NAME || "NGUYEN TUAN ANH";
  const memo = `TA ${studentName} ${classTitle}`.slice(0, 50);
  const qrUrl =
    bankId && accountNo
      ? `https://img.vietqr.io/image/${encodeURIComponent(bankId)}-${encodeURIComponent(accountNo)}-compact2.png?amount=${fee}&addInfo=${encodeURIComponent(memo)}&accountName=${encodeURIComponent(accountName)}`
      : "";
  const zaloPayConfirm = `https://zalo.me/0901315275?text=${encodeURIComponent(
    `Xin chào Thầy Tuấn Anh, gia đình học viên ${studentName} xác nhận đóng học phí lớp "${classTitle}" (${tuition(fee)}).`,
  )}`;
  return (
    <details className="tuition-qr-details">
      <summary>💳 Thông tin đóng học phí &amp; Xác nhận chuyển khoản ({tuition(fee)})</summary>
      <div className="tuition-qr-content">
        {qrUrl && (
          <img
            src={qrUrl}
            alt="Mã VietQR chuyển khoản học phí"
            className="vietqr-img"
            loading="lazy"
          />
        )}
        <div>
          <p>
            <strong>Học phí khóa học:</strong> {tuition(fee)}
          </p>
          <p>
            <strong>Nội dung chuyển khoản chuẩn:</strong> <code>{memo}</code>
          </p>
          <p>
            Gia đình chuyển khoản theo nội dung trên hoặc bấm nút bên dưới để nhận mã QR ngân hàng &amp; xác nhận biên lai trực tiếp với Thầy Tuấn Anh qua Zalo:
          </p>
          <a
            href={zaloPayConfirm}
            target="_blank"
            rel="noopener noreferrer"
            className="quick-chip"
          >
            Nhắn Zalo xác nhận học phí với Thầy Tuấn Anh ↗
          </a>
        </div>
      </div>
    </details>
  );
}

export function StudentSchool() {
  const { token, user } = useAuth();
  const { data, error, refresh } = useData<StudentClass[]>("school/me", token);
  const [downloadError, setDownloadError] = useState("");
  return (
    <section className="school">
      <h1>Lớp của em</h1>
      {(error || downloadError) && <p role="alert">{error || downloadError}</p>}
      {!data && !error && <p>Đang tải lớp học…</p>}
      {data?.length === 0 && (
        <p>
          Em chưa được xếp lớp. <a href="/lop-dang-mo">Xem các lớp đang mở →</a>
        </p>
      )}
      {data?.map((c) => {
        const courseData = COURSES_DATA.find((course) => course.id === c.program);
        const totalLessons = courseData?.modules.reduce((acc, m) => acc + m.lessons.length, 0) || 0;
        const doneLessons = c.completed.length;
        const lessonPercent = totalLessons > 0 ? Math.min(100, Math.round((doneLessons / totalLessons) * 100)) : 0;
        const reviewedTasks = c.tasks.filter((t) => t.feedback);
        const nextPrograms = programs.filter((p) => p.id !== c.program).slice(0, 2);
        return (
        <article key={c.id} className="lms-class-card">
          <div className="class-card-header">
            <h2>{c.title}</h2>
            {totalLessons > 0 && (
              <span className="seat-badge is-open">
                Tiến độ: {doneLessons}/{totalLessons} bài ({lessonPercent}%)
              </span>
            )}
          </div>
          <p>
            {schedule(c.starts)} · {c.location} · Giáo viên {c.teacher}
          </p>
          <p>
            {c.attended ? "Đã tham dự buổi đầu" : "Chưa điểm danh"} · Đã nộp{" "}
            {c.tasks.filter((t) => t.answer).length}/{c.tasks.length} bài
            {reviewedTasks.length > 0 ? ` · ✨ ${reviewedTasks.length} bài đã có nhận xét của Thầy` : ""}
          </p>
          <TuitionTransferBox
            studentName={user?.name || "Hoc vien"}
            classTitle={c.title}
            fee={c.fee}
          />
          {totalLessons > 0 && (
            <div className="lms-progress-box">
              <div className="lms-progress-labels">
                <strong>Tiến độ hoàn thành giáo trình</strong>
                <span>{lessonPercent}% hoàn thành</span>
              </div>
              <div className="seat-progress-track" aria-hidden="true">
                <div className="seat-progress-fill" style={{ width: `${lessonPercent}%` }} />
              </div>
            </div>
          )}
          {reviewedTasks.length > 0 && (
            <div className="lms-feedback-alert" role="status">
              <strong>🔔 Thầy vừa chấm & nhận xét bài tập của em:</strong>
              <ul>
                {reviewedTasks.map((t) => (
                  <li key={t.id}>
                    <b>{t.title}:</b> “{t.feedback}”
                  </li>
                ))}
              </ul>
            </div>
          )}
          {c.assessment && (
            <p className="pipeline-note-box">
              <b>Nhận xét buổi học & định hướng tiếp theo:</b> {c.assessment}
            </p>
          )}
          {courseData?.modules.map(
            (m) => (
              <details key={m.id}>
                <summary>
                  {m.title} ·{" "}
                  {m.lessons.filter((l) => c.completed.includes(l.id)).length}/
                  {m.lessons.length} bài đã học
                </summary>
                {m.lessons.map((l) => (
                  <article key={l.id}>
                    <h3>{l.title}</h3>
                    <p>{l.content}</p>
                    <ActionForm
                      button={
                        c.completed.includes(l.id)
                          ? "Đánh dấu chưa học"
                          : "Hoàn thành bài học"
                      }
                      save={async () => {
                        await api(
                          "enrollments/" + c.enrollmentId + "/progress",
                          token,
                          "PUT",
                          { lessonId: l.id, done: !c.completed.includes(l.id) },
                        );
                        await refresh();
                      }}
                    >
                      {null}
                    </ActionForm>
                  </article>
                ))}
              </details>
            ),
          )}
          {c.tasks.map((t) => {
            const linkedLesson = t.lessonId ? INTERACTIVE_LESSONS[t.lessonId] : undefined;
            return (
              <details key={t.id}>
                <summary>
                  {t.title} · {linkedLesson ? "⚡ Tương tác · " : ""}
                  {t.feedback ? "Đã chữa" : t.answer ? "Đã nộp" : "Bài mới"}
                </summary>
                <p>{t.body}</p>
                {t.feedback && (
                  <p className="pipeline-note-box">
                    <b>Giáo viên nhận xét:</b> {t.feedback}
                  </p>
                )}
                {linkedLesson && (
                  <div style={{ margin: "12px 0 16px" }}>
                    <InteractiveLessonPlayer
                      lesson={linkedLesson}
                      mode="lms"
                      onSubmitLmsAnswer={async (answerText) => {
                        await api("tasks/" + t.id + "/answer", token, "PUT", {
                          answer: answerText,
                        });
                        await refresh();
                      }}
                    />
                  </div>
                )}
                <ActionForm
                  button={t.answer ? "Nộp lại" : "Nộp bài"}
                  save={async (v) => {
                    await api("tasks/" + t.id + "/answer", token, "PUT", v);
                    await refresh();
                  }}
                >
                  <label>
                    {linkedLesson ? "Hoặc nộp/sửa lời giải thủ công" : "Lời giải"}
                    <textarea
                      name="answer"
                      defaultValue={t.answer || ""}
                      required
                      maxLength={8000}
                    />
                  </label>
                </ActionForm>
              </details>
            );
          })}
          {c.certified === 1 && (
            <button
              onClick={async () => {
                try {
                  const res = await fetch(
                    "/api/enrollments/" + c.enrollmentId + "/certificate",
                    { headers: { Authorization: "Bearer " + token } },
                  );
                  if (!res.ok) throw Error();
                  const url = URL.createObjectURL(await res.blob());
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "chung-nhan.pdf";
                  a.click();
                  setTimeout(() => URL.revokeObjectURL(url), 1000);
                } catch {
                  setDownloadError("Chưa tải được chứng nhận.");
                }
              }}
            >
              Tải chứng nhận PDF
            </button>
          )}
          {(lessonPercent >= 50 || c.certified === 1) && nextPrograms.length > 0 && (
            <div className="lms-upsell-box">
              <strong>🚀 Lộ trình nâng cao tiếp theo đề xuất cho em:</strong>
              <p>Em đang học rất tốt! Tham khảo các lớp chuyên sâu tiếp theo để liên thông kỹ năng:</p>
              <div className="quick-filter-bar">
                {nextPrograms.map((np) => (
                  <a key={np.id} href={`/lop-dang-mo?program=${encodeURIComponent(np.id)}`} className="quick-chip">
                    Xem lịch lớp: {np.title} →
                  </a>
                ))}
              </div>
            </div>
          )}
        </article>
        );
      })}
    </section>
  );
}


interface VerifiedParentRecord {
  studentName: string;
  grade: string;
  desiredCourse: string;
  seat: string;
  status: string;
  createdAt: string;
  classInfo: {
    id: string;
    title: string;
    program: string;
    teacher: string;
    starts: string;
    location: string;
    sessions: number | null;
  } | null;
  enrollment: {
    attended: boolean;
    assessment: string;
    certified: boolean;
    completedLessons: number;
    totalLessons: number;
    submittedTasks: number;
    totalTasks: number;
    recentFeedbacks: Array<{ title: string; feedback: string }>;
  } | null;
}

export function ParentVerifiedLookup() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [record, setRecord] = useState<VerifiedParentRecord | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setRecord(null);
    try {
      const res = await api<{ record: VerifiedParentRecord }>(
        "parent/verified-lookup",
        null,
        "POST",
        { phone: phone.trim(), code: code.trim() },
      );
      setRecord(res.record);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể tra cứu lúc này. Vui lòng thử lại.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="parent-support-card" aria-labelledby="parent-verified-heading">
      <h2 id="parent-verified-heading">
        <ShieldCheck
          size={20}
          style={{ display: "inline", verticalAlign: "-3px", marginRight: 6 }}
          aria-hidden="true"
        />
        Tra cứu tiến độ cho Phụ huynh (Có xác minh)
      </h2>
      <p>
        Để bảo vệ quyền riêng tư của học viên, phụ huynh cần nhập đồng thời{" "}
        <strong>Số điện thoại đã đăng ký</strong> và{" "}
        <strong>Mã tra cứu phụ huynh</strong> được cấp khi đăng ký hoặc từ Thầy Tuấn Anh.
      </p>
      <form className="school-form" onSubmit={onSubmit}>
        <label>
          Số điện thoại phụ huynh / học viên
          <input
            type="tel"
            name="phone"
            required
            placeholder="Ví dụ: 0901 234 567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            maxLength={24}
          />
        </label>
        <label>
          Mã tra cứu phụ huynh
          <input
            type="text"
            name="code"
            required
            placeholder="Ví dụ: TA-7K2M-9P4Q"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={24}
          />
        </label>
        <div className="quick-filter-bar">
          <button type="submit" disabled={busy}>
            {busy ? "Đang xác minh…" : "Xác minh & Xem tiến độ"}
          </button>
          <a href="https://zalo.me/0901315275" className="quick-chip" target="_blank" rel="noopener noreferrer">
            Quên mã? Nhắn Zalo Thầy để cấp lại ↗
          </a>
        </div>
      </form>
      {error && (
        <p role="alert" style={{ color: "#933120", fontWeight: 600 }}>
          {error}
        </p>
      )}
      {record && (
        <article className="lms-class-card" style={{ marginTop: 16 }} aria-live="polite">
          <div className="class-card-header">
            <h3>Học viên: {record.studentName}</h3>
            <span className="seat-badge is-open">
              {seatLabel[record.seat] || record.seat}
            </span>
          </div>
          <p>
            <strong>Chương trình / Lớp quan tâm:</strong> {record.desiredCourse}
            {record.grade ? ` · Khối: ${record.grade}` : ""}
          </p>
          {record.classInfo && (
            <p>
              <strong>Lớp đang theo học:</strong> {record.classInfo.title} · GV{" "}
              {record.classInfo.teacher} · {schedule(record.classInfo.starts)} ·{" "}
              {record.classInfo.location}
            </p>
          )}
          {record.enrollment ? (
            <>
              <p>
                <strong>Điểm danh buổi đầu:</strong>{" "}
                {record.enrollment.attended ? "Đã tham dự" : "Chưa điểm danh"} ·{" "}
                <strong>Bài học:</strong> {record.enrollment.completedLessons}/
                {record.enrollment.totalLessons} · <strong>Bài tập đã nộp:</strong>{" "}
                {record.enrollment.submittedTasks}/{record.enrollment.totalTasks}
                {record.enrollment.certified ? " · Đã cấp chứng nhận" : ""}
              </p>
              {record.enrollment.assessment && (
                <p className="pipeline-note-box">
                  <strong>Nhận xét của Giáo viên:</strong> {record.enrollment.assessment}
                </p>
              )}
              {record.enrollment.recentFeedbacks.length > 0 && (
                <div className="lms-feedback-alert">
                  <strong>Nhận xét bài tập gần đây:</strong>
                  <ul>
                    {record.enrollment.recentFeedbacks.map((fb, idx) => (
                      <li key={idx}>
                        <b>{fb.title}:</b> “{fb.feedback}”
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <p className="pipeline-note-box">
              Hồ sơ đã được tiếp nhận và đang chờ xếp lớp chính thức. Thầy sẽ cập nhật tiến độ và bài tập ngay khi học viên bắt đầu buổi đầu tiên.
            </p>
          )}
        </article>
      )}
    </section>
  );
}

interface Reply {
  reply: string; classes: AcademyClass[]; goal: string; program?: string;
  weekend?: boolean; wait?: boolean; path?:string; mode:"model"|"lookup"; provider?:"gemini"|"groq"|"ollama";
}
interface ChatMessage {role:"assistant"|"user";text:string; reply?:Reply}
function clientAdvisorFallback(prompt: string, priorProgram?: string, priorWeekend?: boolean): Reply {
  const q = prompt
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
  const weekend =
    /cuoi tuan|thu (bay|7)|chu nhat/.test(q) ||
    (Boolean(priorWeekend) && !/trong tuan|tat ca/.test(q));
  const progId =
    /olympic|hsg|gioi tin|doi tuyen|\bluyen(?:\s+thi)?\b|\bthi\s+tin\b/.test(q)
      ? "hsg"
      : /huong nghiep|nganh/.test(q)
        ? "career"
        : /\b(?:game|scratch|python|lap trinh)\b/.test(q)
          ? "course-middle-school-roadmap"
          : /\bmos\b|word|excel|powerpoint/.test(q)
            ? "course-mos-mastery"
            : /\bic3\b|spark/.test(q)
              ? "course-ic3-spark"
              : /\bai\b|chatgpt|gemini|prompt/.test(q)
                ? "course-applied-ai-pro"
                : priorProgram;
  const prog = programs.find((p) => p.id === progId);
  const adviceMap: Record<string, string> = {
    "course-middle-school-roadmap":
      "Em có thể bắt đầu với lập trình trực quan Scratch rồi tiến lên Python. Hãy thử tạo một trò chơi nhỏ điều khiển nhân vật bằng phím mũi tên và cộng điểm khi chạm vật phẩm.",
    hsg: "Để ôn luyện Học sinh giỏi & Olympic Tin học, em nên rèn tư duy phân tích độ phức tạp thuật toán, mảng, tìm kiếm nhị phân và tự tạo bộ kiểm thử (test cases) cho các trường hợp biên.",
    career:
      "Em có thể trải nghiệm cả hai hướng: tự thiết kế một giao diện ứng dụng nhỏ hoặc phân tích một bảng số liệu thực tế để xem mình yêu thích Kỹ thuật phần mềm hay Khoa học dữ liệu hơn.",
    "course-ic3-spark":
      "Với chứng chỉ quốc tế IC3 Spark, em sẽ học cách làm chủ máy tính, quản lý tệp đám mây, sử dụng Word/PowerPoint chuẩn và quy tắc an toàn trên Internet qua phần mềm GMetrix.",
    "course-mos-mastery":
      "Để đạt 900+/1000 điểm chứng chỉ quốc tế MOS (Word, Excel, PowerPoint), bạn nên luyện thao tác chuẩn với Heading Styles, hàm XLOOKUP/PivotTable và Slide Master trên hệ thống giả lập GMetrix.",
    "course-applied-ai-pro":
      "Trong chương trình Ứng dụng AI Thực chiến, bạn sẽ làm chủ khung kỹ thuật Prompt Engineering, chống ảo giác dữ liệu (Grounding) và xây dựng AI Agent tự động hóa báo cáo, slide, công việc.",
  };
  const replyText = prog
    ? `${adviceMap[prog.id] || ""}\n\nBạn có thể bấm nút bên dưới để giữ chỗ, nhận lịch khai giảng của chương trình ${prog.title} hoặc nhắn Zalo trực tiếp với Thầy Tuấn Anh.`
    : "Chào bạn! Bạn đang quan tâm đến Lập trình Scratch & Python, Luyện thi HSG/Olympic, Chứng chỉ Quốc tế MOS/IC3 hay Ứng dụng AI? Bạn cũng có thể bấm nút Làm bài Test đánh giá năng lực 3 phút ở trên để chọn đúng lớp nhé!";
  return {
    reply: replyText,
    classes: [],
    goal: (prog?.title || "Tư vấn chọn lớp") + (weekend ? " cuối tuần" : ""),
    program: prog?.id,
    weekend,
    wait: Boolean(prog),
    path: prog?.path,
    mode: "lookup",
  };
}

export function ClassChat({register,onClose,active=true}:{register:Register;onClose?:()=>void;active?:boolean}) {
  const [messages,setMessages]=useState<ChatMessage[]>([]);
  const [question,setQuestion]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const thread=useRef<HTMLDivElement>(null);
  const pending=useRef(false);
  const input=useRef<HTMLInputElement>(null);
  const [slow,setSlow]=useState(false);
  useEffect(()=>{
    if (onClose && active) input.current?.focus({preventScroll:true});
  },[active,onClose]);
  useEffect(()=>{
    if (!busy) return;
    const timer=window.setTimeout(()=>setSlow(true),10000);
    return ()=>window.clearTimeout(timer);
  },[busy]);
  useEffect(()=>{if(thread.current) thread.current.scrollTop=thread.current.scrollHeight;},[messages,busy]);
  async function send(prompt:string) {
    const text=prompt.trim();
    if(!text||pending.current)return;
    const prior=messages.filter(m=>m.reply).at(-1)?.reply;
    const activeProg = prior?.program||new URLSearchParams(location.search).get('program')||undefined;
    pending.current=true;setSlow(false);setBusy(true);setError('');setQuestion('');
    setMessages(m=>[...m,{role:"user",text}]);
    try {
      const reply=await api<Reply>('ai/chat',null,'POST',{prompt:text,
        program:activeProg,weekend:prior?.weekend,
        history:messages.slice(-4).map(m=>({role:m.role,content:m.text}))});
      setMessages(m=>[...m,{role:"assistant",text:reply.reply,reply}]);
    } catch {
      const fallback = clientAdvisorFallback(text, activeProg, prior?.weekend);
      setMessages(m=>[...m,{role:"assistant",text:fallback.reply,reply:fallback}]);
    } finally {pending.current=false;setBusy(false);}
  }
  const Heading=onClose?'h2':'h1';
  return <section className={'advisor-panel '+(onClose?'floating':'standalone')} aria-label="Tư vấn chọn lớp">
    <header className="advisor-top"><span className="advisor-icon"><MessageCircle size={22}/></span><div><Heading>Trợ lý chọn lớp AI</Heading><p>TA Tech Academy</p></div>
    <div className="chat-controls">{messages.length>0&&<button className="chat-reset" disabled={busy} aria-label="Bắt đầu cuộc trò chuyện mới" title="Trò chuyện mới" onClick={()=>{setMessages([]);setError('');setQuestion('');input.current?.focus();}}><RotateCcw size={17}/></button>}
    {onClose&&<button type="button" className="chat-close" onClick={onClose} aria-label="Thu gọn trò chuyện"><X size={20}/></button>}</div></header>
    <div className="advisor-scroll" ref={thread} role="log" aria-live="polite" aria-relevant="additions">
    {!messages.length&&<div className="advisor-intro"><h3>Bạn đang tìm lớp cho ai?</h3><p>Cho biết khối lớp và điều em muốn học. Bạn cũng có thể làm bài đánh giá năng lực 3 phút hoặc chọn một câu hỏi bên dưới.</p>
    <a href="/test-dau-vao" className="chat-placement-cta">🎯 Làm bài Test đánh giá năng lực đầu vào (5 câu · 3 phút) →</a>
    <div className="starter-list">{['Con lớp 7 thích làm game, nên học gì?','Em muốn luyện thi học sinh giỏi','Có ca cuối tuần nào đang mở?'].map(q=><button key={q} onClick={()=>send(q)}>{q}<span aria-hidden="true">↗</span></button>)}</div></div>}
    {messages.map((m,i)=><div key={i} className={'chat-turn '+m.role}>
      <small>{m.role==='user'?'Bạn':m.reply?.mode==='model'?(m.reply.provider==='gemini'?'Trợ lý AI · Gemini 2.5 Flash':m.reply.provider==='groq'?'Trợ lý AI · GPT-OSS 120B':'Trợ lý AI · Qwen'):'Trợ lý Tư vấn Sư phạm · Tra cứu lịch thực tế'}</small>
      <p>{m.text}</p>
      {m.reply&&<div className="chat-actions">{m.reply.classes.slice(0,3).map(c=><div className="chat-class" key={c.id}><strong>{c.title}</strong><span><CalendarDays size={15}/> {schedule(c.starts)}</span><span>{tuition(c.fee)} · {c.available?'Còn '+c.available+' chỗ':'Đủ chỗ'}</span>
      <button onClick={()=>register(c.title,{classId:c.id,wait:!c.available})}>{c.available?'Giữ chỗ':'Vào danh sách chờ'}</button></div>)}
      {m.reply.classes.length>3&&<a href="/lop-dang-mo">Xem thêm các ca học →</a>}
      {!m.reply.classes.length&&<button onClick={()=>register((m.reply!.wait?'Báo khi có lớp · ':'')+m.reply!.goal)}>{m.reply.wait?'Báo tôi khi mở lớp':'Nhờ giáo viên tư vấn'}</button>}
      {m.reply.path&&<a href={m.reply.path}>Xem chương trình →</a>}</div>}
    </div>)}
    {busy&&<p className="chat-pending" role="status">{slow?'Trợ lý đang xử lý. Bạn có thể xem lịch lớp trong lúc chờ.':'Đang đọc câu hỏi và tra cứu lớp học…'} {slow&&<a href="/lop-dang-mo" target="_blank" rel="noreferrer">Mở lịch lớp ↗</a>}</p>}</div>
    {error&&<p className="chat-error" role="alert">{error}</p>}
    <form className="chat-composer" onSubmit={e=>{e.preventDefault();void send(question);}}><input ref={input} aria-label="Câu hỏi cho trợ lý AI" placeholder="Nhập câu hỏi của bạn…" value={question} maxLength={1500} onChange={e=>setQuestion(e.target.value)}/><button aria-label="Gửi câu hỏi" disabled={!question.trim()||busy}><ArrowUp size={20}/></button></form>
  </section>;
}

export function QuickChat({register,obscured}:{register:Register;obscured:boolean}) {
  const [open,setOpen]=useState(false);
  const launcher=useRef<HTMLButtonElement>(null);
  const close=useCallback(()=>{
    setOpen(false);
    requestAnimationFrame(()=>launcher.current?.focus({preventScroll:true}));
  },[]);
  useEffect(()=>{
    if (!open || obscured) return;
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'&&!event.defaultPrevented) close();};
    window.addEventListener('keydown',escape);
    return ()=>window.removeEventListener('keydown',escape);
  },[open,obscured,close]);
  return <aside className="quick-chat" aria-label="Nhắn tin tư vấn" hidden={obscured}>
    <button type="button" className="chat-launcher" ref={launcher} hidden={open}
      aria-expanded={open} aria-controls="quick-chat-panel" onClick={()=>setOpen(true)}>
      <MessageCircle aria-hidden="true" size={21}/> Nhắn tin tư vấn
    </button>
    <div id="quick-chat-panel" hidden={!open} role="dialog" aria-label="Nhắn tin tư vấn">
      <ClassChat register={register} onClose={close} active={open&&!obscured}/>
    </div>
  </aside>;
}
