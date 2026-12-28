Hai người cùng dùng một công cụ AI. Một người nhận về đoạn văn chung chung phải viết lại, người kia nhận về bản dùng được gần như ngay. Khác nhau ở câu hỏi. Đọc xong bài này, em viết được yêu cầu (prompt) đủ rõ để AI làm đúng ý ngay trong một, hai lượt. Các nguyên tắc ở đây dùng được với ChatGPT, Gemini, Claude hay công cụ nào khác.

## AI không biết điều em chưa nói

Thử tưởng tượng em nhờ một người mới vào làm, rất chăm nhưng chưa biết gì về công việc: "Viết giúp tớ cái email." Người đó sẽ đoán. AI cũng đoán, và nó đoán theo kiểu phổ biến nhất. Vì thế kết quả nghe trơn tru mà chẳng giống việc của em.

Năm mảnh thông tin nên có:

| Mảnh | Trả lời câu hỏi | Ví dụ |
|---|---|---|
| Việc | Làm gì, ra sản phẩm gì? | Viết email xin dời lịch họp |
| Bối cảnh | Cho ai, vì sao, đang ở tình huống nào? | Gửi khách lâu năm, đã dời một lần |
| Dữ liệu | Sự thật nào phải dùng? | Từ 14h thứ tư sang 9h thứ sáu |
| Khuôn | Dài bao nhiêu, dạng gì, giọng nào? | Dưới 120 chữ, lịch sự, không kể lể |
| Giới hạn | Không được làm gì? | Không hứa giảm giá |

Không phải lúc nào cũng cần đủ năm. Hỏi "thủ đô của Úc là gì" thì chỉ cần một dòng. Việc càng nhiều cách làm, em càng phải nói rõ.

## Ba cặp trước và sau

### 1. Email dời lịch

**Trước:**

```text
Viết email xin dời lịch họp.
```

AI sẽ bịa lý do, để trống `[Tên]`, `[Ngày]`, giọng trang trọng quá mức.

**Sau:**

```text
Viết email tiếng Việt gửi chị Hạnh, khách hàng làm việc cùng mình 2 năm.
Việc: xin dời buổi họp duyệt mẫu tờ rơi từ 14:00 thứ tư 06/01 sang 9:00 thứ sáu 08/01.
Lý do thật: nhà in giao mẫu trễ 1 ngày. Đây là lần dời thứ hai nên cần xin lỗi, nhưng ngắn.
Dưới 120 chữ, giọng thân mà lịch sự. Có tiêu đề email.
Không hứa giảm giá. Cuối thư hỏi chị có tiện giờ đó không.
```

### 2. Nhờ giải thích bài học

**Trước:** `Giải thích vòng lặp while.`

**Sau:**

```text
Em học lớp 8, mới học Python 1 tháng, đã hiểu if và for, chưa hiểu khi nào vòng while dừng.
Giải thích bằng ví dụ con heo đất: mỗi ngày bỏ 5000đ tới khi đủ 32000đ.
Đi từng vòng, cho thấy giá trị biến sau mỗi vòng.
Sau đó cho em 2 câu hỏi tự kiểm tra, CHƯA đưa đáp án, chờ em trả lời.
```

Dòng cuối biến AI từ máy trả lời thành người kèm. Em phải nghĩ trước khi xem đáp án.

### 3. Tóm tắt tài liệu

**Trước:** `Tóm tắt file này.`

**Sau:**

```text
Tóm tắt biên bản họp đính kèm cho người vắng mặt.
Trả về bảng 4 cột: Việc | Người phụ trách | Hạn | Trích nguyên văn câu trong biên bản.
Chỉ ghi điều có trong biên bản. Việc nào chưa rõ người hoặc hạn thì ghi "chưa chốt".
```

Cột trích nguyên văn rất đáng giá: em kiểm tra được từng dòng mà không cần đọc lại cả file.

## Cho AI một mẫu

Tả giọng văn bằng lời khó hơn đưa ví dụ. Muốn viết mô tả sản phẩm theo giọng của tiệm, em dán vào hai bài cũ mình ưng:

```text
Dưới đây là 2 mô tả sản phẩm tiệm mình đã viết. Giữ cách xưng hô, độ dài và kiểu câu này.

[Mẫu 1] ...
[Mẫu 2] ...

Viết mô tả cho: bình giữ nhiệt 500 ml, nắp vặn, 3 màu, giữ nóng khoảng 6 giờ (tiệm tự thử).
Không thêm tính năng ngoài danh sách trên.
```

Hai mẫu tốt thường hiệu quả hơn mười tính từ như "trẻ trung, thu hút, chuyên nghiệp".

## Việc lớn thì chia bước

Đừng đòi "viết cả báo cáo 10 trang" trong một câu. Đi theo chặng, duyệt xong mới đi tiếp:

1. "Đọc số liệu, liệt kê 5 điều đáng chú ý, mỗi điều kèm con số."
2. Em chọn 3 điều, sửa chỗ sai.
3. "Lập dàn ý báo cáo 2 trang từ 3 điều này."
4. Duyệt dàn ý.
5. "Viết phần 1."

Với việc chưa rõ, em bảo ngược lại: `Trước khi làm, hỏi mình tối đa 5 câu em cần biết.` Câu hỏi của AI giúp em nhận ra mình quên nói gì.

## Khi kết quả chưa đúng

Chỉ ra **chỗ sai và cách sửa**, đừng nói "chưa hay, làm lại".

| Câu sửa yếu | Câu sửa tốt |
|---|---|
| Chuyên nghiệp hơn đi | Bỏ các câu cảm thán, thay "siêu tiện" bằng số liệu cụ thể |
| Dài quá | Cắt còn 80 chữ, giữ ngày giờ và lời xin lỗi |
| Sai rồi | Dòng 3 ghi hạn 10/01, biên bản ghi 12/01. Sửa và kiểm tra lại các hạn khác |

Sửa ba, bốn lượt vẫn lệch thì mở cuộc trò chuyện mới, viết lại yêu cầu và đưa hết những điều đã rút ra. Một cuộc trò chuyện dài với nhiều ý trái nhau dễ làm AI lẫn.

## Lỗi hay gặp

- **Thần chú.** "Hãy đóng vai chuyên gia hàng đầu thế giới" không thay được dữ liệu. Nêu vai có ích khi nó cho biết góc nhìn: "đọc như một phụ huynh bận rộn, chỉ ra chỗ khó hiểu".
- **Chỉ dặn điều cấm.** "Đừng viết dài" kém hơn "viết 5 câu".
- **Dán thông tin riêng tư.** Tên, số điện thoại, hồ sơ của người khác nên thay bằng ký hiệu trước khi dán.
- **Yêu cầu tự mâu thuẫn.** "Thật chi tiết, trong 50 chữ." Chọn một.

## Bài tập

1. Yêu cầu sau thiếu những mảnh nào? `Lên kế hoạch ôn thi học kỳ cho em.` Viết lại cho đủ.
2. Viết yêu cầu để AI soạn tin nhắn báo phụ huynh lớp nghỉ học thứ bảy, học bù chủ nhật.
3. AI trả về bài giới thiệu quán cà phê có câu "được hàng ngàn khách yêu mến" mà em không hề cung cấp. Viết câu sửa.
4. Lấy một việc thật tuần này, chạy hai bản yêu cầu (một dòng và đầy đủ). So sánh số lượt phải sửa.

### Đáp án

1. Thiếu bối cảnh (lớp mấy, môn nào yếu, mỗi ngày rảnh bao lâu), dữ liệu (ngày thi, nội dung thi), khuôn (bảng theo ngày?), giới hạn. Ví dụ: "Em học lớp 9, thi Toán 10/01, Anh 12/01, Lý 14/01. Từ hôm nay 26/12, mỗi tối rảnh 90 phút, chủ nhật rảnh 3 giờ. Yếu nhất Lý phần điện. Lập bảng theo ngày: môn, việc cụ thể, thời lượng. Mỗi tuần chừa một buổi nghỉ. Không xếp quá 2 môn một tối."
2. Cần có: lớp nào, ngày giờ nghỉ, ngày giờ và nơi học bù (hoặc link), lý do ngắn, việc phụ huynh cần làm (trả lời xác nhận), độ dài vừa một màn hình điện thoại. Thiếu ngày giờ cụ thể là chưa đạt.
3. "Bỏ câu 'hàng ngàn khách yêu mến' vì không có số liệu. Rà lại cả bài, liệt kê mọi chi tiết không nằm trong thông tin mình đưa." Nửa sau quan trọng, vì đã bịa một chỗ thì có thể còn chỗ khác.
4. Ghi vào sổ: việc, hai bản yêu cầu, số lượt sửa, điều cần nói ngay từ đầu cho lần sau. Giữ lại bản tốt để dùng tiếp.
