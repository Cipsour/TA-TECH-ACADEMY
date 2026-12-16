# Tiết kiệm usage khi làm việc với Claude

- **Nguồn:** https://nhatanh.ai/claude-usage (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên (bản chính); THCS (bản đơn giản, 3–4 dòng)
- **Thời lượng:** khoảng 45 phút

> **Bản THCS (đơn giản):**
> - Claude đọc lại cả cuộc trò chuyện mỗi lần bạn nhắn, nên trò chuyện càng dài càng tốn.
> - Nói rõ việc cần làm, và mở cuộc trò chuyện mới khi đổi chủ đề.
> - Việc đơn giản thì dùng model nhỏ; việc khó mới cần model lớn.

## 1. Mục tiêu học

- Hiểu vì sao Claude tốn usage nhiều hay ít.
- Áp dụng 3 thói quen giao việc hiệu quả.
- Biết kiểm tra mình đang tốn usage ở đâu.

## 2. Dàn ý bài viết lại

1. **Usage tính bằng token.** Token là đơn vị đo lượng chữ AI đọc và viết. Việc càng dài, càng phức tạp thì càng tốn. Một câu trả lời ngắn có thể chỉ vài trăm token, nhưng phần đọc lại trong cuộc trò chuyện dài có thể lên hàng chục nghìn.
2. **Đừng nhồi nhiều việc vào một cuộc trò chuyện.** Việc cũ không liên quan vẫn bị đọc lại ở mỗi tin nhắn. Làm 4 việc khác nhau trong một cuộc, đến việc thứ 4 Claude vẫn đọc cả 3 việc trước.
3. **Giao việc cụ thể.** Thay vì "sửa giúp mình file báo cáo", hãy ghi rõ file nào, sai ở đâu, sửa thế nào, xong thì trông ra sao.
4. **Để AI hỏi lại trước.** Với việc lớn mà còn mơ hồ, nhờ AI hỏi từng câu để làm rõ, rồi lưu thành bản mô tả ngắn. Cách này giảm việc làm sai hướng.
5. **Giữ hướng dẫn chung thật gọn.** Theo lời khuyên của Anthropic (qua bài), nên giữ file CLAUDE.md dưới khoảng 200 dòng; chi tiết từng việc để trong skill hoặc dự án riêng.

*Số liệu:* bài nêu tỉ lệ tiết kiệm token (khoảng 39% đến 66%) trong các thử nghiệm của tác giả. Đây là kết quả của vài lần chạy, cần kiểm chứng trước khi dùng làm con số chung.

## 3. Tư duy phản biện

- **Ít token hơn có luôn tốt hơn?** Không. Nói quá ngắn dễ khiến AI hiểu sai và phải làm lại, tốn hơn. Hãy đo cả chất lượng lẫn lượng dùng.
- **Con số tiết kiệm đo trong điều kiện nào?** Một người, vài lần chạy, một loại việc. Đừng coi đó là con số chung.
- **Mẹo này còn đúng không?** Lệnh, gói dùng và cách tính usage có thể đổi. Đối chiếu trang hướng dẫn chính thức.
- **Tình huống AI sai:** AI tóm tắt biên bản dài và trích một câu không có trong biên bản. *Cách phát hiện:* yêu cầu ghi số trang của từng ý, rồi tự mở file gốc kiểm tra.

## 4. Thực hành

**Bài tập:** Lấy một bài đọc thật. Làm hai lần: lần 1 giao việc chung chung, lần 2 giao việc cụ thể theo mẫu. So sánh số lần phải sửa và độ đúng.

**Prompt mẫu (lần 2):**

> Tóm tắt phần 2 của bài đọc [tên file] thành 5 ý chính bằng tiếng Việt. Với mỗi ý, ghi số trang nguồn. Không thêm ý nào không có trong bài.

**Bước kiểm chứng:**
1. Mở bài gốc, kiểm tra 3 ý ngẫu nhiên xem đúng số trang không.
2. Đếm số lần phải hỏi lại hoặc sửa ở mỗi cách.
3. Ghi kết quả vào bảng so sánh.

## 5. Checklist kiểm chứng AI

- Yêu cầu đã ghi rõ file, phạm vi và tiêu chí "xong" chưa?
- Kết quả có số trang hoặc nguồn để đối chiếu chưa?
- Đã kiểm tra ít nhất 3 ý ngẫu nhiên với bài gốc chưa?
- Con số tiết kiệm có đo trong điều kiện giống của bạn không?

## 6. Ghi chú bản quyền

- Nội dung là diễn giải từ bài "Tiết kiệm usage Claude: 3 mod và 7 thói quen" của Nhật Anh AI, không chép nguyên văn. Không phân phối lại các file tải về của tác giả.
- Nguồn gốc: tài liệu của Anthropic về giới hạn usage, quản lý chi phí và best practices. Cần đối chiếu trực tiếp.
- Số liệu cần đối chiếu: tỉ lệ tiết kiệm token trong thử nghiệm.
- **Cảnh báo lỗi thời:** giới hạn usage, lệnh và phiên bản Claude Code thay đổi thường xuyên. Kiểm tra lại trước khi dạy.
