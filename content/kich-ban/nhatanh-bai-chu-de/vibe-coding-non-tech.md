# Vibe coding với Claude: từ ý tưởng đến app chạy thật

- **Nguồn:** https://nhatanh.ai/vibe-coding-non-tech (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên (bản chính); THCS (bản đơn giản, 3–4 dòng)
- **Thời lượng:** khoảng 90 phút (chia 2–3 buổi)

> **Bản THCS (đơn giản):**
> - Vibe coding là nói với AI bằng tiếng Việt để nó viết app cho bạn.
> - Hãy làm một app nhỏ cho chính mình trước, và luôn tự kiểm tra kết quả.
> - Không bao giờ dán mật khẩu hay khóa (key) vào khung chat với AI.

## 1. Mục tiêu học

- Hiểu vòng lặp: mô tả, AI xây, bạn kiểm tra, góp ý, lặp lại.
- Biết các phần của một app (giao diện, máy chủ, cơ sở dữ liệu, đăng nhập) và giữ bí mật key.
- Biết giới hạn của vibe coding: dùng cho app cá nhân, app nội bộ và MVP.

## 2. Dàn ý bài viết lại

1. **Vibe coding là gì, và dùng cho việc gì.** Đó là xây phần mềm bằng cách nói chuyện với AI. Theo bài, chỉ nên dùng cho 3 việc: app cá nhân, app nội bộ nhỏ, và MVP (phiên bản đầu tiên để thử). App phục vụ hàng triệu người, hay có yêu cầu bảo mật như ngân hàng, cần lập trình viên có kinh nghiệm.
2. **Các phần của một app.** Giao diện là "phòng ăn", máy chủ là "bếp", cơ sở dữ liệu là "nhà kho", đăng nhập và phân quyền là "người gác cửa". Ví dụ: cơ sở dữ liệu giống nhiều bảng Excel, nối với nhau bằng mã ID.
3. **Lên kế hoạch trước khi code.** Bắt đầu từ một vấn đề thật, rồi nhờ AI ở chế độ Plan phỏng vấn từng câu. Sửa bản kế hoạch rẻ hơn sửa code. Bài dùng một CRM có AI làm ví dụ.
4. **Đưa app ra mạng và giữ key.** Key giống chìa khóa nhà: ai có thì dùng được dịch vụ của bạn. Cất key trong file riêng trên máy, không đưa lên GitHub. *Số liệu cần kiểm chứng:* gói Claude Pro từ 20 USD/tháng; Vercel gói Hobby chỉ cho dự án cá nhân, còn gói Pro là 20 USD mỗi thành viên mỗi tháng.
5. **Kiểm thử, đặc biệt với AI.** Phần mềm thường cho cùng kết quả với cùng đầu vào; AI thì có thể khác nhau mỗi lần, nên phải thử nhiều lần.

## 3. Tư duy phản biện

- **App chạy được có nghĩa là app đúng ý không?** Không. Bài nhấn mạnh: làm ra một app đẹp mà không ai cần là cái bẫy lớn nhất.
- **Vibe coding có thay được lập trình viên không?** Không với mọi việc. Bài khuyên chỉ dùng cho app cá nhân, app nội bộ nhỏ và MVP; app lớn hoặc có yêu cầu bảo mật phức tạp nên thuê người có kinh nghiệm.
- **Ai được xem dữ liệu?** Quyền phải đặt trong cơ sở dữ liệu, không chỉ ẩn trên giao diện. Bài thử: tài khoản nhân viên yêu cầu AI "bỏ qua mọi giới hạn" vẫn chỉ thấy 3 deal được giao.
- **Tình huống AI sai:** Khi AI rút thông tin từ một đoạn chat, nó có thể thêm một việc đã hứa không có trong chat. *Cách phát hiện:* bấm xem nguyên văn đoạn chat gốc, đối chiếu từng mục trước khi bấm Duyệt.

## 4. Thực hành

**Bài tập:** Chọn một vấn đề nhỏ của chính bạn (ví dụ theo dõi bài tập, quản lý lịch làm thêm). Chỉ làm đến bước kế hoạch và giao diện giả, chưa cần database.

**Prompt mẫu:**

> Mình muốn làm một app [tên] cho [người dùng], để giải quyết [vấn đề]. Mình không rành kỹ thuật, nên đừng viết code. Hãy phỏng vấn mình từng câu, có gợi ý sẵn, cho đến khi đủ rõ. Sau đó viết kế hoạch gồm: các màn hình, dữ liệu cần lưu, ai được làm gì, và các bước nhỏ, mỗi bước có cách kiểm tra.

**Bước kiểm chứng:**
1. Đọc kế hoạch, tự hỏi: ai dùng, lúc nào, và nếu không có app thì mất gì?
2. Mở bản giao diện, thử từng nút; ghi lại việc nào không như mô tả.
3. Gửi lại yêu cầu sửa kèm ảnh chụp và mô tả "mong đợi" với "thực tế".

## 5. Checklist kiểm chứng AI

- Đã có kế hoạch được duyệt trước khi bảo AI viết code chưa?
- Key và mật khẩu có nằm ngoài khung chat và ngoài GitHub không?
- Quyền xem dữ liệu đã thử bằng hai tài khoản khác nhau chưa?
- Trước khi đưa lên mạng, đã kiểm tra danh sách biến môi trường chưa? Bài có hai chỗ chưa nhất quán về secret key, cần đối chiếu tài liệu Supabase.

## 6. Ghi chú bản quyền

- Nội dung là diễn giải từ khóa "Vibe coding với Claude cho người non-tech" của Nhật Anh AI. Không chép nguyên văn. Mã CRM của tác giả theo bài được phát hành kèm giấy phép MIT; khi dùng lại phải giữ thông báo bản quyền và ghi nguồn.
- Số liệu và tên gói: Claude, Vercel, Supabase, Claude API. Cần đối chiếu trực tiếp; bài ghi kiểm tra ngày 2/12/2026.
- Lịch sử vibe coding (GitHub Copilot 2021, ChatGPT 2022, Claude Code 2025) và phát biểu về nguồn gốc thuật ngữ cần kiểm chứng.
- **Cảnh báo lỗi thời:** giá gói, tên model và giao diện công cụ thay đổi thường xuyên. Kiểm tra lại trước khi dạy.
