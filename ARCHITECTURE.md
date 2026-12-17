# ARCHITECTURE — TA Tech Academy

Cập nhật: 05/12/2026 · Phiên bản app: 2.1.0

## 1. Tổng quan luồng chạy

```
Trình duyệt
  └─ React 19 SPA (Vite build → dist/)
       └─ fetch /api/*  ──────────────►  Express 4 (server.ts)
                                            ├─ auth  (HMAC-SHA256 token, 7 ngày)
                                            ├─ leads / bookings / classes
                                            ├─ Prisma 6 ──► PostgreSQL (DATABASE_URL)
                                            └─ nodemailer, @google/genai
```

- **Dev**: `tsx server.ts` — Express gắn Vite middleware, HMR phía client.
- **Prod**: `vite build` tạo `dist/` client; esbuild bundle `server.ts` → `dist/server.cjs` (deps để external). Express serve `dist/` + SPA fallback `app.get('*')`.
- **Process manager**: PM2, app `tuananhtinhoc-academy`, `exec_mode: fork`, `HOST=127.0.0.1`, `PORT=3000`.
- **Nginx**: TLS cho `tuananhtinhoc.info.vn` (+ `www`), proxy `/` về `127.0.0.1:3000`; các location khác phục vụ app con (Streamlit `/date` → `:8501`, `/mathos`).

## 2. Phân tầng mã nguồn

| Tầng | Vị trí | Trách nhiệm |
|---|---|---|
| Shell/UI | `src/App.tsx`, `src/components/*` | Section trang chủ, modal đăng ký/đăng nhập, timeline, FAQ; mỗi khối có CSS riêng (`school.css`, `admissions.css`, `discovery.css`) |
| Nội dung | `src/data/{coursesData,programs,projectsData,roadmapData,interactiveLessons}.ts` | Dữ liệu marketing, khoá học và cụm bài học tương tác dùng chung giữa Góc khám phá, Luyện thi và LMS |
| Phiên | `src/context/AuthContext.tsx` | Giữ token, user hiện tại, login/logout |
| API | `server.ts` | Toàn bộ route, middleware auth, serve SPA |
| Dữ liệu | `prisma/schema.prisma` | Schema PostgreSQL, client sinh bởi `prisma generate` |

> Ghi chú: schema dùng provider **PostgreSQL**; repo chưa có thư mục `prisma/migrations` ⇒ thay đổi schema đi qua `prisma db push` (không có lịch sử migration).

## 3. Mô hình dữ liệu (PostgreSQL)

| Bảng (`@@map`) | Khoá chính | Trường chính | Quan hệ |
|---|---|---|---|
| `users` | `id` uuid | `email` (unique), `passwordHash`, `name`, `role` (ADMIN/TEACHER/STUDENT), `avatarUrl`, `phone`, `bio` | 1–n `enrollments`, `progresses` |
| `courses` | `id` uuid | `title`, `slug` (unique), `description`, `coverImage`, `targetAge`, `price`, `originalPrice`, `isPublished`, `category`, `duration` | 1–n `modules`, `enrollments` |
| `modules` | `id` uuid | `courseId`, `title`, `description`, `order` | thuộc `courses`; 1–n `lessons` |
| `lessons` | `id` uuid | `moduleId`, `title`, `videoUrl`, `content` (TEXT), `duration`, `order` | thuộc `modules`; 1–n `progresses` |
| `enrollments` | `id` uuid | `userId`, `courseId`, `enrolledAt` | unique(`userId`,`courseId`) |
| `progresses` | `id` uuid | `userId`, `lessonId`, `isCompleted`, `completedAt` | unique(`userId`,`lessonId`) |
| `leads` | `id` uuid | `name`, `phone`, `email?`, `grade`, `desiredCourse`, `notes`, `source` (FORM/ZALO/LANDING), `status` (NEW/CONTACTED/CONVERTED) | độc lập |

Xoá theo cascade: `modules → lessons`, `enrollments`, `progresses` khi xoá cha.

## 4. Xác thực & phân quyền

- Token tự sinh: payload base64url + chữ ký **HMAC-SHA256**, hạn **7 ngày**; khoá từ `JWT_SECRET` (bắt buộc 64 ký tự hex, thiếu thì server ném lỗi lúc khởi động).
- Token mang `iat` (phát hành) và `exp` (hết hạn). Truyền qua `Authorization: Bearer <token>`, hoặc `?token=` (dùng cho link tải CSV).
- `requireAuth(allowedRoles?)` là middleware factory; route quản trị dùng `requireAuth(['ADMIN'])`.
- **Thu hồi phiên**: bảng `session_revocations(userId, revokedAt)` trong SQLite. Token có `iat < revokedAt` bị từ chối với `code: "SESSION_REVOKED"`. `POST /api/auth/logout-all` cập nhật mốc này cho chính người dùng — dùng khi nghi lộ token, đổi máy, hoặc sau khi đổi mật khẩu.
- **Giới hạn tần suất** (`server/rate-limit.ts`, cửa sổ cố định trong bộ nhớ): đăng nhập 10 lần/15 phút/IP, tra cứu phụ huynh có xác minh 10 lần/15 phút/IP, sự kiện phễu học thử 120 lần/15 phút/IP, form đăng ký 6 lần/giờ/IP, giữ chỗ 12/giờ, endpoint AI 30/giờ. Trả `429` + `Retry-After`.
- **Tra cứu phụ huynh có xác minh**: endpoint cũ `/api/parent/lookup` trả `410`. Endpoint mới `POST /api/parent/verified-lookup` yêu cầu khớp chính xác cả SĐT chuẩn hoá lẫn mã hồ sơ bảo mật `requests.parentCode` (tự backfill cho hồ sơ cũ khi khởi động, so sánh `timingSafeEqual` trên hash SHA-256), trả đúng 1 hồ sơ đã lọc trường theo quyền (không trả `notes` nội bộ). Bảng SQLite `tasks` có thêm cột `lessonId` để giáo viên giao thẳng bài học tương tác vào LMS; bảng `trial_events` lưu sự kiện phễu học thử ẩn danh (`open → run → complete → view_classes → register`).
- Mật khẩu lưu dạng hash (`passwordHash` với scrypt+salt ở bảng `students`); **không** log hay trả về hash trong response.

## 5. API contract

| Method | Route | Quyền | Ghi chú |
|---|---|---|---|
| GET | `/api/health` | công khai | healthcheck cho PM2/Nginx |
| POST | `/api/auth/login` | công khai | trả `token` + user |
| GET | `/api/auth/me` | đã đăng nhập | hồ sơ phiên hiện tại |
| POST | `/api/leads` | công khai | form đăng ký tư vấn |
| GET | `/api/leads` | ADMIN | danh sách lead |
| PATCH | `/api/leads/:id` | ADMIN | đổi `status`/`notes` |
| GET | `/api/leads/export/csv` | ADMIN | xuất CSV (token qua query) |
| POST | `/api/bookings` | công khai | đặt lịch tư vấn/kiểm tra |
| GET | `/api/bookings` | ADMIN | danh sách booking |
| PATCH | `/api/bookings/:id` | ADMIN | cập nhật trạng thái |
| GET | `/api/classes/events` | công khai | lịch lớp/sự kiện |
| POST | `/api/auth/logout-all` | đã đăng nhập | thu hồi mọi phiên của chính người dùng |
| POST | `/api/parent/verified-lookup` | công khai (xác minh SĐT + `parentCode`) | tra cứu tiến độ học viên có giới hạn tần suất và lọc trường nội bộ |
| POST | `/api/requests/:id/parent-code` | ADMIN / TEACHER | cấp mới / xoay vòng mã tra cứu phụ huynh |
| POST | `/api/analytics/trial-event` | công khai (ẩn danh) | ghi nhận bước phễu học thử (`open`, `run`, `complete`, `view_classes`, `register`) |
| GET | `/api/analytics/trial-funnel` | ADMIN / TEACHER | thống kê phễu chuyển đổi học thử theo khoảng thời gian & từng bài |
| GET | `*` | công khai | SPA fallback → `index.html` (đã chèn meta theo route) |
| GET | `/sitemap.xml`, `/robots.txt` | công khai | sinh từ `src/routes.ts` |

Quy ước lỗi: JSON `{ "error": "<thông điệp tiếng Việt>" }` + HTTP status phù hợp (400/401/403/404/429/500).

## 5.1. SEO và hiệu năng tải trang

- **Một nguồn meta duy nhất**: `src/routes.ts` giữ `title`, `description`, `noindex`, `priority` cho từng slug; client dùng cho `document.title`, server dùng để chèn thẻ meta.
- **Chèn phía server**: production đọc `dist/public/index.html`, thay khối giữa `<!-- seo:start -->` và `<!-- seo:end -->` bằng `<title>`, description, canonical, OG/Twitter và JSON-LD (`EducationalOrganization`, `WebPage`, `BreadcrumbList`).
- **CSP có nonce**: mỗi response sinh nonce, `script-src 'self' 'nonce-…'`; khối JSON-LD mang đúng nonce nên không cần `unsafe-inline`.
- `/sitemap.xml` và `/robots.txt` sinh từ cùng danh sách route; `/admin`, `/lms`, `/cong-hoc-vien` đặt `noindex` và bị loại khỏi sitemap.
- `PUBLIC_ORIGIN` đổi miền canonical/OG/sitemap mà không phải sửa code.
- **Tách bundle theo route**: `App.tsx` và `Admissions.tsx` dùng `React.lazy` + `Suspense`. JS khởi điểm giảm từ ~404 kB xuống ~289 kB (gzip 120 → 89 kB); các trang như Góc khám phá, Lớp đang mở, Cổng học viên nằm trong chunk riêng.

## 6. Build & triển khai

```
npm run lint  →  npm run build  →  (VPS) git pull → npm ci → npx prisma generate
                                 → npm run build → pm2 reload ecosystem.config.cjs
```
- `npm run clean` xoá `dist`, `server.cjs` khi build lỗi do artifact cũ.
- Biến môi trường tối thiểu trên VPS: `DATABASE_URL`, `JWT_SECRET`, `PORT`, `HOST`, cấu hình SMTP, khoá `@google/genai`.
- Reverse proxy + TLS: `nginx.conf.example` (mẫu, không sửa trực tiếp khi chưa được yêu cầu).

## 7. Rủi ro & việc nên làm

1. **Chưa có migration lịch sử** — `db push` có thể mất dữ liệu khi đổi cột; cần `prisma migrate` trước khi schema lớn dần.
2. **Token trong query string** lọt vào access log Nginx; cân nhắc cookie `HttpOnly` hoặc route tải riêng.
3. `server.ts` đang gánh toàn bộ API + serve tĩnh: khi vượt ~1000 dòng nên tách `src/server/routes/*`.
4. Rate limit lưu trong bộ nhớ tiến trình — chạy nhiều instance (PM2 cluster) thì mỗi instance đếm riêng; lúc đó cần Redis.
5. Chưa có test cho luồng lead/CSV và chưa có CI chạy `npm run test` trước khi deploy.
6. `users` tồn tại ở 3 nơi (Prisma, `data/users.json`, bảng `students`) — dễ lệch dữ liệu, nên chốt một nguồn.
