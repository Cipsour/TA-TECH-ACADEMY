# Tiết kiệm usage khi làm việc với Claude

- **Nguồn:** https://nhatanh.ai/claude-usage (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên (bản chính); THCS (bản đơn giản, 3–4 dòng)
- **Thời lượng:** khoảng 45 phút

> **Bản THCS (đơn giản):**
> - Claude đọc lại cả cuộc trò chuyện mỗi lần bạn nhắn, nên trò chuyện càng dài càng tốn.
> - Nói rõ việc cần làm; đổi chủ đề thì mở cuộc trò chuyện mới.
> - Việc đơn giản thì dùng model nhỏ; việc khó mới cần model lớn.

## 1. Mục tiêu học

- Hiểu vì sao Claude tốn usage.
- Áp dụng các thói quen giao việc rõ ràng.

## 2. Dàn ý bài viết lại

1. **Usage tính bằng token.** Mỗi tin nhắn, Claude đọc lại cả cuộc trò chuyện. Ví dụ: tin nhắn thứ 50 có thể kéo theo hàng chục nghìn token đọc lại.
2. **Mỗi việc một cuộc trò chuyện.** Ví dụ: làm 4 việc không liên quan trong một cuộc, đến việc thứ 4 Claude vẫn đọc lại 3 việc cũ.
3. **Giao việc cụ thể.** Thay vì "sửa giúp mình file báo cáo", ghi file nào (dùng @), sai ở đâu, sửa thế nào, xong thì trông ra sao.
4. **Để AI hỏi lại trước.** Ví dụ: gõ "/grill-me Mình muốn làm trang giới thiệu quán cà phê" để AI phỏng vấn từng câu trước khi làm.
5. **Giữ CLAUDE.md gọn.** Anthropic khuyên dưới khoảng 200 dòng. Chi tiết từng việc để trong skill.

*Cần kiểm chứng:* bài nêu tiết kiệm 39–66% token, nhưng đây là vài lần chạy của tác giả.

## 3. Tư duy phản biện

- **Ít token hơn có luôn tốt hơn?** Không. Nói quá ngắn dễ khiến AI hiểu sai và phải làm lại. Hãy đo cả chất lượng lẫn lượng dùng.
- **Con số tiết kiệm đo trong điều kiện nào?** Một người, vài lần chạy, một loại việc.
- **Tình huống AI sai:** Ở effort max, Claude viết dài gấp khoảng 3,6 lần high, kèm chi tiết thừa. *Cách phát hiện:* so với yêu cầu, cắt phần thừa.

## 4. Thực hành

**Bài tập:** Lấy một bài đọc thật. Làm hai lần: lần 1 giao việc chung chung, lần 2 giao việc cụ thể theo mẫu. So sánh số lần phải sửa và độ đúng.

**Prompt mẫu (lần 2):**

> Tóm tắt phần 2 của bài đọc [tên file] thành 5 ý chính bằng tiếng Việt. Với mỗi ý, ghi số trang nguồn. Không thêm ý nào không có trong bài.

**Bước kiểm chứng:** mở bài gốc, kiểm tra 3 ý ngẫu nhiên xem đúng số trang không; đếm số lần phải sửa ở mỗi cách.

## 5. Checklist kiểm chứng AI

- Yêu cầu đã ghi rõ file, phạm vi và tiêu chí "xong" chưa? Kết quả có số trang để đối chiếu chưa?
- Đã kiểm tra ít nhất 3 ý ngẫu nhiên với bài gốc chưa?
- Lệnh (/btw, /usage, /effort) và phiên bản Claude Code còn đúng không? Bài ghi kiểm tra ngày 8/12/2026.
- Số tiền mod hiển thị là ước tính, không phải hóa đơn thật.

## 6. Ghi chú bản quyền

- Nội dung là diễn giải từ bài "Tiết kiệm usage Claude: 3 mod và 7 thói quen" của Nhật Anh AI, không chép nguyên văn. Không phân phối lại file mod của tác giả.
- Nguồn gốc: tài liệu của Anthropic về usage và best practices. Cần đối chiếu trực tiếp.
- **Cảnh báo lỗi thời:** giới hạn usage, lệnh và phiên bản Claude Code thay đổi thường xuyên. Kiểm tra lại trước khi dạy.
