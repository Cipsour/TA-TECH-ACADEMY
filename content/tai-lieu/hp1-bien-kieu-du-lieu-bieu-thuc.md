Trò chơi nhớ điểm của em, máy bán hàng nhớ số tiền em đã bỏ vào. Chúng nhớ được nhờ **biến**. Bài này giúp em đặt biến đúng kiểu, đổi chỗ hai biến và dùng phép chia lấy dư để tách số. Tài liệu đi kèm buổi 3 và buổi 4 của học phần 1.

## Biến là chiếc hộp có tên

Hãy hình dung một chiếc hộp dán nhãn `diem`. Trong hộp chỉ chứa được **một** giá trị.

```text
diem = 5
diem = 8
```

Sau dòng thứ hai, hộp chứa 8. Số 5 đã mất, không lấy lại được.

Dấu `=` ở đây đọc là "**nhận giá trị**", không phải "bằng" như trong toán. Nhờ vậy dòng sau có nghĩa:

```text
diem = diem + 1
```

Máy tính vế phải trước: lấy 8 cộng 1 được 9. Sau đó cất 9 vào hộp `diem`.

## Chọn kiểu dữ liệu

| Kiểu | Trong Flowgorithm | Dùng cho | Ví dụ |
| --- | --- | --- | --- |
| Số nguyên | Integer | Đếm được | số học sinh: 35 |
| Số thực | Real | Đo được, có phần lẻ | chiều cao: 1.52 |
| Chuỗi | String | Chữ | tên: "An" |
| Đúng/sai | Boolean | Chỉ có hai khả năng | đã nộp bài: true |

Số thực trong máy viết dấu **chấm**: `1.52`, không phải `1,52`.

**Số điện thoại là kiểu gì?** Là chuỗi. Nếu lưu `0912...` dưới dạng số nguyên thì số 0 đầu bị mất. Mẹo: thứ nào không bao giờ đem cộng trừ thì nên là chuỗi.

## Đổi chỗ hai biến

Có `a = 3`, `b = 7`. Muốn `a` thành 7 và `b` thành 3. Thử cách nghĩ tới đầu tiên:

| Bước | a | b |
| --- | --- | --- |
| Ban đầu | 3 | 7 |
| a = b | 7 | 7 |
| b = a | 7 | 7 |

Số 3 biến mất ngay ở bước đầu. Giống như đổi nước giữa hai cốc, em cần thêm **cốc thứ ba**:

| Bước | a | b | tam |
| --- | --- | --- | --- |
| Ban đầu | 3 | 7 | |
| tam = a | 3 | 7 | 3 |
| a = b | 7 | 7 | 3 |
| b = tam | 7 | 3 | 3 |

## Thứ tự tính

Máy tính giống trong môn Toán: trong ngoặc trước, rồi nhân chia, rồi cộng trừ.

| Biểu thức | Kết quả |
| --- | --- |
| 2 + 3 * 4 | 14 |
| (2 + 3) * 4 | 20 |
| 20 - 6 / 2 | 17 |
| (8 + 9 + 7) / 3 | 8 |

Tính trung bình ba điểm mà quên ngoặc, `8 + 9 + 7 / 3`, máy ra khoảng 19.33. Điểm trung bình lớn hơn cả ba điểm thì chắc chắn sai.

## Chia lấy nguyên và chia lấy dư

Có 17 viên kẹo chia cho 5 bạn: mỗi bạn được 3 viên, dư 2 viên.

- **Chia lấy nguyên**: 17 chia 5 được 3.
- **Chia lấy dư**: 17 chia 5 dư 2.

Trong Flowgorithm:

| Cần tính | Cách viết | Kết quả |
| --- | --- | --- |
| Phần nguyên của 17 : 5 | `Int(17 / 5)` | 3 |
| Phần dư của 17 : 5 | `17 mod 5` | 2 |

Dấu `/` cho kết quả có phần lẻ (3.4), nên phải thêm `Int(...)` để bỏ phần lẻ.

Phép chia dư giúp được nhiều việc:

- `n mod 2` bằng 0 thì n chẵn, bằng 1 thì n lẻ (với n là số tự nhiên).
- `n mod 10` là chữ số hàng đơn vị. Ví dụ 458 mod 10 = 8.
- `Int(n / 10)` bỏ đi chữ số cuối. Ví dụ Int(458 / 10) = 45.

## Ví dụ: đổi phút thành giờ và phút

Phim dài 135 phút là mấy giờ, mấy phút?

```text
Nhập tongphut
gio  = Int(tongphut / 60)
phut = tongphut mod 60
Xuất gio, phut
```

| tongphut | gio | phut |
| --- | --- | --- |
| 135 | 2 | 15 |
| 60 | 1 | 0 |
| 45 | 0 | 45 |

Kiểm tra ngược: 2 × 60 + 15 = 135, đúng. Cách này dùng được cho mọi bài đổi đơn vị.

Khi xuất, hãy viết câu cho người đọc: `gio & " giờ " & phut & " phút"`. Dấu `&` nối chữ với số. Chỉ in `2` rồi `15` thì không ai hiểu.

## Lỗi hay gặp

- **Dùng biến chưa có giá trị.** Phải nhập hoặc gán trước rồi mới tính.
- **Viết ngược phép gán.** `a + b = tong` là sai. Tên biến nhận giá trị luôn ở bên trái: `tong = a + b`.
- **Chia cho 0.** Số bạn bằng 0 thì không chia kẹo được, chương trình báo lỗi. Buổi 5 em sẽ học cách chặn.
- **Để dấu ngoặc kép quanh tên biến.** `"gio"` là chữ gio, còn `gio` mới là giá trị trong hộp.

## Bài tập

1. Chọn kiểu dữ liệu: số trang sách, cân nặng, mã số căn cước, trời có mưa không.
2. Sau các lệnh `x = 4`, `y = x + 2`, `x = y * 3`, giá trị của x và y là bao nhiêu?
3. Tính: 29 mod 6, Int(29 / 6), 100 mod 10, 5 mod 8.
4. Một hộp đựng 12 quả trứng. Có n quả, hỏi xếp đầy mấy hộp và thừa mấy quả? Viết các bước, thử với 40 và 36.
5. Nhập số có hai chữ số, xuất số viết ngược lại. Ví dụ 47 thành 74.

### Đáp án

1. Số nguyên, số thực, chuỗi, đúng/sai.
2. y = 6, x = 18. Khi x đổi thành 18 thì y vẫn là 6: máy không tự tính lại y.
3. 5, 4, 0, 5. Với 5 mod 8: 8 không vào được lần nào nên dư nguyên 5.
4. hop = Int(n / 12), thua = n mod 12. Với 40: 3 hộp, thừa 4. Với 36: 3 hộp, thừa 0.
5. chuc = Int(n / 10), donvi = n mod 10, nguoc = donvi * 10 + chuc. Với 47: 4 và 7, ra 74. Với 30 ra 3, vì số 03 chính là 3.

## Tự kiểm tra

- [ ] Em giải thích được vì sao đổi chỗ hai biến cần biến tạm.
- [ ] Em nói được `n mod 10` và `Int(n / 10)` cho ra gì.
- [ ] Em thử lại kết quả bằng phép tính ngược.

Bài tiếp: [Rẽ nhánh và điều kiện ghép](/tai-lieu/hp1-re-nhanh-dieu-kien).
