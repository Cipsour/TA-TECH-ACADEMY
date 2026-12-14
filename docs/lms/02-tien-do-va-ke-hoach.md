# LMS – Tiến độ và kế hoạch GD1

Cập nhật: 14/12/2026. Lịch theo `01-quyet-dinh.md` (thí điểm 22/02/2027).

## S1 (14–27/12): nền tảng + tài khoản + lớp – ĐÃ XONG PHẦN CODE

| Epic | Đã làm | Kiểm chứng |
|---|---|---|
| Vá web chính | Bỏ secret hardcode, vô hiệu mật khẩu mẫu đã lộ, bỏ token trên URL, gỡ `data/*.json` khỏi git, PM2 1 tiến trình | Chạy thử: mật khẩu mẫu cũ bị từ chối, admin từ `.env` đăng nhập được; 132 test cũ vẫn pass |
| E0 | 55 quyết định; Prisma schema đủ cho GD1 (21 bảng); migration SQL đầu tiên | `prisma migrate deploy` trên DB trống |
| E1 | pnpm workspace, ESLint, Docker Compose, Dockerfile, Nginx vhost (CSP, HSTS), CI GitHub Actions, script kiểm tra VPS, script backup | Build stage Docker chạy được; bundle API chạy được |
| E2 | Đăng nhập username/email, argon2id, session cookie (DB lưu hash token), Ghi nhớ 30 ngày / phiên 12 giờ, khoá 15 phút sau 5 lần sai, rate limit 60/phút/IP, chặn CSRF theo Origin, CORS cho web chính, bắt đổi mật khẩu tạm, đăng xuất mọi thiết bị, chặn HS chưa có đồng ý phụ huynh, nhận diện Zalo in-app | 16 test tích hợp |
| E4 | Import CSV/XLSX (BOM, dấu `;`, ngày Excel), xem trước + lỗi theo dòng, sinh username không trùng, mật khẩu tạm, in phiếu A4 8 phiếu/trang có QR, đặt lại mật khẩu lẻ/cả lớp, khoá tài khoản có lý do | 8 test tích hợp + chạy thử trình duyệt |
| E5 (một phần) | Tạo khóa học, tạo lớp (mã 6 ký tự + QR, 2 nhóm điểm 40/60), tham gia bằng mã/QR, duyệt tay/tự động, gán trợ giảng, lưu trữ lớp | 10 test tích hợp |
| E10 (một phần) | Dashboard HS "Hôm nay em cần làm gì?", Lớp của em, tham gia lớp | Ảnh chụp 360 px |
| Domain | Hạn nộp/muộn, trừ điểm muộn + làm tròn 0,25, rubric, trung bình trọng số, trạng thái bài nộp, kiểm tra magic bytes (.exe đổi đuôi → từ chối) | 64 unit test, coverage 99 % |

**Chưa kiểm chứng được trong môi trường dev:** chạy trọn image Docker (máy dev không tải được gói apt Debian); cần chạy `docker compose build` trên VPS.

## S2–S4: ĐÃ XONG PHẦN CODE (14/12/2026)

| Mảng | Đã làm | Kiểm chứng |
|---|---|---|
| Đăng nhập Google | start/callback, state cookie, chỉ nhận email đã xác minh, HS mới phải tick đồng ý (consent ONLINE), liên kết theo email; nút ẩn khi chưa cấu hình hoặc trong Zalo/Facebook | 4 test (giả lập Google) – **chưa thử với Google thật** |
| Khóa/bài học | CRUD chương/bài, đổi thứ tự bằng nút ↑↓, Markdown lọc XSS, nhúng YouTube/Scratch (loại khác là link), Nháp/Đã mở, đánh dấu đã học, nhân bản khóa | test visibility + test sanitize |
| Bài tập | Form giao bài, rubric (tiêu chí 100/75/50/0 %), 4 phạm vi giao, mốc mở/hạn/đóng, gia hạn riêng, bài mở + mã bài | test luồng đầy đủ |
| Nộp bài | Upload thẳng bằng URL ký + tiến trình, camera, bài viết tự lưu 10 giây, link, phiên bản, rút bài, biên nhận, chống bấm đúp, giới hạn 5 lần/ngày bài mở | test + E2E 360 px |
| Kiểm tra file | Chặn đuôi nguy hiểm, magic bytes (.exe đổi đuôi .pdf → từ chối), giới hạn số/dung lượng | test + E2E |
| Chấm bài | Màn chia đôi, viewer PDF/ảnh/video/code, rubric, câu nhận xét mẫu, phím tắt, điểm nháp → trả, yêu cầu làm lại, sửa điểm đã trả bắt buộc lý do + audit, chốt điểm | test + E2E |
| Sổ điểm | Ma trận HS × bài, trung bình trọng số (chỉ điểm đã trả), xuất XLSX, ZIP `<STT>_<HoTen>/`, "Điểm của em" + tỉ lệ đúng hạn, nhân đôi lớp dời mốc | test |
| Thông báo | In-app: bài mới, nhắc 24 h/2 h, quá hạn, đã trả, yêu cầu làm lại; gộp tin GV 30 phút; tắt/bật từng loại; chạy định kỳ 5 phút, không trùng | test |
| Quyền riêng tư | Admin xuất dữ liệu + ẩn danh/xoá file theo yêu cầu (có audit); trang chính sách công khai | test |
| IDOR | HS khác đọc file/rút bài/xem trang chấm/chấm → 404; URL ký sai/hết hạn → 403 | test |
| Vận hành | Bỏ Redis khỏi compose; volume file; env R2/Google; Nginx cho upload lớn + CSP; `loadtest.mjs`; `restore-drill.sh` | Load test 40 HS × 10 MB: 40/40 thành công, 1,7 giây, RAM API ~197 MB (máy dev, localhost). Diễn tập khôi phục chạy được trên DB cục bộ |
| Web chính | Nút **Đăng nhập** (header + menu) trỏ tới LMS; **ẩn** cho tới khi đặt `VITE_LMS_URL` | 132 test cũ pass |

**Chưa làm / khác kế hoạch ban đầu:** worker BullMQ (thay bằng bộ chạy định kỳ trong API), kéo-thả thứ tự (thay bằng nút ↑↓), HEIC→JPG ở trình duyệt, file đính kèm do GV tải lên cho đề bài (dùng link trong Markdown), service worker/PWA, backup bản ngoài VPS (script có, cần rclone + R2), kịch bản nghiệm thu mục 11 SRS với người thật.

**Chưa kiểm chứng:** chạy trọn image Docker và `setup-vps.sh`/`deploy.sh` trên VPS; Google OAuth và R2 thật; PDF viewer trên Safari iOS; nội dung chính sách quyền riêng tư cần thầy rà lại.

## Tự động hoá đã có

| Việc | Lệnh | Ghi chú |
|---|---|---|
| Kiểm tra code (typecheck, lint, test) | `pnpm check` (trong `lms/`); CI tự chạy khi push | |
| Cài VPS lần đầu (Docker, Nginx, SSL, DB, backup cron, tạo admin) | `bash lms/scripts/setup-vps.sh` | Chạy lại an toàn |
| Triển khai bản mới | `bash lms/scripts/deploy.sh` | Backup DB → build → migrate → kiểm tra sức khoẻ → tự quay về bản cũ nếu hỏng |
| Triển khai từ GitHub | Actions → "LMS Deploy" → Run | Cần secret `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, biến `VPS_PATH` |
| Kiểm tra sau triển khai | `bash lms/scripts/verify-deploy.sh` | 9 điểm: HTTPS, CSRF, HSTS, CSP, cổng DB… |
| Backup hằng ngày | cron 02:30 do `setup-vps.sh` đặt | Giữ 30 bản; bản ngoài VPS cần cấu hình `BACKUP_REMOTE` (rclone → R2). Driver file local cần sao lưu thêm volume (xem README) |
| Diễn tập khôi phục | `bash lms/scripts/restore-drill.sh` | Mỗi quý |
| Kiểm thử tải | `ADMIN_PASSWORD=… pnpm --filter @ta-lms/api loadtest` | Chỉ trên DB dev |

## Việc thầy cần làm (không tự động được)

1. Kiểm tra VPS: `bash lms/scripts/check-vps.sh`, gửi kết quả.
2. Thêm bản ghi DNS `lms` → IP VPS.
3. Tạo tài khoản Cloudflare R2 + bucket `ta-lms-submissions` (trước S3).
4. Tạo Google OAuth Client (trước S2).
5. Trên VPS đang chạy web chính, **trước khi** `git pull` bản vá bảo mật:
   - Đặt `JWT_SECRET` (≥ 32 ký tự), `AUTH_SALT` (≥ 16 ký tự), `ADMIN_EMAIL`, `ADMIN_PASSWORD` (≥ 12 ký tự) trong `.env`. Thiếu thì production từ chối khởi động.
   - Sao lưu rồi xoá `data/users.json` (`deploy-server.sh` đã tự sao lưu `data/` vào `../ta-backups/`). Mật khẩu cũ được băm bằng salt đã lộ nên không dùng tiếp; khi không còn admin, hệ thống tạo lại admin từ `ADMIN_EMAIL`/`ADMIN_PASSWORD`.
   - Đổi mật khẩu admin cũ ở mọi nơi khác nếu từng dùng lại `Admin@123456`.
6. Chuẩn bị phiếu đồng ý của phụ huynh cho lớp thí điểm.
