/**
 * Bài học thử tương tác (chuyển từ Góc khám phá của bản Codex, 24/12/2026).
 * Mỗi bài nối tới một lộ trình v2 qua `trackSlug` (src/content/learn/tracks).
 */
import type { PythonTestCase } from "../../lib/pythonRunner";

export type InteractiveLessonKind =
  | "python"
  | "graph-path"
  | "binary-search"
  | "subtask"
  | "mos-excel"
  | "practice-quiz"
  | "lane-game";

export interface InteractiveLessonBase {
  id: string;
  clusterId: "programming" | "hsg" | "mos";
  clusterStep: string;
  title: string;
  shortTitle: string;
  ages: string[];
  time: string;
  goal: string;
  summary: string;
  hints: string[];
  /** slug lộ trình v2, ví dụ "lap-trinh-thcs" */
  trackSlug: string;
  recommendedProgramLabel: string;
  nextLessonId?: string;
  nextLessonLabel?: string;
  completionBadge: string;
}

export interface PythonInteractiveLesson extends InteractiveLessonBase {
  kind: "python";
  prompt: string;
  starterCode: string;
  solutionCode: string;
  sampleInputPlaceholder: string;
  sampleInputDefault: string;
  tests: PythonTestCase[];
  presetVarsPerTest?: Array<Record<string, number | string | boolean | null | number[]>>;
  presetVarsLabel?: string;
}

export interface GraphPathInteractiveLesson extends InteractiveLessonBase {
  kind: "graph-path";
  prompt: string;
  /** Độ dài 3 cạnh tam giác A–B–C (km), dùng để vẽ hình */
  edges: { ab: number; bc: number; ac: number };
  mainQuestion: string;
  mainAnswer: number;
  mainExplanation: string;
  /** Hiện khi em trả lời sai câu chính */
  mainRetryHint: string;
  bonusQuestion: string;
  bonusAnswer: number;
  bonusExplanation: string;
  bonusRetryHint: string;
}

export interface BinarySearchInteractiveLesson extends InteractiveLessonBase {
  kind: "binary-search";
  prompt: string;
  array: number[];
  target: number;
  explanation: string;
}

export interface SubtaskInteractiveLesson extends InteractiveLessonBase {
  kind: "subtask";
  prompt: string;
  problemStatement: string;
  subtasks: Array<{
    id: string;
    name: string;
    constraint: string;
    points: number;
    maxOperationsNaive: string;
    bestComplexity: "O(N^2)" | "O(N)";
    explanation: string;
  }>;
  quizQuestion: string;
  quizOptions: Array<{ id: string; label: string; correct: boolean; feedback: string }>;
}

export interface MosExcelInteractiveLesson extends InteractiveLessonBase {
  kind: "mos-excel";
  prompt: string;
  csvFilename: string;
  csvContent: string;
  sampleExcelFilename: string;
  sampleExcelXml: string;
  /** Excel có thể cảnh báo định dạng khi mở tệp mẫu (.xls dạng XML) */
  sampleExcelNote: string;
  sampleRows: Array<{ item: string; category: string; amount: number }>;
  expectedSum: number;
  expectedTopItem: string;
  checklist: Array<{ id: string; label: string; tip: string }>;
  commonMistake: string;
}

export interface PracticeQuizInteractiveLesson extends InteractiveLessonBase {
  kind: "practice-quiz";
  prompt: string;
  steps?: string[];
  downloadFile?: { filename: string; mime: string; label: string; content: string };
  table?: { headers: string[]; rows: string[][] };
  checklist?: Array<{ id: string; label: string; tip: string }>;
  questions: Array<{
    id: string;
    question: string;
    options: Array<{ id: string; label: string; correct: boolean; feedback: string }>;
  }>;
  externalLinks?: Array<{ href: string; label: string }>;
}

export interface LaneGameInteractiveLesson extends InteractiveLessonBase {
  kind: "lane-game";
  prompt: string;
  /** Làn có thiên thạch ở mỗi lượt: 0 = trái, 1 = giữa, 2 = phải */
  obstacles: Array<0 | 1 | 2>;
  pointsPerDodge: number;
  /** Ghép hành động trong game với khối lệnh Scratch tương ứng, hiện sau khi thắng */
  scratchMapping: Array<{ action: string; block: string }>;
  question: {
    id: string;
    question: string;
    options: Array<{ id: string; label: string; correct: boolean; feedback: string }>;
  };
}

export type InteractiveLesson =
  | PythonInteractiveLesson
  | GraphPathInteractiveLesson
  | BinarySearchInteractiveLesson
  | SubtaskInteractiveLesson
  | MosExcelInteractiveLesson
  | PracticeQuizInteractiveLesson
  | LaneGameInteractiveLesson;

export interface LessonCluster {
  id: "programming" | "hsg" | "mos";
  title: string;
  subtitle: string;
  trackSlug: string;
  programLabel: string;
  lessonIds: string[];
}

const MOS_MATERIALS_URL =
  "https://learn.microsoft.com/en-us/training/educator-center/instructor-materials/microsoft-365-apps-certification-preparation-materials";
const CERTIPORT_TUTORIALS_URL =
  "https://certiport.pearsonvue.com/Educator-resources/Exam-details/Exam-tutorials/";

const EXCEL_SAMPLE_XML = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Header"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#146350" ss:Pattern="Solid"/></Style>
  <Style ss:ID="Total"><Font ss:Bold="1"/><Interior ss:Color="#E6F4EA" ss:Pattern="Solid"/><NumberFormat ss:Format="#,##0"/></Style>
  <Style ss:ID="Money"><NumberFormat ss:Format="#,##0"/></Style>
 </Styles>
 <Worksheet ss:Name="ChiTieuCLB_Mau">
  <Table>
   <Row>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Khoản chi</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Nhóm</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Số tiền (VND)</Data></Cell>
   </Row>
   <Row>
    <Cell><Data ss:Type="String">Chi sách tham khảo</Data></Cell>
    <Cell><Data ss:Type="String">Học tập</Data></Cell>
    <Cell ss:StyleID="Money"><Data ss:Type="Number">25000</Data></Cell>
   </Row>
   <Row>
    <Cell><Data ss:Type="String">Chi vở ghi chép</Data></Cell>
    <Cell><Data ss:Type="String">Học tập</Data></Cell>
    <Cell ss:StyleID="Money"><Data ss:Type="Number">18000</Data></Cell>
   </Row>
   <Row>
    <Cell><Data ss:Type="String">Chi bút viết bảng</Data></Cell>
    <Cell><Data ss:Type="String">Dụng cụ</Data></Cell>
    <Cell ss:StyleID="Money"><Data ss:Type="Number">12000</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="Total"><Data ss:Type="String">Tổng cộng (=SUM)</Data></Cell>
    <Cell ss:StyleID="Total"><Data ss:Type="String"></Data></Cell>
    <Cell ss:StyleID="Total" ss:Formula="=SUM(R[-3]C:R[-1]C)"><Data ss:Type="Number">55000</Data></Cell>
   </Row>
  </Table>
 </Worksheet>
</Workbook>`;

export const INTERACTIVE_LESSONS: Record<string, InteractiveLesson> = {
  phithuyen: {
    id: "phithuyen",
    kind: "lane-game",
    clusterId: "programming",
    clusterStep: "Cụm Khởi đầu · Chơi trước, học sau",
    title: "Phi thuyền né thiên thạch",
    shortTitle: "Game: Phi thuyền né thiên thạch",
    ages: ["Tiểu học", "THCS"],
    time: "3 phút",
    goal: "Lái phi thuyền qua 3 thiên thạch, rồi nhận ra game được ghép từ sự kiện, điều kiện và biến điểm như trong Scratch.",
    summary: "Chơi một game nhỏ ngay trên trình duyệt, sau đó ghép từng hành động với khối lệnh Scratch tương ứng.",
    prompt:
      "Chọn làn không có thiên thạch rồi bấm Tiến lên. Đổi làn bằng nút Trái, Giữa, Phải hoặc phím ← →. Né đủ 3 thiên thạch để được 300 điểm.",
    obstacles: [1, 2, 0],
    pointsPerDodge: 100,
    scratchMapping: [
      { action: "Bấm phím ← → để đổi làn", block: "khi bấm phím [mũi tên trái] → thay đổi x một lượng -100" },
      { action: "Phi thuyền chạm thiên thạch thì thua", block: "nếu <đang chạm [Thiên thạch]?> thì → dừng [tất cả]" },
      { action: "Né được thì cộng 100 điểm", block: "thay đổi [Điểm] một lượng 100" },
      { action: "Bắt đầu ván mới điểm về 0", block: "khi bấm vào Cờ Xanh → đặt [Điểm] thành 0" },
    ],
    question: {
      id: "pt-q1",
      question: "Trong Scratch, muốn game liên tục kiểm tra phi thuyền có chạm thiên thạch không, em đặt khối 'nếu đang chạm Thiên thạch thì…' vào trong khối nào?",
      options: [
        {
          id: "a",
          label: "liên tục (forever)",
          correct: true,
          feedback: "Đúng rồi! Khối liên tục lặp lại phép kiểm tra suốt ván chơi, nên chạm lúc nào cũng bắt được.",
        },
        {
          id: "b",
          label: "khi bấm vào Cờ Xanh, đặt ngay bên dưới, không có vòng lặp",
          correct: false,
          feedback: "Không có vòng lặp thì Scratch chỉ kiểm tra đúng 1 lần lúc bắt đầu, sau đó chạm cũng không thua.",
        },
        {
          id: "c",
          label: "khi bấm phím [mũi tên trái]",
          correct: false,
          feedback: "Như vậy chỉ kiểm tra khi em bấm phím; thiên thạch bay tới lúc em không bấm sẽ không bị phát hiện.",
        },
      ],
    },
    hints: [
      "Nhìn dòng chữ dưới mỗi nút làn: làn ghi 'Có thiên thạch' là làn phải tránh.",
      "Đổi làn trước rồi mới bấm Tiến lên. Mỗi lượt thiên thạch đổi chỗ, nên xem lại trước khi bay tiếp.",
    ],
    trackSlug: "lap-trinh-thcs",
    recommendedProgramLabel: "Lộ trình Lập trình THCS (Scratch & Python)",
    nextLessonId: "scratch",
    nextLessonLabel: "Scratch: Đổi luật tính điểm",
    completionBadge: "Phi thuyền về đích: 300 điểm, hiểu sự kiện và điều kiện",
  },

  python: {
    id: "python",
    kind: "python",
    clusterId: "programming",
    clusterStep: "Học thử Python · Bài 1",
    title: "Viết game đoán số bằng Python",
    shortTitle: "Python: Game đoán số",
    ages: ["THCS", "THPT"],
    time: "5–10 phút",
    goal: "Dùng câu lệnh rẽ nhánh if / elif / else để so sánh số người chơi đoán với số bí mật 7.",
    summary: "Chạy ngay trên trình duyệt với 3 trường hợp kiểm thử (3, 7, 9) và nhận phản hồi từng bước.",
    prompt:
      "Hoàn thiện đoạn code dưới đây để khi người chơi nhập số đoán (guess): in \"Cao hơn\" nếu đoán nhỏ hơn 7, in \"Thấp hơn\" nếu đoán lớn hơn 7, và in \"Chính xác!\" nếu đoán đúng 7.",
    starterCode: [
      "secret = 7",
      'guess = int(input("Đoán một số từ 1 đến 10: "))',
      "# Viết điều kiện if / elif / else ở bên dưới",
      "if guess < secret:",
      '    print("Cao hơn")',
      "",
    ].join("\n"),
    solutionCode: [
      "secret = 7",
      'guess = int(input("Đoán một số từ 1 đến 10: "))',
      "if guess < secret:",
      '    print("Cao hơn")',
      "elif guess > secret:",
      '    print("Thấp hơn")',
      "else:",
      '    print("Chính xác!")',
    ].join("\n"),
    sampleInputPlaceholder: "Nhập 1 số (ví dụ: 3, 7 hoặc 9)",
    sampleInputDefault: "3",
    tests: [
      {
        id: "t-low",
        label: "Test 1 · Đoán số 3 (< 7)",
        inputs: ["3"],
        expectedOutput: "Cao hơn",
        hintOnFail: 'Khi guess = 3 nhỏ hơn secret = 7, chương trình cần in ra "Cao hơn".',
      },
      {
        id: "t-exact",
        label: "Test 2 · Đoán số 7 (= 7)",
        inputs: ["7"],
        expectedOutput: "Chính xác!",
        hintOnFail: 'Khi guess = 7 bằng secret = 7, hãy thêm nhánh else: để in "Chính xác!".',
      },
      {
        id: "t-high",
        label: "Test 3 · Đoán số 9 (> 7)",
        inputs: ["9"],
        expectedOutput: "Thấp hơn",
        hintOnFail: 'Khi guess = 9 lớn hơn secret = 7, hãy thêm nhánh elif guess > secret: để in "Thấp hơn".',
      },
    ],
    hints: [
      "Bước 1: Đã có nhánh if guess < secret:. Em cần thêm 2 trường hợp còn lại là lớn hơn (elif guess > secret:) và bằng nhau (else:).",
      'Bước 2: Nhớ đặt dấu hai chấm ":" ở cuối dòng elif / else và thụt lề 4 dấu cách trước lệnh print(...).',
      'Bước 3: Chuỗi cần in chính xác là "Cao hơn", "Thấp hơn" và "Chính xác!".',
    ],
    trackSlug: "lap-trinh-thcs",
    recommendedProgramLabel: "Lộ trình Lập trình THCS (Scratch & Python)",
    nextLessonId: "vnoj",
    nextLessonLabel: "Tìm số lớn nhất & bẫy dãy số âm",
    completionBadge: "Hoàn thành bài Python Đoán số (3/3 test đạt)",
  },

  timduong: {
    id: "timduong",
    kind: "graph-path",
    clusterId: "hsg",
    clusterStep: "Cụm HSG · Bài 1/4",
    title: "Tìm đường đi ngắn nhất trên đồ thị nhỏ",
    shortTitle: "HSG 1/4: Đường ngắn nhất",
    ages: ["THCS", "THPT"],
    time: "5 phút",
    goal: "Biết so sánh tổng trọng số các đường đi và nhận ra đường thẳng chưa chắc là đường ngắn nhất.",
    summary: "Khởi động tư duy thuật toán đồ thị (nền tảng của thuật toán Dijkstra trong thi HSG).",
    prompt: "Quan sát bản đồ 3 điểm A, B, C với độ dài các cạnh cho trước và tính tuyến đường ngắn nhất từ A đến C.",
    edges: { ab: 3, bc: 4, ac: 9 },
    mainQuestion: "Từ A đến C (AB = 3 km, BC = 4 km, AC = 9 km), quãng đường ngắn nhất dài bao nhiêu km?",
    mainAnswer: 7,
    mainExplanation: "Đi qua trung gian B dài 3 + 4 = 7 km, ngắn hơn đi thẳng A → C (9 km). Đây chính là phép cập nhật nhãn trong thuật toán Dijkstra.",
    mainRetryHint: "Em hãy cộng AB + BC rồi so sánh với cạnh AC nhé.",
    bonusQuestion: "Thử thách nâng cao: Nếu tuyến AC được nâng cấp chỉ còn 6 km, quãng đường ngắn nhất từ A đến C bây giờ là bao nhiêu km?",
    bonusAnswer: 6,
    bonusExplanation: "Khi AC = 6 km thì đi thẳng A → C (6 km) ngắn hơn tuyến A → B → C (7 km). Thuật toán luôn so sánh min(đường thẳng, đường qua đỉnh trung gian).",
    bonusRetryHint: "Thử so sánh lại: đi thẳng AC = 6 km với đi qua B (3 + 4 = 7 km).",
    hints: [
      "Liệt kê đủ 2 cách đi từ A đến C: đi thẳng A → C và đi qua B (A → B → C).",
      "Cộng độ dài AB + BC rồi so sánh với độ dài AC để chọn giá trị nhỏ hơn.",
    ],
    trackSlug: "hsg-tin-hoc",
    recommendedProgramLabel: "Luyện thi Olympic & HSG Tin học",
    nextLessonId: "vnoj",
    nextLessonLabel: "Bài 2/4 · Tìm số lớn nhất & bẫy dãy số âm",
    completionBadge: "Hoàn thành HSG 1/4: Tìm đường ngắn nhất",
  },

  vnoj: {
    id: "vnoj",
    kind: "python",
    clusterId: "hsg",
    clusterStep: "Cụm HSG · Bài 2/4",
    title: "Tìm số lớn nhất & bẫy dãy toàn số âm",
    shortTitle: "HSG 2/4: Bẫy test số âm",
    ages: ["THCS", "THPT"],
    time: "10 phút",
    goal: "Viết vòng lặp duyệt mảng tìm phần tử lớn nhất và xử lý đúng trường hợp biên (mảng toàn số âm, mảng 1 phần tử).",
    summary: "Chạy code Python trực tiếp với 3 bộ test chuẩn thi HSG/VNOJ để tự phát hiện lỗi gán best = 0.",
    prompt:
      "Danh sách `arr` đã được hệ thống truyền sẵn cho mỗi bộ test. Hãy viết code tìm số lớn nhất trong `arr` và dùng `print(best)` để in kết quả. Cẩn thận: nếu khởi tạo `best = 0`, Test 2 (dãy toàn số âm) sẽ bị sai!",
    starterCode: [
      "# Biến arr đã có sẵn cho từng bộ test (ví dụ: [4, 1, 8] hoặc [-8, -2, -5])",
      "best = 0",
      "for x in arr:",
      "    if x > best:",
      "        best = x",
      "print(best)",
    ].join("\n"),
    solutionCode: [
      "best = arr[0]",
      "for x in arr:",
      "    if x > best:",
      "        best = x",
      "print(best)",
    ].join("\n"),
    sampleInputPlaceholder: "Không cần nhập tay · hệ thống truyền sẵn biến arr",
    sampleInputDefault: "",
    presetVarsLabel: "Biến arr được nạp tự động cho từng test",
    presetVarsPerTest: [
      { arr: [4, 1, 8] },
      { arr: [-8, -2, -5] },
      { arr: [6] },
    ],
    tests: [
      {
        id: "t-pos",
        label: "Test 1 · Dãy số dương [4, 1, 8]",
        inputs: [],
        expectedOutput: "8",
        hintOnFail: "Duyệt qua từng phần tử x trong arr và cập nhật best nếu x > best.",
      },
      {
        id: "t-neg",
        label: "Test 2 · Bẫy dãy toàn số âm [-8, -2, -5]",
        inputs: [],
        expectedOutput: "-2",
        hintOnFail: "Nếu khởi tạo best = 0, mọi số âm đều nhỏ hơn 0 nên kết quả bị sai thành 0! Hãy khởi tạo best = arr[0].",
      },
      {
        id: "t-single",
        label: "Test 3 · Dãy chỉ có 1 phần tử [6]",
        inputs: [],
        expectedOutput: "6",
        hintOnFail: "Với dãy 1 phần tử [6], giá trị lớn nhất chính là arr[0] = 6.",
      },
    ],
    hints: [
      "Bước 1: Chạy thử code khung ngay để xem Test 2 đang in ra số nào và vì sao sai.",
      "Bước 2: Đổi dòng `best = 0` thành `best = arr[0]` để lấy chính phần tử đầu tiên của dãy làm mốc so sánh.",
    ],
    trackSlug: "hsg-tin-hoc",
    recommendedProgramLabel: "Luyện thi Olympic & HSG Tin học",
    nextLessonId: "hsg",
    nextLessonLabel: "Bài 3/4 · Mô phỏng tìm kiếm nhị phân",
    completionBadge: "Hoàn thành HSG 2/4: Vượt qua 3/3 test (gồm test dãy số âm)",
  },

  hsg: {
    id: "hsg",
    kind: "binary-search",
    clusterId: "hsg",
    clusterStep: "Cụm HSG · Bài 3/4",
    title: "Tìm kiếm nhị phân từng bước",
    shortTitle: "HSG 3/4: Tìm kiếm nhị phân",
    ages: ["THCS", "THPT"],
    time: "8 phút",
    goal: "Hiểu cơ chế chia đôi khoảng tìm kiếm [L, R] để tìm số trong O(log N) bước thay vì duyệt từng phần tử.",
    summary: "Bấm chọn phần tử ở giữa (mid) ở từng bước để tìm số 16 trong mảng đã sắp xếp.",
    prompt:
      "Cho dãy đã sắp xếp tăng dần [2, 4, 7, 9, 12, 16, 21]. Em hãy đóng vai thuật toán Tìm kiếm nhị phân: ở mỗi bước, bấm vào ĐÚNG phần tử ở giữa `mid = (L + R) // 2` của đoạn đang xét để tìm số 16.",
    array: [2, 4, 7, 9, 12, 16, 21],
    target: 16,
    explanation:
      "Chỉ cần 2 phép so sánh (so với 9 rồi so với 16) thay vì duyệt tuần tự 6 bước! Với 1 triệu phần tử, tìm kiếm nhị phân chỉ cần tối đa 20 bước.",
    hints: [
      "Bước 1: Đoạn ban đầu có chỉ số từ L = 0 đến R = 6, nên chỉ số ở giữa là mid = (0 + 6) // 2 = 3 (giá trị 9).",
      "Bước 2: Vì 16 > 9, ta bỏ toàn bộ nửa bên trái và giữ lại đoạn [4..6] gồm [12, 16, 21]. Phần tử giữa mới là chỉ số 5 (giá trị 16).",
    ],
    trackSlug: "hsg-tin-hoc",
    recommendedProgramLabel: "Luyện thi Olympic & HSG Tin học",
    nextLessonId: "ioi",
    nextLessonLabel: "Bài 4/4 · Chia nhóm điểm (Subtask) & Độ phức tạp",
    completionBadge: "Hoàn thành HSG 3/4: Tìm kiếm nhị phân (2 bước so sánh)",
  },

  ioi: {
    id: "ioi",
    kind: "subtask",
    clusterId: "hsg",
    clusterStep: "Cụm HSG · Bài 4/4",
    title: "Chiến thuật Subtask & Độ phức tạp trong đề thi HSG/Olympic",
    shortTitle: "HSG 4/4: Chia Subtask",
    ages: ["THPT", "THCS"],
    time: "10 phút",
    goal: "Biết đọc giới hạn N của từng Subtask để ước lượng số phép tính và chọn thuật toán ăn trọn điểm.",
    summary: "Hiểu vì sao lời giải O(N²) chỉ lấy được Subtask 1, còn mảng cộng dồn O(N) mới đạt 100% điểm.",
    prompt:
      "Trong đề thi HSG Tỉnh/Quốc gia và Olympic, mỗi bài thường chia nhiều Subtask theo giới hạn dữ liệu (thời gian chạy 1 giây ≈ 10⁸ phép tính). Hãy phân tích bài toán mẫu dưới đây và chọn chiến thuật đúng.",
    problemStatement:
      "Cho mảng gồm N số nguyên và Q câu hỏi (Q = N), mỗi câu hỏi yêu cầu tính tổng các phần tử từ vị trí L đến R.",
    subtasks: [
      {
        id: "sub1",
        name: "Subtask 1 (40% điểm)",
        constraint: "N, Q ≤ 1.000",
        points: 40,
        maxOperationsNaive: "≈ 10⁶ phép tính (chạy dưới 0.05 giây → Đạt)",
        bestComplexity: "O(N^2)",
        explanation: "Vòng lặp cộng từng phần tử từ L đến R tốn tối đa 1.000 × 1.000 = 10⁶ phép tính, đủ ăn chắc 40% điểm.",
      },
      {
        id: "sub2",
        name: "Subtask 2 (60% điểm còn lại)",
        constraint: "N, Q ≤ 200.000",
        points: 60,
        maxOperationsNaive: "≈ 4 × 10¹⁰ phép tính (vượt giới hạn 1 giây → TLE quá thời gian)",
        bestComplexity: "O(N)",
        explanation: "Dùng mảng cộng dồn P[i] = P[i-1] + A[i] (tiền xử lý O(N)), mỗi truy vấn chỉ cần P[R] - P[L-1] trong O(1).",
      },
    ],
    quizQuestion:
      "Với Subtask 2 (N, Q = 200.000, giới hạn 1 giây), cách nào giúp chương trình đạt trọn 100/100 điểm?",
    quizOptions: [
      {
        id: "a",
        label: "Viết 2 vòng lặp lồng nhau duyệt từ L đến R cho mỗi truy vấn — O(N × Q)",
        correct: false,
        feedback: "Chưa đạt Subtask 2: 200.000 × 200.000 = 40 tỷ phép tính, chắc chắn bị TLE (quá thời gian 1 giây), chỉ lấy được 40 điểm Subtask 1.",
      },
      {
        id: "b",
        label: "Tạo mảng cộng dồn (Prefix Sum) P[i] rồi trả lời mỗi truy vấn bằng P[R] - P[L-1] — O(N + Q)",
        correct: true,
        feedback: "Chính xác! Tiền xử lý mất 200.000 bước và trả lời 200.000 câu hỏi chỉ mất tổng cộng ~4 × 10⁵ phép tính (chạy ~0.02 giây), ăn trọn 100 điểm.",
      },
      {
        id: "c",
        label: "Sắp xếp lại mảng tăng dần trước khi cộng từng phần tử từ L đến R",
        correct: false,
        feedback: "Sắp xếp làm thay đổi vị trí ban đầu của các phần tử nên tổng đoạn [L, R] sẽ bị sai kết quả.",
      },
    ],
    hints: [
      "Quy tắc vàng trong thi HSG: máy chấm thực hiện khoảng 10⁸ (100 triệu) phép tính cơ bản mỗi giây.",
      "Nhân N × Q ở Subtask 2 sẽ ra 4 × 10¹⁰ (gấp 400 lần giới hạn 1 giây), nên bắt buộc phải dùng kỹ thuật mảng cộng dồn (Prefix Sum).",
    ],
    trackSlug: "hsg-tin-hoc",
    recommendedProgramLabel: "Luyện thi Olympic & HSG Tin học",
    completionBadge: "Hoàn thành trọn cụm 4/4 bài HSG & Thuật toán",
  },

  excel: {
    id: "excel",
    kind: "mos-excel",
    clusterId: "mos",
    clusterStep: "Cụm MOS Thực hành · Excel MO-210",
    title: "MOS Excel MO-210 · Bảng chi tiêu, hàm SUM & Biểu đồ",
    shortTitle: "MOS Excel: Thực hành có tệp mẫu",
    ages: ["THCS", "THPT"],
    time: "10–15 phút",
    goal: "Tải tệp dữ liệu mẫu thật, thực hành chuyển thành Table, dùng hàm SUM, sắp xếp giảm dần và đối chiếu sản phẩm mẫu chuẩn MOS.",
    summary: "Gồm tệp CSV đầu vào, tệp sản phẩm mẫu Excel (.xls có sẵn công thức =SUM), hình minh họa biểu đồ và bài tự kiểm 3 tiêu chí.",
    prompt:
      "Tải tệp dữ liệu chi tiêu câu lạc bộ bên dưới, mở bằng Excel (hoặc Google Sheets), chuyển vùng dữ liệu thành Table (Ctrl+T), tính tổng bằng hàm =SUM(...), sắp xếp giảm dần theo Số tiền và vẽ biểu đồ cột.",
    csvFilename: "mos-excel-chi-tieu-clb.csv",
    csvContent:
      "\uFEFFKhoan chi,Nhom,So tien (VND)\nChi sach tham khao,Hoc tap,25000\nChi but viet bang,Dung cu,12000\nChi vo ghi chep,Hoc tap,18000\n",
    sampleExcelFilename: "mos-excel-san-pham-mau-mo210.xls",
    sampleExcelXml: EXCEL_SAMPLE_XML,
    sampleExcelNote: "Khi mở tệp mẫu, Excel có thể hỏi \"định dạng tệp và phần mở rộng không khớp\": em bấm Yes (Có) để mở. Tệp do thầy tạo, không chứa macro.",
    sampleRows: [
      { item: "Chi sách tham khảo", category: "Học tập", amount: 25000 },
      { item: "Chi bút viết bảng", category: "Dụng cụ", amount: 12000 },
      { item: "Chi vở ghi chép", category: "Học tập", amount: 18000 },
    ],
    expectedSum: 55000,
    expectedTopItem: "Chi sách tham khảo",
    checklist: [
      {
        id: "table",
        label: "Đã chuyển vùng dữ liệu thành Excel Table (Insert → Table / Ctrl + T)",
        tip: "Đề MOS Excel rất hay chấm điểm định dạng Table có dòng tiêu đề (My table has headers).",
      },
      {
        id: "sum",
        label: "Đã dùng công thức =SUM(...) (hoặc Total Row) thay vì gõ tay số 55000",
        tip: "Hệ thống chấm thi MOS kiểm tra công thức trong ô, không chỉ giá trị hiển thị.",
      },
      {
        id: "chart",
        label: "Đã chèn biểu đồ cột (Clustered Column) hiển thị đủ tên 3 khoản chi trên trục ngang",
        tip: "Không quét chọn cả dòng Tổng khi vẽ biểu đồ so sánh các khoản chi lẻ.",
      },
    ],
    commonMistake:
      "Lỗi hay mất điểm nhất khi thi MOS Excel: chọn thừa dòng Tổng (55.000) khi vẽ biểu đồ cột hoặc gõ tay kết quả thay vì dùng hàm =SUM().",
    hints: [
      "Mở tệp vừa tải bằng Microsoft Excel, chọn ô A1:C4 rồi nhấn Ctrl + T để tạo Table.",
      "Tổng 3 khoản chi: 25.000 + 12.000 + 18.000 = 55.000. Sau khi sắp xếp giảm dần, dòng đứng đầu là Chi sách tham khảo.",
    ],
    trackSlug: "mos",
    recommendedProgramLabel: "Chinh phục Chứng chỉ Quốc tế MOS (Word, Excel, PowerPoint)",
    nextLessonId: "word",
    nextLessonLabel: "MOS Word MO-110 · Heading & Mục lục tự động",
    completionBadge: "Hoàn thành bài thực hành MOS Excel MO-210",
  },

  word: {
    id: "word",
    kind: "practice-quiz",
    clusterId: "mos",
    clusterStep: "Cụm MOS Thực hành · Word MO-110",
    title: "MOS Word MO-110 · Báo cáo có Heading & Mục lục tự động",
    shortTitle: "MOS Word: Heading & Mục lục",
    ages: ["THCS", "THPT"],
    time: "10 phút",
    goal: "Áp dụng Heading Styles chuẩn để chèn mục lục tự động (Table of Contents), bảng 3 hàng và đánh số trang cuối trang.",
    summary: "Tải khung văn bản đầu vào, tự kiểm 3 tiêu chí MOS Word và làm 2 câu kiểm tra lỗi thường gặp.",
    prompt:
      "Tải khung văn bản mẫu bên dưới về mở bằng Microsoft Word, áp dụng Heading 1 cho 2 mục chính, chèn bảng 3 hàng, đánh số trang ở chân trang rồi tạo Mục lục tự động.",
    downloadFile: {
      filename: "mos-word-bao-cao-clb-mau.txt",
      mime: "text/plain;charset=utf-8",
      label: "Tải khung nội dung mẫu báo cáo (.txt)",
      content:
        "BAO CAO HOAT DONG CAU LAC BO TIN HOC\n\n1. Gioi thieu cau lac bo\nCau lac bo Tin hoc quy tu cac ban hoc sinh yeu thich lap trinh Scratch, Python va thiet ke san pham so.\n\n2. Ke hoach hoat dong hoc ky 1\nChen bang 3 hang (Tuan | Noi dung | Nguoi phu trach) ngay ben duoi muc nay.\n",
    },
    checklist: [
      {
        id: "w-heading",
        label: "Đã gán style Heading 1 cho 2 tiêu đề mục thay vì chỉ bôi đậm thủ công",
        tip: "Mục lục tự động trong Word chỉ nhận diện được các đoạn dùng kiểu Heading.",
      },
      {
        id: "w-table",
        label: "Đã chèn bảng đủ 3 hàng và đánh số trang ở Footer (Insert → Page Number)",
        tip: "Tránh gõ tay số trang vì mọi trang sẽ hiển thị giống hệt nhau.",
      },
      {
        id: "w-toc",
        label: "Đã chèn Automatic Table of Contents và thử bấm Update Table sau khi sửa tiêu đề",
        tip: "Trong đề MOS Word, thao tác Update Entire Table rất hay được kiểm tra.",
      },
    ],
    questions: [
      {
        id: "wq1",
        question: "Vì sao khi tạo Mục lục tự động (References → Table of Contents), Word báo không tìm thấy mục lục?",
        options: [
          {
            id: "a",
            label: "Vì các tiêu đề mới chỉ được chỉnh cỡ chữ to và in đậm thủ công, chưa gán kiểu Heading Styles",
            correct: true,
            feedback: "Chính xác! Word dựa vào Heading 1, Heading 2... để tự động gom tiêu đề và số trang vào Mục lục.",
          },
          {
            id: "b",
            label: "Vì chưa đổi phông chữ sang Times New Roman",
            correct: false,
            feedback: "Phông chữ không quyết định việc nhận diện mục lục — bắt buộc phải dùng Heading Styles.",
          },
        ],
      },
      {
        id: "wq2",
        question: "Sau khi đổi tên một tiêu đề từ 'Kế hoạch' thành 'Lộ trình học kỳ 1', cách chuẩn MOS để cập nhật Mục lục là gì?",
        options: [
          {
            id: "a",
            label: "Gõ đè trực tiếp chữ mới vào trong bảng Mục lục",
            correct: false,
            feedback: "Gõ tay vào Mục lục sẽ bị mất khi cập nhật và bị trừ điểm thao tác MOS.",
          },
          {
            id: "b",
            label: "Bấm Update Table → chọn Update entire table",
            correct: true,
            feedback: "Chuẩn xác! Update entire table đồng bộ cả tên tiêu đề mới lẫn số trang tương ứng.",
          },
        ],
      },
    ],
    hints: [
      "Mục lục tự động luôn phụ thuộc vào Heading 1 / Heading 2 trong thẻ Home → Styles.",
      "Mỗi khi chỉnh sửa tiêu đề trong bài, dùng Update Table → Update entire table.",
    ],
    externalLinks: [{ href: MOS_MATERIALS_URL, label: "Tài liệu Word MO-110 của Microsoft (tiếng Anh)" }],
    trackSlug: "mos",
    recommendedProgramLabel: "Chinh phục Chứng chỉ Quốc tế MOS (Word, Excel, PowerPoint)",
    nextLessonId: "powerpoint",
    nextLessonLabel: "MOS PowerPoint MO-310 · Slide Master & Alt Text",
    completionBadge: "Hoàn thành bài thực hành MOS Word MO-110",
  },

  powerpoint: {
    id: "powerpoint",
    kind: "practice-quiz",
    clusterId: "mos",
    clusterStep: "Cụm MOS Thực hành · PowerPoint MO-310",
    title: "MOS PowerPoint MO-310 · Bộ slide chuẩn & Alt Text",
    shortTitle: "MOS PowerPoint: Slide chuẩn",
    ages: ["THCS", "THPT"],
    time: "10 phút",
    goal: "Tạo bộ 3 slide đồng nhất bằng Theme/Slide Master, chèn hình không méo tỷ lệ và thêm mô tả thay thế (Alt Text) đúng tiêu chí MOS.",
    summary: "Thực hành 3 tiêu chí thiết kế chuẩn đề thi MOS PowerPoint và trả lời 2 câu kiểm tra kỹ thuật.",
    prompt:
      "Tạo bộ 3 slide giới thiệu một dự án tin học (Giới thiệu · Cách hoạt động · Kết quả), áp dụng cùng một Theme, chèn 1 ảnh minh họa có Alt Text và kiểm tra ở chế độ trình chiếu.",
    checklist: [
      {
        id: "p-theme",
        label: "Đã áp dụng cùng một Theme (Design) và bố cục rõ ràng cho cả 3 slide",
        tip: "Đề MOS kiểm tra tính đồng nhất qua Theme/Layout thay vì chỉnh màu thủ công từng chữ.",
      },
      {
        id: "p-alt",
        label: "Đã thêm Alt Text (mô tả thay thế) cho hình ảnh chèn vào slide",
        tip: "Bấm chuột phải vào ảnh → Edit Alt Text để hỗ trợ trình đọc màn hình (tiêu chí chuẩn MO-310).",
      },
      {
        id: "p-ratio",
        label: "Ảnh giữ nguyên tỷ lệ gốc (kéo ở góc, không kéo dẹt ngang/dọc) và đọc rõ khi F5 trình chiếu",
        tip: "Đặt chữ trên nền tương phản cao, tránh quá 6 dòng chữ dày đặc trên một slide.",
      },
    ],
    questions: [
      {
        id: "pq1",
        question: "Muốn chèn logo câu lạc bộ xuất hiện tự động ở cùng một góc trên tất cả 15 slide, cách chuẩn MOS là gì?",
        options: [
          {
            id: "a",
            label: "Sao chép và dán ảnh logo thủ công lên từng slide một",
            correct: false,
            feedback: "Dán thủ công dễ lệch vị trí và rất mất thời gian khi cần đổi logo.",
          },
          {
            id: "b",
            label: "Mở View → Slide Master và đặt logo trên slide mẫu (Master)",
            correct: true,
            feedback: "Chính xác! Slide Master giúp đồng bộ logo, phông chữ và bố cục cho toàn bộ bài trình chiếu chỉ trong 1 lần sửa.",
          },
        ],
      },
      {
        id: "pq2",
        question: "Trong bài thi MOS PowerPoint MO-310, yêu cầu 'Add Alternative Text to the picture' dùng để làm gì?",
        options: [
          {
            id: "a",
            label: "Thêm mô tả văn bản cho ảnh để người khiếm thị / trình đọc màn hình hiểu nội dung ảnh",
            correct: true,
            feedback: "Đúng rồi! Đây là câu hỏi xuất hiện rất thường xuyên trong nhóm kỹ năng Accessibility của đề MO-310.",
          },
          {
            id: "b",
            label: "Tạo hiệu ứng chữ bay đè lên trên bức ảnh",
            correct: false,
            feedback: "Alt Text không phải hiệu ứng hoạt hình — nó nằm ở hộp Edit Alt Text để mô tả ảnh.",
          },
        ],
      },
    ],
    hints: [
      "Mọi thay đổi áp dụng đồng loạt cho toàn bộ slide đều nằm ở View → Slide Master.",
      "Alt Text là thuộc tính trợ năng (Accessibility) gắn trực tiếp vào đối tượng ảnh/biểu đồ.",
    ],
    externalLinks: [{ href: MOS_MATERIALS_URL, label: "Tài liệu PowerPoint MO-310 của Microsoft (tiếng Anh)" }],
    trackSlug: "mos",
    recommendedProgramLabel: "Chinh phục Chứng chỉ Quốc tế MOS (Word, Excel, PowerPoint)",
    completionBadge: "Hoàn thành bài thực hành MOS PowerPoint MO-310",
  },

  spark: {
    id: "spark",
    kind: "practice-quiz",
    clusterId: "mos",
    clusterStep: "Chứng chỉ Quốc tế · IC3 Spark",
    title: "IC3 Spark · Quản lý tệp & Chia sẻ an toàn",
    shortTitle: "IC3 Spark: Tệp & An toàn",
    ages: ["THCS", "THPT"],
    time: "5 phút",
    goal: "Phân biệt quyền chỉ xem (Viewer) với quyền chỉnh sửa (Editor) và thực hành nguyên tắc sao lưu dự phòng chuẩn IC3 Spark.",
    summary: "Giải quyết 2 tình huống thực tế hay ra trong đề thi chứng chỉ quốc tế IC3 Spark.",
    prompt:
      "Đọc 2 tình huống quản lý tệp học tập dưới đây và chọn cách xử lý an toàn nhất theo chuẩn IC3 Spark.",
    questions: [
      {
        id: "sq1",
        question: "Em tạo thư mục BaiTap và cần gửi bài thuyết trình trên Google Drive/OneDrive để bạn chỉ đọc góp ý, không vô tình xóa mất chữ. Em chọn quyền nào?",
        options: [
          {
            id: "a",
            label: "Quyền Chỉ xem (Viewer) hoặc Chỉ nhận xét (Commenter)",
            correct: true,
            feedback: "Chính xác! Cấp quyền tối thiểu cần thiết (Viewer/Commenter) giúp bạn xem được bài mà không làm hỏng bản gốc.",
          },
          {
            id: "b",
            label: "Quyền Chỉnh sửa (Editor) cho bất kỳ ai có liên kết",
            correct: false,
            feedback: "Nguy hiểm: bất kỳ ai nhận được link đều có thể sửa hoặc xóa sạch nội dung bài của em.",
          },
        ],
      },
      {
        id: "sq2",
        question: "Cách sao lưu bài tập dự án nào giúp em khôi phục được nếu máy tính bất ngờ hỏng ổ cứng?",
        options: [
          {
            id: "a",
            label: "Lưu thêm một bản sao cùng trong ổ C của máy tính đó",
            correct: false,
            feedback: "Nếu ổ cứng máy tính hỏng, cả hai bản nằm trên cùng ổ đĩa đều sẽ mất.",
          },
          {
            id: "b",
            label: "Lưu một bản trên máy và đồng bộ một bản sao dự phòng lên Đám mây (OneDrive/Google Drive) hoặc USB rời",
            correct: true,
            feedback: "Đúng chuẩn sao lưu an toàn của IC3 Spark: luôn có bản dự phòng tách biệt khỏi thiết bị chính.",
          },
        ],
      },
    ],
    hints: [
      "Nguyên tắc chia sẻ an toàn: chỉ cấp đúng quyền người nhận cần dùng.",
      "Bản sao lưu dự phòng phải nằm ở vị trí lưu trữ khác (cloud hoặc thiết bị rời).",
    ],
    externalLinks: [
      {
        href: CERTIPORT_TUTORIALS_URL + "IC3_GS5_Spark_Office16_Tutorial_C8.pdf",
        label: "Hướng dẫn giao diện IC3 Spark của Certiport (PDF tiếng Anh)",
      },
    ],
    trackSlug: "ic3-spark",
    recommendedProgramLabel: "Chứng chỉ Quốc tế IC3 Spark",
    nextLessonId: "gs6",
    nextLessonLabel: "IC3 GS6 · Đánh giá độ tin cậy nguồn tin",
    completionBadge: "Hoàn thành bài thực hành IC3 Spark",
  },

  gs6: {
    id: "gs6",
    kind: "practice-quiz",
    clusterId: "mos",
    clusterStep: "Chứng chỉ Quốc tế · IC3 GS6",
    title: "IC3 Digital Literacy GS6 · Kiểm chứng nguồn thông tin",
    shortTitle: "IC3 GS6: Kiểm chứng nguồn",
    ages: ["THCS", "THPT"],
    time: "5 phút",
    goal: "Biết kiểm chứng số liệu trực tuyến, nhận diện nguồn tin cậy và phòng tránh lừa đảo mạng theo chuẩn IC3 GS6 Level 1–3.",
    summary: "Xử lý 2 tình huống đánh giá thông tin số và bảo mật tài khoản chuẩn IC3 GS6.",
    prompt:
      "Trong đề IC3 GS6, thí sinh cần biết đánh giá độ tin cậy của thông tin và bảo vệ danh tính số. Hãy chọn đáp án đúng cho 2 tình huống sau.",
    questions: [
      {
        id: "gq1",
        question: "Hai bài đăng đưa ra số liệu khác nhau: Bài A ghi rõ tác giả, ngày cập nhật và dẫn link báo cáo gốc; Bài B chỉ có ảnh chụp màn hình cắt ghép không rõ nguồn. Em nên làm gì trước khi trích dẫn vào báo cáo?",
        options: [
          {
            id: "a",
            label: "Mở link báo cáo gốc từ Bài A, đối chiếu ngày cập nhật, phạm vi và đơn vị đo trước khi dùng",
            correct: true,
            feedback: "Chuẩn xác! Luôn kiểm chứng từ nguồn sơ cấp (báo cáo gốc), kiểm tra ngày xuất bản và tác giả.",
          },
          {
            id: "b",
            label: "Chọn Bài B vì có nhiều lượt thích và chia sẻ hơn trên mạng xã hội",
            correct: false,
            feedback: "Số lượt thích không chứng minh độ chính xác của thông tin — ảnh chụp rất dễ bị chỉnh sửa hoặc thiếu ngữ cảnh.",
          },
        ],
      },
      {
        id: "gq2",
        question: "Khi nhận email lạ thông báo 'Tài khoản bị khóa trong 1 giờ, bấm link này để nhập mật khẩu xác nhận', em xử lý thế nào?",
        options: [
          {
            id: "a",
            label: "Không bấm link lạ, kiểm tra địa chỉ tên miền người gửi và truy cập trực tiếp trang chủ chính thức để kiểm tra",
            correct: true,
            feedback: "Đúng rồi! Đây là dấu hiệu điển hình của tấn công giả mạo (Phishing) tạo cảm giác khẩn cấp để đánh cắp mật khẩu.",
          },
          {
            id: "b",
            label: "Nhập nhanh mật khẩu để tránh bị khóa tài khoản",
            correct: false,
            feedback: "Không bao giờ nhập mật khẩu qua liên kết từ email lạ có giọng điệu hối thúc khẩn cấp.",
          },
        ],
      },
    ],
    hints: [
      "Nguồn tin đáng tin cậy phải kiểm tra được: Tác giả · Thời gian cập nhật · Báo cáo/dẫn chứng gốc.",
      "Email tạo áp lực thời gian và đòi nhập mật khẩu qua link lạ là dấu hiệu Phishing.",
    ],
    externalLinks: [
      {
        href: CERTIPORT_TUTORIALS_URL + "IC3-GS6-L1_Tutorial.pdf",
        label: "Hướng dẫn giao diện IC3 GS6 của Certiport (PDF tiếng Anh)",
      },
    ],
    trackSlug: "ic3-spark",
    recommendedProgramLabel: "Chứng chỉ Quốc tế IC3 Digital Literacy",
    completionBadge: "Hoàn thành bài thực hành IC3 GS6",
  },

  scratch: {
    id: "scratch",
    kind: "practice-quiz",
    clusterId: "programming",
    clusterStep: "Cụm Khởi đầu · Scratch Game",
    title: "Đổi luật một game Scratch & Tư duy biến điểm",
    shortTitle: "Scratch: Đổi luật tính điểm",
    ages: ["THCS"],
    time: "10 phút",
    goal: "Hiểu cách đặt lại biến điểm khi bắt đầu game và gắn khối lệnh tăng điểm vào đúng sự kiện va chạm trong Scratch.",
    summary: "Làm theo 3 bước sửa dự án mẫu Scratch Online và kiểm tra nhanh 2 câu tư duy khối lệnh.",
    prompt:
      "Mở một dự án mẫu nhóm Games trên Scratch Online, thử đổi nhân vật hoặc luật tính điểm, sau đó trả lời 2 câu kiểm tra tư duy lập trình Scratch bên dưới.",
    steps: [
      "Mở thư viện dự án mẫu của Scratch và chọn 1 trò chơi trong nhóm Games.",
      "Tìm biến Score (Điểm) và đổi lượng cộng điểm từ +1 sang +10 mỗi lần ghi điểm.",
      "Chạy thử hai lượt liên tiếp và kiểm tra xem điểm có tự về 0 khi nhấn Cờ Xanh hay không.",
    ],
    questions: [
      {
        id: "scq1",
        question: "Khi bấm Cờ Xanh để chơi ván mới, điểm của ván cũ vẫn còn nguyên thay vì về 0. Em cần thêm khối lệnh nào ngay dưới 'khi bấm vào Cờ Xanh'?",
        options: [
          {
            id: "a",
            label: "Đặt [Điểm] thành 0 (set Score to 0)",
            correct: true,
            feedback: "Chính xác! Luôn khởi tạo lại biến về giá trị ban đầu (0) mỗi khi bắt đầu ván mới.",
          },
          {
            id: "b",
            label: "Thay đổi [Điểm] một lượng 0 (change Score by 0)",
            correct: false,
            feedback: "Cộng thêm 0 vẫn giữ nguyên điểm cũ, không đưa biến về 0 được.",
          },
        ],
      },
      {
        id: "scq2",
        question: "Muốn cộng 10 điểm đúng lúc nhân vật chạm ngôi sao, em đặt khối 'nếu đang chạm Ngôi Sao thì...' vào bên trong khối nào?",
        options: [
          {
            id: "a",
            label: "Vòng lặp Liên tục (forever) để kiểm tra suốt quá trình chơi",
            correct: true,
            feedback: "Đúng rồi! Nếu không đặt trong vòng lặp forever, Scratch chỉ kiểm tra va chạm đúng 1 tích tắc lúc bấm Cờ Xanh rồi dừng luôn.",
          },
          {
            id: "b",
            label: "Đặt rời bên ngoài không cần vòng lặp",
            correct: false,
            feedback: "Không có vòng lặp forever thì lệnh kiểm tra chỉ chạy 1 lần duy nhất lúc mở game.",
          },
        ],
      },
    ],
    hints: [
      "Khối 'đặt biến thành 0' dùng để reset, còn 'thay đổi biến một lượng' dùng để cộng/trừ thêm.",
      "Kiểm tra va chạm cần chạy liên tục trong suốt ván chơi bằng khối forever.",
    ],
    externalLinks: [{ href: "https://scratch.mit.edu/help/starter_projects/", label: "Mở dự án mẫu của Scratch ↗" }],
    trackSlug: "lap-trinh-thcs",
    recommendedProgramLabel: "Lộ trình Lập trình THCS (Scratch & Python)",
    nextLessonId: "python",
    nextLessonLabel: "Viết game đoán số bằng Python",
    completionBadge: "Hoàn thành bài tư duy lập trình game Scratch",
  },

  dulieu: {
    id: "dulieu",
    kind: "practice-quiz",
    clusterId: "mos",
    clusterStep: "Khám phá Dữ liệu · Bài mở đầu",
    title: "Một bảng dữ liệu, ba phát hiện",
    shortTitle: "Dữ liệu: Đọc bảng mượn sách",
    ages: ["THCS", "THPT"],
    time: "5–8 phút",
    goal: "Biết đọc xu hướng tăng/giảm, so sánh tỷ lệ từ bảng số liệu và tải tệp CSV về vẽ biểu đồ.",
    summary: "Phân tích bảng lượt mượn sách thư viện theo tuần và trả lời 2 câu kiểm tra trực tiếp.",
    prompt:
      "Quan sát bảng lượt mượn sách giả lập của thư viện trường trong 4 tuần dưới đây (có thể tải CSV để vẽ biểu đồ) rồi chọn kết luận chính xác.",
    table: {
      headers: ["Tuần", "Lượt mượn sách"],
      rows: [
        ["Tuần 1", "12"],
        ["Tuần 2", "18"],
        ["Tuần 3", "15"],
        ["Tuần 4", "24"],
      ],
    },
    downloadFile: {
      filename: "muon-sach-gia-lap.csv",
      mime: "text/csv;charset=utf-8",
      label: "Tải tệp CSV dữ liệu mượn sách để vẽ biểu đồ",
      content: "\uFEFFtuan,luot_muon\n1,12\n2,18\n3,15\n4,24\n",
    },
    questions: [
      {
        id: "dq1",
        question: "Tuần nào có lượt mượn sách giảm so với tuần liền trước?",
        options: [
          {
            id: "a",
            label: "Tuần 3 (giảm từ 18 xuống 15 lượt)",
            correct: true,
            feedback: "Chính xác! Tuần 3 giảm 3 lượt so với Tuần 2 trước khi tăng mạnh lên 24 lượt ở Tuần 4.",
          },
          {
            id: "b",
            label: "Tuần 2 (từ 12 lên 18 lượt)",
            correct: false,
            feedback: "Từ 12 lên 18 là tăng thêm 6 lượt chứ không phải giảm.",
          },
        ],
      },
      {
        id: "dq2",
        question: "So với Tuần 1 (12 lượt), lượt mượn ở Tuần 4 (24 lượt) thay đổi như thế nào?",
        options: [
          {
            id: "a",
            label: "Gấp 2 lần (tăng 100%)",
            correct: true,
            feedback: "Chuẩn xác! 24 / 12 = 2, tức gấp đôi so với tuần khởi đầu.",
          },
          {
            id: "b",
            label: "Gấp 3 lần",
            correct: false,
            feedback: "Gấp 3 lần của 12 sẽ là 36, còn Tuần 4 là 24 (gấp 2 lần).",
          },
        ],
      },
    ],
    hints: [
      "So sánh từng tuần với tuần ngay trước nó: 12 → 18 (tăng), 18 → 15 (giảm), 15 → 24 (tăng).",
      "Lấy số lượt Tuần 4 chia cho Tuần 1: 24 / 12 = 2.",
    ],
    trackSlug: "mos",
    recommendedProgramLabel: "Chinh phục Chứng chỉ Quốc tế MOS & Kỹ năng Dữ liệu",
    nextLessonId: "excel",
    nextLessonLabel: "MOS Excel MO-210 · Bảng chi tiêu & Biểu đồ",
    completionBadge: "Hoàn thành bài phân tích bảng dữ liệu",
  },
};

export const INTERACTIVE_LESSON_LIST: InteractiveLesson[] = [
  INTERACTIVE_LESSONS.python,
  INTERACTIVE_LESSONS.timduong,
  INTERACTIVE_LESSONS.vnoj,
  INTERACTIVE_LESSONS.hsg,
  INTERACTIVE_LESSONS.ioi,
  INTERACTIVE_LESSONS.excel,
  INTERACTIVE_LESSONS.word,
  INTERACTIVE_LESSONS.powerpoint,
  INTERACTIVE_LESSONS.spark,
  INTERACTIVE_LESSONS.gs6,
  INTERACTIVE_LESSONS.scratch,
  INTERACTIVE_LESSONS.dulieu,
  INTERACTIVE_LESSONS.phithuyen,
];

export const LESSON_LABELS: Record<string, string> = {
  ...Object.fromEntries(
    INTERACTIVE_LESSON_LIST.map((l) => [l.id, l.shortTitle]),
  ),
};

export const LESSON_CLUSTERS: LessonCluster[] = [
  {
    id: "programming",
    title: "Cụm Khởi đầu Lập trình (Scratch & Python)",
    subtitle: "Từ thử game Scratch trực quan đến đổi luật tính điểm và tự viết code Python chạy ngay trên trình duyệt.",
    trackSlug: "lap-trinh-thcs",
    programLabel: "Lộ trình Lập trình THCS (Scratch & Python)",
    lessonIds: ["phithuyen", "scratch", "python", "vnoj"],
  },
  {
    id: "hsg",
    title: "Cụm 4 bài Luyện thi HSG & Thuật toán",
    subtitle: "Đi theo đúng mạch thi thật: Tìm đường ngắn nhất → Bẫy test số âm → Tìm kiếm nhị phân → Chia Subtask.",
    trackSlug: "hsg-tin-hoc",
    programLabel: "Luyện thi Olympic & HSG Tin học",
    lessonIds: ["timduong", "vnoj", "hsg", "ioi"],
  },
  {
    id: "mos",
    title: "Cụm Chứng chỉ Quốc tế MOS, IC3 & Dữ liệu",
    subtitle: "Có tệp dữ liệu đầu vào thật, sản phẩm mẫu đối chiếu và tiêu chí tự kiểm theo chuẩn đề thi MOS/IC3.",
    trackSlug: "mos",
    programLabel: "Chinh phục Chứng chỉ Quốc tế MOS",
    lessonIds: ["excel", "word", "powerpoint", "spark", "gs6", "dulieu"],
  },
];

export const HOME_TRIAL_CARDS = [
  {
    id: "python",
    badge: "Chạy code ngay · 5 phút",
    title: "Python: Viết game đoán số",
    description: "Sửa trực tiếp code khung, chạy thử với 3, 7, 9 và xem chấm từng test case ngay trên web.",
    href: "/hoc-thu/python",
    cta: "Học thử Python ngay →",
  },
  {
    id: "timduong",
    badge: "Cụm 4 bài HSG",
    title: "Thuật toán: Từ Tìm đường đến Subtask",
    description: "Thử sức chuỗi 4 bài luyện tư duy HSG có gợi ý từng bước và phản hồi tức thì.",
    href: "/hoc-thu/timduong",
    cta: "Mở cụm bài HSG →",
  },
  {
    id: "excel",
    badge: "Tệp mẫu thật · MOS",
    title: "MOS Excel MO-210 Thực hành",
    description: "Tải bảng dữ liệu mẫu, xem sản phẩm mẫu có sẵn công thức =SUM và tự chấm 3 tiêu chí chuẩn đề thi.",
    href: "/hoc-thu/excel",
    cta: "Mở bài thực hành MOS →",
  },
];
