# Chọn model Claude: so chi phí theo cả một việc

- **Nguồn:** https://nhatanh.ai/claude-models (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên (bản chính); THCS (bản đơn giản, 3–4 dòng)
- **Thời lượng:** khoảng 50 phút

> **Bản THCS (đơn giản):**
> - Claude có 4 cỡ, từ Haiku nhỏ và rẻ đến Fable lớn và đắt nhất. (Tên và phiên bản model thay đổi nhanh, cần kiểm chứng trên trang docs trước khi dạy.)
> - Model lớn thường giỏi hơn nhưng tốn tiền hơn.
> - Trước khi chọn, hỏi: việc này cần làm tốt đến đâu?

## 1. Mục tiêu học

- Hiểu vì sao nên so chi phí cho cả một việc, không chỉ giá mỗi token.
- Chọn model theo độ khó, rồi vẫn kiểm tra kết quả.

## 2. Dàn ý bài viết lại

1. **Bốn cỡ model, giá chênh lệch lớn.** Tính theo 1 triệu token đầu ra, Fable 5.2 đắt gấp 80 lần Haiku 5.5. *Cần kiểm chứng: bảng giá API ngày 13/11/2026.*
2. **Điểm không tỉ lệ với giá.** Bài Humanity's Last Exam: Haiku 57,4%, Fable 74,2%. Giá cao gấp 80 lần, điểm chỉ hơn khoảng 30%. Điểm do Anthropic công bố, chỉ để tham khảo.
3. **So chi phí cho cả việc.** Model mạnh có thể xong với ít bước hơn. Ví dụ: ở một bài kiểm tra viết code, Opus có giá token gấp đôi Sonnet nhưng mỗi bài làm xong chỉ đắt hơn khoảng 7%. *Số đo nội bộ của Anthropic.*
4. **Quy tắc chọn.** Việc lặp lại như đọc, phân loại: Haiku. Việc hằng ngày: Sonnet. Việc khó: Opus hoặc Fable, tùy gói. Thử chỉnh effort trước khi đổi model đắt hơn. Ví dụ: thử nghiệm 3 việc của tác giả tốn Haiku 2,60 USD, Fable 49,03 USD (một lần chạy).

## 3. Tư duy phản biện

- **Model đắt hơn có luôn đúng hơn?** Không hẳn. Đắt hơn chỉ đáng khi lỗi gây tốn kém.
- **Điểm benchmark do ai công bố, đo thế nào?** Nhà cung cấp tự công bố, với mức effort khác nhau. Chỉ tham khảo.
- **Tình huống AI sai:** Haiku để lộ chữ "undefined" trên giao diện và ghi nhầm 2 căn đang giữ chỗ là "Chưa mở bán". *Cách phát hiện:* mở thử giao diện, bấm vài mục ngẫu nhiên, so với dữ liệu gốc.

## 4. Thực hành

**Bài tập:** Chọn một việc học (làm slide, tóm tắt chương). Chạy bằng model nhỏ và model lớn hơn, so kết quả và thời gian.

**Prompt mẫu:**

> Tóm tắt đoạn văn sau thành 5 gạch đầu dòng, mỗi dòng không quá 20 chữ, rồi liệt kê 2 chỗ bạn không chắc. Đoạn văn: [dán]

**Bước kiểm chứng:** đối chiếu từng gạch với đoạn gốc, kiểm tra mọi con số và tên riêng. Không dán thông tin cá nhân vào khung chat.

## 5. Checklist kiểm chứng AI

- Đã ghi rõ việc cần làm và tiêu chí "xong" chưa?
- Đã thử model rẻ hơn trước chưa?
- **Kiểm tra lại giá và tên model trước khi dạy** (bảng giá chính thức).
- Prompt trên 100 nghìn token: giá Haiku 5.5 tăng gấp 5 lần, đã tính chưa?
- Gói Pro: Fable tính vào usage credits (trả thêm). Đã kiểm tra gói của bạn?

## 6. Ghi chú bản quyền

- Nội dung là diễn giải từ bài "4 model Claude: Prompt và kết quả" của Nhật Anh AI, không chép nguyên văn.
- Số liệu lấy từ Anthropic và thử nghiệm của tác giả. Cần đối chiếu trực tiếp.
- **Cảnh báo lỗi thời:** model và giá có thể đã đổi. Kiểm tra lại trước khi dạy.
