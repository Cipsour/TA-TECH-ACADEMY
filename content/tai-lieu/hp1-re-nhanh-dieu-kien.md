Cửa tự động mở khi có người, máy chấm thi báo đậu hay chưa đậu. Chương trình biết **chọn đường** nhờ rẽ nhánh. Bài này giúp em viết điều kiện, ghép nhiều điều kiện và sắp đúng thứ tự các mốc. Tài liệu đi kèm buổi 5 và buổi 6 của học phần 1.

## Điều kiện là câu hỏi chỉ có hai câu trả lời

"Hôm nay em thấy thế nào?" không phải điều kiện. "Điểm có lớn hơn hoặc bằng 5 không?" thì phải, vì câu trả lời chỉ là đúng hoặc sai.

| Toán | Flowgorithm | Ví dụ với diem = 5 | Kết quả |
| --- | --- | --- | --- |
| > | `>` | diem > 5 | sai |
| ≥ | `>=` | diem >= 5 | đúng |
| < | `<` | diem < 5 | sai |
| ≤ | `<=` | diem <= 5 | đúng |
| = | `==` | diem == 5 | đúng |
| ≠ | `!=` | diem != 5 | sai |

So sánh bằng nên viết **hai** dấu `==`, để khỏi nhầm với phép gán. Sang Python cũng viết như vậy.

## Nhánh đủ và nhánh thiếu

Trong sơ đồ, câu hỏi nằm trong **hình thoi**, có hai đường ra: Đúng và Sai.

**Nhánh đủ**: đường nào cũng có việc.

```text
       < diem >= 5 ? >
       /             \
     Đúng            Sai
      ↓               ↓
/ Xuất "Đạt" /  / Xuất "Chưa" /
       \             /
        ( đi tiếp )
```

**Nhánh thiếu**: chỉ một đường có việc, đường kia đi thẳng. Ví dụ mua từ 100 000 đồng thì giảm 10 000 đồng:

```text
Nhập tien
Nếu tien >= 100000 thì
    tien = tien - 10000
Hết nếu
Xuất tien
```

Với 150 000, xuất 140 000. Với 80 000, không giảm, xuất 80 000.

## Thử đúng chỗ dễ sai

Mỗi nhánh cần ít nhất một bộ số. Nhưng lỗi hay trốn ở **đúng cái mốc**. Với quy định "từ 100 000 đồng", hãy thử:

| tien | Cần ra | Vì sao thử |
| --- | --- | --- |
| 99 000 | 99 000 | ngay dưới mốc |
| 100 000 | 90 000 | đúng mốc |
| 101 000 | 91 000 | ngay trên mốc |

Viết nhầm `>` thay cho `>=` thì bộ thứ hai sẽ sai, còn hai bộ kia vẫn đúng.

## Ghép điều kiện: và, hoặc, không

| A | B | A và B | A hoặc B |
| --- | --- | --- | --- |
| đúng | đúng | đúng | đúng |
| đúng | sai | sai | đúng |
| sai | đúng | sai | đúng |
| sai | sai | sai | sai |

"Không A" đảo ngược A: đúng thành sai, sai thành đúng.

- **Và** (`and`): phải đủ cả hai. Vào phòng máy khi có thẻ **và** đã tháo giày.
- **Hoặc** (`or`): chỉ cần một. Được miễn vé nếu dưới 6 tuổi **hoặc** từ 80 tuổi.

Trong toán em viết 0 ≤ diem ≤ 10. Trong Flowgorithm phải tách ra: `diem >= 0 and diem <= 10`.

Điểm **không** hợp lệ thì viết `diem < 0 or diem > 10`. Dùng `and` ở đây là sai: không số nào vừa nhỏ hơn 0 vừa lớn hơn 10.

## Nhiều mốc: thứ tự quyết định kết quả

Ví dụ câu lạc bộ xếp hạng theo điểm: từ 90 là Vàng, từ 70 là Bạc, từ 50 là Đồng, còn lại là Tham gia.

Bạn Minh viết:

```text
Nếu diem >= 50 thì xuất "Đồng"
ngược lại nếu diem >= 70 thì xuất "Bạc"
ngược lại nếu diem >= 90 thì xuất "Vàng"
ngược lại xuất "Tham gia"
```

Bạn được 95 điểm sẽ nhận "Đồng". Vì 95 ≥ 50 là đúng ngay ở câu hỏi đầu, máy không hỏi tiếp nữa.

Sửa lại: hỏi từ mốc **cao xuống thấp**.

```text
Nếu diem >= 90 thì xuất "Vàng"
ngược lại nếu diem >= 70 thì xuất "Bạc"
ngược lại nếu diem >= 50 thì xuất "Đồng"
ngược lại xuất "Tham gia"
```

| diem | Kết quả |
| --- | --- |
| 95 | Vàng |
| 90 | Vàng |
| 89 | Bạc |
| 70 | Bạc |
| 50 | Đồng |
| 49 | Tham gia |

Trên Flowgorithm, "ngược lại nếu" là đặt một khối **If** mới vào nhánh False của khối trước. Đó là **nhánh lồng nhau**.

## Lỗi hay gặp

- **Dùng `>` khi đề ghi "từ... trở lên".** "Từ 5 điểm" có tính cả 5, phải viết `>=`.
- **Nhầm `and` với `or`.** Đọc to thành lời rồi thử một số cụ thể.
- **Xếp mốc từ thấp lên cao** khi dùng `>=`.
- **Quên nhánh còn lại.** Người dùng nhập −3 hoặc 200 thì chương trình nói gì?

## Bài tập

1. Với x = 8, câu nào đúng: (a) x > 5 and x < 8; (b) x > 5 or x < 0; (c) not (x == 8).
2. Viết điều kiện "tuổi từ 11 đến 15".
3. Thư viện phạt trả sách trễ: không trễ thì 0 đồng, trễ 1 đến 7 ngày phạt 5 000 đồng, trễ hơn 7 ngày phạt 20 000 đồng. Viết giả mã và chọn 5 giá trị để thử.
4. Nhập giờ trong ngày (0 đến 23). Xuất "Sáng" nếu trước 12 giờ, "Chiều" nếu trước 18 giờ, còn lại "Tối". Số ngoài khoảng thì báo "Giờ không hợp lệ".
5. Cho hai câu hỏi: `diem >= 8` rồi mới tới `diem >= 5`. Vì sao ở câu thứ hai không cần viết thêm `and diem < 8`?

### Đáp án

1. (a) sai, vì 8 không nhỏ hơn 8. (b) đúng, vì 8 > 5. (c) sai.
2. `tuoi >= 11 and tuoi <= 15`.
3. Một cách viết:

```text
Nhập ngaytre
Nếu ngaytre <= 0 thì phat = 0
ngược lại nếu ngaytre <= 7 thì phat = 5000
ngược lại phat = 20000
Xuất phat
```

Nên thử 0, 1, 7, 8 và 30. Kết quả lần lượt: 0, 5 000, 5 000, 20 000, 20 000. Ở đây dùng `<=` nên mốc đi từ thấp lên cao.

4. Kiểm tra số không hợp lệ trước:

```text
Nhập gio
Nếu gio < 0 or gio > 23 thì xuất "Giờ không hợp lệ"
ngược lại nếu gio < 12 thì xuất "Sáng"
ngược lại nếu gio < 18 thì xuất "Chiều"
ngược lại xuất "Tối"
```

Thử 0 (Sáng), 11 (Sáng), 12 (Chiều), 18 (Tối), 24 (không hợp lệ).

5. Tới được câu thứ hai nghĩa là câu đầu đã sai, tức điểm chắc chắn nhỏ hơn 8.

## Tự kiểm tra

- [ ] Em thử số ngay dưới mốc, đúng mốc và ngay trên mốc.
- [ ] Em giải thích được vì sao 95 điểm có thể bị xếp nhầm hạng Đồng.
- [ ] Em viết được điều kiện cho dữ liệu nhập sai.

Bài tiếp: [Vòng lặp, giả mã và bảng theo dõi](/tai-lieu/hp1-vong-lap-gia-ma-bang-theo-doi).
