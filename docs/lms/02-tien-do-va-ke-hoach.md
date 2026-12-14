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

## S2 (28/12–10/01): nội dung + bài tập

- [ ] Google OAuth (cần tạo OAuth Client ở Google Cloud Console, redirect `https://lms.tuananhtinhoc.info.vn/api/v1/auth/google/callback`)
- [ ] Chương/bài học: CRUD, kéo thả thứ tự, Markdown (sanitize), nhúng YouTube/PDF/Scratch/Colab/Wokwi, trạng thái Nháp/Lên lịch/Đã mở, đánh dấu "Đã học"
- [ ] Nhân bản khóa sang đợt mới (dời mốc theo `dayOffset`)
- [ ] Bài tập: form GV-04, rubric, 4 phạm vi giao (lớp, nhóm HS, mã, công khai), mốc open/due/close, gia hạn riêng
- [ ] Không gian mở: danh sách bài công khai, nhập mã bài
- [ ] Dashboard HS: bài sắp đến hạn (đỏ < 24 giờ), danh sách bài tập + bộ lọc
- [ ] Nút **Đăng nhập** / **Vào lớp học** trên web chính (gọi `GET /api/v1/auth/me`) – bật khi LMS đã lên VPS

## S3 (11–24/01): nộp bài + chấm

- [ ] Cloudflare R2: bucket private, presigned PUT (upload thẳng từ trình duyệt), signed GET 10 phút
- [ ] Worker BullMQ: kiểm tra magic bytes sau upload (`verifyUploadedFile`), từ chối file lệch đuôi
- [ ] Nộp bài: file (≤ 10 file, 50 MB/file), ảnh chụp camera + HEIC→JPG ở trình duyệt, văn bản tự lưu nháp 10 giây, link; phiên bản, rút bài, mã biên nhận, thử lại khi mất mạng
- [ ] Màn chấm chia đôi + phím tắt, viewer PDF/ảnh/code/video, rubric bấm chọn, nhận xét mẫu, điểm nháp → trả hàng loạt, yêu cầu làm lại, sửa điểm đã trả bắt buộc lý do
- [ ] Test IDOR: HS A đoán URL bài nộp của HS B → 404

## S4 (25/01–14/02, có Tết): bảng điểm, thông báo, vận hành

- [ ] Bảng điểm lớp (ma trận HS × bài, trọng số), xuất XLSX, tải ZIP `<STT>_<HoTen>/`
- [ ] Thông báo in-app: bài mới, nhắc 24 h/2 h, quá hạn, đã trả bài; gộp tin cho GV 30 phút
- [ ] Triển khai VPS, backup 1 bản ra R2, diễn tập khôi phục ≤ 4 giờ
- [ ] Load test: 40 HS nộp file 10 MB cùng lúc
- [ ] Chạy 10 kịch bản nghiệm thu mục 11 SRS; hướng dẫn 1 trang cho HS

## Tự động hoá đã có

| Việc | Lệnh | Ghi chú |
|---|---|---|
| Kiểm tra code (typecheck, lint, test) | `pnpm check` (trong `lms/`); CI tự chạy khi push | |
| Cài VPS lần đầu (Docker, Nginx, SSL, DB, backup cron, tạo admin) | `bash lms/scripts/setup-vps.sh` | Chạy lại an toàn |
| Triển khai bản mới | `bash lms/scripts/deploy.sh` | Backup DB → build → migrate → kiểm tra sức khoẻ → tự quay về bản cũ nếu hỏng |
| Triển khai từ GitHub | Actions → "LMS Deploy" → Run | Cần secret `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, biến `VPS_PATH` |
| Kiểm tra sau triển khai | `bash lms/scripts/verify-deploy.sh` | 9 điểm: HTTPS, CSRF, HSTS, CSP, cổng DB… |
| Backup hằng ngày | cron 02:30 do `setup-vps.sh` đặt | Giữ 30 bản; bản ngoài VPS cần cấu hình `BACKUP_REMOTE` (rclone → R2) |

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
