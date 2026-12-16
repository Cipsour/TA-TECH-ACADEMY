# Chọn model Claude: so chi phí theo cả một việc

- **Nguồn:** https://nhatanh.ai/claude-models (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên (bản chính); THCS (bản đơn giản, 3–4 dòng)
- **Thời lượng:** khoảng 50 phút

> **Bản THCS (đơn giản):**
> - Claude có 4 cỡ, từ Haiku nhỏ và rẻ đến Fable lớn và đắt nhất.
> - Model lớn thường giỏi hơn nhưng tốn tiền hơn.
> - Trước khi chọn, hỏi: việc này cần làm tốt đến đâu?

## 1. Mục tiêu học

- Hiểu vì sao nên so chi phí cho cả một việc, không chỉ so giá mỗi token.
- Chọn model theo độ khó và ngân sách, rồi vẫn kiểm tra kết quả.

## 2. Dàn ý bài viết lại

1. **Bốn cỡ model, giá chênh lệch lớn.** Tính theo 1 triệu token đầu ra, Fable 5.2 đắt gấp 80 lần Haiku 5.5. Ví dụ: tóm tắt một chương sách bằng Haiku sẽ tốn ít hơn nhiều. *Cần kiểm chứng: giá theo bảng giá API ngày 13/11/2026.*
2. **Điểm không tỉ lệ với giá.** Ở bài Humanity's Last Exam, Haiku đạt 57,4%, Fable đạt 74,2%: giá cao gấp 80 lần, điểm chỉ hơn khoảng 30%. Điểm do Anthropic công bố, chỉ để tham khảo.
3. **So chi phí cho cả việc.** Model mạnh có thể xong việc với ít bước hơn. Ví dụ: ở một bài kiểm tra viết code, Opus có giá token gấp đôi Sonnet nhưng mỗi bài làm xong chỉ đắt hơn khoảng 7%. *Số đo nội bộ của Anthropic, theo bài.*
4. **Thử nghiệm trên 3 việc giả lập.** Cùng prompt, cùng tài liệu, mỗi model chạy đúng một lần. Quy đổi theo giá API, cả 3 việc tốn Haiku 2,60 USD và Fable 49,03 USD. Đây chỉ là một lần chạy, không đại diện cho mọi trường hợp.
5. **Quy tắc chọn.** Việc lặp lại như đọc, trích xuất, phân loại: Haiku. Việc hằng ngày: Sonnet. Việc khó: Opus hoặc Fable, tùy gói. Thử chỉnh effort trước khi đổi sang model đắt hơn.

## 3. Tư duy phản biện

- **Model đắt hơn có luôn đúng hơn?** Không hẳn. Trong thử nghiệm, Haiku rẻ nhất nhưng sót một chỗ cộng sai. Đắt hơn chỉ đáng khi lỗi gây tốn kém.
- **Điểm benchmark do ai công bố, đo thế nào?** Do nhà cung cấp công bố, với mức effort khác nhau, nên chỉ mang tính tham khảo.
- **Giá hôm nay còn đúng khi bạn học không?** Giá và tên model đổi nhanh. Luôn đối chiếu bảng giá chính thức.
- **Ví dụ AI sai:** Haiku để lộ chữ "undefined" trên giao diện web và ghi nhầm 2 căn đang giữ chỗ là "Chưa mở bán". *Cách phát hiện:* mở thử giao diện, bấm vài mục ngẫu nhiên, so với dữ liệu gốc.

## 4. Thực hành

**Bài tập:** Chọn một việc học của bạn (làm slide, tóm tắt chương). Chạy bằng model nhỏ và model lớn hơn, so kết quả và thời gian.

**Prompt mẫu:**

> Tóm tắt đoạn văn dưới đây thành 5 gạch đầu dòng bằng tiếng Việt, mỗi dòng không quá 20 chữ. Sau đó liệt kê 2 chỗ bạn không chắc chắn và nói rõ vì sao. Đoạn văn: [dán đoạn văn]

**Bước kiểm chứng:**
1. Đối chiếu từng gạch với đoạn gốc, đánh dấu ý không có trong gốc.
2. Kiểm tra mọi con số và tên riêng.
3. Ghi bảng: model, thời gian, số lỗi, model bạn chọn và lý do.

Không dán thông tin cá nhân hay tài liệu bảo mật vào khung chat.

## 5. Checklist kiểm chứng AI

- Đã ghi rõ việc cần làm và tiêu chí "xong" chưa?
- Đã thử model rẻ hơn trước chưa?
- Giá và tên model đã đối chiếu bảng giá chính thức chưa? Kiểm tra lại giá/model trước khi dạy.
- Prompt dài trên 100 nghìn token: giá Haiku 5.5 tăng gấp 5 lần, đã tính chưa?
- Gói Pro: Fable tính vào usage credits, tức là trả thêm tiền. Đã kiểm tra gói của bạn chưa?
- Đã kiểm tra ít nhất 3 điểm ngẫu nhiên trong kết quả chưa?

## 6. Ghi chú bản quyền

- Nội dung là diễn giải từ bài "4 model Claude: Prompt và kết quả" của Nhật Anh AI, không chép nguyên văn.
- Số liệu lấy từ Anthropic (bảng giá API, bài ra mắt model, bài tối ưu chi phí) và từ thử nghiệm của tác giả. Cần đối chiếu trực tiếp.
- **Cảnh báo lỗi thời:** model và giá có thể đã đổi. Kiểm tra lại giá/model trước khi dạy.
