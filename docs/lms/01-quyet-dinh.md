# LMS – Quyết định đã chốt (trả lời 55 câu hỏi ở `00-phan-tich-srs-ke-hoach-cau-hoi.md`)

Ngày chốt: 14/12/2026. Mọi mục đều có thể đổi; khi đổi thì sửa file này và ghi lý do ở cuối.

## 1. Phạm vi và lịch

| # | Quyết định |
|---|---|
| Q-01 | **Cắt phạm vi để giữ GD1 trong 9 tuần** (gồm tuần nghỉ Tết). Chuyển sang **GD1.5** (2 tuần, trước GD2): Office→PDF, nhận xét gắn dòng code, xem cây ZIP, TOTP admin, đăng ký tự do bằng email, email thông báo. |
| Q-02 | Thí điểm: **1 lớp khóa trả phí Python THCS (~25 HS)**, bắt đầu **22/02/2027** (sau Tết Đinh Mùi 06/02/2027). Lớp trường chưa dùng ở GD1 (xem Q-48). |
| Q-03 | Thầy Tuấn Anh code cùng Claude; người viết SRS làm kiểm thử chấp nhận theo 10 kịch bản mục 11 SRS. |
| Q-04 | Chốt ngày 14/12/2026, khởi động E1 ngay. |

**Lịch GD1:** S1 (14–27/12) nền tảng + auth + tài khoản + lớp · S2 (28/12–10/01) khóa/bài học + bài tập · S3 (11–24/01) nộp bài + chấm · S4 (25/01–14/02, có Tết) bảng điểm, thông báo, backup, nghiệm thu nội bộ · 22/02 thí điểm.

## 2. Kiến trúc

| # | Quyết định |
|---|---|
| Q-05 | LMS nằm trong thư mục **`lms/`** của repo này, là **pnpm workspace độc lập** (`apps/api`, `apps/web`, `packages/shared`). Tách repo khi cần, không phải sửa code. Lý do: một repo dễ quản lý cho 1 người, CI tách theo đường dẫn. |
| Q-06 | Dùng chung máy chủ PostgreSQL 16, **database riêng `lms`**. Lead/booking của web chính chuyển sang Postgres sau GD1. |
| Q-07 | Không giữ tài khoản trong `data/users.json` (chỉ là tài khoản mẫu, mật khẩu đã lộ). Tạo lại từ đầu. |
| Q-08 | GD1: Admin CRM giữ đăng nhập cũ (đã vá bảo mật). Tuần cuối GD1 chuyển sang session LMS. |
| Q-09 | Danh mục khóa vẫn ở `src/data/coursesData.ts`; `Course.slug` trong LMS trùng slug web chính để nút "Vào học" liên kết được. Hợp nhất ở GD2. |
| Q-10 | Docker Compose cho `postgres`, `api` (bỏ Redis ở GĐ1); SPA build tĩnh do Nginx phục vụ. Web chính giữ PM2. |
| Q-11 | Giả định VPS 2 vCPU / 4 GB / 80 GB, Ubuntu 22.04+. Script `lms/scripts/check-vps.sh` kiểm tra trước khi triển khai. |
| Q-12 | **Cloudflare R2** ở production (S3 API, bucket private). **MinIO** trong Docker cho dev/test. Code chỉ dùng S3 API nên đổi được. |
| Q-13 | Thêm bản ghi A `lms` → IP VPS; SSL bằng Certbot. |

## 3. Tài khoản và đăng nhập

| # | Quyết định |
|---|---|
| Q-14 | Username = **tên + chữ cái đầu họ và đệm**, không dấu, chữ thường: *Nguyễn Văn An* → `an.nv`. Trùng thì thêm số: `an.nv2`, `an.nv3`. |
| Q-15 | Mật khẩu tạm: **8 ký tự** chữ thường + số, bỏ ký tự dễ nhầm (`0 o 1 l i`), in dạng `kx7m-p4qa` (dấu gạch chỉ để dễ đọc, khi gõ có hoặc không đều được). Bắt đổi ở lần đăng nhập đầu. Mật khẩu mới tối thiểu 8 ký tự; HS được đánh dấu **"học sinh nhỏ"** (lớp 6–7) được phép 6 ký tự. |
| Q-16 | Khoá **theo tài khoản**: 5 lần sai liên tiếp → khoá 15 phút. Rate limit **theo IP: 60 lần đăng nhập/phút** (đủ cho phòng máy 35 HS dùng chung NAT). |
| Q-17 | Giữ tài khoản qua các năm học (username không chứa tên lớp). |
| Q-18 | Phát hiện Zalo in-app browser → ẩn nút Google, hiện hướng dẫn "Mở bằng trình duyệt" + nút sao chép link. |
| Q-19 | GD1 **không gửi email**. Người ngoài lớp làm bài mở bằng **Google**; quên mật khẩu → GV đặt lại. Đăng ký email + Brevo ở GD1.5. |
| Q-20 | Một tài khoản có nhiều vai trò (`roles[]`); nút chuyển vai trò ở GD2. |
| Q-21 | TOTP admin ở GD1.5. Trong GD1 admin dùng mật khẩu ≥ 12 ký tự. |
| Q-22 | Không tick "Ghi nhớ" → phiên 12 giờ; tick → 30 ngày. Có nút **"Đăng xuất mọi thiết bị"**. Mặc định **không** tick. |

## 4. Khóa, lớp, bài tập

| # | Quyết định |
|---|---|
| Q-23 | Trợ giảng gán **theo từng lớp** (`Enrollment.role = TA`). Vai trò hệ thống `ASSISTANT` chỉ để vào giao diện GV. |
| Q-24 | Lớp khóa trả phí và lớp ôn thi: **duyệt tay**. Lớp trường: tự động. GV đổi được theo lớp. |
| Q-25 | "Vào học" → lớp đang hoạt động mới nhất của khóa; có ≥ 2 lớp thì hiện danh sách chọn. |
| Q-26 | 3 mốc: `openAt` (mở), `dueAt` (hạn), `closeAt` (đóng hẳn). Mặc định `closeAt = dueAt + 7 ngày`; chính sách "Không nhận muộn" thì `closeAt = dueAt`. |
| Q-27 | Giờ hạn mặc định **21:00** (tránh HS thức khuya, trước khung cấm push 22h). GV đổi được. "Hạn 23:59" nghĩa là trước **23:59:00**. |
| Q-28 | "Thiếu bài = 0" **tính khi hiển thị** sau `closeAt` nếu GV bật, không ghi vào DB (đổi ý không phải sửa dữ liệu). |
| Q-29 | GV tự đặt nhóm điểm theo lớp, tổng trọng số = 100 %. Mặc định 2 nhóm: Bài tập 40 %, Kiểm tra 60 %. Bài không gán nhóm → Bài tập. |
| Q-30 | Nhân bản khóa: dời mọi mốc theo **số ngày lệch** giữa 2 ngày khai giảng, giữ nguyên giờ. |
| Q-31 | Bài mở/công khai bắt buộc đăng nhập; tối đa **5 lần nộp/bài/người/ngày**. |
| Q-32 | Đúng: bài "Mở có mã" chỉ lộ đề bài, không lộ bài học của khóa. |

## 5. Nộp bài

| # | Quyết định |
|---|---|
| Q-33 | Sau khi GV đã trả bài: chỉ nộp lại được khi GV "Yêu cầu làm lại". GV chấm phiên bản mới nhất; lưu `gradedVersion`. |
| Q-34 | "Rút bài" = đánh dấu phiên bản cuối là `WITHDRAWN`, giữ lịch sử. Chỉ rút được trước `dueAt` và khi chưa chấm. |
| Q-35 | HEIC chuyển sang JPG **ở trình duyệt** (tải thư viện khi cần). Chuyển lỗi → nộp nguyên bản HEIC, GV tải về xem. |
| Q-36 | 50 MB/file đủ cho dự án Godot nén. Cho nộp **.mp4** (xem bằng thẻ `<video>`); GV nâng giới hạn theo bài, tối đa 100 MB/lần nộp. |
| Q-37 | `.sb3 .gd .ino .zip` ở GD1: tải xuống; file text xem có tô màu. |
| Q-38 | Giữ file bài nộp **2 năm** sau khi lớp lưu trữ, rồi xoá file (giữ điểm và nhận xét). |
| Q-39 | Mã biên nhận dạng `TA-7K3M-9Q2P` (Crockford base32, không có `I L O U`). Không gửi email. |

## 6. Chấm bài

| # | Quyết định |
|---|---|
| Q-40 | Trừ điểm muộn trên điểm gốc, **làm tròn 0,25 ở bước cuối** (nửa lên). Ví dụ 8,6 × 0,9 = 7,74 → **7,75**. |
| Q-41 | Số ngày muộn = **làm tròn lên theo từng 24 giờ** kể từ `dueAt` (muộn 1 phút = 1 ngày; muộn 24 giờ 1 phút = 2 ngày). |
| Q-42 | "Khoá điểm" = GV bấm **Chốt điểm** cho lớp (`Class.gradesLockedAt`). Sau đó trợ giảng không sửa được; admin sửa phải kèm lý do. |
| Q-43 | GD1: nhận xét chung, có thể trích số dòng. Nhận xét gắn dòng ở GD1.5. |
| Q-44 | GD1: PDF xem trực tiếp; Office chỉ tải về. LibreOffice ở GD1.5 (worker giới hạn 1 tiến trình, 512 MB). |
| Q-45 | Bài mẫu chia sẻ mặc định **ẩn tên** ("Bài mẫu 1"); GV bật hiện tên nếu cần. |

## 7. Thông báo, phụ huynh, dữ liệu cá nhân

| # | Quyết định |
|---|---|
| Q-46 | GD1 chỉ thông báo in-app. |
| Q-47 | Đồng ý của phụ huynh: lớp khóa trả phí thu bằng **phiếu đăng ký** (có mẫu PDF); GV tick "Đã có đồng ý của phụ huynh" khi import. Tài khoản HS dưới 18 tuổi chưa có đồng ý thì **không đăng nhập được**. Lưu `guardianConsentAt` + `consentMethod`. |
| Q-48 | Chưa dùng cho lớp ở trường tới khi có **văn bản đồng ý của nhà trường**. |
| Q-49 | File import GD1: **họ tên** (bắt buộc), **ngày sinh** (tuỳ chọn, để phân biệt trùng tên), **ghi chú lớp** (tuỳ chọn). SĐT phụ huynh thêm ở GD2. |
| Q-50 | Zalo OA + ZNS ở GD2; giả định chưa có OA, cần đăng ký từ tháng 3/2027. |
| Q-51 | Ngân sách ngoài VPS + tên miền ≤ 300.000 đ/tháng. R2 miễn phí 10 GB đầu, sau đó ~0,015 USD/GB (200 GB ≈ 75.000 đ/tháng). |

## 8. Giao diện

| # | Quyết định |
|---|---|
| Q-52 | Dùng chung token màu, font của web chính (`src/index.css`, `docs/design/UI-SPEC-v2.md`); copy sang `lms/apps/web/src/styles/tokens.css`. |
| Q-53 | Mọi chuỗi giao diện đi qua `t()` (từ điển tự viết, không thêm thư viện) để thêm tiếng Anh ở GD2. |
| Q-54 | Thiết bị chính: Android giá rẻ (màn 360 px) và máy phòng tin Windows 10 + Chrome. Hỗ trợ Chrome ≥ 109, Safari ≥ 16.4, Firefox ESR, Zalo in-app. |
| Q-55 | Màn chấm tối ưu cho ≥ 1024 px; trên điện thoại hiện 1 cột với 2 tab "Bài nộp / Chấm". |

## 9. Quyết định kỹ thuật phát sinh

| Chủ đề | Quyết định | Lý do |
|---|---|---|
| Session | Bảng `Session` trong PostgreSQL; cookie chứa token ngẫu nhiên 32 byte, DB lưu **SHA-256 của token** | Lộ DB không lộ phiên; không phụ thuộc Redis ở GD1 |
| CSRF | Cookie `SameSite=Lax` + kiểm tra header `Origin` trên mọi request ghi (POST/PUT/PATCH/DELETE) | Không cần token CSRF riêng cho SPA |
| Mật khẩu | `@node-rs/argon2` (argon2id, bản dựng sẵn, cài được trên Windows không cần build tools) | |
| Rate limit | Bộ nhớ trong tiến trình (API chạy 1 tiến trình ở GD1) | Chuyển Redis khi scale |
| Job nền | Bộ chạy định kỳ trong tiến trình API (5 phút, idempotent qua `dedupeKey`); kiểm tra file chạy ngay lúc nộp; ZIP stream trực tiếp | Không cần Redis/BullMQ ở GĐ1 |
| Trạng thái bài nộp | Lưu `Submission` (từng phiên bản) + `Grade` (1 bản/HS/bài); trạng thái hiển thị **suy ra** từ 2 bảng | Không có trạng thái lệch nhau |
| Thời gian | DB lưu UTC; mọi hiển thị và so hạn theo `Asia/Ho_Chi_Minh`; giờ nộp lấy từ server | |
| Vai trò hệ thống | `ADMIN`, `ASSISTANT`, `STUDENT`, `PARENT`. "Học viên tự do" = `STUDENT` chưa có lớp | |
| Lỗi API | `{ code, message, fields? }`, `message` tiếng Việt | Theo SRS |

## Nhật ký thay đổi
- 14/12/2026: bản đầu.
