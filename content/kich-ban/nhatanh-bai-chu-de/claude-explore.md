# Claude Explore: thư viện artifact và cách làm lại từ bản của người khác

- **Nguồn:** https://nhatanh.ai/claude-explore (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên (bản chính)
  - THCS (bản đơn giản): Explore là nơi xem các ứng dụng nhỏ người khác làm bằng Claude. Bạn có thể lấy một bản về và nhờ Claude sửa theo ý mình. Trước khi nhập tài khoản hay mật khẩu vào ứng dụng nào, hãy hỏi ai làm ra nó và nó cần quyền gì.
- **Thời lượng:** 30 phút

## 1. Mục tiêu học
- Đánh giá một artifact công khai: ai làm, làm gì, cần quyền gì.
- Dùng "Make your own" và viết prompt thêm một tính năng nhỏ, có ràng buộc rõ.
- Phân biệt điều đã có trong bài với dự đoán của tác giả.

## 2. Dàn ý bài viết lại
1. **Explore là gì.** Thư viện artifact trên web và app máy tính, theo bài chưa có trên điện thoại. Trong giai đoạn beta, Anthropic tự chọn artifact đưa lên trang công khai.
2. **Cách tìm.** Editor's pick, bộ lọc theo nhóm (đội nhóm, sáng tạo, cá nhân), bộ sưu tập và trang của người làm. Ví dụ: Team Standup cho thấy việc từng thành viên đang làm (dành cho gói Team và Enterprise).
3. **Ví dụ đáng học.** Bản đồ lộ trình cho nhân viên mới (New hire guide), mô phỏng thời tiết (Tunnel Tops Sunset), app chỉnh sửa ảnh (Brightloom). Tên artifact có thể đổi.
4. **Make your own.** Bấm để có bản riêng. Bản sao chỉ bạn thấy, không mang theo dữ liệu đã lưu của bản gốc, và có thể ghi "Based on" tới bản gốc. Anthropic nói họ chưa kiểm tra hết những gì artifact làm.
5. **Thêm tính năng bằng prompt.** Tác giả thêm tính năng "sửa ảnh bằng AI" qua một dịch vụ bên ngoài (fal) bằng connector; mỗi lần sửa trừ tiền theo model. Prompt tốt mô tả cách hoạt động và ràng buộc: giữ nguyên phần ngoài vùng chọn, hoàn tác được, không mất ảnh khi lỗi.
6. **Hồ sơ và dự đoán.** Theo bài, tạo profile cần gói Ultra. Tác giả dự đoán Explore có thể thành "App Store" của artifact, nhưng chính bài nói đây là dự đoán.

## 3. Tư duy phản biện
- **Artifact này có an toàn để nhập thông tin không?** Xem người làm, xem nó xin kết nối gì. Đừng nhập mật khẩu hay khóa API vào bản bạn chưa hiểu.
- **Dự đoán "Explore thay App Store" có bằng chứng không?** Chưa có; đó là suy đoán dựa trên việc Explore còn beta.
- **Tình huống ứng dụng sai:** Một artifact "miễn phí" yêu cầu nhập khóa API để gọi dịch vụ trả phí. Cách phát hiện: hỏi Claude khóa đó được gửi đi đâu; nếu vẫn không rõ, đừng nhập.

## 4. Thực hành
Bài tập: mở một artifact công khai, đọc xem ai làm và cần gì. Sau đó viết prompt thêm một tính năng nhỏ vào một ý tưởng của bạn.

Prompt mẫu:
"Mình muốn thêm vào ứng dụng này tính năng [mô tả]. Cách hoạt động: [bước 1, 2, 3]. Ràng buộc: [ví dụ: không làm mất dữ liệu đã nhập, có nút hoàn tác, báo lỗi bằng một câu dễ hiểu]. Trước khi sửa, liệt kê phần sẽ thay đổi và đợi mình đồng ý."

Bước kiểm chứng: (1) thử bằng dữ liệu giả; (2) kiểm tra từng ràng buộc, ví dụ bấm hoàn tác; (3) xem ứng dụng có gọi dịch vụ bên ngoài nào không.

## 5. Checklist kiểm chứng AI
- [ ] Mình đã xem ai làm artifact chưa?
- [ ] Artifact có yêu cầu mật khẩu, khóa API hay tài khoản không?
- [ ] Có chi phí theo lượt hoặc theo model không?
- [ ] Khi dùng lại ý tưởng của người khác, mình đã ghi nguồn chưa?

## 6. Ghi chú bản quyền
- Viết lại bằng lời riêng. Tên artifact và người làm là của người khác, chỉ nêu để tham khảo.
- Lỗi thời: Explore là beta và thay đổi nhanh; bài ghi kiểm tra cuối 12/12/2026. Gói Ultra, phạm vi quốc gia và tên artifact cần kiểm tra lại.
- Cần kiểm chứng: số lượt thích (khoảng 1.500 lúc quay video); giá dịch vụ fal theo model cần xem trên trang nhà cung cấp.
