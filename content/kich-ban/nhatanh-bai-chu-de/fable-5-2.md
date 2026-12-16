# Fable 5.2: đọc benchmark, giá và prompt thử nghiệm đúng cách

- **Nguồn:** https://nhatanh.ai/fable-5-2 (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên (bản chính); THCS (bản đơn giản, 3–4 dòng)
- **Thời lượng:** khoảng 60 phút

> **Bản THCS (đơn giản):**
> - Fable là model mạnh nhất của Claude theo bài, nhưng cũng đắt nhất.
> - Điểm thi của AI do chính hãng công bố, nên phải đọc với sự dè dặt.
> - Muốn biết AI làm được gì, hãy tự thử bằng một yêu cầu rõ ràng.

## 1. Mục tiêu học

- Đọc được bảng benchmark và giải thích vì sao nó chỉ là tham khảo.
- So sánh giá và chi phí theo việc, không chỉ theo điểm.
- Viết được một prompt "để AI đề xuất trước, người duyệt sau".

## 2. Dàn ý bài viết lại

1. **Fable là gì.** Trong nhà Claude, Fable là dòng mạnh nhất, sau đó là Opus, Sonnet, Haiku. Theo bài, Fable và Mythos về cơ bản là cùng một model, khác ở đối tượng được dùng và các lớp bảo vệ.
2. **Benchmark so với Opus 5.5.** Theo bài, Fable hơn Opus khoảng 10–15% ở phần lớn bài kiểm tra. Ví dụ: làm trọn một dự án freelance có thật, Fable 41,3% so với Opus 21,3%. Nhưng ở một bài tự động hóa, Gemini của Google đứng đầu. *Số liệu:* do Anthropic công bố (ngày 9/11/2026). Cần kiểm chứng.
3. **Giá và chi phí mỗi việc.** Giá API theo bài: 8 USD cho một triệu token đầu vào, 40 USD cho một triệu token đầu ra. Ở một bài viết code, mức High của Fable đạt 45,3% với khoảng 6,72 USD mỗi việc, gần Opus cao nhất (45,5%, khoảng 12,82 USD).
4. **Gói dùng.** Gói Free không có Fable. Gói Pro chỉ dùng được trong thời gian ưu đãi, sau đó tính vào usage credits (trả thêm). Gói Max và Ultra dùng tối đa một nửa giới hạn tuần. *Cần kiểm chứng:* bài ghi các mốc ngày 16/11/2026 và 8/3/2027.
5. **Prompt thử nghiệm.** Tác giả không ra lệnh làm dự án cụ thể, mà yêu cầu Fable tự đề xuất 5 ý tưởng, mỗi ý có tên, điểm nổi bật và prompt, rồi dừng lại chờ duyệt.

## 3. Tư duy phản biện

- **Điểm cao nhất có nghĩa là làm tốt nhất trong mọi việc?** Không. Benchmark chỉ đo một số loại việc, và có bài Fable không đứng đầu.
- **Đắt hơn có đáng không?** So chi phí cho một việc cụ thể. Ở bài viết code, mức High rẻ hơn gần một nửa mà vẫn sát Opus cao nhất.
- **Ai công bố số liệu, và đo bằng cách nào?** Nhà cung cấp tự công bố. Đọc chú thích về mức effort và điều kiện đo.
- **Tình huống AI sai:** Trong thử nghiệm xây website bán căn hộ, một model chỉ ghi chung chung rằng đã tăng giá một tòa, không liệt kê từng căn. *Cách phát hiện:* yêu cầu liệt kê chi tiết, rồi đối chiếu ngẫu nhiên với bảng giá gốc.

## 4. Thực hành

**Bài tập:** Tự viết một danh sách 3 ý tưởng nhỏ (ví dụ: app ôn từ vựng, trang giới thiệu câu lạc bộ, bảng theo dõi học tập). Dùng prompt dưới đây với AI, rồi chọn một ý để duyệt.

**Prompt mẫu:**

> Hãy đề xuất 3 ý tưởng cho [chủ đề của bạn], bằng tiếng Việt. Mỗi ý gồm: tên, lợi ích chính trong một câu, các bước làm, và 1 điều bạn không chắc. Dừng lại và chờ tôi duyệt trước khi làm gì thêm.

**Bước kiểm chứng:**
1. Với ý được chọn, tự hỏi: người dùng thật là ai, họ được lợi gì?
2. Thử mô tả lại ý đó bằng lời của mình, xem AI có hiểu đúng không.
3. Ghi lại thời gian và số lần phải chỉnh sửa.

## 5. Checklist kiểm chứng AI

- Đã tách rõ điểm benchmark và kết quả thử nghiệm của chính mình chưa?
- Giá và gói dùng đã đối chiếu trang chính thức, trong ngày học chưa?
- Mọi con số trong bài đã có nguồn để kiểm tra chưa?
- Kết quả AI đã được kiểm tra ít nhất 3 điểm ngẫu nhiên chưa?

## 6. Ghi chú bản quyền

- Nội dung là diễn giải từ bài "Fable 5.2: Prompt và kết quả" của Nhật Anh AI. Không chép nguyên văn các prompt dài của tác giả vào tài liệu công khai.
- Ảnh biểu đồ benchmark là của Anthropic và không được sử dụng lại.
- Nguồn số liệu: Anthropic, bài giới thiệu Claude Fable 5.2 và Mythos 5.2. Cần đối chiếu trực tiếp.
- **Cảnh báo lỗi thời:** bài ghi kiểm tra ngày 11/11/2026, và các mốc ưu đãi gói có thể đã hết hạn. Kiểm tra lại giá, model và gói trước khi dạy.
