# Tại sao AI vẫn chưa chạm trần?

- **Nguồn:** https://nhatanh.ai/ai-no-wall (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên (bản chính)
  - THCS (bản đơn giản): AI tiến bộ nhanh nhờ 4 cách làm: học từ rất nhiều chữ, cho nó thời gian suy nghĩ, chia việc cho nhiều AI, và giao việc dài hơn. Mỗi cách đều có giới hạn. Khi nghe một con số, hãy hỏi: ai đo, và đo bằng cách nào?
- **Thời lượng:** 30 phút

## 1. Mục tiêu học
- Giải thích được 4 "bứt phá" giúp AI tiến bộ và giới hạn của từng cái.
- Tính được vì sao sai số nhỏ ở mỗi bước có thể làm hỏng cả chuỗi dài.
- Phân biệt số liệu đã được kiểm chứng với số liệu công ty tự đo.

## 2. Dàn ý bài viết lại
1. **Vì sao có người nói AI sắp chạm trần.** Nhiều chuyên gia dự đoán AI sẽ chậm lại, nhưng các mốc gần đây cho thấy điều khác. Pre-training giống gợi ý chữ trên điện thoại, chỉ ở quy mô lớn hơn. Theo bài, từ GPT-1 (117 triệu tham số) đến GPT-3 (175 tỷ) chỉ trong khoảng 2 năm (cần đối chiếu với bài gốc của OpenAI).
2. **Reasoning: cho AI thời gian suy nghĩ.** Giống giấy nháp khi tính 17 nhân 15. Theo bài, Noam Brown cho rằng 20 giây suy nghĩ tương đương một mô hình lớn hơn khoảng 100.000 lần (cần kiểm chứng).
3. **Multi-agent: nhiều AI làm cùng lúc.** Giống bếp trưởng chia món cho nhiều đầu bếp. Theo Anthropic (6/2025), nhóm nhiều Claude làm tốt hơn 90,2% so với một Claude trên bài test nội bộ, nhưng tốn token gấp khoảng 15 lần (cần kiểm chứng).
4. **Long horizon: làm việc dài hơn.** AI ghi nhật ký tiến độ, kiểm tra liên tục, và được "thưởng" khi xong cả dự án. Theo METR, độ dài việc AI làm được tăng gấp đôi khoảng 4 tháng; một mô hình nội bộ mùa xuân 2026 làm được khoảng 16 tiếng (cần kiểm chứng).
5. **Tự cải thiện và ý nghĩa với bạn.** Theo cách đo nội bộ của Anthropic, Claude giữ vai trò chính trong khoảng 26% công việc nghiên cứu AI của công ty (8/2026). Đây là số tự đo, chưa so sánh được với công ty khác.

## 3. Tư duy phản biện
- **Câu hỏi 1: Ai nói "AI chạm trần", và họ có căn cứ gì?** Đó là ý kiến chuyên gia, không phải phép đo. Hãy ghi cả hai phía trước khi kết luận.
- **Câu hỏi 2: "AI giải được 2 trong 7 bài toán Thiên niên kỷ" đã được công nhận chưa?** Theo chính bài, chưa. Viện Toán Clay yêu cầu đăng tạp chí bình duyệt và chờ thêm 2 năm. "Được công bố" khác "được công nhận".
- **Câu hỏi 3: Nếu mỗi bước đúng 99%, chuỗi 10 bước đúng bao nhiêu?** Khoảng 0,99^10, tức khoảng 90%. Với 69 bước, chỉ còn gần 50%. Việc nhiều bước cần kiểm tra giữa chừng.
- **Tình huống AI sai:** AI viết báo cáo 12 bước về doanh thu, lấy sai một số ở bước 3, và các bước sau dựa trên số đó. Cách phát hiện: yêu cầu ghi nguồn cho từng số, rồi đối chiếu ngẫu nhiên 2–3 số với file gốc.

## 4. Thực hành
Bài tập: chọn một việc nhiều bước của bạn (lập kế hoạch ôn thi, viết báo cáo môn học) và nhờ AI chia việc.

Prompt mẫu:
"Mình muốn làm việc sau: [mô tả việc]. Hãy chia thành 6 bước, chỉ rõ bước nào phụ thuộc bước nào. Với mỗi bước, ghi nguồn bạn dựa vào và cách kiểm tra bước đó đã đúng chưa. Cuối cùng, nếu mỗi bước chỉ đúng 90%, hãy tính khả năng cả chuỗi đúng."

Bước kiểm chứng: (1) tự tính lại bằng máy tính (0,9^6 ≈ 53%); (2) kiểm tra kết quả ở bước 2 và bước 4 trước khi đi tiếp; (3) ghi lỗi gặp phải để lần sau tránh.

## 5. Checklist kiểm chứng AI
- [ ] Con số có tên tổ chức, năm và link gốc không?
- [ ] Số liệu do bên độc lập đo, hay do chính công ty làm AI đo?
- [ ] Đã được bình duyệt hoặc kiểm toán chưa?
- [ ] Phép tính đơn giản trong bài, mình có tự kiểm lại được không?
- [ ] Số liệu còn mới không? Bài ghi ngày kiểm tra nào?

## 6. Ghi chú bản quyền
- Nội dung được viết lại bằng lời riêng, không chép nguyên văn. Các ví dụ như "bếp trưởng" là cách diễn đạt mô phỏng.
- Ghi nguồn: Nhật Anh AI. Các nghiên cứu gốc (OpenAI, Anthropic, METR, Epoch AI, Viện Toán Clay) cần đọc trực tiếp để đối chiếu.
- Số liệu cần đối chiếu: 26%, 90,2%, gấp 15 lần token, 16 tiếng, 100.000 lần, 300 nghìn tỷ token, hai bài toán đã "giải". Bài ghi lần kiểm tra cuối 2/12/2026.
