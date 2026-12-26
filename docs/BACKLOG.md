# Việc còn lại của TA Tech Academy (cập nhật 23/12/2026)

Người làm: **Thầy** = cần thầy quyết định hoặc cung cấp; **Code** = giao cho AI/lập trình được ngay.

## A. Trước khi đưa bản mới lên site thật
| # | Việc | Người làm | Xong khi |
|---|---|---|---|
| A1 | Đổi mật khẩu root VPS, chuyển sang SSH key, tắt đăng nhập bằng mật khẩu | Thầy | `ssh` bằng mật khẩu bị từ chối |
| A2 | Cập nhật Nginx (`client_max_body_size`, gzip) theo `nginx.conf.example` | Thầy | Nộp được file 8 MB |
| A2a | Deploy v2: theo "Runbook deploy" trong `AI_HANDOFF.md` (25/12/2026), gồm chạy `scripts/migrate-codex-sqlite.ts` chuyển dữ liệu từ `academy.sqlite` | Thầy | Học viên cũ đăng nhập được bằng mật khẩu cũ, `/admin` chuyển sang `/quan-tri` |
| A2b | Nâng cấp VPS theo mục "Nâng cấp lên bản có LMS" trong `DEPLOYMENT_GUIDE.md`, đặt lại mật khẩu admin | Thầy | Đăng nhập được `/quan-tri`, dữ liệu cũ còn đủ |
| A3 | Sao lưu tự động `data/` mỗi ngày ra ngoài VPS, thử khôi phục 1 lần | Thầy + Code | Có bản sao hôm qua và khôi phục được |
| A4 | Đọc duyệt 13 lộ trình, đặc biệt các lộ trình "nhận dạy theo yêu cầu" | Thầy | Bỏ lộ trình không muốn nhận |
| A5 | Đối chiếu dữ kiện AP CSP, IGCSE 0478 với PDF đề cương gốc | Thầy | Đúng năm thi |
| A6 | Chốt học phí kèm 1-1 và nhóm nhỏ cho lộ trình theo yêu cầu | Thầy | Có giá để ghi lên trang |

## B. Trong 2 tuần đầu có học viên dùng LMS
| # | Việc | Người làm | Xong khi |
|---|---|---|---|
| B1 | Quên mật khẩu qua email | Code | Học viên tự đặt lại được |
| B2 | Sửa, khóa tài khoản học viên | Code | Khóa xong không đăng nhập được |
| B3 | Email/Zalo nhắc bài sắp hết hạn và khi có điểm | Code | Nhận nhắc trước hạn 24 giờ |
| B4 | Ảnh thầy, sản phẩm học viên thật (phụ huynh đồng ý) | Thầy | Hiện trên trang chủ |
| B5 | Trang chính sách quyền riêng tư (có dữ liệu trẻ em) | Thầy + Code | Link ở footer và form |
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
| C8 | Thống nhất xưng hô "em"/"bạn" trong tài liệu | Code |

## Đã chuyển từ PR 4 và PR 1 (23/12/2026)

- PR 4: 48 bài Học cùng AI (`/hoc-cung-ai`), bài "Nghề nào khó bị AI thay thế?" (`/tai-lieu/ai-nghe-nao-kho-bi-thay-the`), tra cứu cho phụ huynh (`/phu-huynh`, viết lại theo LMS mới, chỉ cần mã thầy cấp).
- PR 1: bài làm game 2D từ tranh vẽ tay (`/tai-lieu/godot-game-2d-tu-tranh-ve-tay`).
- Đã chuyển từ PR 4 (24/12): trình chạy Python trong trình duyệt + trang `/hoc-thu` (đủ 12/12 bài tương tác: Python, HSG, MOS, IC3, Scratch, dữ liệu).
- Đợt 6 (nhánh `claude/dot-6-chia-se-ket-qua`, chưa push): ảnh kết quả PNG + QR và giấy chứng nhận cụm (PNG A4 ngang).
- Đợt 7 (25/12): game Phi thuyền (bài học thử 13/13), thống kê học thử ẩn danh + tab "Học thử" trong khu thầy, che SĐT/email trước khi gửi Gemini.
- Không chuyển (thầy quyết 25/12): trợ lý AI chạy tại máy (Ollama) và chuỗi Gemini → Groq → Ollama.
- Lưu trữ SQLite của Codex: chưa chuyển, v2 đang lưu file JSON trong `DATA_DIR`. Chỉ làm nếu thầy yêu cầu. 43 kịch bản video đã có sẵn trên `main`.
