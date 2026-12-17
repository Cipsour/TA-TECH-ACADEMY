# TA TECH ACADEMY — Hệ thống Tuyển sinh, Kiểm tra Đầu vào AI & Quản lý Đào tạo (LMS/CRM)

**Tiếp tục công việc** — Đọc [nhật ký bàn giao cho AI](AI_HANDOFF.md) và [quy tắc dự án](AGENTS.md) trước khi chỉnh sửa. Cập nhật nhật ký sau mỗi việc.

> **Phiên bản hiện tại:** `v2.1.0` (Parent Phone Progress Lookup, 3 Tuition Commitments, Streamlined 4-Item Header, Real Local Course Visuals & Codebase Cleanup)  
> **Repository:** [https://github.com/Cipsour/TA-TECH-ACADEMY.git](https://github.com/Cipsour/TA-TECH-ACADEMY.git)  
> **Giảng viên phụ trách:** Thầy Nguyễn Tuấn Anh — Hotline / Zalo: **0901 315 275**

---

## 1. Tổng quan Dự án

**TA Tech Academy** là nền tảng giáo dục Công nghệ & Tin học Full-stack khép kín, được thiết kế chuyên biệt để tự động hóa toàn bộ hành trình từ lúc học sinh/phụ huynh ghé thăm website cho đến khi kiểm tra năng lực đầu vào, giữ chỗ ca học, kết nối Zalo, xếp lớp và học tập trên cổng LMS:

- **Tuyển sinh & Trải nghiệm tương tác (Interactive Admissions):** Học sinh được chơi thử mini-game *Phi thuyền né thiên thạch* (Scratch) và giải bài toán *Đường đi ngắn nhất* (Thuật toán đồ thị) ngay trên trang chủ, gắn liền với chẩn đoán năng lực xếp lớp.
- **Bài Kiểm Tra Đánh Giá Năng Lực Đầu Vào Tự Động (5 Câu · 3 Phút):** Phân loại theo 4 chuyên đề (*Lập trình Scratch & Python*, *Olympic & HSG Tin học*, *Chứng chỉ Quốc tế MOS/IC3*, *Ứng dụng AI Thực chiến*). Hệ thống tự chấm điểm trên thang 10, gọi AI nhận xét điểm mạnh/lỗ hổng và gợi ý trực tiếp các **ca học thật đang mở** trong cơ sở dữ liệu SQLite.
- **Trợ lý AI Tư vấn Đa tầng Chống ảo giác (Anti-Hallucination AI Advisor):** Tích hợp **Google Gemini 2.5 Flash** (ưu tiên 1), **Groq Cloud API** (ưu tiên 2) và **Local Ollama / SQLite Lookup** (ưu tiên 3). AI chỉ phân tích nhu cầu và tư vấn phương pháp học, còn **lịch khai giảng, học phí, số buổi, số chỗ trống** được truy vấn trực tiếp từ SQLite.
- **Tự động hóa Thông báo & Kết nối Zalo 1 Chạm:** Ngay khi phụ huynh gửi đăng ký hoặc hoàn thành bài test đầu vào, hệ thống bắn thông báo tức thời kèm hồ sơ điểm test về **Telegram Bot** và **Gmail** của Thầy Tuấn Anh, đồng thời hiển thị màn hình QR Zalo và nút mở thẳng khung chat Zalo điền sẵn thông tin.
- **Quản trị Trường học & Cổng Học viên LMS:** Quản lý lịch lớp thời gian thực qua Server-Sent Events (SSE), phễu tuyển sinh (CRM Pipeline), xếp lớp tự động sinh tài khoản học viên, theo dõi % tiến độ giáo trình, giao/nộp/chữa bài tập có kiểm soát phiên bản (`revision`), và cấp chứng nhận PDF.

---

## 2. Công nghệ Sử dụng (Tech Stack)

| Phân hệ | Công nghệ & Thư viện |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, Vite 6, Lucide Icons |
| **Backend** | Node.js, Express 4, Server-Sent Events (SSE), HMAC-SHA256 Token Auth, Scrypt Password Hashing |
| **Cơ sở dữ liệu** | **SQLite** (`node:sqlite` với WAL mode tại `data/academy.sqlite`) + JSON/Prisma PostgreSQL Fallback |
| **Trí tuệ nhân tạo (AI)** | `@google/genai` (**Gemini 2.5 Flash** Structured JSON Schema), **Groq API**, **Ollama Local** |
| **Tự động hóa Thông báo** | Telegram Bot API + Nodemailer (Gmail SMTP) + Xuất báo cáo CSV chuẩn UTF-8 BOM |
| **Đóng gói & Kiểm thử** | `esbuild` (`dist/server.cjs`), `node:test` (13 bài kiểm thử E2E & Unit Test tự động) |

---

## 3. Cấu trúc Thư mục Dự án

```text
TA TECH ACADEMY/
├── assets/ & public/            # Hình ảnh tĩnh và tài nguyên giao diện
├── data/                        # Cơ sở dữ liệu thực tế lúc chạy
│   ├── academy.sqlite           # CSDL SQLite chính (classes, requests, students, enrollments, tasks, answers)
│   ├── leads.json               # Lưu trữ hồ sơ đăng ký (File storage fallback)
│   ├── users.json               # Tài khoản quản trị & học viên mẫu
│   └── bookings.json            # Lịch hẹn đánh giá 1-1
├── prisma/
│   └── schema.prisma            # Schema PostgreSQL cho mô hình mở rộng
├── scripts/
│   └── start-local-ai.ps1       # Script khởi chạy mô hình AI cục bộ (Ollama)
├── server/                      # Logic nghiệp vụ phía Backend
│   ├── academy.ts               # Core SQLite Store, API lớp học, xếp lớp, LMS, AI Chat & Placement Test
│   ├── local-advisor.ts         # Điều phối AI 3 tầng: Gemini 2.5 Flash -> Groq -> Ollama
│   └── db.ts                    # Quản lý Users/Leads/Bookings & Xuất file Excel CSV
├── src/                         # Mã nguồn React 19 Frontend
│   ├── components/
│   │   ├── Admissions.tsx       # Trang chủ tuyển sinh, Luyện thi HSG, Hướng nghiệp, Thành tựu & Mini-game
│   │   ├── PlacementTest.tsx    # Phân hệ Bài kiểm tra đánh giá năng lực đầu vào tự động 5 câu
│   │   ├── School.tsx           # Lớp đang mở (Quick-Filter), Quản trị trường học (StaffSchool), LMS & Chat AI
│   │   ├── RegistrationModal.tsx# Hộp thoại giữ chỗ & Màn hình kết nối Zalo 1 chạm + QR Code
│   │   ├── Discovery.tsx        # Góc khám phá Tin học (13 hoạt động tương tác miễn phí)
│   │   ├── CourseCatalog.tsx    # Danh mục khóa học & Khung chương trình chi tiết
│   │   ├── AdminCrm.tsx         # Bảng quản trị CRM & Lịch hẹn 1-1
│   │   └── ZaloQrCode.tsx       # Component vẽ mã QR Zalo SVG sắc nét
│   ├── context/
│   │   └── AuthContext.tsx      # Quản lý phiên đăng nhập & phân quyền (ADMIN, TEACHER, STUDENT)
│   ├── data/                    # Dữ liệu chương trình, giáo trình (coursesData.ts) & dự án học viên
│   └── App.tsx                  # Điều hướng SPA & Bố cục chung (Sáng/Tối)
├── tests/                       # Bộ kiểm thử tự động
│   ├── local-advisor.test.mjs   # Kiểm thử định tuyến AI & fallback
│   └── school-flow.test.mjs     # Kiểm thử toàn trình: Mở lớp, giữ chỗ, xếp lớp, LMS, lọc lớp & Placement Test
├── server.ts                    # Điểm vào Express Server, Auth, SSE, Telegram/Gmail Notifier & Vite Middleware
├── package.json                 # Cấu hình dependencies & scripts
└── .env.example                 # Mẫu cấu hình biến môi trường
```

---

## 4. Luồng Dữ liệu & Nghiệp vụ Cốt lõi (Data Flow)

1. **Luồng Kiểm tra Đầu vào Tự động (`POST /api/placement-test`):**
   - Học viên chọn khối lớp và 1 trong 4 chuyên đề tại trang chủ hoặc `/test-dau-vao`, trả lời 5 câu hỏi tình huống & tư duy.
   - Server chấm điểm, gọi AI (`inferAdvice`) sinh nhận xét cá nhân hóa, đồng thời lọc các ca học đang mở (`publicClasses()`) khớp với chuyên đề và lịch rảnh (cuối tuần/trong tuần).
   - Học viên bấm **"Giữ chỗ lớp này kèm kết quả Test"**, toàn bộ điểm số, điểm mạnh và lỗ hổng kiến thức được tự động đính kèm vào hồ sơ đăng ký.
2. **Luồng Tuyển sinh, Giữ chỗ & Báo động Tức thời (`POST /api/leads`):**
   - Transaction SQLite kiểm tra `requestKey` chống gửi trùng và kiểm tra sĩ số lớp: tự động xếp trạng thái `HELD` (Giữ chỗ), `WAIT` (Danh sách chờ) hoặc `INQUIRY` (Yêu cầu tư vấn).
   - Server phát sự kiện SSE (`GET /api/classes/events`) để mọi trình duyệt đang mở cập nhật ngay số chỗ trống.
   - Bắn thông báo tức thời (kèm Khối lớp, Kết quả Test đầu vào và link mở Zalo) về **Telegram Bot** và **Gmail** của Thầy.
   - Giao diện mở ngay màn hình **Nhắn Zalo xác nhận lịch với Thầy** kèm mã QR Zalo.
3. **Luồng Quản trị Phễu Tuyển sinh & Xếp lớp (`/admin`):**
   - Giáo viên/Admin lọc nhanh hồ sơ theo phễu: `Tất cả` $\rightarrow$ `Đã làm Test đầu vào (🎯 Có kết quả Test)` $\rightarrow$ `Đang giữ chỗ` $\rightarrow$ `Danh sách chờ` $\rightarrow$ `Đã tư vấn Zalo` $\rightarrow$ `Đã xếp lớp`.
   - Khi bấm **Xác nhận xếp lớp (`POST /api/requests/:id/enroll`)**, hệ thống tự động tạo tài khoản & mật khẩu học viên (băm bằng `scrypt`) và ghi danh vào lớp.
4. **Luồng Học tập LMS & Cấp chứng chỉ (`/lms`):**
   - Học viên đăng nhập xem thanh % tiến độ hoàn thành giáo trình, nhận thông báo nổi bật khi Thầy vừa chấm bài, nộp/sửa bài tập (`PUT /api/tasks/:id/answer`), tải chứng nhận PDF (`GET /api/enrollments/:id/certificate`) và xem gợi ý lộ trình khóa nâng cao tiếp theo.

---

## 5. Hướng dẫn Cài đặt & Khởi chạy

### Bước 1: Cài đặt thư viện
```bash
npm install
```

### Bước 2: Cấu hình biến môi trường (`.env`)
Sao chép tệp `.env.example` thành `.env` và điền các khóa cần thiết:
```env
# AI Tư vấn & Chấm nhận xét đầu vào (Lấy miễn phí tại Google AI Studio)
GEMINI_API_KEY="your_gemini_api_key"
GEMINI_MODEL="gemini-2.5-flash"

# Dự phòng Groq Cloud Free API (Tùy chọn)
GROQ_API_KEY="your_groq_api_key"

# Thông báo đơn đăng ký & kết quả Test đầu vào về điện thoại Thầy
TELEGRAM_BOT_TOKEN="your_telegram_bot_token"
TELEGRAM_CHAT_ID="your_telegram_chat_id"
GMAIL_USER="your_gmail@gmail.com"
GMAIL_APP_PASSWORD="your_app_password"
NOTIFICATION_RECEIVER_EMAIL="cipcola2@gmail.com"
```

### Bước 3: Chạy dự án & Kiểm thử
- **Chạy môi trường phát triển (Development):**
  ```bash
  npm run dev
  ```
  Truy cập tại: `http://localhost:3000`
- **Kiểm tra kiểu dữ liệu, Build Production & Chạy kiểm thử tự động:**
  ```bash
  npm run lint
  npm run build
  node --import tsx --test tests/local-advisor.test.mjs tests/school-flow.test.mjs
  ```

---

## 6. Lịch sử Phiên bản (Version Changelog)

- **`v2.1.0` (2026-11-23) — Parent Progress Lookup, Tuition Commitments & UX Streamlining Release:**
  - **Thêm Tra cứu Tiến độ & Nhận xét của Con cho Phụ huynh bằng SĐT (`POST /api/parent/lookup`):** Phụ huynh không cần mật khẩu vẫn xem được trạng thái xếp lớp, điểm Test đầu vào, % hoàn thành giáo trình, bài tập đã nộp và lời phê của Thầy tại `/cong-hoc-vien`.
  - **Thêm Hộp 3 Cam kết Đào tạo & Học phí Minh bạch:** Hiển thị ngay dưới danh sách lớp đang mở cùng hộp thông tin đóng học phí / VietQR & xác nhận Zalo 1 chạm.
  - **Sử dụng Hình ảnh Thật từ `/assets/images/`:** Đồng bộ hình ảnh khóa học IC3 Spark (`IC3-PT.png`), MOS (`MOS.png`), AI (`AI.jpg`), Scratch/Python (`space-shooter.jpg`) và ảnh chụp sản phẩm học viên ngay trên Trang chủ.
  - **Tinh gọn UX & Dọn sạch Codebase:** Rút gọn thanh điều hướng Header từ 6 mục xuống 4 mục cốt lõi, thu gọn bảng lịch tháng trên Trang chủ (`compact` mode), loại bỏ bảng `AdminCrm` trùng lặp khỏi `/admin`, và xóa 9 file component cũ không còn sử dụng.
- **`v2.0.0` (2026-11-20) — Automated Enrollment Funnel & AI Placement Test Release:**
  - Thêm phân hệ **Bài kiểm tra đánh giá năng lực đầu vào tự động 5 câu** (`/test-dau-vao` & Trang chủ) kèm API `/api/placement-test` chấm điểm, nhận xét bằng AI và gợi ý ca học thật.
  - Nâng cấp màn hình sau đăng ký thành **Instant Action Screen** (Nút mở Zalo điền sẵn nội dung + Mã QR Zalo + Đính kèm hồ sơ điểm Test đầu vào).
  - Thêm thanh lọc nhanh 1 chạm (**Quick-Filter Chips**), thanh tiến độ sĩ số trực quan và nhãn **Đối tượng / Đầu ra** trên mỗi thẻ lớp học.
  - Hợp nhất **Pipeline Tuyển sinh & Xếp lớp** trong `/admin` (lọc hồ sơ có kết quả Test, cập nhật trạng thái chăm sóc Zalo, xuất CSV).
  - Nâng cấp Cổng học viên `/lms` với thanh % hoàn thành giáo trình, hộp thông báo bài vừa chấm và gợi ý lộ trình nâng cao (Upsell).
  - Tích hợp **Google Gemini 2.5 Flash** vào `server/local-advisor.ts` cùng cơ chế fallback Groq & Ollama/SQLite.
- **`v1.0.0` — Initial Release:**
  - Hệ thống cổng tuyển sinh, quản lý lớp học SQLite thời gian thực (SSE), cổng học viên LMS và trợ lý tra cứu lịch học.
