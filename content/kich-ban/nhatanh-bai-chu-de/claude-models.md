# Chọn model Claude: so chi phí theo cả một việc

- **Nguồn:** https://nhatanh.ai/claude-models (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên (bản chính); THCS (bản đơn giản, 3–4 dòng)
- **Thời lượng:** khoảng 50 phút

> **Bản THCS (đơn giản):**
> - Claude có 4 cỡ, từ Haiku nhỏ và rẻ đến Fable lớn và đắt nhất.
> - Model lớn thường giỏi hơn nhưng tốn tiền hơn.
> - Trước khi chọn, hỏi: việc này cần làm tốt đến đâu?

## 1. Mục tiêu học

- Hiểu vì sao nên so chi phí cho cả một việc, không chỉ giá mỗi token.
- Chọn model theo độ khó và ngân sách, rồi vẫn kiểm tra kết quả.

## 2. Dàn ý bài viết lại

1. **Bốn cỡ model.** Model càng lớn càng thông minh nhưng càng đắt. Theo bài, giá đầu ra của Fable 5.2 gấp khoảng 80 lần Haiku 5.5. *Số liệu:* bảng giá API của Anthropic, bài ghi kiểm tra ngày 13/11/2026. Cần kiểm chứng.
2. **Điểm không tỉ lệ với giá.** Ở bài kiểm tra Humanity's Last Exam, Fable đạt 74,2% còn Haiku đạt 57,4%: giá cao gấp 80 lần, điểm chỉ hơn khoảng 30%. *Số liệu:* Anthropic công bố. Cần kiểm chứng.
3. **So chi phí theo việc.** Model mạnh có thể làm xong với ít bước hơn, nên mỗi việc chỉ đắt hơn một chút. *Số liệu:* số đo nội bộ của Anthropic, theo bài.
4. **Thử nghiệm của tác giả.** Cùng prompt, dữ liệu giả, 3 việc thật, mỗi model chạy 1 lần. Tổng chi phí quy đổi: Haiku 2,60 USD, Fable 49,03 USD. *Lưu ý:* một lần chạy, không đại diện cho mọi trường hợp.
5. **Quy tắc chọn.** Việc đơn giản, lặp lại: Haiku. Việc hằng ngày: Sonnet. Việc khó, chưa rõ cách làm: Opus hoặc Fable. Thử tăng effort trước khi đổi sang model đắt hơn.

## 3. Tư duy phản biện

- **Model đắt hơn có luôn đúng hơn?** Không hẳn. Haiku rẻ nhất nhưng sót một chỗ cộng sai. Đắt hơn chỉ đáng khi lỗi gây tốn kém.
- **Điểm benchmark do ai công bố?** Do chính nhà cung cấp công bố, với mức effort khác nhau. Chỉ để tham khảo.
- **Giá hôm nay có còn đúng khi tôi học?** Giá và tên model thay đổi nhanh. Luôn đối chiếu bảng giá chính thức.
- **Tình huống AI sai:** Haiku để lộ chữ "undefined" trên giao diện và ghi nhầm 2 căn đang giữ chỗ là "Chưa mở bán". *Cách phát hiện:* mở thử giao diện, bấm vài mục ngẫu nhiên, so với dữ liệu gốc.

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
- Giá và tên model đã đối chiếu bảng giá chính thức chưa?
- Đã kiểm tra ít nhất 3 điểm ngẫu nhiên trong kết quả chưa?

## 6. Ghi chú bản quyền

- Nội dung là diễn giải từ bài "4 model Claude: Prompt và kết quả" của Nhật Anh AI, không chép nguyên văn.
- Nguồn số liệu: Anthropic (bảng giá API, bài ra mắt các model, bài tối ưu chi phí). Cần đối chiếu trực tiếp.
- Số liệu cần đối chiếu: giá, điểm benchmark, kết quả thử nghiệm.
- **Cảnh báo lỗi thời:** model và giá có thể đã đổi. Kiểm tra lại trước khi dạy.
