# Nhật ký bàn giao TA Tech Academy

Đọc mục mới nhất trước khi làm việc. Đối chiếu với [AGENTS.md](AGENTS.md), yêu cầu mới nhất của người dùng và kết quả các lệnh sau.

```powershell
git status -sb
git branch -vv
git log -4 --oneline --decorate
```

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

## 24/12/2026 — Tài liệu HP1 Lập trình THCS (buổi 1–10)

- **Thầy yêu cầu:** "Đưa HP1 vào PR 4". Không merge, không deploy.
- **Đã làm:**
  - Thêm 5 bài `content/tai-lieu/hp1-*.md`: phân tích và sơ đồ khối (buổi 1–2), biến và biểu thức (3–4), rẽ nhánh (5–6), vòng lặp và giả mã (7–9), trò đoán số (10).
  - Khai báo trong `src/content/learn/docs/programming.ts` (nhóm `scratch-game-stem`), gắn `docSlugs` cho buổi 1–10 ở `src/content/learn/tracks/programming-thcs.ts`.
  - `src/index.css`: tắt ghép ký tự trong code của trang tài liệu (`>=` trước đó hiện thành ≥). Áp dụng cho mọi tài liệu.
- **Quyết định:** soạn theo 10 buổi HP1 của lộ trình v2. Bài tập khác bài về nhà để không lộ đáp án; bài đoán số chỉ gợi ý với dãy 1–7.
- **Kiểm tra:** lint 0, lint:strict 0, Vitest 328/328, check-content OK, check_docs 0 lỗi (5 bài không có khối code chạy), build OK. Đã mở cả 5 trang ở 375 px và 1280 px: không tràn ngang.
- **Còn lại:** thầy chạy thử trên Flowgorithm thật; thay sơ đồ ký tự bằng ảnh chụp; chốt số buổi HP1 (website đang chạy ghi 8, v2 ghi 10); soạn HP2.

## 24/12/2026 — Gộp main mới (PR #6) vào nhánh PR #4 để hết xung đột

- **Lý do:** sau khi push đợt 6, PR #4 báo `dirty` vì main vừa merge PR #6 (`ce0d87b`, "Học cùng AI: thêm 6 bài, 7 bài tập và thư viện 5 Phút AI"). PR #6 mở rộng mục `#hoc-cung-ai` trên trang chủ từ 12 lên 18 bài, thêm `LibraryList` và `content/ai-lo-trinh-nhap/A7-thu-vien-5-phut-ai.md`.
- **Đã làm:**
  - Merge `origin/main` vào `claude/keen-sagan-8yqthf`. 12 tệp tự gộp được; chỉ `public/llms.txt` xung đột.
  - Cách giải: giữ cả dòng `/hoc-cung-ai` (48 bài) của v2 lẫn dòng `#hoc-cung-ai` (18 bài) của PR #6, thêm dòng `/hoc-thu`.
- **Kiểm tra bản gộp:**
  - lint 0, lint:strict 0, Vitest 29 tệp 328/328 (thêm 3 test của PR #6), check-content OK, build 2.152 module.
  - Playwright trên iPhone 13: trang chủ có mục 18 bài và "5 Phút AI", `/hoc-thu` có khối chia sẻ, `/?test=qr` mở bài test, không có lỗi console.
- **Cần thầy để ý:** site đang có hai thứ cùng tên "Học cùng AI":
  - mục trên trang chủ (`#hoc-cung-ai`, 18 bài, từ main);
  - trang riêng `/hoc-cung-ai` (48 bài, từ v2).
  Nên đặt tên khác nhau hoặc gộp lại. Chưa sửa, chờ thầy quyết.

## 24/12/2026 — Gộp đợt 6 vào nhánh PR #4

- **Thầy yêu cầu:** "Gộp vào PR 4".
- **Đã làm:**
  - Fast-forward `claude/keen-sagan-8yqthf` từ `e664138` lên `45b20cb` (nhánh `claude/dot-6-chia-se-ket-qua`): không có commit merge, không xung đột.
  - Push `claude/keen-sagan-8yqthf`. PR #4 nay chứa đợt 3–6.
- **Kiểm tra lại trên nhánh PR #4:** lint 0, lint:strict 0, Vitest 29 tệp 325/325, check-content OK, build 2.150 module.
- **Chưa làm:** merge PR #4 vào main (thầy tự merge), deploy VPS.
- **Nhánh `claude/dot-6-chia-se-ket-qua`:** đã nằm trọn trong PR #4, có thể xóa trên GitHub khi thầy muốn.
- **Còn lại:** đợt 7 (game `phithuyen`, thống kê học thử, trợ lý tại máy).

## 24/12/2026 — Đợt 6: ảnh kết quả PNG có mã QR và giấy chứng nhận (đã push nhánh riêng, chưa merge)

- **Quyết định của thầy (24/12):** "Giữ mặc định và push". Giữ nguyên cả 6 điểm:
  1. Tên "Giấy chứng nhận", có ghi chú bài tự chấm, không có chữ ký.
  2. Tên học sinh không bắt buộc; để trống thì in "Học viên TA Tech Academy".
  3. Có số Zalo trên ảnh.
  4. QR của ảnh bài test mở `/?test=qr`.
  5. Tệp tải về giữ không dấu.
  6. Chỉ push nhánh `claude/dot-6-chia-se-ket-qua`. **Chưa merge** vào `claude/keen-sagan-8yqthf` (PR #4) hay main, chưa deploy.
- Đoạn dưới viết lúc chưa push; trạng thái hiện tại là đã push nhánh riêng như trên.

- **Yêu cầu của thầy:** làm và kiểm thử trên nhánh riêng; giữ nguyên tiếng Việt không dấu trong các tệp tải về; không merge, không push vào nhánh triển khai, không deploy trong lúc đang đối chiếu GitHub; **chưa push nhánh nào**.
- **Nhánh:** `claude/dot-6-chia-se-ket-qua`, tạo tại máy từ `claude/keen-sagan-8yqthf` (`e664138`). Chỉ có commit tại máy, chưa có trên GitHub. Nếu phiên sau không thấy nhánh này thì container cũ đã bị thu hồi và phải làm lại theo mục này.
- **Đã làm:**
  - `src/lib/qrMatrix.ts`:
    - Chép bộ tạo QR từ Codex `38c3669:src/utils/qrMatrix.ts`: chuẩn ISO 18004, byte mode, mức L, phiên bản 1–6, tối đa 134 byte.
    - Đã đọc thử bằng jsQR 1.4.0 (chỉ cài trong scratchpad, không vào `package.json`): giải đúng 175/175 chuỗi có độ dài 1–134 byte, kể cả tiếng Việt có dấu.
  - `src/lib/shareCard.ts` (logic thuần):
    - `sanitizeName`: chuẩn hóa NFC, bỏ ký tự điều khiển và vô hình, tối đa 40 ký tự.
    - `shareUrl`: chỉ cho link trong site; đường dẫn lạ, bắt đầu bằng `//` hoặc quá 134 byte thì về trang chủ.
    - `imageFilename`: tên tệp không dấu.
    - `formatIssueDate`: ngày theo giờ Việt Nam.
    - `wrapLines`: ngắt dòng, thêm "…" khi tràn.
  - `src/lib/shareCardCanvas.ts`:
    - Vẽ PNG: thẻ 1200×630 (tỉ lệ ảnh xem trước của Zalo/Facebook) và giấy chứng nhận 1600×1131 (A4 ngang).
    - Màu giao diện sáng của v2; font Fraunces và Be Vietnam Pro, chờ font tải tối đa 2 giây.
    - Tách thành tệp JS riêng 8,4 KB, chỉ nạp khi bấm tạo ảnh.
  - `src/components/share/ShareResult.tsx`:
    - Ô tên (không bắt buộc, chỉ dùng để vẽ trên máy, không gửi đi).
    - Nút "Tải ảnh PNG"; nút "Gửi ảnh qua Zalo, Facebook…" chỉ hiện khi máy hỗ trợ `navigator.canShare({files})`; nút "Chép link mời bạn" (chép không được thì hiện link để chép tay).
    - Có ảnh xem trước. Chữ giao diện nằm ở `src/content/share.ts`.
  - Gắn vào 3 chỗ:
    - (1) Khối hoàn thành của 12 bài `/hoc-thu`: thẻ kết quả, QR mở lại bài đó. Nếu vừa xong trọn cụm thì có link "nhận giấy chứng nhận".
    - (2) Trang `/hoc-thu`: giấy chứng nhận cho từng cụm đã xong trọn (cấp theo tiến độ lưu trên trình duyệt).
    - (3) Kết quả test đầu vào: thẻ ghi cấp độ, số thử thách đúng, gợi ý khóa; QR mở `/?test=qr`.
  - `HomePage`: link `/?test=<nguồn>` tự mở bài test (nguồn analytics `link_qr`), sau đó xóa tham số khỏi thanh địa chỉ.
  - `src/lib/download.ts` thêm `downloadBlob`.
  - Test:
    - `src/lib/__tests__/share-card.test.ts` (9 test).
    - `src/components/__tests__/ShareResult.test.tsx` (7 test, bộ vẽ canvas được thay bằng bản giả).
- **Không đổi:** nội dung tệp `.txt`/`.csv` tải về vẫn là tiếng Việt không dấu, chờ thầy quyết.
- **Kiểm tra:**
  - lint 0, lint:strict 0, Vitest 29 tệp 325/325, check-content OK, build 2.150 module.
  - Playwright với server production trên iPhone 13: tạo 3 ảnh thật và đọc QR trên chính ảnh bằng jsQR.
    - `ta-tech-ket-qua-python.png` 1200×630 → `/hoc-thu/python`.
    - `ta-tech-chung-nhan-cum-hsg.png` 1600×1131 → `/hoc-thu`.
    - `ta-tech-ket-qua-test-primary.png` → `/?test=qr`.
  - `/?test=qr` mở bài test và xóa tham số. Không có lỗi console.
- **Chờ thầy quyết:** xem phần "Điểm cần thầy quyết" trong tin nhắn đợt 6: tên gọi "Giấy chứng nhận", tên học sinh trên ảnh, số Zalo trên ảnh, link QR, chữ có dấu trong tệp tải về, lúc push/merge.
- **Còn lại:** đợt 7 (game `phithuyen`, thống kê học thử, trợ lý tại máy). Push nhánh này khi thầy cho phép.

## 24/12/2026 — Đợt 5: MOS Excel + 6 bài trắc nghiệm thực hành, `/hoc-thu` đủ 12/12 bài

- **Đã làm (commit và push lên `claude/keen-sagan-8yqthf`):**
  - `src/components/practice/MosPlayers.tsx`, chuyển từ Codex `InteractiveLessonPlayer.tsx` dòng 742–1140:
    - `MosExcelPlayer` (`excel`):
      - Tải CSV đầu vào và sản phẩm mẫu `.xls` (SpreadsheetML, có `=SUM`).
      - Bảng dữ liệu, biểu đồ cột minh họa vẽ từ `sampleRows` (sắp giảm dần, màu theo token).
      - 3 tiêu chí tự kiểm; ô tổng và ô chọn khoản đứng đầu. Chưa đạt thì nói rõ phần nào còn thiếu.
    - `PracticeQuizPlayer` (`word`, `powerpoint`, `spark`, `gs6`, `scratch`, `dulieu`): các bước làm, tải tệp, bảng số liệu, tiêu chí tự kiểm, câu hỏi kèm phản hồi, link ngoài (`target=_blank`, `rel="noopener noreferrer"`).
  - `src/lib/download.ts`: tải tệp bằng Blob thay cho `data:` URI của Codex, chạy ổn hơn trên iOS và không vướng CSP.
  - `src/lib/practiceLogic.ts` thêm:
    - `parseMoney`: nhận "55.000", "55,000", "55000 đ", "55000 VND".
    - `evaluateExcel`, `countCorrect`, `quizComplete`.
    - `stableShuffle`: xáo phương án theo hàm băm FNV cố định. Dữ liệu gốc có 9/12 câu đặt đáp án đúng ở đầu; thứ tự cố định nên HTML server và trình duyệt khớp nhau.
  - Dữ liệu:
    - Thêm `sampleExcelNote`: nhắc Excel có thể hỏi về định dạng khi mở tệp `.xls` dạng XML.
    - Bài `dulieu` trước không thuộc cụm nào nên không hiện trên trang danh sách (lỗi có từ Codex). Đã thêm vào cụm MOS, đổi tên cụm thành "MOS, IC3 & Dữ liệu".
  - Ô tổng của Excel dùng placeholder "Ví dụ: 12000". Bản Codex ghi "55000", tức để lộ đáp án ngay trong ô.
  - `PLAYABLE_KINDS` đủ 6 loại bài.
  - Test:
    - 6 test logic và dữ liệu, trong đó có test bảo đảm mọi bài đều nằm trong 1 cụm.
    - 3 test giao diện (Excel, dữ liệu, Word).
    - Test SSR với 12 bài.
- **Kiểm tra:**
  - lint 0, lint:strict 0, Vitest 27 tệp 309/309, check-content OK, build 2.145 module.
  - Playwright với server production, chạy trên iPhone 13 (nền sáng và tối) và desktop 1366:
    - Tải được 2 tệp Excel: CSV 5 dòng, `.xls` có `=SUM`.
    - Làm xong 7 bài, lưu đủ 7 bài.
    - Trang danh sách hiện 7/12 bài đã hoàn thành.
    - Không tràn ngang, không lỗi console.
  - Chạy lại 3 bài HSG vẫn đúng.
- **Tồn đọng nhỏ:** nội dung tệp tải về (`.txt` của Word, `.csv`) vẫn là tiếng Việt không dấu như bản Codex. Có thể đổi sang có dấu (đã có BOM UTF-8), nhưng cần thầy duyệt nội dung.
- **Còn lại:**

  | Đợt | Việc | Trạng thái |
  |---|---|---|
  | 3–5 | 12/12 bài tương tác trên `/hoc-thu` | ✅ |
  | 6 | Thẻ chia sẻ kết quả PNG + QR, giấy chứng nhận (`ChallengeShareCard.tsx`, `utils/certificateCard.ts`, `utils/qrMatrix.ts` ở `38c3669`) | Chưa làm |
  | 7 | Game Scratch `phithuyen`, thống kê học thử (`utils/trialAnalytics.ts`), trợ lý tại máy (hỏi người dùng) | Chưa làm |

## 24/12/2026 — Đợt 4: 3 bài HSG trên `/hoc-thu` (đã mở 5/12 bài tương tác)

- **Đã làm (commit và push lên `claude/keen-sagan-8yqthf`):**
  - `src/components/practice/HsgPlayers.tsx`: trình phát cho 3 bài HSG, chuyển từ Codex `38c3669:src/components/InteractiveLessonPlayer.tsx` dòng 406–741.
    - `GraphPathPlayer` (`timduong`): SVG tam giác vẽ theo `edges`, màu theo token nên đổi đúng khi sang nền tối. Có câu chính và câu thử thách; hoàn thành khi đúng câu chính.
    - `BinarySearchPlayer` (`hsg`): em bấm từng ô `mid`; ô ngoài đoạn bị khóa; có nhật ký các bước.
    - `SubtaskPlayer` (`ioi`): thẻ subtask và câu chọn chiến thuật.
  - `src/lib/practiceLogic.ts`, logic thuần:
    - `parseIntegerAnswer`: chỉ nhận số nguyên; ô trống, "7km", "1e1" bị từ chối. Bản Codex dùng `Number("")` = 0 nên ô trống bị tính là số 0.
    - `pickBinary`: một bước tìm kiếm nhị phân.
  - Dữ liệu `timduong` thêm `edges`, `mainRetryHint`, `bonusRetryHint`, không còn hardcode trong component.
  - `RichText` trong `parts.tsx`: đoạn trong dấu backtick ở đề bài, gợi ý và nhãn biến hiện thành `<code>`. Trước đây hiện nguyên dấu `` ` ``.
  - `PLAYABLE_KINDS` thêm `graph-path`, `binary-search`, `subtask`.
  - Test:
    - 5 test logic và dữ liệu trong `src/lib/__tests__/practice.test.ts`.
    - `src/components/__tests__/Practice.test.tsx` (4 test giao diện).
    - Test SSR dùng `excel` làm bài chưa mở.
- **Kiểm tra:**
  - lint 0, lint:strict 0, Vitest 27 tệp 301/301, check-content OK, build 2.143 module.
  - Playwright với server production: làm hết 3 bài trên iPhone 13 (nền sáng và tối) và desktop 1366. Đúng phản hồi sai/đúng; lưu `["timduong","hsg","ioi"]`; không tràn ngang; không lỗi console. Chạy lại 2 bài Python vẫn đúng.
- **Còn lại:**

  | Đợt | Việc | Trạng thái |
  |---|---|---|
  | 3 | 2 bài Python | ✅ |
  | 4 | 3 bài HSG | ✅ (5/12 bài) |
  | 5 | `excel` (mos-excel: tải CSV/XML mẫu, tự chấm 3 tiêu chí) + 6 bài practice-quiz (`word`, `powerpoint`, `spark`, `gs6`, `scratch`, `dulieu`): Codex `InteractiveLessonPlayer.tsx` dòng 742–1140 | Chưa làm |
  | 6 | Thẻ chia sẻ PNG + QR, giấy chứng nhận | Chưa làm |
  | 7 | Game `phithuyen`, thống kê học thử, trợ lý tại máy (hỏi người dùng) | Chưa làm |

## 24/12/2026 — Đợt 3: trình chạy Python và trang Học thử `/hoc-thu` (2/12 bài tương tác)

- **Đợt 2 không cần làm:** v2 đã có đủ `AiLab` trong `src/components/ai/AiModels.tsx`, gồm model cho bài 1, 15, 17, 18, 23, 30, 48.
- **Số bài:** bản Codex có **12 bài tương tác**, không phải 18. Chia theo loại: python ×2 (`python`, `vnoj`), graph-path ×1 (`timduong`), binary-search ×1 (`hsg`), subtask ×1 (`ioi`), mos-excel ×1 (`excel`), practice-quiz ×6 (`word`, `powerpoint`, `spark`, `gs6`, `scratch`, `dulieu`). Ngoài ra Góc khám phá Codex còn có game Scratch `phithuyen`.
- **Đã làm (commit và push lên `claude/keen-sagan-8yqthf`):**
  - `src/lib/pythonRunner.ts`: trình thông dịch Python viết tay, không dùng eval, chạy được dưới CSP. Chép nguyên từ Codex `38c3669:src/utils/pythonRunner.ts`, pass strict.
  - `src/content/practice/lessons.ts`: dữ liệu đủ 12 bài.
    - `recommendedProgramId` đổi thành `trackSlug`, trỏ tới lộ trình v2: `lap-trinh-thcs`, `hsg-tin-hoc`, `mos`, `ic3-spark`.
    - Link `/kham-pha?try=` đổi thành `/hoc-thu/<id>`.
    - Bỏ `phithuyen` khỏi cụm.
  - `src/lib/practice.ts`:
    - `PLAYABLE_KINDS` liệt kê loại bài đã có trình phát; bài chưa có trình phát trả 404 và không vào sitemap.
    - Đợt sau chỉ cần thêm trình phát và thêm loại bài vào set này.
  - `src/lib/practiceProgress.ts`: lưu tiến độ vào localStorage key `ta_practice_done_v1`.
  - `src/components/practice/`:
    - `PracticePage` (danh sách theo cụm).
    - `PracticeLessonPage` (dispatcher theo `kind`).
    - `PythonPlayer`: dùng lại `CodeEditor` của LMS, chấm theo test, chạy thử 1 lần, gợi ý từng bước, lời giải mẫu.
    - `parts.tsx`: `HintDrawer`; `Completion` gồm nút bài tiếp, lộ trình phù hợp và tư vấn qua `openLeadForm`, source `hoc-thu:<id>`.
  - Route `/hoc-thu` và `/hoc-thu/:id`:
    - `src/lib/router.ts`, `App.tsx`.
    - `server/seo.ts`: dựng sẵn HTML, JSON-LD `LearningResource`, sitemap.
    - `meta.ts`: `PRACTICE_META`, `practiceLessonMeta`.
    - Menu header thêm mục "Học thử", footer thêm "Học thử miễn phí".
    - Trang bài ẩn nút Zalo nổi vì nút che kết quả chấm trên mobile.
  - Test:
    - `src/lib/__tests__/practice.test.ts` (16 test, gồm phần chuyển từ `tests/python-runner.test.mjs` của Codex).
    - Thêm test SSR `/hoc-thu` trong `server/__tests__/seo.test.ts`.
    - Sửa số đếm sitemap và menu (6 mục) trong test cũ.
- **Bỏ phần của Codex:** `trackTrialEvent` (thống kê học thử, để đợt 5), thẻ chia sẻ `ChallengeShareCard` (đợt 6), chế độ nộp bài vào LMS từ bài tương tác (chưa cần).
- **Kiểm tra:**
  - lint 0, lint:strict 0, Vitest 26 tệp 292/292, check-content chạy, build 2.141 module.
  - Playwright với server production:
    - iPhone 13: làm bài python, code khung 1/3, lời giải 3/3, hiện khối hoàn thành, lưu `["python"]`, sang `vnoj` (khung 2/3, đúng bẫy số âm).
    - Không tràn ngang.
    - Desktop 1024/1366, nền sáng và nền tối.
    - Không có lỗi console.
- **Đợt tiếp theo:**

  | Đợt | Việc | Trạng thái |
  |---|---|---|
  | 1 | Gộp cây PR #5 | ✅ |
  | 2 | AiLab | ✅ v2 đã có sẵn |
  | 3 | Trình chạy Python + 2 bài Python | ✅ 2/12 bài |
  | 4 | HSG: `timduong` (graph-path), `hsg` (binary-search), `ioi` (subtask) — chép `GraphPathPlayer`, `BinarySearchPlayer`, `SubtaskPlayer` từ `38c3669:src/components/InteractiveLessonPlayer.tsx` dòng 406–741 | Chưa làm |
  | 5 | MOS/IC3/Scratch/dữ liệu: `excel` (mos-excel, có tải XML mẫu) + 6 bài practice-quiz (dòng 742–1140) | Chưa làm |
  | 6 | Thẻ chia sẻ PNG + QR, giấy chứng nhận (`ChallengeShareCard`, `certificateCard.ts`, `qrMatrix.ts`) | Chưa làm |
  | 7 | Game `phithuyen`, thống kê học thử, trợ lý tại máy (hỏi người dùng) | Chưa làm |

## 24/12/2026 — Chuyển nền sang v2 (PR #5); đợt 1: gộp cây PR #5

- **Quyết định của người dùng (24/12):** chọn v2 / PR #5 làm kiến trúc nền duy nhất, không dùng Codex nữa. Lý do: PR #5 đã có 48 bài Học cùng AI, animation, test 12 câu, LMS, 13 lộ trình, ~45 tài liệu, Game 2D, tra cứu phụ huynh. Nếu tiếp tục chuyển hai chiều thì công sức bị lặp.
- **Đợt 1 (xong):** merge `origin/claude/fervent-fermat-4g0aj2` (head `5b3d066`) vào `claude/keen-sagan-8yqthf`, lấy nguyên cây PR #5 (`git read-tree --reset -u`), không force-push, lịch sử Codex vẫn còn. Sau merge, khác PR #5 ở 3 tệp:
  - `AGENTS.md` viết lại cho v2: lệnh Vitest, cấu trúc thư mục, quy tắc "v2 là nền duy nhất".
  - `AI_HANDOFF.md` giữ lại toàn bộ nhật ký.
  - `docs/hoc-cung-ai.html` giữ lại (bản gốc nội dung 48 bài đã duyệt). Bỏ các tài liệu mô tả site Codex cũ (`Huong dan su dung…docx`, `Noi dung website de duyet.md`, `USE_CASES_LOCAL.md`, `ARCHITECTURE.md`, `.dsh/skills/ta-lead-pipeline`); vẫn còn trong lịch sử Git ở commit `38c3669`.
- **Kiểm tra đợt 1:** lint 0, lint:strict 0, Vitest 275/275, check-content chạy, build 2.133 module. Lưu ý: v2 dùng `package-lock.json`; `pnpm install` sinh `pnpm-lock.yaml`, không commit tệp này.
- **Các phần chỉ Codex có, sẽ chuyển sang v2 theo đợt:**

  | Đợt | Việc | Trạng thái |
  |---|---|---|
  | 1 | Gộp cây PR #5, AGENTS.md cho v2 | ✅ Xong |
  | 2 | Lab thực hành trong từng bài Học cùng AI (`AiLab`) | Chưa làm |
  | 3 | Trình chạy Python trong trình duyệt + học thử Python/Scratch, bài tương tác (Góc khám phá) | Chưa làm |
  | 4 | Thẻ chia sẻ kết quả PNG + QR (bài test, bài học), giấy chứng nhận | Chưa làm |
  | 5 | Thống kê học thử, trợ lý tư vấn chạy tại máy (cân nhắc, hỏi người dùng) | Chưa làm |

- **Phối hợp:** PR #5 (phiên `session_01ProRLADzXWDAE43sp6g2Jx`) vẫn có thể có commit mới. Mỗi đợt merge lại nhánh PR #5 trước khi làm. Nhánh này chứa toàn bộ PR #5: merge PR #5 trước thì PR #4 chỉ còn phần thêm; merge PR #4 thì PR #5 thừa.

## 23/12/2026 — Dừng chuyển PR #5: hai phiên đang chuyển nội dung theo hai chiều ngược nhau

- **Yêu cầu.** Người dùng chọn "Chuyển nội dung PR 5" sang Codex. Chưa sửa code.
- **Phát hiện khi kiểm tra:**
  - PR #4 vẫn chưa merge và lại `dirty`, vì `main` có thêm `d8d3b46` (Lộ trình Học cùng AI 12 bài, 12 bài tập, làm trên v2, thay 6 hướng dẫn) và `5088925` (sửa kịch bản).
  - PR #5 (phiên `session_01ProRLADzXWDAE43sp6g2Jx`) có commit `8d70b6a` lúc 09:43 UTC 23/12 "Thêm 48 bài Học cùng AI, trang phụ huynh… chuyển từ PR 4, PR 1", tức là đang chuyển nội dung PR #4 sang v2, ngược chiều với việc ở đây.
  - PR #5 đã có: 48 bài và animation, test 12 câu, tra cứu phụ huynh, SEO động, LMS, lộ trình, tài liệu, Game 2D, lộ trình AI 12 bài.
  - Chỉ PR #4 có: `/api/classes`, lịch lớp thật, giữ chỗ và danh sách chờ, bài test gợi ý ca học thật, Lab Python trong trình duyệt, bài nghề nghiệp AI, trợ lý tư vấn đầy đủ.
- **Đang chờ người dùng chọn một kiến trúc làm nền duy nhất.** Nếu tiếp tục chuyển hai chiều thì công sức bị lặp và xung đột không dứt.

## 23/12/2026 — Rà việc còn lại (chỉ kiểm tra, không sửa code)

- **PR #4** vẫn mở, `clean`. Người dùng nói sẽ tự merge.
- **Có PR #5 mở song song** (`claude/fervent-fermat-4g0aj2`: lộ trình học, 21+ tài liệu miễn phí, LMS nộp/chấm bài; 174 tệp, +25k dòng). PR này dựng trên giao diện v2 của main (vitest, `src/lib`, `src/components/layout|dialogs`, `server/lms`). PR #4 đã bỏ giao diện v2, nên hai PR xung đột (`git merge-tree` báo xung đột; 11 tệp PR #4 xóa thì PR #5 lại sửa). **Không merge PR #5 nguyên trạng sau PR #4.** Đề xuất: merge PR #4 trước, rồi chuyển phần nội dung của PR #5 (lộ trình, tài liệu) sang kiến trúc Codex; còn LMS của PR #5 thì đối chiếu với cổng học viên sẵn có của Codex trước khi gộp. Chờ người dùng quyết.
- **Nhánh khác chưa gộp:** `vps-live` (bản đang chạy trên VPS, có trang khóa Game 2D 16 buổi; cùng nội dung với PR #1 và `work/game2d-anim`), `elegant-darwin` (video giới thiệu), `amazing-heisenberg` (màu xanh ngọc), `vigilant-newton` (rate limit, CI, quét secret), `inspiring-wozniak` (tài liệu LMS), `practical-einstein` (sửa kịch bản sau fact-check, chỉ có nội dung). Cần kiểm tra VPS đang chạy nhánh nào trước khi deploy main, để không mất trang Game 2D.

## 23/12/2026 — Chuyển 6 hướng dẫn "Học cùng AI" từ main sang Codex

- **Yêu cầu.** Người dùng chọn "Chuyển 6 hướng dẫn". Nội dung gốc ở main commit `a6f95b2` (giao diện v2, đã không lấy khi merge).
- **Đã làm:**
  - [src/data/aiGuides.ts](src/data/aiGuides.ts): 6 hướng dẫn giữ nguyên lời. Thêm trường `related` nối tới bài trong thư viện 48 bài. Ví dụ "Kiểm chứng thông tin" nối tới bài 5, 2, 18; "Làm dự án nhỏ" nối tới bài 42, 44, 46. `filterGuides` và `GUIDE_FILTERS` đặt trong tệp dữ liệu để test được.
  - [src/components/AiGuides.tsx](src/components/AiGuides.tsx): mục "Bắt đầu nhanh" trên `/kham-pha/hoc-cung-ai`, nằm giữa thanh tiến độ và danh sách 48 bài. Có lọc THCS / THPT / Sinh viên; mỗi hướng dẫn mở bằng `<details>` gồm các bước đánh số, prompt mẫu có nút chép (lỗi clipboard thì tự chọn văn bản), "Nghĩ trước khi tin", Kiểm chứng, "Học sâu hơn". Anchor `#bat-dau-nhanh` và `#huong-dan-<id>`.
  - CSS thêm vào `ai-learning.css`, dùng biến sẵn có nên chế độ tối tự khớp. `public/llms.txt` trỏ tới `/kham-pha/hoc-cung-ai`.
- **Kiểm tra:** lint 0 lỗi; build 2.128 module; test 44/44 pass (thêm `tests/ai-guides.test.mjs`: dữ liệu, bài liên quan có thật, bộ lọc). Chromium trên iPhone 13, 1366px và mobile tối: 6 hướng dẫn và 48 bài hiển thị; lọc THCS ra 4, Sinh viên ra 5; chép prompt OK; link "Học sâu hơn" mở đúng bài 05; không lỗi console, không tràn ngang.
- **Git:** commit và push lên `claude/keen-sagan-8yqthf` (PR #4). Chưa merge vào main, chưa triển khai.
- **Còn lại:** người dùng xem lại việc nối hướng dẫn với bài liên quan. Các việc mở ở mục bên dưới giữ nguyên.

## 23/12/2026 — Chuyển bài test đầu vào 12 câu sang kiến trúc Codex, gỡ xung đột PR #4

- **Yêu cầu.** Người dùng trả lời "Chuyển sang Codex". Trên main, commit `3dc5039` (một phiên khác) đã làm lại bài test đầu vào thành 12 câu trên giao diện v2, làm PR #4 bị xung đột. Việc ở đây: đưa nội dung bài test mới vào kiến trúc Codex rồi merge main.
- **Đã làm** (commit `164c9a5`):
  - [src/data/placementChallenges.ts](src/data/placementChallenges.ts): 4 câu hồ sơ (khối lớp, mục tiêu, kinh nghiệm, máy tính) và 8 thử thách hình ảnh (Scratch, Python, robot, các bước thuật toán, dãy số). Thêm `PLACEMENT_COPY` cho tiêu đề và thẻ chia sẻ.
  - [src/utils/placement.ts](src/utils/placement.ts): `recommend` (dùng mã chương trình Codex; HSG là `hsg`, không phải `course-hsg-tin`), `computeSkills`, `toLogicLevel`, `tierFor`, `splitSkills`. Nhãn khối lớp giữ chuỗi cũ, ví dụ `THCS (Lớp 6 - 9)`.
  - [src/components/placement/PlacementVisuals.tsx](src/components/placement/PlacementVisuals.tsx) và [PlacementProfile.tsx](src/components/placement/PlacementProfile.tsx): hình minh họa thử thách, radar 6 kỹ năng, hồ sơ lập trình viên. CSS thuần trong `placement.css`, có chế độ tối và mobile.
  - [src/components/PlacementTest.tsx](src/components/PlacementTest.tsx): luồng 12 câu, có nút Câu trước và Làm lại. Kết quả giữ phần Codex: ca học đang mở, giữ chỗ kèm `summaryNote`, thẻ chia sẻ PNG/QR. Câu hỏi lịch học cũ được thay bằng bộ lọc "Chỉ cuối tuần" ngay trên kết quả.
  - `server/academy.ts` `/api/placement-test`: nhận thêm `program` (chỉ mã có trong `programs`, trừ `career`), `tier` (chỉ 3 giá trị hợp lệ), `startPoint` (≤80 ký tự). Mảng `answers` giới hạn 20 phần tử, mỗi phần tử kẹp trong 0–9. `summaryNote` đổi thành "Test đầu vào 12 câu…". Vẫn tương thích với cách gọi cũ bằng `track`.
  - Đổi chữ "3 phút / 5 câu" thành "4 phút / 12 câu" ở App, routes, School, Admissions, WorkflowSection, RegistrationModal, StudentProjects, AboutUs, trustData, projectsData, và lời chào trong chat ở server.
  - Sửa tương phản chế độ tối của khối "Vì sao gợi ý" và "Hồ sơ kỹ năng" (CSS cũ cố định màu xanh đậm).
- **Merge** `origin/main` (commit `0a86bb7`): giữ kiến trúc Codex. Gỡ các tệp v2 của `3dc5039` (`src/components/placement/{ChallengeVisual,…}.tsx`, `src/lib/*`, `src/content/copy.ts`, `home/*`, `layout/*`, test vitest). Cây sau merge giống hệt commit port.
- **Merge lần 2** `origin/main` (main có thêm `a6f95b2` "6 hướng dẫn Học cùng AI" và `ae7c3bc` "SEO" từ một phiên khác):
  - Không lấy `public/sitemap.xml`, `public/robots.txt`, phần canonical/JSON-LD tĩnh trong `index.html`. Codex đã có SEO động ở `server/seo.ts` (canonical đúng từng trang, sitemap 63 URL). `express.static` chạy trước route `/sitemap.xml` nên bản tĩnh 1 URL sẽ che mất sitemap động; canonical tĩnh sẽ trỏ mọi trang về trang chủ.
  - Giữ `public/llms.txt`, sửa link theo route Codex (`/test-dau-vao`, `/lop-dang-mo`, `/luyen-thi`, `/kham-pha`) và domain không `www`.
  - Không lấy `AiGuidesSection` (giao diện v2). 6 hướng dẫn được chuyển sang Codex sau đó, xem mục mới hơn ở trên.
- **Kiểm tra:** `prisma generate` rồi lint 0 lỗi; build 2.126 module; test 41/41 pass (thêm `tests/placement.test.mjs`: dữ liệu, mô phỏng robot, mọi tổ hợp `recommend`, ngưỡng điểm; thêm kiểm tra endpoint trong `school-flow`). `git diff --check` sạch. Server thử: `/sitemap.xml` 63 URL, `/llms.txt` 200, canonical `/test-dau-vao` đúng. Chromium trên iPhone 13, 1366px và mobile tối: làm đủ 12 câu, nút Câu trước, kết quả "Tập viên, đúng 6/8", radar, Làm lại; không lỗi console, không tràn ngang.
- **Git:** commit và push lên `claude/keen-sagan-8yqthf`. Chưa merge vào main, chưa triển khai.
- **Còn lại:** người dùng xem lại nội dung 8 thử thách và ngưỡng danh hiệu (7/8 là "Lập trình viên", 4/8 là "Tập viên"). Bộ lọc cuối tuần chỉ hiện khi có lớp đang mở, vì DB thử trống. Các việc cũ vẫn mở: đổi mật khẩu VPS, xác nhận thời lượng lộ trình, đặt `AUTH_SALT` và `ACADEMY_SSH_TARGET`, merge PR #4, triển khai.

## 17/12/2026 — Animation và ứng dụng thực tế cho 48 bài Học cùng AI (hoàn thành 48/48)

- **Yêu cầu.** Mỗi bài có một animation minh họa và phần ứng dụng thực tế. Làm theo đợt, mỗi đợt một chủ đề 8 bài. Mỗi đợt: cập nhật mục này, commit, đẩy lên Git, báo số bài đã xong trên 48.
- **Tiến độ: 48/48.**

  | Đợt | Bài | Chủ đề | Trạng thái |
  |---|---|---|---|
  | 1 | 1–8 | Hỏi để tự hiểu bài | ✅ Xong |
  | 2 | 9–16 | Giữ quyền quyết định và bảo vệ dữ liệu | ✅ Xong |
  | 3 | 17–24 | Làm sản phẩm từ dữ liệu | ✅ Xong |
  | 4 | 25–32 | Giao việc và giới hạn quyền | ✅ Xong |
  | 5 | 33–40 | So sánh, kiểm chứng và ghi nguồn | ✅ Xong |
  | 6 | 41–48 | Hướng nghiệp và dự án cuối kỳ | ✅ Xong |

- **Cách làm.** Dữ liệu ở [src/data/aiScenes.ts](src/data/aiScenes.ts), mỗi bài gồm:
  - `title`: tên đoạn minh họa.
  - `frames`: 3–5 khung `{icon, text, who?: 'em'|'ai', tone?: 'warn'|'ok'}`. Khung cuối phải có `tone: 'ok'`. Mỗi khung tối đa 140 ký tự.
  - `realWorld`: `{situation, people, challenge}`, tức tình huống đời thật, người hoặc nghề dùng kỹ năng, thử thách trong tuần. Mỗi ý tối thiểu 40 ký tự.
- **Giao diện.**
  - [src/components/AiScene.tsx](src/components/AiScene.tsx) có hai component. `AiScene` tự phát khi cuộn tới (2,6 giây mỗi khung), có nút Phát/Tạm dừng, Khung tiếp, Xem lại; khi người dùng bật giảm chuyển động thì hiện đủ khung ngay. `AiRealWorld` là khối "Ngoài lớp học".
  - Gắn vào [AiReader.tsx](src/components/AiReader.tsx): minh họa ngay sau phần mở bài, "Ngoài lớp học" sau phần "Đến lượt em". Bài chưa có dữ liệu thì không hiện hai khối này.
  - CSS ở cuối [ai-learning.css](src/components/ai-learning.css).
- **Animation có sẵn từ trước.** Bảy bài 1, 15, 17, 18, 23, 30, 48 vốn đã có mô hình tương tác trong `AiLab.tsx`. Animation mới là phần bổ sung, không thay thế.
- **Đã đủ 48/48.** Test [tests/ai-scenes.test.mjs](tests/ai-scenes.test.mjs) yêu cầu mọi bài trong `library` đều có minh họa. Thêm bài mới vào thư viện thì phải thêm mục trong `aiScenes.ts`, nếu không test sẽ báo lỗi. Đã thử bấm "Bài tiếp theo" (bài 40 sang 41): animation đặt lại về khung 1 rồi tự phát cho bài mới.
- **Kiểm tra đợt 1.**
  - `pnpm run lint` đạt, `pnpm run build` đạt, `pnpm run test` đạt 32/32.
  - Kiểm tra trên Chromium (iPhone 13 và 1366 px): bài 1–8 tự phát đủ 5/5 khung, không có lỗi trang. Chế độ giảm chuyển động và giao diện tối hiển thị đúng.
  - Đã sửa một lỗi: hẹn giờ thiếu phụ thuộc `shown` nên animation dừng ở khung 2.
- **Kiểm tra đợt 2 (bài 9–16).** Lint đạt, build đạt, test 32/32. Chromium (iPhone 13 và 1366 px): các bài tự phát đủ 5/5 khung, không có lỗi trang.
- **Kiểm tra đợt 3 (bài 17–24).** Lint đạt, build đạt, test 32/32. Chromium (iPhone 13 và 1366 px): các bài tự phát đủ 5/5 khung, không có lỗi trang.
- **Kiểm tra đợt 4 (bài 25–32).** Lint đạt, build đạt, test 32/32. Chromium (iPhone 13 và 1366 px): các bài tự phát đủ 5/5 khung, không có lỗi trang.
- **Kiểm tra đợt 5 (bài 33–40).** Lint đạt, build đạt, test 32/32. Chromium (iPhone 13 và 1366 px): các bài tự phát đủ 5/5 khung, không có lỗi trang.
- **Kiểm tra đợt 6 (bài 41–48).** Lint đạt, build đạt, test 32/32 (test đã nâng lên yêu cầu đủ 48/48). Chromium (iPhone 13 và 1366 px): các bài tự phát đủ 5/5 khung, không có lỗi trang.
- **Git.** Mỗi đợt một commit trên `claude/keen-sagan-8yqthf`, nằm trong PR #4 vào `main`. Chưa triển khai VPS.
- **Việc còn lại.** Chủ dự án duyệt nội dung 48 đoạn minh họa và phần "Ngoài lớp học", rồi merge PR #4 và triển khai lên VPS (xem mục gộp nhánh bên dưới để biết các bước bảo mật trước khi deploy).

## 17/12/2026 — Gộp nhánh Codex với `main`, gỡ mật khẩu VPS bị lộ

- **Yêu cầu được duyệt.** Lấy `codex/ai-careers-article` làm nền, chuyển sang các phần riêng còn giá trị của `main`, gộp vào `main` qua pull request. Gỡ mật khẩu VPS đang lộ.
- **Tiến độ Học cùng AI.** Đủ 48/48 bài trong `src/data/aiLessons.ts` (khóa 1–48), không còn bài thiếu. Chưa phát hành trên VPS.
- **Bảo mật.** Repo đang public. `deploy_vps.js` trên `main` cũ (từ `aff7144`) ghi thẳng host, user và mật khẩu SSH. Bản gộp dùng `deploy_vps.js` của Codex: SSH bằng khóa qua biến `ACADEMY_SSH_TARGET`, không còn mật khẩu. Mật khẩu cũ **vẫn còn trong lịch sử Git**, nên chủ dự án phải đổi mật khẩu VPS và tắt đăng nhập SSH bằng mật khẩu. Chưa xác minh đã đổi. Không viết lại lịch sử `main`. Commit `01c2a04` là bản sửa tạm trước khi gộp, đã được thay bằng bản của Codex.
- **Cách gộp** trên nhánh `claude/keen-sagan-8yqthf`, merge commit từ `origin/codex/ai-careers-article`:
  - 26 file xung đột và `deploy_vps.js`: lấy bản Codex.
  - Giữ từ `main`: 43 kịch bản trong `content/kich-ban/` (21 Claude Zero, 13 bài chủ đề, 9 bản tin), `docs/design/UI-SPEC-v2.md` và số buổi mới trong `src/data/roadmapData.ts` (HP1–HP6 mỗi học phần 10 buổi, HP7 12 buổi). **Cần chủ dự án xác nhận số buổi.**
  - Bỏ 50 file giao diện v2 và bộ test Vitest chỉ có ở `main` (`src/components/home|layout|ui|dialogs`, `src/lib`, `vitest.config.ts`, `tsconfig.strict.json`, `scripts/check-content.ts`…). Các file này vẫn còn trong lịch sử Git nếu cần lấy lại ý tưởng.
  - Bảo mật của `main` đã có sẵn trong Codex: JWT_SECRET bắt buộc, rate limit, PM2 một instance, `data/*.json` bị bỏ qua, chặn tài khoản mẫu. Bổ sung thêm: `AUTH_SALT` bắt buộc tối thiểu 16 ký tự khi production, kiểm tra lúc khởi động trong `server.ts` và trong `hashPassword` ở `server/db.ts`. Đã thêm test vào `tests/school-flow.test.mjs` và ghi chú vào `.env.example` và `DEPLOYMENT_GUIDE.md`.
- **Lưu ý khi triển khai.** Nếu VPS đang chạy mà chưa đặt `AUTH_SALT`, các mật khẩu hiện có được băm bằng giá trị dự phòng cũ. Đặt `AUTH_SALT` mới sẽ làm các mật khẩu đó không còn khớp, nên cần tạo lại tài khoản bằng `--create-admin` hoặc đặt lại mật khẩu.
- **Đã thử và bỏ.** Bật `strict: true` trong `tsconfig.json` sinh ra 3.193 lỗi TS (nhiều nhất ở `School.tsx`, `Admissions.tsx`, `InteractiveLessonPlayer.tsx`). Giữ cấu hình của Codex, để bật strict thành một việc riêng.
- **Kiểm tra trên container Linux (pnpm).** `lint` đạt sau `prisma generate`, `build` thành công với 2.119 mô-đun, `test` đạt 30/30, `git diff --check` sạch.
- **Việc tiếp theo.** Chủ dự án duyệt pull request vào `main`. Đổi mật khẩu VPS, đặt `AUTH_SALT` và `ACADEMY_SSH_TARGET`. Đường dẫn deploy trong `deploy_vps.js` của Codex là `/var/www/TA-TECH-ACADEMY`, còn bản cũ là `/var/www/tuananhtinhoc-academy`: kiểm tra đúng thư mục trên VPS trước khi deploy. Nhánh `vps-live` vẫn tách riêng, chưa gộp.

## 16/12/2026 — Đưa bản cập nhật lên Git và duy trì nhật ký

- Người dùng đã duyệt đẩy nhánh `codex/ai-careers-article` lên [Cipsour/TA-TECH-ACADEMY](https://github.com/Cipsour/TA-TECH-ACADEMY). Giữ nguyên `main`. Chưa triển khai VPS.
- Bản trên máy và `origin/main` có hai hướng phát triển khác nhau. Tại lần đối chiếu đầu tiên, hai bên có 16 và 14 commit riêng. Nhánh mới gom bản website đã kiểm thử vào `25d51f9`, sau đó thêm bài hướng nghiệp ở `7bb16e7`. Nhánh `main` cục bộ ban đầu vẫn ở `080f150`.
- **Đã xác minh trên GitHub.** Cả hai commit website đã lên nhánh mới, đầu nhánh lúc kiểm tra là `7bb16e7`. Nhánh `main` từ xa vẫn ở `6d89363`. Nhật ký này được bổ sung trong commit tài liệu tiếp theo. Kiểm tra trạng thái mới nhất bằng `git rev-parse HEAD` và `git ls-remote origin refs/heads/codex/ai-careers-article refs/heads/main`.
- **Kiểm tra lại khi bàn giao.** `npm run lint` đạt, `npm run build` thành công với 2.119 mô-đun, `npm run test` đạt 30/30. Chưa hợp nhất vào `main` và chưa phát hành trên website công khai.
- Đã liên kết nhật ký này từ `README.md` và đặt quy tắc cập nhật trong `AGENTS.md`. Tệp `.gitignore`, `CLAUDE.md` và `Ban-duyet-noi-dung-TA-Studio.docx` có thay đổi riêng từ trước. Giữ nguyên chúng khi làm việc với bài viết.
- **Lưu ý bảo mật.** Bản cũ của `deploy_vps.js` trên `origin/main` có thông tin xác thực ghi trực tiếp trong mã. Đã báo chủ dự án. Chưa xác minh việc đổi thông tin xác thực. Không sao chép giá trị vào nhật ký hay đưa lại bản cũ vào mã.
- **Khi được yêu cầu hợp nhất**, lấy trạng thái Git mới nhất và so sánh `git diff --stat origin/main HEAD`. Rà riêng giao diện, định tuyến, máy chủ, kiểm thử và nội dung trong `content/` trên GitHub. Hai phiên bản có kiến trúc khác nhau nên cần kiểm tra kỹ phần giữ lại trước khi hợp nhất. Không ghi đè lịch sử nhánh chính.

## 16/12/2026 — Bài hướng nghiệp và bản tin mỗi sáng

- **Đã làm.** Bài miễn phí “Nghề nào khó bị AI thay thế?” ở `/kham-pha/nghe-nao-kho-bi-ai-thay-the` có 10 hướng phát triển, 12 vai trò AI và bài tập cho THCS, THPT, sinh viên. Đã thêm liên kết từ trang chủ, Góc khám phá và Hướng nghiệp. Không khẳng định nghề nào an toàn tuyệt đối hay hứa tăng năng suất 5–10 lần.
- **Nội dung và giao diện.** [Thông tin bài](src/data/articles.ts), [nội dung và nguồn](src/data/aiCareers.ts), [trang đọc](src/components/AiCareersArticle.tsx) và [giao diện](src/components/ai-careers.css). Định tuyến tại [App.tsx](src/App.tsx) và [routes.ts](src/routes.ts). Lối vào nằm trong [Admissions.tsx](src/components/Admissions.tsx) và [Discovery.tsx](src/components/Discovery.tsx).
- **Đã kiểm tra.** Lint và build đạt, 30/30 kiểm thử đạt. Đã mở từ cả ba lối vào và kiểm tra mục lục, bài tập, giao diện sáng/tối ở các chiều rộng 320, 390, 768 và 1366 px. [Kiểm thử SEO](tests/platform-hardening.test.mjs) kiểm tra tiêu đề, URL chuẩn và sitemap.
- **Bản tin.** Đã tạo lịch “Gợi ý bài viết miễn phí cho TA Tech Academy” lúc 07:00 giờ Việt Nam trong cuộc trò chuyện Codex. Mỗi ngày gửi ba đề tài có nguồn để chủ dự án chọn. Lịch nằm ngoài Git. Kiểm tra lịch sẵn có trước khi thay đổi để tránh tạo trùng. Không tự đăng đề tài chưa được chọn.
- **Khi có đề tài mới.** Xác nhận đề tài người dùng đã chọn, kiểm tra nguồn và ngày công bố. Thêm dữ liệu bài mới vào `src/data/`, đăng ký đường dẫn ở `src/routes.ts`, gắn trang đọc trong `src/App.tsx` và thêm liên kết phù hợp trong Góc khám phá. Giữ hoạt động các URL cũ. Kiểm tra trên điện thoại, thử mở URL trực tiếp, kiểm tra tiêu đề và sitemap.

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
