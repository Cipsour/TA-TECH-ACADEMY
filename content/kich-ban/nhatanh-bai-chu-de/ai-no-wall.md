# Tại sao AI vẫn chưa chạm trần?

- **Nguồn:** https://nhatanh.ai/ai-no-wall (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên (bản chính)
  - THCS (bản đơn giản): AI tiến bộ nhờ 4 cách: học từ rất nhiều chữ, cho nó thời gian suy nghĩ, chia việc cho nhiều AI, và giao việc dài hơn. Mỗi cách đều có giới hạn. Khi nghe một con số, hãy hỏi ai đo và đo thế nào.
- **Thời lượng:** 30 phút

## 1. Mục tiêu học
- Giải thích 4 "bứt phá" giúp AI tiến bộ và giới hạn của từng cái.
- Tính được vì sao sai số nhỏ ở mỗi bước có thể làm hỏng cả chuỗi dài.
- Phân biệt số liệu đã kiểm chứng với số liệu công ty tự đo.

## 2. Dàn ý bài viết lại
1. **Vì sao có người nói AI sắp chạm trần.** Pre-training giống gợi ý chữ trên điện thoại, ở quy mô lớn hơn nhiều. Theo bài, từ GPT-1 (117 triệu tham số) đến GPT-3 (175 tỷ) chỉ trong khoảng 2 năm (cần đối chiếu với OpenAI).
2. **Reasoning: cho AI thời gian suy nghĩ.** Giống giấy nháp khi tính 17 nhân 15. Theo bài, 20 giây suy nghĩ có hiệu quả tương đương mô hình lớn hơn khoảng 100.000 lần (cần kiểm chứng).
3. **Multi-agent: nhiều AI làm cùng lúc.** Giống bếp trưởng chia món. Theo Anthropic (6/2025), nhóm nhiều Claude vượt một Claude 90,2% trên bài test nội bộ, nhưng tốn token gấp khoảng 15 lần (cần kiểm chứng).
4. **Long horizon: làm việc dài hơn.** AI ghi nhật ký tiến độ và kiểm tra liên tục. Theo METR, độ dài việc AI làm được tăng gấp đôi khoảng 4 tháng; mô hình nội bộ mùa xuân 2026 đạt khoảng 16 tiếng (cần kiểm chứng).
5. **Tự cải thiện và ý nghĩa với bạn.** Theo cách đo nội bộ của Anthropic, Claude giữ vai trò chính trong khoảng 26% công việc nghiên cứu AI (8/2026). Số này tự đo, chưa so sánh được với hãng khác.

## 3. Tư duy phản biện
- **Ai nói "AI chạm trần", và họ có căn cứ gì?** Đó là ý kiến chuyên gia, không phải phép đo. Ghi cả hai phía trước khi kết luận.
- **"AI giải được 2 bài toán Thiên niên kỷ" đã được công nhận chưa?** Theo chính bài, chưa. Viện Clay yêu cầu đăng tạp chí bình duyệt và chờ thêm 2 năm.
- **Chuỗi 10 bước, mỗi bước đúng 99%, thì đúng bao nhiêu?** Khoảng 0,99^10 ≈ 90%. Với 69 bước chỉ còn gần 50%.
- **Tình huống AI sai:** AI viết báo cáo 12 bước, lấy sai một số ở bước 3, rồi các bước sau dựa trên số đó. Cách phát hiện: yêu cầu nguồn cho từng số và đối chiếu ngẫu nhiên 2–3 số với file gốc.

## 4. Thực hành
Bài tập: chọn một việc nhiều bước của bạn (ôn thi, viết báo cáo) và nhờ AI chia việc.

Prompt mẫu:
"Mình muốn làm việc sau: [mô tả]. Chia thành 6 bước, chỉ rõ bước nào phụ thuộc bước nào. Với mỗi bước, ghi nguồn bạn dựa vào và cách kiểm tra bước đó. Cuối cùng, nếu mỗi bước chỉ đúng 90%, tính khả năng cả chuỗi đúng."

Bước kiểm chứng: (1) tự tính 0,9^6 ≈ 53% bằng máy tính; (2) kiểm tra kết quả bước 2 và bước 4 trước khi đi tiếp; (3) ghi lại lỗi gặp phải.

## 5. Checklist kiểm chứng AI
- [ ] Con số có tên tổ chức, năm và link gốc không?
- [ ] Người đo là bên độc lập hay chính công ty làm AI?
- [ ] Đã được bình duyệt hoặc kiểm toán chưa?
- [ ] Phép tính đơn giản trong bài, mình tự kiểm lại được không?

## 6. Ghi chú bản quyền
- Viết lại bằng lời riêng, không chép nguyên văn. Ghi nguồn: Nhật Anh AI; các nghiên cứu gốc (OpenAI, Anthropic, METR, Epoch AI, Viện Toán Clay) cần đọc trực tiếp.
- Cần đối chiếu: 26%, 90,2%, gấp 15 lần token, 16 tiếng, 100.000 lần, 300 nghìn tỷ token, hai bài toán đã "giải". Bài ghi kiểm tra cuối 2/12/2026.
