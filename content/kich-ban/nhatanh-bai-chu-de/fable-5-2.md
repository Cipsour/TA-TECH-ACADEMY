# Fable 5.2: đọc benchmark, giá và prompt thử nghiệm đúng cách

- **Nguồn:** https://nhatanh.ai/fable-5-2 (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên (bản chính); THCS (bản đơn giản, 3–4 dòng)
- **Thời lượng:** khoảng 60 phút

> **Bản THCS (đơn giản):**
> - Fable là model mạnh nhất của Claude theo bài, nhưng cũng đắt nhất.
> - Điểm thi của AI do chính hãng công bố, nên đọc với sự dè dặt.
> - Muốn biết AI làm được gì, hãy tự thử với yêu cầu rõ ràng.

## 1. Mục tiêu học

- Đọc được bảng benchmark và giải thích vì sao nó chỉ là tham khảo.
- So sánh giá và chi phí theo việc, không chỉ theo điểm.
- Viết prompt "AI đề xuất, người duyệt".

## 2. Dàn ý bài viết lại

1. **Fable là gì.** Dòng mạnh nhất của Claude, trên Opus, Sonnet và Haiku. Mythos là cùng model nhưng chỉ dành cho tổ chức được duyệt.
2. **Benchmark so với Opus 5.5.** Phần lớn bài kiểm tra, Fable hơn khoảng 10–15%. Ví dụ: làm trọn dự án freelance có thật, Fable đạt 41,3%, Opus 21,3%. *Cần kiểm chứng: số liệu Anthropic ngày 9/11/2026.*
3. **Giá và chi phí mỗi việc.** 8 USD mỗi triệu token đầu vào, 40 USD đầu ra. Ví dụ: bài viết code, Fable mức High đạt 45,3% với khoảng 6,72 USD mỗi việc, gần Opus cao nhất (45,5%, khoảng 12,82 USD).
4. **Gói dùng.** Gói Free không có Fable. Gói Pro dùng theo ưu đãi đến 16/11/2026, sau đó tính vào usage credits. *Cần kiểm chứng: mốc ưu đãi.*
5. **Prompt thử nghiệm.** Thay vì giao dự án cụ thể, tác giả yêu cầu Fable tự đề xuất 5 ý rồi dừng chờ duyệt.

## 3. Tư duy phản biện

- **Điểm cao nhất có nghĩa là giỏi nhất mọi việc?** Không. Benchmark chỉ đo một số loại việc, do nhà cung cấp tự công bố.
- **Đắt hơn có đáng không?** So chi phí cho một việc cụ thể, như bài viết code ở mức High.
- **Tình huống AI sai:** Trong thử nghiệm website bán căn hộ, có model chỉ ghi chung chung là đã tăng giá một toà. *Cách phát hiện:* yêu cầu liệt kê từng căn, rồi đối chiếu với bảng giá gốc.

## 4. Thực hành

**Bài tập:** Dùng prompt dưới đây với một chủ đề của bạn, rồi chọn một ý để duyệt.

**Prompt mẫu:**

> Hãy đề xuất 3 ý tưởng cho [chủ đề của bạn], bằng tiếng Việt. Mỗi ý gồm: tên, lợi ích chính trong một câu, các bước làm, và 1 điều bạn không chắc. Dừng lại và chờ tôi duyệt trước khi làm gì thêm.

**Bước kiểm chứng:** với ý được chọn, hỏi: người dùng thật là ai, họ được lợi gì? Mô tả lại bằng lời của mình để xem AI có hiểu đúng không.

## 5. Checklist kiểm chứng AI

- Đã tách điểm benchmark khỏi thử nghiệm của chính mình chưa?
- **Ưu đãi gói Pro đã hết hạn (16/11/2026).** Kiểm tra lại gói và giá trước khi dạy.
- Nên bắt đầu với model rẻ hơn, chỉ lên Fable khi việc thật sự khó. (Cần kiểm chứng: khuyến nghị gốc nhắc Opus 5.5, nay là bản legacy.)

## 6. Ghi chú bản quyền

- Nội dung là diễn giải từ bài "Fable 5.2: Prompt và kết quả" của Nhật Anh AI. Không chép nguyên văn prompt dài của tác giả.
- Ảnh biểu đồ benchmark là của Anthropic, không sử dụng lại.
- **Cảnh báo lỗi thời:** bài ghi kiểm tra ngày 11/11/2026. Kiểm tra lại giá, model và gói trước khi dạy.
