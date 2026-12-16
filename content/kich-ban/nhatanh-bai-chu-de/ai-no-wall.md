# Tại sao AI vẫn chưa chạm trần?

- **Nguồn:** https://nhatanh.ai/ai-no-wall (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên
  - THCS: AI tiến bộ nhờ học từ rất nhiều chữ, có thời gian suy nghĩ, chia việc cho nhiều AI, và làm việc dài hơn. Khi nghe một con số, hãy hỏi ai đo và đo thế nào.
- **Thời lượng:** 30 phút

## 1. Mục tiêu học
- Giải thích 4 "bứt phá" giúp AI tiến bộ và giới hạn của từng cái.
- Tính được vì sao sai số nhỏ mỗi bước làm hỏng cả chuỗi dài.
- Phân biệt số đã kiểm chứng với số công ty tự đo.

## 2. Dàn ý bài viết lại
1. **Pre-training.** Giống gợi ý chữ trên điện thoại, nhưng lớn hơn nhiều. Từ GPT-1 (117 triệu tham số) đến GPT-3 (175 tỷ), quy mô tăng hơn 1.000 lần (cần đối chiếu với OpenAI).
2. **Reasoning.** Giống giấy nháp khi tính 17 nhân 15. Noam Brown nói 20 giây suy nghĩ tương đương mô hình lớn hơn khoảng 100.000 lần, nhưng con số đo trong bối cảnh poker (cần kiểm chứng).
3. **Multi-agent.** Như bếp trưởng chia món. Anthropic (6/2025) báo cáo nhóm nhiều Claude vượt một Claude 90,2% trên bài test nội bộ, đổi lại tốn token gấp khoảng 15 lần.
4. **Long horizon.** Như sổ nhật ký công trình. METR đo độ dài việc AI làm được tăng gấp đôi khoảng 4 tháng; mô hình nội bộ đầu 2026 đạt khoảng 16 tiếng (cần kiểm chứng).
5. **Tự cải thiện.** Theo cách đo nội bộ của Anthropic, Claude giữ vai trò chính trong khoảng 26% công việc nghiên cứu AI (8/2026). Số tự đo nên chưa so sánh được với hãng khác.

## 3. Tư duy phản biện
- **Ai nói "AI chạm trần", và có căn cứ gì?** Chủ yếu là ý kiến chuyên gia, không phải phép đo.
- **"AI giải được 2 bài toán Thiên niên kỷ" đã được công nhận chưa?** Theo bài, chưa; Viện Clay yêu cầu bình duyệt và chờ thêm 2 năm.
- **Chuỗi 10 bước, mỗi bước đúng 99%?** Khoảng 90%. Với 69 bước còn khoảng 50%.
- **Tình huống AI sai (giả định):** AI sai một số ở bước 3 của báo cáo 12 bước, rồi các bước sau dựa trên số đó. Cách phát hiện: yêu cầu nguồn cho từng số, đối chiếu 2–3 số với file gốc.

## 4. Thực hành
Bài tập: chọn một việc nhiều bước (ôn thi, viết báo cáo) và nhờ AI chia việc.

Prompt mẫu:
"Mình muốn làm việc sau: [mô tả]. Chia thành 6 bước, chỉ rõ bước nào phụ thuộc bước nào. Với mỗi bước, ghi nguồn và cách kiểm tra. Nếu mỗi bước đúng 90%, tính khả năng cả chuỗi đúng."

Bước kiểm chứng: (1) tự tính 0,9^6 ≈ 53% bằng máy tính; (2) kiểm tra bước 2 và bước 4 trước khi đi tiếp.

## 5. Checklist kiểm chứng AI
- [ ] Con số có tên tổ chức, năm và link gốc không?
- [ ] Người đo là bên độc lập hay chính công ty làm AI?
- [ ] Phép tính trong bài, mình tự kiểm lại được không?

## 6. Ghi chú bản quyền
- Viết lại bằng lời riêng; đọc trực tiếp các nghiên cứu gốc (OpenAI, Anthropic, METR, Epoch AI, Viện Toán Clay).
- Cần kiểm chứng: 26%, 90,2%, gấp 15 lần token, 16 tiếng, 100.000 lần, 300 nghìn tỷ token, việc "giải" hai bài toán.
- Bài ghi kiểm tra cuối 2/12/2026. Kiểm tra lại trước khi dạy.
