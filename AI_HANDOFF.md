# Nhật ký bàn giao TA Tech Academy

Đọc mục mới nhất trước khi làm việc. Mục đến 24/12/2026 nằm ở [docs/AI_HANDOFF_ARCHIVE.md](docs/AI_HANDOFF_ARCHIVE.md). Đối chiếu với [AGENTS.md](AGENTS.md), yêu cầu mới nhất của người dùng và kết quả các lệnh sau.

```powershell
git status -sb
git branch -vv
git log -4 --oneline --decorate
```

## 31/12/2026 — B1 quên mật khẩu, B2 sửa và khóa học viên, B5 quyền riêng tư

- **Thầy yêu cầu:** làm B1, B2, B5 trong `docs/BACKLOG.md`. Nhánh `claude/busy-turing-qb9wy3`, tách lại từ `main` sau khi PR 11 đã merge (`e54b845`). **Đã mở PR vào `main`, chưa merge, chưa deploy.**
- **B1:** "Quên mật khẩu?" trong hộp đăng nhập học viên → email có link `/dat-lai-mat-khau#token` → đặt mật khẩu mới. API `POST /api/auth/forgot-password`, `/api/auth/reset-password`.
  - Link dùng một lần, trong 30 phút. Token ký HMAC kèm hash mật khẩu và email nên không lưu gì; đổi mật khẩu, đổi email hoặc bị khóa là link hỏng.
  - Phản hồi giống nhau dù email có tài khoản hay không. Tối đa 3 email mỗi giờ cho một tài khoản, 10 lượt/15 phút cho một IP. Chỉ dùng cho học viên, không cho admin và giáo viên.
  - Cần `GMAIL_USER`, `GMAIL_APP_PASSWORD` (không cần biến email nhận). Thiếu thì báo nhắn Zalo cho thầy.
- **B2:** nút "Sửa" ở Quản trị → Học viên: đổi tên, email, SĐT, khóa/mở khóa. API `PATCH /api/lms/students/:id`. Khóa thì phiên đang mở mất hiệu lực ngay; bài nộp và điểm giữ nguyên; mã phụ huynh vẫn xem được cho tới khi thầy thu hồi.
  - Trạng thái khóa ở `data/account-locks.json`, không thêm cột PostgreSQL, để không ai mất đăng nhập vì quên `prisma db push`.
- **B5:** trang `/quyen-rieng-tu`, nội dung ở `src/content/privacy.ts`. Link ở cuối trang, form học thử và form giữ chỗ. Nội dung chỉ mô tả cách web đang chạy, không viện dẫn điều luật; **thầy cần đọc duyệt**, nhất là mục trẻ em và thời gian lưu. Thêm dữ liệu mới hoặc dịch vụ ngoài mới (ví dụ nối giao diện vào `/api/ai/chat`, đang gửi câu hỏi tới Gemini) thì phải sửa trang này.
- **Nginx:** `deploy/nginx/ta-academy-api.conf` thêm hai đường dẫn quên mật khẩu. VPS đã dán bản cũ thì dán lại.
- **Kiểm tra:** lint, lint:strict, check-content, build đạt; 419/419 test, có 16 test mới. Chạy bản production trên Chromium 375px và 1280px: đặt lại mật khẩu, đăng nhập bằng mật khẩu mới, khóa khi học viên đang mở phiên; không tràn ngang; token không xuất hiện trong URL gửi đi.
- **Chưa kiểm tra:** gửi email thật qua Gmail (chưa có tài khoản để thử), PostgreSQL thật (chỉ test với Prisma giả).
- **Còn lại:** thầy duyệt nội dung B5, merge, deploy.

## 29/12/2026 — Chứng nhận PDF và trang Hướng nghiệp

- **Thầy yêu cầu:** làm tiếp các đầu việc LMS còn dở, đưa lên GitHub. Cùng nhánh `claude/wizardly-wozniak-4y97tr`, mỗi phần một commit. **Chưa merge, chưa deploy.**
- **Chứng nhận:** thầy tải PDF lên cho từng học viên (tab Chứng nhận trong lớp, `CertificatesTab.tsx`); học viên tải trong lớp (`CertificateCard.tsx`). API `PUT/DELETE /api/lms/classes/:id/certificates/:studentId`, tải qua `/api/lms/files/:fileId`. Máy chủ kiểm tra nội dung là PDF thật, tối đa 5 MB; chỉ thầy và đúng học viên tải được.
- **Chuyển dữ liệu:** `migrate-codex-sqlite.ts` giờ chép cả chứng nhận trong `academy.sqlite` (thay ghi chú "không chuyển" ở mục cũ bên dưới).
- **Hướng nghiệp:** `/huong-nghiep` là trang thật, không còn chuyển hướng sang `/lo-trinh`. Nội dung ở `src/content/careers.ts`: 4 hướng ngành, mỗi hướng có câu làm thử, lộ trình theo cấp học, tài liệu miễn phí.
- **Kiểm tra:** lint, lint:strict, build đạt; 401/401 test. Chạy trên Chromium 390px (cả hai phần) và 1280px (Hướng nghiệp): cấp, từ chối file giả, tải về đúng nội dung, không tràn ngang.
- **Còn lại:** thầy duyệt, merge, deploy.

## 28/12/2026 — Mở lớp trên web, đếm chỗ, giữ chỗ, danh sách chờ

- **Thầy yêu cầu:** làm tiếp phần còn dở. Nhánh `claude/wizardly-wozniak-4y97tr` tách từ `main` (`904ed22`). **Chưa merge, chưa deploy.**
- **Nguồn:** chuyển tính năng từ `server/academy.ts` trên `vps-live`, viết lại theo v2.
- **Tệp chính:** `src/lib/openings.ts` (kiểu dữ liệu, kiểm tra đầu vào, lịch hiện hành), `server/openings.ts` (API, `data/lms/openings.json`), `src/components/dialogs/HoldSeatForm.tsx`, `src/components/lms/staff/StaffOpenings.tsx`.
- **Quyết định:**
  - Lần đầu lấy các đợt sắp tới trong `src/data/offerings.ts`, sau đó lịch trong trang quản trị là nguồn duy nhất. API lỗi thì trang chủ dùng lịch trong mã và giữ chỗ qua Zalo như cũ.
  - Còn người chờ thì người mới phải xếp sau. Mỗi SĐT giữ tối đa 3 chỗ trong một lớp. Gửi lại không giữ thêm chỗ.
  - Chỉ ADMIN xem được, vì danh sách có số điện thoại khách. Mỗi lượt giữ chỗ cũng tạo một đăng ký trong mục Tuyển sinh và báo Telegram/email.
- **Khác bản cũ:** không nhập giáo viên, địa điểm, học phí riêng cho từng lớp (v2 dạy online, học phí theo khóa); không có bộ lọc lịch; "Đã xếp lớp" chưa tự tạo tài khoản học viên.
- **Kiểm tra:** lint, lint:strict, build đạt; 391/391 test, có 23 test mới. Chạy trọn luồng trên Chromium 1280px và 390px, không tràn ngang, không lỗi console.
- **Còn lại:** thầy duyệt và merge. Chứng nhận PDF và trang Hướng nghiệp: xem mục 29/12 phía trên.

## 31/12/2026 — Đợt 1: gộp hai nhánh chờ, chuẩn bị Nginx và sao lưu cho VPS

- **Thầy yêu cầu:** gửi kết quả kiểm tra VPS qua SSH của một phiên khác, giao làm Đợt 1. Nhánh `claude/busy-turing-qb9wy3`, có PR vào `main`. **Chưa merge, chưa deploy.** Phiên này không vào VPS; số liệu VPS dưới đây lấy từ báo cáo thầy gửi.
- **Đã gộp, không xung đột:** `claude/wizardly-wozniak-4y97tr` (mở lớp và giữ chỗ, chứng nhận PDF, `/huong-nghiep`) và `claude/focused-mayer-lredf8` (CI, gitleaks, bỏ token trên URL khi tải CSV, `npm audit fix`). Hai nhánh đó không cần PR riêng.
- **Tình trạng VPS (theo báo cáo):** website chạy `vps-live` `7421347`; LMS trường học ở port 3005 dùng chung tên miền; `.env` thiếu `JWT_SECRET`, `AUTH_SALT`, `ADMIN_PASSWORD` và 3 biến Gmail; đĩa 83%, còn 3,2 GB; chưa có sao lưu hằng ngày.
- **Nginx:** `deploy/nginx/ta-academy-api.conf` thay khối `location ~ ^/api/(...)` cũ, chạy được cho cả `vps-live` lẫn v2 nên sửa trước khi deploy.
  - **Khác với báo cáo:** không chuyển cả `/api/auth/*` sang port 3000, vì `/api/auth/teacher/*` là đăng nhập giáo viên của LMS. Website chỉ dùng `/api/auth/login` và `/api/auth/me`. v2 không có `/api/parent/*` (tra cứu phụ huynh là `/api/lms/parent/lookup`), `/api/auth/logout`, `/api/auth/change-password`.
  - `server/__tests__/nginx-routes.test.ts` báo lỗi nếu thêm API mới mà quên Nginx.
- **Sao lưu:** `scripts/backup-vps.sh` chụp `data/`, `academy.sqlite`, `lms.db` khi web vẫn chạy, giữ 14 bản. Đường dẫn `lms.db` mặc định là phỏng đoán, phải kiểm tra trên VPS.
- **Tài liệu:** hai mục mới trong `DEPLOYMENT_GUIDE.md` ("VPS chạy chung với LMS trường học", "Sao lưu hằng ngày"); mục đến 24/12 của nhật ký chuyển sang `docs/AI_HANDOFF_ARCHIVE.md`; cập nhật `docs/BACKLOG.md`.
- **Kiểm tra:** lint, lint:strict, check-content, build đạt; 403/403 test; gitleaks sạch. Nginx 1.24 thật trước bản production và một LMS giả: 15 đường dẫn vào đúng port, gửi 50 MB qua được, 60 MB trả 413. Script sao lưu: chụp đúng khi hai SQLite đang bị ghi liên tục, tự dọn bản cũ, dừng đúng khi thiếu file, đĩa đầy hoặc database hỏng.
- **Chưa kiểm tra:** file Nginx thật trên VPS (đặc biệt cách chia `/assets` giữa hai ứng dụng), cron thật.
- **Còn lại:**
  1. Thầy merge PR, rồi Đợt 2 trên VPS: Nginx → `.env` → sao lưu → dọn release cũ → deploy → chuyển SQLite.
  2. PR #8 chưa đóng: sáng 31/12 có phiên khác vừa cập nhật để merge vào `vps-live`. v2 đã có video này; đóng sau khi deploy v2.
  3. `claude/busy-noether-areakm` (31/12) đang sửa nội dung Học cùng AI, chưa có PR. Xem nhánh đó trước khi làm bài AI 02–14.
  4. Đợt 3: mục B1, B2, B5, C9, C10 trong `docs/BACKLOG.md`.

## 02/01/2027 — Rà nhánh bảo mật, vá lỗ hổng thư viện (nhánh `claude/focused-mayer-lredf8`)

- **Thầy yêu cầu:** rà lại nhánh bảo mật và lỗi thư viện trên `main`; nếu cần thì sửa trên nhánh riêng và kiểm thử. **Không mở PR, không merge, không deploy, không đổi mật khẩu, không cấp quyền.**
- **Nhánh bảo mật `claude/vigilant-newton-psr9vt`:** đã nằm trọn trong `main` (0 commit chưa gộp, qua lần gộp `9febc59`). Không cần làm gì thêm, có thể xóa nhánh khi thầy muốn.
- **Lỗ hổng trên `main` (`d41ed1b`) trước khi sửa:** 13 (2 critical, 8 high, 3 moderate). Prod: zod, nodemailer, chuỗi prisma (effect, deepmerge-ts), express/qs. Dev: vitest/tinypool (critical), jsdom/parse5.
- **Đã sửa (commit trên nhánh, đã push, CHƯA vào `main`):**
  - zod 3 → 4: đổi `errorMap`/`required_error`/`invalid_type_error` thành `error`; `http.ts` đọc `issue.errors` của union.
  - **Lỗi hành vi zod 4 đã chặn:** `.partial()` vẫn điền `.default()`, nên PATCH sẽ mở lại lớp đã đóng (`open: true`), đưa lớp lưu trữ về `active`, xóa trắng ghi chú/lịch. Thêm `src/lib/zodPatch.ts` (`patchOf`) cho 4 route PATCH, kèm test.
  - nodemailer 7 → 11 (cần Node ≥ 20; địa chỉ `"Tên" <mail>` và danh sách nhiều người nhận đã thử chạy đúng).
  - express 4.22.3 (vá qs); vitest 5 + jsdom 31 (chỉ dev).
  - `overrides` và `pnpm.overrides` cho `effect ^3.22.6`, `deepmerge-ts ^8.0.2` (chỉ CLI prisma dùng), vẫn giữ prisma 6.
  - CI: `npm audit --audit-level=high` chặn thật, tính cả thư viện dev.
- **Kiểm tra:** `npm ci` sạch; lint:strict 0 lỗi, lint 0 lỗi; vitest 46 file, 423 test đạt; build đạt; check-content chạy; `npm audit` và `pnpm audit` đều 0; chạy thử `dist/server.cjs`: `/`, `/hoc-cung-ai`, `/api/health` trả 200, form lead đúng/sai trả đúng thông báo tiếng Việt; gitleaks không thấy secret.
- **Lưu ý:** vitest 5 cần Node ≥ 22.12 để chạy test (máy thầy và CI). VPS chỉ build nên vẫn chạy được với Node ≥ 22.5, nhưng npm sẽ in cảnh báo engine.
- **Còn lại (chờ thầy):** duyệt, mở PR/merge nhánh này; đổi mật khẩu root VPS và chuyển repo sang private (việc của thầy); deploy.

## 28/12/2026 — Gộp PR #5, PR #10, PR #4 vào `main`

- **Thầy yêu cầu:** merge cả PR #4, theo thứ tự PR #5 → PR #10 → PR #4. **Chưa deploy.**
- **Xung đột đã gỡ (nhánh PR #4):** `public/llms.txt` và `AiLibraryPage.tsx`, giữ phần của PR #4 vì chứa đủ cả hai bên. Sửa "18 bài" thành "22 bài" trong `llms.txt`.
- **Kiểm tra sau từng bước gộp:** lint, lint:strict, test, build đều đạt; bản cuối 368/368 test. Chạy thử máy chủ production: 11 đường dẫn chính trả 200.
- **Còn lại:** thầy quyết định các phần chỉ có trên `vps-live` (tự mở lớp và giữ chỗ, chứng nhận PDF, trang Hướng nghiệp), rồi deploy theo `DEPLOYMENT_GUIDE.md`.

## 28/12/2026 — Sửa script deploy và runbook

- **Thầy yêu cầu:** đồng ý sửa `deploy_vps.js`, `deploy-server.sh` và runbook trong nhánh PR #4. Chưa merge, chưa deploy.
- **Lỗi đã sửa:**
  - Sai thư mục trên VPS, bỏ qua `VPS_DEPLOY_BRANCH`, dùng `ssh2` nhưng `package.json` không khai báo. Nay dùng lệnh `ssh` của hệ điều hành.
  - `git pull --ff-only` từ `vps-live` sang `main` luôn hỏng vì hai nhánh đã tách.
  - `vps-live` lưu `data/*.json` trong git, `main` thì không: chuyển nhánh xóa dữ liệu, quay lại thì ghi đè dữ liệu mới.
  - Chép đè `academy.sqlite` khi máy chủ còn mở file.
- **Cách làm mới:** xem "Triển khai từ máy của thầy" trong `DEPLOYMENT_GUIDE.md`. Runbook duy nhất nằm ở file đó.
- **Kiểm tra:** VPS giả lập với hai nhánh thật, `ssh` và `pm2` giả: 12 tình huống (dữ liệu chưa sửa, đã sửa, quay về `vps-live`, deploy lại, file mã sửa tay, thiếu `.env`, build hỏng, web không sống, git lỗi giữa chừng, `DATA_DIR` ngoài...), dữ liệu đều giữ nguyên. Thêm một lượt chạy thật npm install, build và máy chủ trên dữ liệu giả: `vps-live` → `main` → chuyển SQLite → quay lại `vps-live`; học viên cũ đăng nhập được ở cả hai bản.
- **Chưa kiểm tra:** VPS thật, PM2 thật, `ssh` từ Windows.
- **Còn lại:** thầy merge và deploy theo runbook.

## 26/12/2026 — Thầy tự merge PR #4 và deploy

- Thầy trả lời "Tôi sẽ merge và deploy". Phiên này không merge, không deploy, không có quyền vào VPS.
- Lúc ghi: PR #4 đang mở, trạng thái `clean`. Nhánh `claude/keen-sagan-8yqthf` đã khớp với remote ở commit `d7db62a`.
- (Đã thay bằng `DEPLOYMENT_GUIDE.md`, xem mục 28/12/2026.) Kế hoạch lúc đó, theo "Runbook deploy" mục 25/12/2026: sao lưu → merge → sửa `.env` → `VPS_DEPLOY_BRANCH=main node deploy_vps.js` → chạy thử script chuyển dữ liệu rồi `--apply` → kiểm tra.
- **Phiên sau:** hỏi thầy kết quả deploy, gồm số liệu lần chạy thử script, học viên cũ có đăng nhập được không, và dòng `[EMAIL]` trong `pm2 logs`.
  - Nếu deploy xong: nhánh mặc định là `main`. PR #8 và nhánh `vps-live` chỉ giữ để quay lại bản cũ.
  - Nếu PR #4 đã merge: làm tiếp trên nhánh mới tách từ `main`.

## 25/12/2026 — Chuyển phần chỉ có trên bản live (vps-live) sang v2 + script chuyển dữ liệu SQLite ("Chuyển trước rồi deploy")

Nhánh `claude/keen-sagan-8yqthf` (PR #4). Đã commit và push. **Chưa merge, chưa deploy.** Phiên này không có quyền vào VPS.

**Đã chuyển sang v2**
- PR #8 (video giới thiệu): `public/assets/videos/gioi-thieu-khoa-hoc.mp4` (2,3 MB) và poster. `src/content/introVideo.ts`, `src/components/home/IntroVideoSection.tsx`, đặt ngay sau Hero. Khi video đang phát, nút Zalo nổi ẩn đi (`data-video-playing` trên `<html>`).
- `afb1918` + PR #7 (trang khóa game 2D và case study, kèm 6 demo động):
  - Trang `/khoa-hoc/lap-trinh-game-2d`: SSR, JSON-LD Course + FAQPage + breadcrumb, có trong sitemap.
  - Trang `/case-study/worse-and-worse`: `published: false` nên trả noindex và không vào sitemap. Muốn hiện thì đổi `published` trong `src/content/case-studies/worse-and-worse.ts` và `CASE_STUDY_META.path` trong `src/components/learn/meta.ts`.
  - Mã ở `src/components/course/**`, `src/components/case-study/**`, `src/content/game-course.ts`. Dùng màu v2, không mang bảng màu xanh lá của bản live.
- PR #9 (email):
  - Email chỉ gửi khi có đủ cả 3 biến `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `NOTIFICATION_RECEIVER_EMAIL`; không tự đoán địa chỉ nhận.
  - Thêm timeout cho SMTP.
  - Khi khởi động, log in dòng `[EMAIL]` và `[TELEGRAM]` báo bật/tắt. Chỉ in tên biến, không in giá trị.
  - Phần tách đăng nhập học viên/quản trị: v2 đã tách sẵn (`/hoc-vien`, `/quan-tri`) và client không chứa mật khẩu mẫu, nên không phải làm thêm.
- Link cũ trả 301 (`src/lib/legacyRedirects.ts`, gắn trong `server/seo.ts`):
  - `/admin`→`/quan-tri`, `/lms`→`/hoc-vien`, `/kham-pha?try=x`→`/hoc-thu/x`, `/luyen-thi`→lộ trình HSG.
  - `/lop-dang-mo`, `/faq`, `/about` → mục tương ứng trên trang chủ.
  - `/test-dau-vao`→`/?test=trang_cu`.
  - `/courses`, `/roadmap`, `/huong-nghiep`, `/khoa-hoc` → `/lo-trinh`.
- Sửa lỗi tiềm ẩn: bundle server (cjs) có `import.meta.env` rỗng. Đã đổi thành `import.meta.env?.…` trong `CaseStudyPage`, `PendingValue`, `analytics`, để SSR không văng lỗi.

**Script chuyển dữ liệu** `scripts/migrate-codex-sqlite.ts`, logic ở `server/migrate/codexToV2.ts`
- Đọc `data/academy.sqlite` ở chế độ chỉ đọc.
- Mặc định chỉ chạy thử, in báo cáo. Thêm `--apply` mới ghi; trước khi ghi tự sao lưu JSON cũ vào `data/backup-truoc-chuyen-du-lieu-*`.
- Chạy lại nhiều lần không bị nhân đôi.
- Cách chuyển từng bảng:
  - `students` → `users.json`, **giữ nguyên mật khẩu cũ**: mã scrypt của bản live được đổi sang định dạng `scrypt$16384$8$1$…` của v2. Email đã có trong `users.json` (ví dụ admin) thì giữ tài khoản v2.
  - `requests` → `leads.json`. Ghi chú thêm lớp và trạng thái chỗ; `seat=ENROLLED` thành `CONVERTED`.
  - Lớp có học viên hoặc có bài tập → `lms/classes.json`. `tasks` → `assignments`. `answers` → `submissions` (có nhận xét thì tính là đã chấm, điểm để trống).
- Điểm danh, nhận xét, bài đã học, lớp chỉ là lịch mở → `data/migration/codex-extra.json` để tra cứu. Giấy chứng nhận PDF trong SQLite không chuyển (file SQLite vẫn giữ).
- Nếu VPS đặt `DATABASE_URL`, đăng ký mới đọc từ PostgreSQL; script sẽ cảnh báo.
- Test: `server/lms/__tests__/migrate.test.ts` tạo DB đúng cấu trúc bản live. Kiểm tra được: học viên đăng nhập v2 bằng mật khẩu cũ, thấy lớp và bài đã chấm; admin thấy đăng ký cũ; chạy lại không thêm gì. Đã chạy thử và `--apply` thật bằng dòng lệnh trên DB giả.

**Kiểm tra**
- lint 0, lint:strict 0.
- Vitest 37 file, 363/363.
- check-content OK.
- build 2200 modules. Còn 4 cảnh báo `import.meta` ở bundle cjs, đã xử lý an toàn.
- Chạy bản production trên máy: `/`, trang game 2D, case study trả 200. `/admin`, `/kham-pha?try=python`, `/luyen-thi` trả 301 đúng đích. File video trả 200. Log khởi động có dòng `[EMAIL]`/`[TELEGRAM]`.
- Playwright trên iPhone 13 và 1280px: 1 thẻ h1, không tràn ngang, không lỗi console.

**Runbook deploy cũ — ĐỪNG DÙNG.** Thay bằng mục "Nâng cấp lên bản có LMS" trong `DEPLOYMENT_GUIDE.md` (xem mục 28/12/2026).
1. Trên VPS, sao lưu:
   ```bash
   cd /var/www/TA-TECH-ACADEMY
   tar czf ~/backup-$(date +%F).tgz data .env
   ```
2. Merge PR #4 vào `main` trên GitHub.
3. Sửa `.env` trên VPS:
   - `JWT_SECRET` (≥32 ký tự), `AUTH_SALT` (≥16 ký tự, **đặt một lần, không đổi về sau**), `ADMIN_PASSWORD`.
   - Đủ 3 biến email nếu muốn nhận mail. Tùy chọn: `GEMINI_API_KEY`, Telegram.
4. Trên máy thầy: `VPS_DEPLOY_BRANCH=main node deploy_vps.js` (PowerShell: `$env:VPS_DEPLOY_BRANCH="main"; node deploy_vps.js`).
5. Trên VPS, chuyển dữ liệu:
   ```bash
   pm2 stop tuananhtinhoc-academy
   npx tsx scripts/migrate-codex-sqlite.ts
   ```
   Xem số liệu chạy thử. Đúng thì chạy `npx tsx scripts/migrate-codex-sqlite.ts --apply`, rồi `pm2 start tuananhtinhoc-academy`.
6. Kiểm tra:
   - `pm2 logs tuananhtinhoc-academy --lines 30` có dòng `[EMAIL]`.
   - Đăng nhập `/quan-tri`. Nếu không vào được: `npx tsx scripts/reset-admin-password.ts`.
   - Một học viên cũ đăng nhập `/hoc-vien` bằng mật khẩu cũ.
7. Nếu lỗi, quay lại bản cũ: `VPS_DEPLOY_BRANCH=vps-live node deploy_vps.js` và giải nén bản sao lưu ở bước 1. Giữ nhánh `vps-live` để có đường lui.

**Còn lại**
- Thầy quyết định có gắn link trang game 2D vào lộ trình `lam-game-godot` hoặc trang chủ không.
- Thầy quyết định khi nào công bố case study.
- PR #8 (base `vps-live`) có thể đóng sau khi deploy v2 thành công.

## 25/12/2026 — Tài liệu HP2 Lập trình THCS (Scratch, buổi 11–20)

- **Thầy yêu cầu:** "Đưa HP2 vào PR 4". Không merge, không deploy.
- **Đã làm:** thêm 6 bài `content/tai-lieu/hp2-*.md`: tọa độ và hướng (buổi 11–12), trang phục và sự kiện (13–14), Bút vẽ (15), phát tin (16), va chạm, điểm, đồng hồ (17–18), kế hoạch và sản phẩm (19–20). Khai báo trong `src/content/learn/docs/programming.ts`, gắn `docSlugs` ở `src/content/learn/tracks/programming-thcs.ts`. Khóa THCS có tài liệu cho 24/72 buổi.
- **Kiểm tra nội dung:** nhãn khối đối chiếu với `scratch-l10n`; kịch bản chính chạy trên `scratch-vm` (công cụ ở máy tạm, không vào repo). Va chạm chỉ mô phỏng.
- **Kiểm tra mã:** lint 0, lint:strict 0, Vitest 33 tệp 341/341, check-content OK, build OK. Đã mở 6 trang ở 375 px và 1280 px: trang không tràn ngang.
- **Còn lại:** thầy chơi thử "Gà nhặt thóc" trên Scratch thật; thêm ảnh khối lệnh; chốt số buổi HP2 (website ghi 12, v2 ghi 10); soạn HP3–HP7.
- **Trước khi deploy:** `vps-live` có 10 commit không nằm trong PR #4 (trang `/khoa-hoc/lap-trinh-game-2d`, `/kham-pha`, PR #9 về đăng nhập và email); cần quyết định phần nào chuyển sang. Xem thêm mục A trong `docs/BACKLOG.md`.

## 25/12/2026 — Tổng kết trước khi quyết định deploy v2 lên VPS (chỉ kiểm tra, không đổi code)

- **Thầy hỏi:** việc chuyển tính năng đã xong chưa; cần bản tóm tắt để quyết định giao phiên khác deploy toàn bộ lên VPS.
- **Đã xong:**
  - Chuyển tính năng Codex sang v2: đợt 1–7, tất cả nằm trong PR #4.
  - PR #4 (`claude/keen-sagan-8yqthf` → `main`): head `e5b8f01`, `mergeable_state: clean`, 46 commit, 232 tệp. Đã chứa PR #5 và PR #6.
- **Phát hiện quan trọng cho việc deploy:**
  - VPS không chạy `main`. `deploy_vps.js` trên `vps-live` mặc định deploy nhánh **`vps-live`**.
  - `vps-live` là kiến trúc Codex cũ (`server/academy.ts`, SQLite `academy.sqlite` với các bảng students, classes, enrollments, tasks, answers, lesson_progress, requests). Nhánh này hiện ở `7421347`, có PR #7 (animation game 2D) và PR #9 (tách đăng nhập, email báo đăng ký, merge 25/12).
  - PR #8 (video giới thiệu, nhắm `vps-live`) còn mở.
  - v2 lưu dữ liệu bằng file JSON trong `DATA_DIR`, khác hoàn toàn SQLite của bản live. Chuyển sang v2 thì học viên, lớp, bài nộp và đăng ký trong `academy.sqlite` **không tự sang**.
  - v2 chưa có:
    - Minh họa tương tác game 2D (`Game2dActivity`, PR #7). v2 chỉ có lộ trình `lam-game-godot`.
    - Video giới thiệu (PR #8).
    - Phần thay đổi của PR #9 (cần đối chiếu: v2 đã có `/hoc-vien` và `/quan-tri` riêng, và báo qua Telegram/Gmail).
- **Đề xuất trước khi deploy:**
  1. Sao lưu `academy.sqlite` và `.env` trên VPS.
  2. Quyết định chuyển hay bỏ dữ liệu học viên/lớp cũ.
  3. Chuyển PR #7 và PR #8 sang v2 (hoặc chấp nhận tạm mất).
  4. Merge PR #4 vào main.
  5. Đặt `.env` cho v2 (`JWT_SECRET`, `AUTH_SALT`, `ADMIN_PASSWORD`, `DATA_DIR`…).
  6. Deploy với `VPS_DEPLOY_BRANCH=main`. Giữ `vps-live` để quay lại nếu lỗi.

## 25/12/2026 — Quyết định: không chuyển Ollama

- **Thầy quyết:** "Không cần Ollama". Bỏ hẳn trợ lý chạy tại máy (Ollama, `scripts/start-local-ai.ps1`, `server/local-advisor.ts`) và chuỗi Gemini → Groq → Ollama của bản Codex. Không dựng lại.
- Tư vấn AI giữ nguyên: `/api/ai/chat` dùng Gemini, che SĐT/email trước khi gửi, có câu trả lời dự phòng khi Gemini lỗi.
- **Khung chat AI trên web (thầy quyết 25/12):** "Để như hiện tại". Không thêm giao diện chat; `/api/ai/chat` vẫn giữ ở server.
- **Còn chờ thầy:** thời gian giữ file thống kê học thử.
- Việc chuyển tính năng từ bản Codex sang v2 coi như xong (đợt 1–7).

## 25/12/2026 — Đợt 7: game Phi thuyền, thống kê học thử, che liên hệ trước khi gửi AI

- **Thầy yêu cầu:** "Làm đợt 7". Làm trên `claude/keen-sagan-8yqthf` (nhánh PR #4). Không merge main, không deploy.
- **Trước khi làm:** kéo commit `f4a6de9` (5 tài liệu HP1, do phiên khác đẩy lên). Không trùng việc.
- **Đã làm:**
  1. **Game Phi thuyền né thiên thạch:** bài học thử thứ 13, `/hoc-thu/phithuyen`.
     - Loại bài mới `lane-game`: dữ liệu ở `src/content/practice/lessons.ts`; reducer thuần `laneGameReducer` ở `src/lib/practiceLogic.ts`; giao diện ở `src/components/practice/GamePlayers.tsx`.
     - Chơi: 3 làn, đổi làn bằng nút hoặc phím ← →. Né 3 thiên thạch được 300 điểm. Sau đó có bảng ghép hành động trong game với khối lệnh Scratch, và 1 câu hỏi (khối "liên tục"); trả lời đúng thì hoàn thành.
     - Bật "giảm chuyển động" thì không có hiệu ứng bay. Bài đứng đầu cụm Lập trình (`phithuyen → scratch → python → vnoj`).
     - Bỏ phần "chẩn đoán 3 câu xếp lớp" của Codex, vì v2 đã có test đầu vào.
  2. **Thống kê học thử ẩn danh:**
     - Client `src/lib/trialAnalytics.ts`: mã phiên ngẫu nhiên chỉ lưu trong tab (sessionStorage). Mỗi bước của mỗi bài gửi 1 lần. Không gửi nếu trình duyệt bật Do Not Track.
     - Các bước ghi: `open` (mở bài), `run` (lần chạm/phím đầu tiên trong bài), `complete`, `view_track` (bấm xem lộ trình), `lead` (bấm "Nhờ thầy tư vấn").
     - Server `POST /api/analytics/trial-event`:
       - Kiểm tra dữ liệu bằng zod (`src/lib/trialStats.ts`); chỉ nhận id bài có thật; giới hạn 120 lượt/10 phút/IP.
       - Ghi nối vào `DATA_DIR/trial-events.jsonl` (`server/trialEvents.ts`). File quá 20 MB thì ngừng ghi. Đã thêm `data/*.jsonl` vào `.gitignore`.
     - `GET /api/lms/trial-stats?days=7|30|90|all`: chỉ ADMIN/TEACHER; trả phễu tổng và bảng theo từng bài, đếm số phiên khác nhau.
     - Khu thầy `/quan-tri`, tab "Học thử" (`src/components/lms/staff/TrialStats.tsx`).
  3. **Trợ lý tại máy:** chỉ chuyển phần che SĐT/email (`server/maskContacts.ts`), áp vào `/api/ai/chat` trước khi gửi Gemini.
     - Lưu ý: client v2 hiện không gọi `/api/ai/chat`.
     - Phần Ollama (tải mô hình Qwen 1,5B về máy Windows, cổng 8317) và chuỗi Gemini → Groq → Ollama **chưa chuyển**, chờ thầy quyết.
  4. Sửa chữ cũ sau khi gộp PR #6: trang thư viện AI ghi "lộ trình 12 bài", nay lấy theo `AI_LESSONS.length` (18). `llms.txt` ghi 13 bài học thử.
- **Kiểm tra:**
  - lint 0, lint:strict 0, Vitest 33 tệp 341/341 (thêm test reducer, thống kê, API, game, che liên hệ), check-content OK, build 2.161 module.
  - Playwright với server production:
    - iPhone 13: chơi va chạm rồi chơi lại, né đủ 3 lượt, trả lời câu Scratch, hoàn thành. File jsonl có đúng 4 dòng `open/run/complete/view_track`, cùng một mã phiên.
    - Tab "Học thử" của thầy xem ở 1280 px và trên iPhone: hiển thị đúng. Không lỗi console.
    - Mã phiên sai thì 400 kèm `error`.
- **Chờ thầy quyết:**
  - Có cần trợ lý chạy tại máy (Ollama) không. VPS cần thêm khoảng 2 GB RAM; hoặc chỉ chạy trên máy thầy.
  - Có muốn bật lại khung chat AI trên web không (endpoint còn, giao diện v2 chưa dùng).
  - Thời gian giữ file thống kê (hiện giữ mãi, tối đa 20 MB).
- **Còn lại:** việc phía thầy (đổi mật khẩu VPS, đặt AUTH_SALT, ACADEMY_SSH_TARGET, merge PR #4, deploy).

## Kiểm tra trước khi bàn giao

Chạy từ thư mục gốc dự án. Các bài kiểm thử tích hợp dùng `dist/server.cjs`, vì vậy hãy build trước khi chạy test.

```powershell
npm run lint
npm run build
npm run test
git diff --check
git status -sb
```

Nếu kiểm thử báo `EACCES 127.0.0.1`, kiểm tra quyền kết nối máy chủ cục bộ của môi trường. Chạy lại khi có quyền và ghi đúng kết quả. Không dùng lỗi kết nối để kết luận chức năng đã đạt hay bị hỏng.

## Mẫu ghi cho mỗi yêu cầu

Thêm mục mới ngay trước mục gần nhất. Dùng ngày giờ Việt Nam. Cập nhật mục đang làm khi có kết quả mới. Không chép nguyên cuộc trò chuyện hoặc đầu ra chứa dữ liệu riêng tư.

```markdown
## DD/MM/YYYY — Tên công việc
- Yêu cầu và phạm vi được duyệt.
- Trạng thái hiện tại, việc đã làm, quyết định chính và tệp liên quan.
- Kiểm tra đã chạy, kết quả và phần chưa xác minh.
- Nhánh, commit đã biết, tình trạng GitHub và triển khai nếu có.
- Việc tiếp theo, cách thực hiện, vướng mắc hoặc quyết định cần người dùng.
```
