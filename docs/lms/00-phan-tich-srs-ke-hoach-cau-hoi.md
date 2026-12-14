# LMS TA Tech Academy – Phân tích SRS, đầu công việc, câu hỏi cần chốt

Nguồn: `SRS – LMS TA Tech Academy` (14/12/2026). Đối chiếu với code hiện tại của repo `TA-TECH-ACADEMY` (commit `be44dcd`).

---

## A. Hiện trạng repo (trả lời một phần câu hỏi mở số 1 của SRS)

SRS giả định "web chính là SPA, chưa có tài khoản". Thực tế **đã có** backend và tài khoản, nhưng ở mức prototype:

| Hạng mục | Hiện trạng | Hệ quả cho LMS |
|---|---|---|
| Backend | Express 4 trong `server.ts` (1 file ~500 dòng) | SRS yêu cầu Express 5, routes→controllers→services→repositories → viết mới |
| Lưu dữ liệu | **File JSON** `data/users.json`, `data/leads.json` (qua `server/db.ts`). `prisma/schema.prisma` có nhưng **không dùng** (còn tên cũ "Nexus IT & AI Academy") | Không có CSDL thật; PM2 chạy `cluster` `instances: "max"` + ghi file JSON → nguy cơ ghi đè/mất lead |
| Mật khẩu | HMAC-SHA256 với salt cố định, so sánh `===` (không constant-time) | Không đạt argon2id; phải bắt đặt lại mật khẩu khi chuyển |
| Token | Tự ký HMAC, lưu **localStorage**, nhận cả qua `?token=` trên URL | Trái SRS ("không JWT trong localStorage"); token lộ qua log Nginx/history |
| Secret | `JWT_SECRET`, `AUTH_SALT` có **giá trị fallback hardcode** | Nếu `.env` thiếu → ai đọc repo cũng ký được token admin |
| Dữ liệu cá nhân | `data/leads.json`, `data/users.json` **đang được commit vào git** | Cần gỡ khỏi git + xem xét xoá lịch sử (SĐT phụ huynh) |
| LMS cũ | `src/components/LmsPortal.tsx` là demo tĩnh (dữ liệu cứng) | Bỏ khi có LMS thật, thay bằng nút "Vào lớp học" |
| Package manager | `package-lock.json` (npm) | SRS + máy thầy dùng pnpm → LMS dùng pnpm workspace |

**Việc gấp, độc lập với LMS (nên làm ngay, ~2–3 giờ):** gỡ fallback secret, gỡ `data/*.json` khỏi git, bỏ `?token=`, chuyển PM2 về 1 instance cho tới khi có DB thật.

---

## B. Đầu công việc GD1 (MVP)

Ước lượng theo giờ làm thực (có AI hỗ trợ). Tổng ≈ **150–170 giờ** ≈ 10–11 tuần ở 15 giờ/tuần → **vượt 6–8 tuần của SRS ~40%**. Xem câu hỏi Q-01 về cắt phạm vi.

| # | Epic | Đầu việc chính | Giờ ước |
|---|---|---|---|
| E0 | Chốt thiết kế | Trả lời câu hỏi mục C; ADR kiến trúc; Prisma schema đầy đủ (bổ sung model thiếu, mục D); wireframe 6 màn chính (HS dashboard, nộp bài, GV hàng chờ chấm, màn chấm, bảng điểm, import) | 10 |
| E1 | Hạ tầng | DNS `lms.` + SSL; Docker Compose (Postgres 16, Redis, MinIO hoặc R2); Nginx vhost + `client_max_body_size`; pnpm monorepo `apps/web`, `apps/api`, `packages/shared`; GitHub Actions (typecheck, lint, test, build, deploy); `.env.example` | 12 |
| E2 | Auth | Model User mới (username/email tùy chọn, roles[]); argon2id; session store Redis + cookie `.tuananhtinhoc.info.vn`; login username/email; Google OAuth; đăng ký email + xác minh; đổi mật khẩu lần đầu; quên mật khẩu (email / GV reset); khoá 15 phút sau 5 lần sai; rate limit; validate `next`; TOTP cho admin; CSRF; `GET /auth/me` + CORS | 22 |
| E3 | Tích hợp web chính | Nút Đăng nhập (header + hamburger, ≥ 44 px); gọi `/auth/me` để hiện avatar + "Vào lớp học"; nút "Vào học" trên trang khóa học; gỡ `LoginModal`/`AuthContext`/`LmsPortal` cũ; chuyển trang Admin CRM sang session mới | 5 |
| E4 | Tài khoản hàng loạt | Import CSV/XLSX (preview, báo lỗi từng dòng, chống trùng); sinh username + mật khẩu tạm; in phiếu đăng nhập PDF/A4 (8 phiếu/trang, có QR); reset, khoá tài khoản; audit log | 10 |
| E5 | Khóa – lớp – bài học | CRUD Course/Module/Lesson; Markdown editor + nhúng YouTube/PDF/Scratch/Colab/Wokwi; kéo thả thứ tự; trạng thái Nháp/Lên lịch/Đã mở; Class + mã lớp + QR + duyệt tay/tự động; gán trợ giảng; nhân bản khóa và dời hạn | 16 |
| E6 | Bài tập | Assignment + AssignmentTarget (4 phạm vi); hạn mở/hạn nộp/hạn đóng; chính sách nộp muộn; thang điểm; Rubric (≤ 8 tiêu chí); giao 1 bài cho nhiều lớp với hạn riêng; lên lịch đăng | 12 |
| E7 | Nộp bài | Presigned upload trực tiếp lên storage; kiểm tra magic bytes sau upload (worker); chặn file thực thi; HEIC→JPG + nén ≤ 2 MB; nhiều file/lần; văn bản Markdown tự lưu nháp; link; phiên bản + nộp lại + rút; mã biên nhận; giờ server; tính "Muộn"; thử lại khi mất mạng | 18 |
| E8 | Chấm bài | Màn chia đôi + phím tắt; viewer PDF, ảnh (zoom/xoay), code (tô màu + nhận xét theo dòng), ZIP (cây thư mục, xem file text), link/YouTube; Office→PDF (LibreOffice worker); rubric bấm chọn; thư viện nhận xét mẫu; điểm nháp → trả hàng loạt; yêu cầu làm lại + gia hạn riêng; sửa điểm đã trả bắt buộc lý do | 22 |
| E9 | Bảng điểm & xuất | Ma trận HS × bài; trọng số theo nhóm (BT/KT); điểm TB có trọng số; xuất XLSX; tải ZIP `<STT>_<HoTen>/` (worker, link tải hết hạn) | 9 |
| E10 | Màn học sinh | Dashboard "hôm nay em cần làm gì"; Lớp của tôi + tham gia bằng mã/QR; danh sách bài + lọc; bảng điểm cá nhân; Không gian mở + nhập mã | 9 |
| E11 | Thông báo in-app | Model Notification; chuông + badge; bài mới, nhắc 24 h/2 h (BullMQ), quá hạn, đã trả bài; gộp tin cho GV 30 phút; cài đặt bật/tắt | 7 |
| E12 | Bảo mật & quyền riêng tư | Middleware RBAC + kiểm tra sở hữu; test IDOR; helmet/CSP/HSTS; audit log; trang chính sách quyền riêng tư; luồng đồng ý của phụ huynh; xuất/xoá dữ liệu theo yêu cầu (thủ công ở GD1) | 8 |
| E13 | Vận hành | Log JSON + request id; cảnh báo 5xx/disk (Telegram bot đã có); backup Postgres + storage hằng ngày, 1 bản ngoài VPS; diễn tập khôi phục; load test 40 HS nộp 10 MB đồng thời; PWA tối thiểu (manifest + icon) | 10 |
| E14 | Thí điểm & nghiệm thu | Seed dữ liệu lớp thật; hướng dẫn 1 trang cho HS (ảnh chụp màn hình); chạy 10 kịch bản nghiệm thu mục 11 SRS; 2 tuần hỗ trợ lớp thí điểm; sửa lỗi | 10 |

**Thứ tự gợi ý (đường găng):** E0 → E1 → E2 → E5 → E6 → E7 → E8 → E9; E3, E4, E10, E11 xen kẽ; E12, E13 chạy song song từ tuần 3; E14 cuối.

**Mốc kiểm tra giữa kỳ:** cuối tuần 4 phải demo được "GV tạo lớp → giao bài → HS đăng nhập bằng phiếu → nộp ảnh → nhận mã biên nhận". Nếu chưa được → cắt phạm vi E8/E9 (xem Q-01).

GD2, GD3 giữ nguyên theo SRS mục 11; chỉ chia nhỏ khi GD1 xong.

---

## C. Mâu thuẫn và lỗ hổng trong SRS

1. **Rate limit 10 request/phút/IP cho `/login` sẽ chặn cả phòng máy.** 35 HS ở trường đi ra Internet qua 1 IP NAT → em thứ 11 bị chặn. Tương tự khoá tài khoản theo IP.
2. **Google OAuth không chạy trong Zalo in-app browser** (Google chặn webview, lỗi `disallowed_useragent`). SRS yêu cầu hỗ trợ Zalo in-app và HS hay bấm link từ Zalo.
3. **"Nộp trong ≤ 3 thao tác từ thông báo"** nhưng GD1 chỉ có thông báo in-app → HS phải tự mở LMS trước. Chỉ tiêu này chỉ đo được khi có Web Push/Zalo (GD2).
4. **Đồng ý của phụ huynh khi tạo tài khoản (GD1)** nhưng tài khoản phụ huynh là GD2 và tài khoản HS do GV import → chưa rõ ai bấm "đồng ý", bằng cách nào.
5. **Nhóm điểm (BT 40 %, KT 60 %)** có trong GV-10 nhưng data model không có trường category/weight trên Assignment.
6. **"Trợ giảng không được sửa điểm đã khoá"** – SRS không định nghĩa "khoá điểm" (khác "đã trả").
7. **Hạn nộp 23:59 vs nộp 23:59:59** – cần định nghĩa `dueAt` là 23:59:00 hay 23:59:59.999. Kịch bản nghiệm thu đòi 23:59:59 là "Muộn" → `dueAt = 23:59:00`, giao diện phải hiển thị "trước 23:59".
8. **HEIC → JPG ở server:** `sharp` bản dựng sẵn không giải mã HEIC → cần libvips build riêng hoặc chuyển ở trình duyệt.
9. **Office → PDF bằng LibreOffice ở GD1** ngốn 300–500 MB RAM mỗi tiến trình trên VPS dùng chung web chính.
10. **Xem ZIP trên web** cần chống zip bomb (giới hạn số file, tổng dung lượng giải nén).
11. **Uptime 99,5 %** với 1 VPS dùng chung + không có bản dự phòng → chỉ đạt nếu deploy không downtime và VPS ổn định.
12. **"Vào học" dẫn tới `/courses/:slug`** nhưng HS học theo **Lớp**; 1 HS có thể ở 2 lớp của cùng 1 khóa.
13. **Course trùng 2 nơi:** web chính có danh mục khóa (giá, ảnh, mô tả) trong `coursesData.ts`; LMS có Course riêng → cần chọn nguồn gốc.
14. Data model thiếu: `Rubric`/`RubricCriterion`, `CommentTemplate`, `Session`, `ParentInvite`, `Category/weight`, `Extension` (gia hạn riêng từng HS), `UploadIntent` (upload chưa xác nhận), `LessonProgress`, `TotpSecret`, `ConsentRecord`.
15. Thời lượng GD1 6–8 tuần ít hơn ước tính thực (~10–11 tuần).

---

## D. Câu hỏi cần chốt

Mỗi câu có **đề xuất mặc định**; thầy chỉ cần trả lời câu nào muốn khác.

### D1. Phạm vi và lịch
- **Q-01.** GD1 ước 150–170 giờ (~11 tuần). Chọn: (a) giữ phạm vi, chấp nhận 11 tuần; (b) cắt để giữ 8 tuần: hoãn Office→PDF, nhận xét theo dòng code, xem ZIP, TOTP, đăng ký tự do email sang GD1.5. *Đề xuất: (b).*
- **Q-02.** Lớp thí điểm cụ thể là lớp nào (khóa trả phí hay lớp trường), bao nhiêu HS, khối mấy, ngày bắt đầu? Có cứng ngày khai giảng không?
- **Q-03.** Ai làm: chỉ thầy, hay có người khác (người viết SRS) cùng code/test? Ai chấp nhận nghiệm thu?
- **Q-04.** Ngày "chốt" trả lời các câu hỏi này để khởi động E1?

### D2. Kiến trúc và hiện trạng
- **Q-05.** LMS là **repo mới** (`lms/` monorepo như SRS) hay đặt trong repo này? *Đề xuất: repo mới, web chính chỉ đổi nút + gọi `/auth/me`.*
- **Q-06.** Web chính có nên chuyển lead/booking từ JSON sang chung Postgres với LMS không? Nếu có, trong GD1 hay sau? *Đề xuất: dùng chung Postgres server, DB riêng; chuyển lead sau GD1.*
- **Q-07.** Tài khoản hiện có trong `data/users.json` (admin + HS mẫu): có HS thật nào cần giữ không, hay tạo lại từ đầu?
- **Q-08.** Trang Admin CRM (lead, booking) giữ ở web chính và đăng nhập bằng session LMS? *Đề xuất: có.*
- **Q-09.** Danh mục khóa học: nguồn gốc ở LMS (web chính đọc API công khai) hay giữ `coursesData.ts` và LMS chỉ lưu slug liên kết? *Đề xuất: GD1 giữ `coursesData.ts`, LMS lưu `slug` trùng; GD2 hợp nhất.*
- **Q-10.** Express 5 + Docker cho API, hay giữ PM2 như web chính? *Đề xuất: API, worker, Postgres, Redis chạy Docker Compose; web chính giữ PM2.*
- **Q-11.** Cấu hình VPS (vCPU, RAM, ổ đĩa, nhà cung cấp, Ubuntu bản mấy)? Đang chạy những gì khác trên đó?
- **Q-12.** Storage: Cloudflare R2 (~0,015 USD/GB/tháng, không phí egress, dữ liệu ngoài VPS) hay MinIO tự host (tốn ổ VPS, phải backup riêng)? *Đề xuất: R2.*
- **Q-13.** Domain đang quản lý DNS ở đâu (Cloudflare, nhà đăng ký VN)? Có được tạo subdomain `lms.` không?

### D3. Tài khoản và đăng nhập
- **Q-14.** Định dạng username tự sinh? Ví dụ `an.nv.8a3` (tên + họ đệm viết tắt + lớp), hay `hs2026001` (số thứ tự)? Trùng tên xử lý thế nào?
- **Q-15.** Mật khẩu tạm: 6 chữ số dễ gõ cho lớp 6, hay 8 ký tự chữ+số? Có cho HS lớp 6–7 giữ mật khẩu 6 ký tự vĩnh viễn không?
- **Q-16.** Phòng máy trường dùng chung 1 IP: rate limit theo **tài khoản + IP** (10 lần sai/tài khoản, 100 request/phút/IP)? *Đề xuất: có.*
- **Q-17.** HS lên lớp/chuyển năm học: giữ nguyên tài khoản (username không chứa tên lớp) hay cấp mới?
- **Q-18.** Trong Zalo in-app browser: ẩn nút Google và hiện hướng dẫn "Mở bằng trình duyệt", hay chỉ hiện lỗi khi bấm? *Đề xuất: phát hiện Zalo UA → hiện nút "Mở trong Chrome/Safari" thay nút Google.*
- **Q-19.** Đăng ký tự do (email) có cần trong GD1 không, khi bài tập mở có thể dùng tài khoản Google? Nếu cần: dịch vụ email nào (Gmail SMTP hiện có giới hạn ~500 thư/ngày, Brevo free 300 thư/ngày, Resend free 3.000 thư/tháng)?
- **Q-20.** Một người vừa là phụ huynh vừa là HS khoá khác (người đi làm) – có cần chuyển vai trò trong cùng 1 tài khoản không?
- **Q-21.** TOTP cho admin trong GD1 hay GD2? Trợ giảng có bắt buộc TOTP không?
- **Q-22.** Phiên 12 giờ: HS làm bài trên máy phòng tin dùng chung → có cần nút "Đăng xuất khỏi mọi thiết bị" và tự đăng xuất khi đóng trình duyệt trên máy trường không?

### D4. Khóa, lớp, bài tập
- **Q-23.** Trợ giảng là vai trò **theo từng lớp** (Enrollment role TA) hay vai trò toàn hệ thống? *Đề xuất: theo lớp.*
- **Q-24.** HS tham gia lớp khóa trả phí bằng mã lớp: mặc định **duyệt tay** (để đối chiếu học phí)? Lớp trường: tự động?
- **Q-25.** "Vào học" từ web chính khi HS có 2 lớp cùng khóa → vào lớp mới nhất hay chọn lớp?
- **Q-26.** Định nghĩa 3 mốc: `openAt` (mở), `dueAt` (hạn), `closeAt` (sau mốc này không nhận nữa kể cả muộn). Đồng ý không? Mặc định `closeAt = dueAt + 7 ngày`?
- **Q-27.** Hạn mặc định khi giao bài: 23:59 ngày X (hiểu là trước 23:59:00)? Hay 21:00 để HS không thức khuya?
- **Q-28.** "Thiếu bài → điểm 0": áp dụng tự động tại `closeAt`, hay GV bấm "Chốt bài" thủ công?
- **Q-29.** Nhóm trọng số: cố định 2 nhóm (Bài tập, Kiểm tra) hay GV tự đặt nhiều nhóm (TX, GK, CK, Dự án)? Bài không thuộc nhóm nào tính thế nào?
- **Q-30.** Nhân bản khóa sang đợt mới: dời hạn theo **số ngày lệch** từ ngày khai giảng, hay theo **buổi học** (T7/CN) ? *Đề xuất: số ngày lệch, GD1.*
- **Q-31.** Bài tập mở/công khai có cần chống spam (1 người nhiều tài khoản, nộp rác) không? Có giới hạn số lượt nộp/ngày?
- **Q-32.** Bài tập mở thuộc khóa trả phí (phạm vi "Mở có mã") được xem đề bài nhưng **không** xem bài học liên quan – đúng không?

### D5. Nộp bài
- **Q-33.** Nộp lại sau khi GV **đã trả bài** (không có yêu cầu làm lại) có được không? GV chấm phiên bản nào – mới nhất?
- **Q-34.** "Rút bài" nghĩa là xoá phiên bản cuối, hay đánh dấu "chưa nộp" nhưng giữ lịch sử? Có được rút sau hạn?
- **Q-35.** HEIC: chuyển ở **trình duyệt** (thư viện heic2any, ~1 MB tải thêm, chỉ khi cần) hay ở server? *Đề xuất: trình duyệt + giữ bản gốc.*
- **Q-36.** Giới hạn 50 MB/file đủ cho dự án Godot nén chưa? Video quay màn hình (mp4) có cho nộp không (SRS chưa liệt kê)?
- **Q-37.** File `.sb3`, `.gd`, `.ino`, `.zip` ở GD1 chỉ tải xuống/xem text, không chạy – đồng ý?
- **Q-38.** Giữ bài nộp bao lâu sau khi lớp lưu trữ (1 năm, 3 năm, mãi mãi)? Ảnh hưởng chi phí storage.
- **Q-39.** Mã biên nhận dạng nào (ví dụ `TA-7K3M-9Q2P`)? Có cần gửi email biên nhận không?

### D6. Chấm bài
- **Q-40.** Thang 10 làm tròn 0,25: làm tròn **sau** khi trừ điểm muộn hay trước? Ví dụ 8,6 – 10 % = 7,74 → 7,75.
- **Q-41.** Trừ muộn tính theo **ngày lịch** (sau 00:00 là ngày thứ 2) hay theo **24 giờ** từ hạn?
- **Q-42.** "Khoá điểm" là gì: tự khoá sau khi trả bài X ngày, hay GV khoá theo học kỳ?
- **Q-43.** Nhận xét gắn dòng code ở GD1 có bắt buộc không, hay nhận xét chung + trích dẫn dòng là đủ (cắt ~6 giờ)?
- **Q-44.** Office → PDF ở GD1, hay GD1 chỉ cho tải file Office về và yêu cầu HS nộp PDF? *Đề xuất: GD1 hiển thị bằng trình xem Office dạng chỉ text + nút tải; LibreOffice sang GD2.*
- **Q-45.** Bài mẫu được chia sẻ cho cả lớp: ẩn tên HS hay hiện tên? Cần HS đồng ý không?

### D7. Thông báo, phụ huynh, dữ liệu cá nhân
- **Q-46.** GD1 có cần gửi **email** khi trả bài không (SRS ghi "In-app, email")? Hay in-app thuần?
- **Q-47.** Lớp trường (dưới 18 tuổi, do GV import): đồng ý của phụ huynh lấy bằng giấy (phiếu ký) hay bằng form online khi HS đăng nhập lần đầu?
- **Q-48.** Trường nơi thầy dạy đã cho phép dùng hệ thống ngoài để lưu bài HS chưa? Có văn bản/yêu cầu nào (lưu server tại VN, không đưa ảnh HS lên mạng)?
- **Q-49.** Cột "ngày sinh" và "SĐT phụ huynh" trong file import có thật sự cần ở GD1 không? *Đề xuất: GD1 chỉ họ tên + lớp; SĐT thêm ở GD2 khi có phụ huynh.*
- **Q-50.** Zalo OA đã có chưa (đã xác thực doanh nghiệp/cá nhân)? Ước bao nhiêu tin ZNS/tháng để tính phí?
- **Q-51.** Ngân sách tối đa/tháng (SRS mặc định ≤ 300.000 đ) có gồm tên miền + VPS hiện tại không?

### D8. Giao diện
- **Q-52.** LMS dùng chung hệ thiết kế với web chính (`docs/design/UI-SPEC-v2.md`: xanh dương TA, Fraunces, sáng/tối) không? *Đề xuất: có, tách thành `packages/ui`.*
- **Q-53.** Giao diện tiếng Anh: chuẩn bị i18n từ đầu (mọi chuỗi qua hàm `t()`) dù GD1 chỉ có tiếng Việt? *Đề xuất: có.*
- **Q-54.** Thiết bị HS chủ yếu: điện thoại Android giá rẻ, máy phòng tin (Windows, trình duyệt gì, bản mấy), iPad? Có máy nào còn Windows 7/Chrome cũ không?
- **Q-55.** GV chấm chủ yếu trên laptop hay điện thoại? Màn chấm chia đôi chỉ tối ưu cho ≥ 1024 px được không?

---

## E. Rủi ro chính

| Rủi ro | Xác suất | Ảnh hưởng | Giảm thiểu |
|---|---|---|---|
| GD1 trễ do phạm vi lớn | Cao | Lớp thí điểm lùi | Cắt theo Q-01, mốc demo tuần 4 |
| VPS dùng chung quá tải (LibreOffice, upload) | TB | Web chính chậm, mất lead | Upload thẳng R2; giới hạn worker 1 tiến trình; theo dõi RAM |
| Mất bài nộp | Thấp | Mất uy tín | Xác nhận lưu xong mới báo "Đã nộp"; backup ngoài VPS; diễn tập khôi phục |
| Lộ dữ liệu HS (IDOR, file public) | TB | Pháp lý (NĐ 13/2023) | Test IDOR tự động, signed URL 10 phút, bucket private |
| HS không đăng nhập được ở phòng máy (NAT, Zalo webview) | Cao | Thí điểm thất bại | Q-16, Q-18; phiếu đăng nhập có QR |
