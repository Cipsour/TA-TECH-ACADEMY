Máy nghĩ một số từ 1 tới 100. Em đoán, máy trả lời "lớn hơn" hoặc "nhỏ hơn" cho tới khi trúng. Đây là sản phẩm đầu tiên của em, ghép đủ mọi thứ đã học: nhập xuất, biến, rẽ nhánh và vòng lặp. Tài liệu đi kèm buổi 10 của học phần 1.

## Bước 1. Phân tích

- **Đầu vào**: các số người chơi đoán.
- **Đầu ra**: lời gợi ý sau mỗi lượt, và số lượt khi đoán trúng.
- **Xử lý**: máy chọn số bí mật; lặp lại việc hỏi, so sánh, gợi ý tới khi trúng.

Vì không biết người chơi đoán mấy lần nên dùng vòng lặp có điều kiện.

| Biến | Kiểu | Dùng để |
| --- | --- | --- |
| bimat | Integer | Số máy chọn |
| doan | Integer | Số người chơi vừa nhập |
| luot | Integer | Đếm số lượt |

## Bước 2. Cho máy chọn số

Trong Flowgorithm, `Random(100)` cho một số nguyên từ **0 tới 99**. Trò chơi cần từ 1 tới 100, nên cộng thêm 1:

```text
bimat = Random(100) + 1
```

| Random(100) | bimat |
| --- | --- |
| 0 (nhỏ nhất) | 1 |
| 99 (lớn nhất) | 100 |

## Bước 3. Viết giả mã

```text
bimat = Random(100) + 1
doan = 0
luot = 0
Trong khi doan != bimat
    Xuất "Em đoán số mấy (1 tới 100)?"
    Nhập doan
    luot = luot + 1
    Nếu doan < bimat thì xuất "Số bí mật lớn hơn"
    ngược lại nếu doan > bimat thì xuất "Số bí mật nhỏ hơn"
    ngược lại xuất "Đúng rồi! Em đoán ", luot, " lượt"
Hết lặp
```

Vì sao đặt `doan = 0` lúc đầu? Số bí mật không bao giờ bằng 0, nên điều kiện `doan != bimat` chắc chắn đúng và vòng lặp chạy được lượt đầu.

## Bước 4. Dò trên giấy

Giả sử bimat = 37:

| luot | doan | Máy nói | Lặp tiếp? |
| --- | --- | --- | --- |
| 1 | 50 | Số bí mật nhỏ hơn | có |
| 2 | 25 | Số bí mật lớn hơn | có |
| 3 | 37 | Đúng rồi! Em đoán 3 lượt | dừng |

Dò đúng trên giấy rồi mới dựng trên máy.

## Bước 5. Dựng trên Flowgorithm

1. Thêm ba khối **Declare**: `bimat`, `doan`, `luot`, đều là Integer.
2. Thêm ba khối **Assign** đặt giá trị ban đầu.
3. Thêm khối **While**, điều kiện `doan != bimat`.
4. **Bên trong** vòng lặp: Output câu hỏi, Input `doan`, Assign `luot = luot + 1`.
5. Tiếp theo, vẫn trong vòng lặp, thêm khối **If** với `doan < bimat`. Ở nhánh False, đặt thêm một khối If nữa với `doan > bimat`.
6. Lưu file, đặt tên kiểu `doan-so-an-v1`. Mỗi lần thêm tính năng thì lưu thành v2, v3.

**Mẹo khi thử**: tạm đổi dòng đầu thành `bimat = 37` để biết trước đáp án. Thử xong nhớ đổi lại thành ngẫu nhiên.

## Bước 6. Kiểm thử

Mỗi dòng ghi điều em mong đợi **trước**, chạy, rồi mới ghi kết quả thật. Bảng mẫu với bimat = 37:

| Tình huống | Nhập | Mong đợi |
| --- | --- | --- |
| Đoán trúng ngay | 37 | Đúng rồi, 1 lượt |
| Đoán thấp rồi trúng | 10, 37 | Lớn hơn, rồi đúng, 2 lượt |
| Đoán cao rồi trúng | 90, 37 | Nhỏ hơn, rồi đúng, 2 lượt |
| Đoán sát hai bên | 36, 38, 37 | Lớn hơn, nhỏ hơn, đúng, 3 lượt |
| Đoán trùng số cũ | 50, 50, 37 | Nhỏ hơn hai lần, đúng, 3 lượt |

Sau đó thử số bí mật ở hai đầu: `bimat = 1` và `bimat = 100`.

Hãy nhờ một bạn chơi thử mà em **không giải thích gì**. Chỗ nào bạn hỏi lại là chỗ câu chữ chưa rõ.

## Bước 7. Nâng cấp

Chọn ít nhất một:

- **Chặn số ngoài khoảng.** Nhập 0 hoặc 150 thì báo "Chỉ từ 1 tới 100" và không tính lượt.
- **Khen theo số lượt.** Từ 5 lượt trở xuống: "Quá giỏi!". Từ 6 tới 7: "Tốt lắm!". Còn lại: "Lần sau nhanh hơn nhé!".
- **Chọn độ khó.** Dễ từ 1 tới 20, khó từ 1 tới 500.
- **Chơi lại.** Kết thúc thì hỏi có chơi tiếp không.

## Đoán thế nào cho nhanh

Thử nhỏ thôi: số bí mật từ 1 tới **7**. Luôn đoán số ở **giữa** phần còn lại.

- Đoán 4. Chưa trúng thì chỉ còn 1, 2, 3 hoặc 5, 6, 7.
- Đoán số giữa của ba số đó, là 2 hoặc 6. Chưa trúng thì chỉ còn đúng một số.
- Đoán số còn lại.

Nhiều nhất là 3 lượt. Mỗi lượt loại được khoảng một nửa số còn lại. Nếu đoán lần lượt 1, 2, 3... thì có khi mất 7 lượt.

Hãy dùng ý này để tự giải thích trường hợp từ 1 tới 100 trong bài về nhà. Cách này tên là **tìm kiếm nhị phân**, em sẽ gặp lại ở học phần 5.

## Lỗi hay gặp

- **Đặt dòng chọn số bí mật trong vòng lặp.** Máy đổi số sau mỗi lượt, gợi ý trở nên vô nghĩa.
- **Quên Input trong vòng lặp.** Chương trình in mãi một câu.
- **Gợi ý ngược.** Đoán 20, bí mật 37 thì phải nói số bí mật **lớn hơn**.
- **Quên tăng `luot`.** Lúc nào cũng báo 0 lượt.
- **Quên + 1.** Số bí mật có thể là 0 và không bao giờ là 100.

## Trình bày sản phẩm trong 3 phút

1. Trò chơi làm gì? (20 giây)
2. Chơi thử một ván. (60 giây)
3. Chỉ vào sơ đồ: vòng lặp ở đâu, dòng nào làm nó dừng? (60 giây)
4. Lỗi khó nhất em gặp và cách em sửa. (40 giây)

## Tự chấm trước khi nộp

- [ ] Số bí mật thay đổi sau mỗi lần chạy.
- [ ] Gợi ý đúng cho cả hai phía.
- [ ] Đếm đúng số lượt, kể cả khi trúng ngay lần đầu.
- [ ] Có bảng kiểm thử với ít nhất 5 tình huống.
- [ ] Em giải thích được từng khối trong sơ đồ.

Học phần tiếp theo em sẽ chuyển sang Scratch. Biến, rẽ nhánh và vòng lặp vẫn như ở đây, chỉ khác là em kéo thả các khối màu.
