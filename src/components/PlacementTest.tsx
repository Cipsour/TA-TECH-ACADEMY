import React, { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  schedule,
  tuition,
  type AcademyClass,
  type Register,
} from "../data/programs";
import { ChallengeShareCard } from "./ChallengeShareCard";

type TrackId = "programming" | "hsg" | "mos" | "ai";

interface QuestionOption {
  label: string;
  score: number;
  strength?: string;
  gap?: string;
}

interface Question {
  title: string;
  options: QuestionOption[];
}

const TRACKS: Array<{ id: TrackId; title: string; subtitle: string }> = [
  {
    id: "programming",
    title: "Lập trình Scratch & Python (THCS / Tiểu học)",
    subtitle: "Tự tay làm Game 2D, phần mềm sáng tạo & nắm vững tư duy lập trình.",
  },
  {
    id: "hsg",
    title: "Luyện thi Olympic & Học sinh giỏi Tin học",
    subtitle: "Chuyên sâu thuật toán, cấu trúc dữ liệu, đồ thị & giải đề giới hạn thời gian.",
  },
  {
    id: "mos",
    title: "Chứng chỉ Quốc tế MOS / IC3 Spark",
    subtitle: "Luyện thi điểm cao 900+ trên GMetrix (Word, Excel, PowerPoint, Năng lực số).",
  },
  {
    id: "ai",
    title: "Ứng dụng AI Thực chiến & Tự động hóa",
    subtitle: "Làm chủ Prompt Engineering, xây dựng AI Agent & tối ưu hiệu suất học tập/công việc.",
  },
];

const TRACK_QUESTIONS: Record<TrackId, Question[]> = {
  programming: [
    {
      title: "Câu 1/5 (Kinh nghiệm hiện tại): Em đã từng tiếp xúc với lập trình ở mức độ nào?",
      options: [
        { label: "Chưa từng học, em muốn bắt đầu từ con số 0", score: 1, gap: "Nền tảng khối lệnh cơ bản" },
        { label: "Đã từng kéo thả khối lệnh Scratch làm hoạt cảnh / game nhỏ", score: 2, strength: "Quen tư duy khối lệnh Scratch" },
        { label: "Đã biết viết lệnh Python / C++ cơ bản (biến, vòng lặp)", score: 2, strength: "Đã biết cú pháp code dòng lệnh" },
      ],
    },
    {
      title: "Câu 2/5 (Tư duy tuần tự & vòng lặp): Nhân vật ở tọa độ X = 0. Lặp 5 lần lệnh 'Tăng X thêm 10, rồi giảm X đi 4'. Cuối cùng X bằng bao nhiêu?",
      options: [
        { label: "X = 30 (Mỗi lần lặp tăng ròng 6, lặp 5 lần là 30)", score: 2, strength: "Tư duy vòng lặp & biến số chính xác" },
        { label: "X = 50", score: 0, gap: "Phân tích trạng thái biến trong vòng lặp" },
        { label: "X = 20", score: 0, gap: "Phân tích trạng thái biến trong vòng lặp" },
      ],
    },
    {
      title: "Câu 3/5 (Tư duy điều kiện & bắt lỗi): Trong game, nhân vật chạm vào gai nhọn nhưng máu (HP) không giảm. Nguyên nhân hợp lý nhất là gì?",
      options: [
        { label: "Lệnh kiểm tra 'Nếu chạm gai nhọn' chỉ chạy 1 lần lúc mở game thay vì đặt trong vòng lặp liên tục", score: 2, strength: "Tư duy gỡ lỗi (Debug) sự kiện game rất nhạy" },
        { label: "Do màu sắc của nhân vật chưa đẹp", score: 0, gap: "Kỹ năng tìm lỗi logic điều kiện" },
        { label: "Do máy tính kết nối mạng chậm", score: 0, gap: "Kỹ năng tìm lỗi logic điều kiện" },
      ],
    },
    {
      title: "Câu 4/5 (Tư duy cấu trúc dữ liệu): Để lưu bảng xếp hạng 10 điểm số cao nhất trong trò chơi, công cụ nào phù hợp nhất?",
      options: [
        { label: "Tạo một Danh sách / Mảng (List / Array) lưu các điểm số và sắp xếp", score: 2, strength: "Hiểu khái niệm Danh sách / Mảng dữ liệu" },
        { label: "Tạo 100 biến rời rạc khác nhau bằng tay", score: 1, gap: "Sử dụng danh sách (List/Array) tối ưu" },
        { label: "Không thể lưu được nhiều điểm số", score: 0, gap: "Cấu trúc lưu trữ dữ liệu trong lập trình" },
      ],
    },
  ],
  hsg: [
    {
      title: "Câu 1/5 (Nền tảng ngôn ngữ): Em đang sử dụng ngôn ngữ nào để giải bài tập lập trình?",
      options: [
        { label: "Em mới bắt đầu chuyển từ Scratch / Toán tư duy sang code", score: 1, gap: "Cú pháp ngôn ngữ thi đấu (Python / C++)" },
        { label: "Đã viết được Python hoặc C++ với mảng, chuỗi, vòng lặp", score: 2, strength: "Nắm vững cú pháp Python/C++ căn bản" },
        { label: "Đã từng làm bài trên hệ thống chấm tự động (VNOJ, Codeforces...)", score: 2, strength: "Quen môi trường chấm bài Online Judge" },
      ],
    },
    {
      title: "Câu 2/5 (Độ phức tạp thuật toán): Cần tìm 1 số trong mảng ĐÃ SẮP XẾP gồm 1.000.000 phần tử. Thuật toán Tìm kiếm nhị phân (Binary Search) cần tối đa khoảng bao nhiêu lần so sánh?",
      options: [
        { label: "Khoảng 20 lần so sánh (log₂ của 1.000.000 ≈ 20)", score: 2, strength: "Hiểu bản chất Tìm kiếm nhị phân & độ phức tạp O(log N)" },
        { label: "1.000.000 lần so sánh (duyệt từ đầu đến cuối)", score: 1, gap: "Tối ưu độ phức tạp thuật toán tìm kiếm" },
        { label: "500.000 lần so sánh", score: 0, gap: "Tư duy chia để trị & Tìm kiếm nhị phân" },
      ],
    },
    {
      title: "Câu 3/5 (Kiểm thử & Trường hợp biên): Khi viết hàm tìm số lớn nhất trong mảng số nguyên, cách khởi tạo biến `max_val` nào an toàn nhất cho cả mảng toàn số âm?",
      options: [
        { label: "Gán `max_val = a[0]` (phần tử đầu tiên của mảng)", score: 2, strength: "Xử lý trường hợp biên (Edge Cases) chuẩn xác" },
        { label: "Gán `max_val = 0`", score: 0, gap: "Xử lý bộ test số âm & trường hợp biên" },
        { label: "Gán `max_val = 1`", score: 0, gap: "Xử lý bộ test số âm & trường hợp biên" },
      ],
    },
    {
      title: "Câu 4/5 (Đồ thị & Quy hoạch động): Trên bản đồ có A→B dài 3km, B→C dài 4km, và đường thẳng A→C dài 9km. Đường đi ngắn nhất từ A đến C là?",
      options: [
        { label: "7 km (Đi qua đỉnh trung gian B: 3 + 4 = 7 km < 9 km)", score: 2, strength: "Tư duy tối ưu đường đi trên đồ thị" },
        { label: "9 km (Vì đi thẳng luôn ngắn nhất)", score: 0, gap: "Thuật toán tối ưu & Đồ thị cơ bản" },
        { label: "12 km", score: 0, gap: "Thuật toán tối ưu & Đồ thị cơ bản" },
      ],
    },
  ],
  mos: [
    {
      title: "Câu 1/5 (Mức độ sử dụng máy tính & Office): Hiện tại bạn/em đã sử dụng Word, Excel, PowerPoint ở mức nào?",
      options: [
        { label: "Mới biết gõ văn bản và thao tác máy tính cơ bản (Cần học từ gốc IC3/MOS)", score: 1, gap: "Thao tác chuẩn quốc tế trên bộ Office" },
        { label: "Đã dùng làm bài tập/công việc nhưng làm thủ công, chưa biết mẹo làm nhanh", score: 2, strength: "Đã quen giao diện Word, Excel, PowerPoint" },
        { label: "Đã biết dùng hàm Excel và định dạng Styles, muốn luyện đề GMetrix đạt 900+", score: 2, strength: "Có nền tảng kỹ năng Office tốt" },
      ],
    },
    {
      title: "Câu 2/5 (Tư duy chuẩn hóa Word): Để tạo Mục lục tự động (Table of Contents) cho báo cáo 50 trang trong 5 giây, bước quan trọng nhất là gì?",
      options: [
        { label: "Áp dụng Heading Styles (Heading 1, Heading 2...) cho các tiêu đề chương/mục", score: 2, strength: "Hiểu tư duy quản lý tài liệu bằng Styles chuẩn MOS" },
        { label: "Gõ tay từng dòng tên chương và tự điền số trang bằng dấu chấm", score: 0, gap: "Tự động hóa mục lục & Heading Styles trong Word" },
        { label: "Bôi đậm và phóng to cỡ chữ của từng tiêu đề", score: 1, gap: "Phân biệt định dạng thủ công và Heading Styles" },
      ],
    },
    {
      title: "Câu 3/5 (Hàm & Phân tích dữ liệu Excel): Khi cần tra cứu Điểm thi của học sinh dựa theo Mã số học sinh từ một bảng khác, công cụ nào tối ưu nhất?",
      options: [
        { label: "Dùng hàm VLOOKUP hoặc XLOOKUP cố định vùng tra cứu ($A$2:$D$100)", score: 2, strength: "Nắm vững hàm tham chiếu & địa chỉ tuyệt đối trong Excel" },
        { label: "Dò bằng mắt từng dòng rồi copy-paste sang", score: 0, gap: "Nhóm hàm dò tìm VLOOKUP/XLOOKUP & tham chiếu ô" },
        { label: "Dùng hàm SUM để cộng mã học sinh", score: 0, gap: "Cách sử dụng hàm tra cứu dữ liệu Excel" },
      ],
    },
    {
      title: "Câu 4/5 (Tối ưu thuyết trình PowerPoint): Muốn chèn logo trường/công ty xuất hiện đồng loạt ở góc phải của cả 40 slide mà chỉ cần thao tác 1 lần, bạn dùng tính năng nào?",
      options: [
        { label: "Chỉnh sửa trên Slide Master (Bản cái điều khiển bố cục toàn bộ bài chiếu)", score: 2, strength: "Làm chủ tư duy Slide Master chuẩn bài thi MOS" },
        { label: "Copy và Paste logo vào từng slide một đủ 40 lần", score: 0, gap: "Kỹ thuật quản lý Slide Master trong PowerPoint" },
        { label: "Chụp ảnh màn hình rồi chèn làm hình nền", score: 0, gap: "Kỹ thuật quản lý Slide Master trong PowerPoint" },
      ],
    },
  ],
  ai: [
    {
      title: "Câu 1/5 (Kinh nghiệm dùng AI): Bạn đã sử dụng các công cụ như ChatGPT, Gemini, Claude ở mức độ nào?",
      options: [
        { label: "Mới chỉ hỏi đáp đơn giản, kết quả AI trả về còn chung chung", score: 1, gap: "Cấu trúc Prompt Engineering chuyên sâu" },
        { label: "Đã dùng để soạn thảo email, tóm tắt tài liệu hoặc hỗ trợ viết code", score: 2, strength: "Đã ứng dụng AI vào tác vụ hàng ngày" },
        { label: "Muốn xây dựng AI Agent / Bot tự động hóa quy trình công việc thực tế", score: 2, strength: "Định hướng rõ ràng về AI Agent & Automation" },
      ],
    },
    {
      title: "Câu 2/5 (Kỹ thuật Prompt Engineering): Câu lệnh (Prompt) nào dưới đây giúp AI tạo ra kết quả chất lượng cao và sát thực tế nhất?",
      options: [
        { label: "Nêu rõ Vai trò (Role) + Bối cảnh (Context) + Nhiệm vụ cụ thể + Định dạng đầu ra (Bảng/JSON) + Ràng buộc", score: 2, strength: "Tư duy cấu trúc Prompt chuẩn xác" },
        { label: "Viết thật ngắn 3–4 từ để AI tự đoán ý mình", score: 0, gap: "Thiết kế khung Prompt có bối cảnh & định dạng" },
        { label: "Hỏi đi hỏi lại cùng một câu không đổi nội dung", score: 0, gap: "Kỹ thuật tinh chỉnh Prompt đa bước" },
      ],
    },
    {
      title: "Câu 3/5 (Kiểm soát ảo giác AI - Hallucination): Khi dùng AI phân tích báo cáo số liệu quan trọng, nguyên tắc nào giúp tránh AI bịa số liệu?",
      options: [
        { label: "Cung cấp trực tiếp tài liệu gốc (Grounding) và yêu cầu AI chỉ trích xuất từ dữ liệu đính kèm", score: 2, strength: "Hiểu rõ cơ chế chống ảo giác (Grounding / RAG)" },
        { label: "Tin tưởng tuyệt đối 100% mọi con số AI tự nhớ", score: 0, gap: "Kỹ thuật kiểm chứng dữ liệu & chống ảo giác AI" },
        { label: "Yêu cầu AI viết văn càng bay bổng càng tốt", score: 0, gap: "Kỹ thuật kiểm soát độ chính xác của AI" },
      ],
    },
    {
      title: "Câu 4/5 (Tự động hóa quy trình): Mục tiêu lớn nhất bạn muốn đạt được sau khóa học Applied AI là gì?",
      options: [
        { label: "Tự động hóa xử lý báo cáo, tài liệu, tạo slide & xây dựng trợ lý AI riêng cho công việc", score: 2, strength: "Tư duy tự động hóa quy trình công việc" },
        { label: "Chỉ cần biết đăng nhập tài khoản ChatGPT", score: 1, gap: "Ứng dụng AI đa tác vụ vào quy trình thực tế" },
        { label: "Chưa xác định được công việc cần tối ưu", score: 1, gap: "Xác định bài toán tự động hóa cá nhân" },
      ],
    },
  ],
};

interface PlacementResponse {
  program: string;
  programTitle: string;
  levelLabel: string;
  score: number;
  maxScore: number;
  weekend: boolean;
  advice: string;
  provider: string;
  classes: AcademyClass[];
  summaryNote: string;
}

export function PlacementTest({
  register,
  standalone = false,
}: {
  register: Register;
  standalone?: boolean;
}) {
  const [grade, setGrade] = useState("THCS (Lớp 6 - 9)");
  const [track, setTrack] = useState<TrackId | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [weekendPref, setWeekendPref] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PlacementResponse | null>(null);
  const [error, setError] = useState("");

  const questions = track ? TRACK_QUESTIONS[track] : [];
  const currentStep = answers.length;

  function evaluateClientFallback(
    selectedTrack: TrackId,
    selectedGrade: string,
    preferWeekend: boolean,
    rawScore: number,
    strengths: string[],
    gaps: string[],
    openClasses: AcademyClass[],
  ): PlacementResponse {
    const programMap: Record<TrackId, { id: string; title: string }> = {
      programming: {
        id: "course-middle-school-roadmap",
        title: "Lộ trình Lập trình THCS 72 Buổi (90 Phút/Buổi)",
      },
      hsg: {
        id: "hsg",
        title: "Luyện thi Olympic & HSG Tin học",
      },
      mos: selectedGrade.includes("Tiểu học")
        ? {
            id: "course-ic3-spark",
            title: "Chứng chỉ Quốc tế IC3 Spark & Năng lực Số",
          }
        : {
            id: "course-mos-mastery",
            title: "Luyện thi Chứng chỉ MOS Quốc tế (Word / Excel / PowerPoint)",
          },
      ai: {
        id: "course-applied-ai-pro",
        title: "Chương trình Ứng dụng AI Thực chiến (Applied AI)",
      },
    };
    const prog = programMap[selectedTrack];
    const maxScore = 10;
    const ratio = rawScore / maxScore;
    const levelLabel =
      ratio >= 0.8
        ? "Trình độ Nâng cao / Tăng tốc"
        : ratio >= 0.5
          ? "Trình độ Phát triển Thực chiến"
          : "Trình độ Nền tảng Khởi đầu";

    const exactMatches = openClasses.filter(
      (c) =>
        c.program === prog.id &&
        (!preferWeekend ||
          [0, 6].includes(new Date(Date.parse(c.starts) + 7 * 36e5).getUTCDay())),
    );
    const classes =
      exactMatches.length > 0
        ? exactMatches
        : openClasses.filter((c) => c.program === prog.id);

    const advice =
      ratio >= 0.8
        ? `Em có nền tảng tư duy rất vững (${rawScore}/${maxScore} điểm)! Em có thể vào thẳng giai đoạn rèn thuật toán chuyên sâu và làm dự án thực tế thuộc chương trình ${prog.title}.`
        : ratio >= 0.5
          ? `Em đã nắm được tư duy logic cốt lõi (${rawScore}/${maxScore} điểm). Lộ trình ${prog.title} sẽ giúp em lấp đầy các khoảng trống kỹ thuật và tự tay hoàn thiện sản phẩm.`
          : `Khởi đầu rất tốt (${rawScore}/${maxScore} điểm)! Em sẽ được Thầy Tuấn Anh hướng dẫn từng bước từ gốc tư duy trực quan trong chương trình ${prog.title} để tiến bộ vững chắc.`;

    const summaryNote = [
      `Test đầu vào 5 câu (${prog.title})`,
      `Điểm: ${rawScore}/${maxScore} (${levelLabel})`,
      strengths.length ? `Mạnh: ${strengths.join(", ")}` : "",
      gaps.length ? `Cần rèn: ${gaps.join(", ")}` : "",
      preferWeekend ? "Ưu tiên ca Cuối tuần" : "Linh hoạt lịch học",
    ]
      .filter(Boolean)
      .join(" | ");

    return {
      program: prog.id,
      programTitle: prog.title,
      levelLabel,
      score: rawScore,
      maxScore,
      weekend: preferWeekend,
      advice,
      provider: "lookup",
      classes,
      summaryNote,
    };
  }

  async function submitPlacement(preferWeekend: boolean) {
    if (!track) return;
    setWeekendPref(preferWeekend);
    setLoading(true);
    setError("");
    const baseScore = 2; // Điểm hoàn thành lựa chọn mục tiêu & lịch học
    const rawScore = answers.reduce(
      (sum, ansIdx, qIdx) => sum + (questions[qIdx]?.options[ansIdx]?.score || 0),
      baseScore,
    );
    const strengths = answers
      .map((ansIdx, qIdx) => questions[qIdx]?.options[ansIdx]?.strength)
      .filter((s): s is string => Boolean(s));
    const gaps = answers
      .map((ansIdx, qIdx) => questions[qIdx]?.options[ansIdx]?.gap)
      .filter((s): s is string => Boolean(s));

    try {
      const res = await fetch("/api/placement-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          track,
          grade,
          weekend: preferWeekend,
          answers,
          score: rawScore,
          maxScore: 10,
          strengths,
          gaps,
        }),
      });
      const contentType = res.headers.get("content-type") || "";
      if (res.ok && contentType.includes("application/json")) {
        const data = await res.json();
        setResult(data);
        return;
      }
      // Fallback an toàn nếu tiến trình máy chủ chưa reload endpoint mới
      let openClasses: AcademyClass[] = [];
      try {
        const clsRes = await fetch("/api/classes");
        if (clsRes.ok && (clsRes.headers.get("content-type") || "").includes("application/json")) {
          openClasses = await clsRes.json();
        }
      } catch {
        openClasses = [];
      }
      setResult(
        evaluateClientFallback(
          track,
          grade,
          preferWeekend,
          rawScore,
          strengths,
          gaps,
          openClasses,
        ),
      );
    } catch {
      setResult(
        evaluateClientFallback(track, grade, preferWeekend, rawScore, strengths, gaps, []),
      );
    } finally {
      setLoading(false);
    }
  }

  function resetAll() {
    setTrack(null);
    setAnswers([]);
    setWeekendPref(null);
    setResult(null);
    setError("");
  }

  const Heading = standalone ? "h1" : "h2";

  return (
    <section className="placement-test-section" aria-label="Bài kiểm tra đầu vào tự động 5 câu">
      <div className="placement-header">
        <div>
          <span className="placement-pill">
            <ClipboardCheck size={16} /> Tự động chấm điểm &amp; Gợi ý ca học thật
          </span>
          <Heading>Bài Kiểm Tra Đánh Giá Năng Lực Đầu Vào (5 Câu · 3 Phút)</Heading>
          <p>
            Hệ thống AI kết hợp chuẩn sư phạm của Thầy Tuấn Anh sẽ phân tích điểm mạnh, lỗ hổng kiến thức và lọc ngay ca học đang mở phù hợp nhất.
          </p>
        </div>
        {track && (
          <button type="button" className="placement-reset-btn" onClick={resetAll}>
            <RotateCcw size={16} /> Làm lại từ đầu
          </button>
        )}
      </div>

      {!track && (
        <div className="placement-step-box">
          <div className="placement-grade-row">
            <strong>Bước 1: Chọn khối lớp / đối tượng của học viên:</strong>
            <div className="chips">
              {[
                "Tiểu học (Lớp 3 - 5)",
                "THCS (Lớp 6 - 9)",
                "THPT (Lớp 10 - 12)",
                "Sinh viên / Người đi làm",
              ].map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-pressed={grade === g}
                  onClick={() => setGrade(g)}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <strong>Bước 2: Chọn định hướng muốn kiểm tra năng lực đầu vào:</strong>
          <div className="placement-track-grid">
            {TRACKS.map((t) => (
              <button
                key={t.id}
                type="button"
                className="placement-track-card"
                onClick={() => {
                  setTrack(t.id);
                  setAnswers([]);
                  setResult(null);
                }}
              >
                <h3>{t.title}</h3>
                <p>{t.subtitle}</p>
                <span>Bắt đầu bài test 5 câu →</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {track && currentStep < questions.length && (
        <div className="placement-step-box" role="region" aria-live="polite">
          <div className="placement-progress-bar">
            <span>
              Đang làm: <b>{TRACKS.find((t) => t.id === track)?.title}</b> ({grade})
            </span>
            <span>
              Tiến độ: <b>{currentStep + 1} / 5</b>
            </span>
          </div>
          <h3 className="placement-q-title">{questions[currentStep].title}</h3>
          <div className="placement-options-list">
            {questions[currentStep].options.map((opt, idx) => (
              <button
                key={opt.label}
                type="button"
                className="placement-option-btn"
                onClick={() => setAnswers((prev) => [...prev, idx])}
              >
                <span>{opt.label}</span>
                <ArrowRight size={16} />
              </button>
            ))}
          </div>
        </div>
      )}

      {track && currentStep === questions.length && !result && (
        <div className="placement-step-box" role="region" aria-live="polite">
          <div className="placement-progress-bar">
            <span>Câu 5 / 5 · Lịch học mong muốn</span>
            <span>Hoàn tất 90%</span>
          </div>
          <h3 className="placement-q-title">
            Câu 5/5 (Thời gian biểu): Gia đình / Học viên ưu tiên khung lịch học nào trong tuần?
          </h3>
          <div className="placement-options-list">
            <button
              type="button"
              disabled={loading}
              className="placement-option-btn"
              onClick={() => void submitPlacement(true)}
            >
              <span>Ưu tiên các ca Cuối tuần (Thứ Bảy hoặc Chủ Nhật)</span>
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              disabled={loading}
              className="placement-option-btn"
              onClick={() => void submitPlacement(false)}
            >
              <span>Linh hoạt (Cả ca tối trong tuần hoặc cuối tuần đều được)</span>
              <ArrowRight size={16} />
            </button>
          </div>
          {loading && (
            <p role="status" className="placement-loading">
              Đang chấm điểm, phân tích bằng AI và đối chiếu các ca học đang mở…
            </p>
          )}
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
        </div>
      )}

      {result && (
        <div className="placement-result-panel" role="status">
          <div className="placement-result-top">
            <div>
              <span className="enroll-badge">
                <CheckCircle2 size={18} /> Điểm đánh giá đầu vào: {result.score}/{result.maxScore} điểm · {result.levelLabel}
              </span>
              <h3>Chương trình đề xuất: {result.programTitle}</h3>
            </div>
            <small>
              Phân tích bởi:{" "}
              {result.provider === "gemini"
                ? "Trợ lý AI · Gemini 2.5 Flash"
                : result.provider === "groq"
                  ? "Trợ lý AI · Groq Cloud"
                  : "Hệ thống Chuyên gia Sư phạm"}
            </small>
          </div>

          <div className="placement-ai-advice">
            <strong>
              <Sparkles size={16} /> Nhận xét &amp; Lộ trình cá nhân hóa từ hệ thống:
            </strong>
            <p>{result.advice}</p>
            <p className="placement-summary-line">
              <b>Hồ sơ kỹ năng:</b> {result.summaryNote}
            </p>
          </div>

          <ChallengeShareCard
            badgeLabel="Đánh giá năng lực đầu vào · 3 phút"
            title={result.programTitle}
            scoreLine={`Đạt ${result.score}/${result.maxScore} điểm · ${result.levelLabel}`}
            noteLine={result.advice}
            sharePath="/test-dau-vao"
            filenameSlug="test-dau-vao"
            qrCaption="Quét QR làm Test 3 phút"
          />

          <div className="placement-matched-classes">
            <h4>
              {result.classes.length > 0
                ? `Các ca học thật đang mở khớp với kết quả của em (${result.classes.length} lớp):`
                : "Hiện các ca học thuộc chuyên đề này đang cập nhật lịch mới:"}
            </h4>
            {result.classes.length > 0 ? (
              <div className="placement-class-grid">
                {result.classes.slice(0, 3).map((c) => (
                  <article key={c.id} className="placement-class-card">
                    <strong>{c.title}</strong>
                    <span>
                      <CalendarDays size={15} /> {schedule(c.starts)} · {c.location}
                    </span>
                    <span>
                      Giáo viên: {c.teacher} · <b>{tuition(c.fee)}</b> ·{" "}
                      {c.available ? `Còn ${c.available}/${c.capacity} chỗ` : "Đã đủ chỗ"}
                    </span>
                    <button
                      type="button"
                      className="primary"
                      onClick={() =>
                        register(c.title, {
                          classId: c.id,
                          wait: c.available === 0,
                          grade,
                          notes: result.summaryNote,
                        })
                      }
                    >
                      {c.available ? "Giữ chỗ lớp này kèm kết quả Test →" : "Vào danh sách chờ ưu tiên →"}
                    </button>
                  </article>
                ))}
              </div>
            ) : null}

            <div className="placement-final-actions">
              <button
                type="button"
                className="primary"
                onClick={() =>
                  register(result.programTitle, {
                    grade,
                    notes: result.summaryNote,
                    wait: result.classes.length === 0,
                  })
                }
              >
                Gửi kết quả Test cho Thầy Tuấn Anh &amp; Nhận tư vấn Zalo →
              </button>
              <a href={`/lop-dang-mo?program=${encodeURIComponent(result.program)}`}>
                Xem toàn bộ lịch khai giảng →
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
