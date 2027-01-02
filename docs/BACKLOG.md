# Việc còn lại của TA Tech Academy (cập nhật 02/01/2027)

Người làm: **Thầy** = cần thầy quyết định hoặc cung cấp; **Code** = giao cho AI/lập trình được ngay.

## Trạng thái kiểm tra 02/01/2027

- [x] PR 11 và PR 12 đã merge vào `main` (`d41ed1b`).
- [x] CI trên `main` đạt: typecheck, test, build, audit, quét secret.
- [ ] Deploy `main` lên VPS. Site thật vẫn là bản cũ: `/api/openings` và `/api/auth/forgot-password` trả 404, `/quyen-rieng-tu` chưa có nội dung.
- [ ] Email tới hộp thư thật: chưa có bằng chứng, chỉ thử được sau khi deploy và cấu hình Gmail.

Thứ tự đề nghị: A0 → A3a → A2 → A2b → A2a → A7 → A3. Các việc này thầy làm hoặc giao người có quyền vào VPS.

## A. Trước khi đưa bản mới lên site thật
| # | Việc | Người làm | Xong khi |
|---|---|---|---|
| A0 | Điền đủ các biến `.env` bắt buộc của v2 theo `DEPLOYMENT_GUIDE.md` (**làm đầu tiên**) | Thầy | Script deploy qua được bước kiểm tra cấu hình |
| A1 | Đổi mật khẩu root VPS, chuyển sang SSH key, tắt đăng nhập bằng mật khẩu | Thầy | `ssh` bằng mật khẩu bị từ chối |
| A2 | Sửa Nginx trên VPS theo mục "VPS chạy chung với LMS trường học" trong `DEPLOYMENT_GUIDE.md` (**trước khi deploy**) | Thầy | `/api/openings` ra JSON của website, giáo viên vẫn đăng nhập được `/lms/giao-vien`, nộp được file 8 MB |
| A2a | Sau khi deploy v2, chạy `scripts/migrate-codex-sqlite.ts` chuyển dữ liệu từ `academy.sqlite` (bước 4–5 mục "Nâng cấp lên bản có LMS") | Thầy | Học viên cũ đăng nhập được bằng mật khẩu cũ, `/admin` chuyển sang `/quan-tri` |
| A2b | Nâng cấp VPS theo mục "Nâng cấp lên bản có LMS" trong `DEPLOYMENT_GUIDE.md`, đặt lại mật khẩu admin | Thầy | Đăng nhập được `/quan-tri`, dữ liệu cũ còn đủ |
| A3 | Cài lịch sao lưu theo mục "Sao lưu hằng ngày" trong `DEPLOYMENT_GUIDE.md` (script đã có), kéo một bản về máy, thử khôi phục 1 lần | Thầy | Có bản sao hôm qua và khôi phục được |
| A3a | Dọn bản release cũ của LMS trong `/home/ubuntu/lms-tuananhtinhoc/releases` (đĩa 83%), giữ bản đang chạy và 2 bản gần nhất | Thầy | `df -h /` còn trống từ 5 GB |
| A4 | Đọc duyệt 13 lộ trình, đặc biệt các lộ trình "nhận dạy theo yêu cầu" | Thầy | Bỏ lộ trình không muốn nhận |
| A5 | Đối chiếu dữ kiện AP CSP, IGCSE 0478 với PDF đề cương gốc | Thầy | Đúng năm thi |
| A6 | Chốt học phí kèm 1-1 và nhóm nhỏ cho lộ trình theo yêu cầu | Thầy | Có giá để ghi lên trang |
| A7 | Điền `GMAIL_USER`, `GMAIL_APP_PASSWORD` vào `.env` trên VPS rồi thử "Quên mật khẩu" bằng một email học viên thật | Thầy | Nhận được email và đặt lại được mật khẩu |

## B. Trong 2 tuần đầu có học viên dùng LMS
| # | Việc | Người làm | Xong khi |
|---|---|---|---|
| B3 | Email/Zalo nhắc bài sắp hết hạn và khi có điểm | Code | Nhận nhắc trước hạn 24 giờ |
| B4 | Ảnh thầy, sản phẩm học viên thật (phụ huynh đồng ý) | Thầy | Hiện trên trang chủ |
| B5 | Đọc duyệt nội dung `/quyen-rieng-tu` (`src/content/privacy.ts`), nhất là mục trẻ em và thời gian lưu | Thầy | Nội dung đúng cách thầy đang làm |
| B6 | Khai báo Google Search Console, gửi sitemap, thử xem trước link trên Zalo | Thầy | Google lập chỉ mục trang lộ trình |

## C. Nâng cấp tiếp
| # | Việc | Người làm |
|---|---|---|
| C1 | Chạy Python ngay trên trang tài liệu (Pyodide) | Code |
| C2 | Tự chấm bài Python bằng bộ test | Code |
| C3 | Báo cáo tiến độ gửi phụ huynh cuối học phần | Code |
| C4 | Video ngắn cho các bài Python được xem nhiều nhất | Thầy |
| C5 | Chuyển lưu trữ LMS từ file JSON sang PostgreSQL khi vượt khoảng 100 học viên | Code |
| C6 | Làm mới bảng Tuyển sinh cũ (chữ nhỏ, nền tối) | Code |
| C7 | Nâng các gói đang có cảnh báo bảo mật (`npm audit`), gồm zod 4 | Code |
| C8 | Thống nhất xưng hô "em"/"bạn" trong tài liệu; đổi tên một trong hai mục cùng gọi là "Học cùng AI" (`#hoc-cung-ai` ở trang chủ và `/hoc-cung-ai`) | Code |
| C9 | Chuyển thí nghiệm bài AI 02–10 từ `codex/ai-careers-article` sang v2 (`src/components/ai/AiModels.tsx`), làm tiếp bài 11–14 | Code |
| C11 | Đóng PR 8 sau khi v2 chạy ổn trên VPS (v2 đã có sẵn video này) | Thầy |
| C12 | Mở PR cho nhánh `claude/busy-noether-areakm` (sửa 13 điểm Học cùng AI, đã code xong, chưa có PR) | Thầy duyệt + Code |
| C10 | Soạn tài liệu HP3–HP7 Lập trình THCS (48 buổi) | Code |

## Đã chuyển từ PR 4 và PR 1 (23/12/2026)

- PR 4: 48 bài Học cùng AI (`/hoc-cung-ai`), bài "Nghề nào khó bị AI thay thế?" (`/tai-lieu/ai-nghe-nao-kho-bi-thay-the`), tra cứu cho phụ huynh (`/phu-huynh`, viết lại theo LMS mới, chỉ cần mã thầy cấp).
- PR 1: bài làm game 2D từ tranh vẽ tay (`/tai-lieu/godot-game-2d-tu-tranh-ve-tay`).
- Đã chuyển từ PR 4 (24/12): trình chạy Python trong trình duyệt + trang `/hoc-thu` (đủ 12/12 bài tương tác: Python, HSG, MOS, IC3, Scratch, dữ liệu).
- Đợt 6 (nhánh `claude/dot-6-chia-se-ket-qua`, chưa push): ảnh kết quả PNG + QR và giấy chứng nhận cụm (PNG A4 ngang).
- Đợt 7 (25/12): game Phi thuyền (bài học thử 13/13), thống kê học thử ẩn danh + tab "Học thử" trong khu thầy, che SĐT/email trước khi gửi Gemini.
- Không chuyển (thầy quyết 25/12): trợ lý AI chạy tại máy (Ollama) và chuỗi Gemini → Groq → Ollama.
- Lưu trữ SQLite của Codex: chưa chuyển, v2 đang lưu file JSON trong `DATA_DIR`. Chỉ làm nếu thầy yêu cầu. 43 kịch bản video đã có sẵn trên `main`.

## Đã làm (31/12/2026)

- B1 quên mật khẩu qua email, B2 sửa và khóa tài khoản học viên, B5 trang quyền riêng tư. Chi tiết trong `AI_HANDOFF.md`.
