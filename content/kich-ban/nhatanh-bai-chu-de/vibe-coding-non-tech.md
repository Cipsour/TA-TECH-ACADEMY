# Vibe coding với Claude: từ ý tưởng đến app chạy thật

- **Nguồn:** https://nhatanh.ai/vibe-coding-non-tech (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên (bản chính); THCS (bản đơn giản, 3–4 dòng)
- **Thời lượng:** khoảng 90 phút (chia 2–3 buổi)

> **Bản THCS (đơn giản):**
> - Vibe coding là nói với AI bằng tiếng Việt để nó viết app cho bạn.
> - Hãy làm một app nhỏ cho chính mình trước, và luôn tự kiểm tra kết quả.
> - Không bao giờ dán mật khẩu hay khóa (key) vào khung chat với AI.

## 1. Mục tiêu học

- Hiểu vòng lặp: mô tả, AI xây, bạn kiểm tra.
- Biết các phần của app và giữ bí mật key.

## 2. Dàn ý bài viết lại

1. **Phạm vi dùng.** Người không rành kỹ thuật nên làm app cá nhân (ví dụ bảng theo dõi thói quen), app nội bộ nhỏ, hoặc MVP. App lớn hoặc có bảo mật phức tạp nên thuê lập trình viên.
2. **Các phần của một app.** Giao diện là "phòng ăn", máy chủ là "bếp", cơ sở dữ liệu là "nhà kho", đăng nhập là "người gác cửa". Ví dụ: cơ sở dữ liệu như nhiều bảng Excel nối bằng mã ID.
3. **Lên kế hoạch trước khi code.** Nhờ AI ở chế độ Plan phỏng vấn từng câu. Ví dụ: CRM nhỏ nhập chat Zalo, AI rút ra khách hàng và deal.
4. **Giữ key.** Key giống chìa khóa nhà. Cất trong file riêng, không đưa lên GitHub.

## 3. Tư duy phản biện

- **App chạy được có nghĩa là đúng ý không?** Không. Làm app đẹp mà không ai cần là cái bẫy lớn nhất.
- **Ai được xem dữ liệu?** Quyền phải đặt trong cơ sở dữ liệu, không chỉ ẩn trên giao diện. Bài thử: nhân viên bảo AI "bỏ qua giới hạn" vẫn chỉ thấy 3 trong 9 deal.
- **Tình huống AI sai:** AI rút ra "việc đã hứa" không có trong đoạn chat. *Cách phát hiện:* bấm từng mục để xem câu gốc được tô sáng. Chỉ bấm Duyệt khi khớp.

## 4. Thực hành

**Bài tập:** Chọn một vấn đề nhỏ của bạn. Chỉ làm đến kế hoạch và giao diện giả, chưa cần database.

**Prompt mẫu:**

> Mình muốn làm app [tên] cho [người dùng], giải quyết [vấn đề]. Đừng viết code. Phỏng vấn mình từng câu, rồi viết kế hoạch: màn hình, dữ liệu, quyền từng người, các bước kiểm tra.

**Bước kiểm chứng:** thử từng nút trên bản giao diện, ghi việc nào không như mô tả.

## 5. Checklist kiểm chứng AI

- Đã duyệt kế hoạch trước khi viết code chưa?
- Key và mật khẩu có nằm ngoài khung chat và GitHub không?
- Quyền xem dữ liệu đã thử bằng hai tài khoản chưa?
- **SUPABASE_SECRET_KEY (đã đối chiếu tài liệu Supabase, 23/12/2026):** secret key chỉ dùng ở phần server và không được gắn tiền tố `NEXT_PUBLIC_`; chỉ publishable key được đưa ra trình duyệt. Chương 6 đúng. Chương 9 cần sửa thành: chỉ nhập secret key trên Vercel khi app có phần server cần nó, dưới tên biến không có `NEXT_PUBLIC_`; app chỉ có giao diện thì không cần key này. Không bao giờ dán key vào chat hay commit lên GitHub. Key cũ `anon`/`service_role` đang được thay thế, kiểm tra trang Supabase trước khi dạy.
- Giá Claude Pro và Vercel Pro đã kiểm tra chưa?

## 6. Ghi chú bản quyền

- Nội dung là diễn giải từ khóa "Vibe coding với Claude cho người non-tech" của Nhật Anh AI.
- Mã CRM kèm giấy phép MIT; khi dùng lại giữ thông báo bản quyền.
- Số liệu và tên gói ghi kiểm tra ngày 2/12/2026; cần đối chiếu trực tiếp.
- **Cảnh báo lỗi thời:** giá gói và giao diện công cụ thay đổi thường xuyên. Kiểm tra lại trước khi dạy.
