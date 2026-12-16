# Claude Explore: thư viện artifact và cách làm lại từ bản của người khác

- **Nguồn:** https://nhatanh.ai/claude-explore (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên
  - THCS: Explore là nơi xem các ứng dụng nhỏ người khác làm bằng Claude. Bạn có thể lấy một bản về và nhờ Claude sửa theo ý mình. Trước khi nhập mật khẩu vào ứng dụng nào, hãy hỏi ai làm ra nó và nó cần quyền gì.
- **Thời lượng:** 30 phút

## 1. Mục tiêu học
- Đánh giá một artifact công khai: ai làm, làm gì, cần quyền gì.
- Dùng "Make your own" và viết prompt thêm một tính năng nhỏ, có ràng buộc rõ.

## 2. Dàn ý bài viết lại
1. **Explore là gì.** Thư viện artifact trên web và app máy tính, đang beta, theo bài chưa có trên điện thoại. Anthropic tự chọn artifact đưa lên trang công khai.
2. **Cách tìm.** Editor's pick, bộ lọc theo nhóm, bộ sưu tập và trang của người làm. Ví dụ: Team Standup (gói Team) cho thấy việc từng thành viên đang làm.
3. **Ví dụ đáng học.** New hire guide trình bày lộ trình nhân viên mới dạng bản đồ chặng. Ví dụ: dùng cách trình bày này cho lịch học của lớp mình.
4. **Make your own.** Bản sao chỉ bạn thấy, không mang theo dữ liệu đã lưu của bản gốc. Ví dụ: sao chép Brightloom (app chỉnh ảnh) rồi nhờ Claude thêm nút "Sửa bằng AI" qua dịch vụ fal; mỗi lần sửa trừ tiền theo model.
5. **Viết prompt thêm tính năng.** Mô tả cách hoạt động và ràng buộc, ví dụ "giữ nguyên phần ngoài vùng chọn, có nút hoàn tác, không mất ảnh khi lỗi".

## 3. Tư duy phản biện
- **Artifact này có an toàn để nhập thông tin không?** Xem ai làm và nó xin kết nối gì. Đừng nhập mật khẩu hay khóa API vào bản bạn chưa hiểu.
- **Dự đoán "Explore thay App Store" có bằng chứng không?** Chưa; đó là suy đoán của tác giả dựa trên việc Explore còn beta.
- **Tình huống ứng dụng có vấn đề (giả định):** Artifact "miễn phí" đòi khóa API để gọi dịch vụ trả phí. Cách phát hiện: hỏi Claude khóa đó được gửi đi đâu; không rõ thì đừng nhập.

## 4. Thực hành
Bài tập: mở một artifact công khai, đọc xem ai làm và cần gì, rồi viết prompt thêm một tính năng nhỏ.

Prompt mẫu:
"Mình muốn thêm vào ứng dụng này tính năng [mô tả]. Cách hoạt động: [bước 1, 2, 3]. Ràng buộc: [ví dụ: không làm mất dữ liệu đã nhập, có nút hoàn tác]. Trước khi sửa, liệt kê phần sẽ thay đổi và đợi mình đồng ý."

Bước kiểm chứng: (1) thử bằng dữ liệu giả; (2) kiểm tra từng ràng buộc, ví dụ bấm hoàn tác; (3) xem có gọi dịch vụ bên ngoài nào không.

## 5. Checklist kiểm chứng AI
- [ ] Mình đã xem ai làm artifact chưa?
- [ ] Artifact có yêu cầu mật khẩu, khóa API hay tài khoản không?
- [ ] Khi dùng lại ý tưởng người khác, mình đã ghi nguồn chưa?

## 6. Ghi chú bản quyền
- Viết lại bằng lời riêng; tên artifact là của người khác.
- Lỗi thời: Explore là beta; bài ghi kiểm tra cuối 12/12/2026. Tên artifact có thể đã đổi; gói Ultra cần kiểm tra lại.
- Cần kiểm chứng: khoảng 1.500 lượt thích (lúc quay video); giá dịch vụ fal theo model xem trên trang nhà cung cấp.
