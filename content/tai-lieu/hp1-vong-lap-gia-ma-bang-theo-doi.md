In một dòng chữ thì dễ. In 100 dòng thì sao? Em không cần vẽ 100 khối, chỉ cần một **vòng lặp**. Bài này chỉ em hai loại vòng lặp, cách viết giả mã và cách dò lỗi trên giấy bằng bảng theo dõi. Tài liệu đi kèm buổi 7, 8 và 9 của học phần 1.

## Chọn loại vòng lặp nào

Hỏi: *"Em có biết trước số lần lặp không?"*

| Tình huống | Biết trước? | Dùng |
| --- | --- | --- |
| Chạy 5 vòng sân | Có | Vòng lặp đếm (For) |
| Nhập điểm của 30 bạn | Có | Vòng lặp đếm (For) |
| Múc nước tới khi đầy xô | Không | Vòng lặp có điều kiện (While) |
| Nhập lại tới khi đúng | Không | Vòng lặp có điều kiện (While) |

## Vòng lặp đếm

```text
Cho i từ 1 tới 4
    Xuất "Vòng thứ ", i
Hết lặp
```

Biến `i` tự tăng: 1, 2, 3, 4. Phần thụt vào chạy đúng 4 lần. Trong Flowgorithm, khối **For** hỏi em tên biến, giá trị đầu, giá trị cuối và bước tăng.

### Cộng dồn: con heo đất

Tính tổng các số chẵn từ 2 tới 8:

```text
tong = 0
Cho i từ 2 tới 8, bước 2
    tong = tong + i
Hết lặp
Xuất tong
```

`tong = 0` là lúc con heo còn rỗng, đặt **trước** vòng lặp. Đặt vào trong thì mỗi vòng heo lại bị đập, cuối cùng chỉ còn 8.

### Đếm

Đếm khác cộng dồn ở chỗ chỉ cộng 1, và chỉ cộng khi thỏa điều kiện:

```text
dem = 0
Cho i từ 1 tới 20
    Nếu i mod 5 == 0 thì dem = dem + 1
Hết lặp
Xuất dem
```

Kết quả là 4, gồm các số 5, 10, 15, 20.

## Vòng lặp có điều kiện

Cây cao 50 cm, mỗi tháng cao thêm 15 cm. Sau mấy tháng thì cao từ 100 cm?

```text
cao = 50
thang = 0
Trong khi cao < 100
    cao = cao + 15
    thang = thang + 1
Hết lặp
Xuất thang
```

Kết quả: 4 tháng, lúc đó cây cao 110 cm.

Vòng này cần đủ ba phần:

1. **Giá trị ban đầu**: cao = 50.
2. **Điều kiện để lặp tiếp**: cao < 100.
3. **Dòng làm vòng lặp dừng**: cao = cao + 15.

Thiếu phần 3, cây mãi cao 50 cm và chương trình chạy không dừng. Đó là **lặp vô hạn**. Trên Flowgorithm, bấm nút dừng để thoát.

### Bắt nhập lại khi sai

```text
Nhập diem
Trong khi diem < 0 or diem > 10
    Xuất "Điểm phải từ 0 tới 10. Nhập lại:"
    Nhập diem
Hết lặp
```

Điều kiện lặp là khi dữ liệu còn **sai**. Nhớ có khối nhập ở **trong** vòng, nếu không thì lặp vô hạn.

## Giả mã

Giả mã là viết lời giải bằng tiếng Việt ngắn, theo khuôn, không cần đúng cú pháp của ngôn ngữ nào. Viết nhanh hơn vẽ sơ đồ. Các từ dùng trong lớp:

| Việc | Viết |
| --- | --- |
| Nhập, xuất | Nhập n, Xuất tong |
| Gán | tong = 0 |
| Rẽ nhánh | Nếu ... thì ... ngược lại ... |
| Lặp đếm | Cho i từ 1 tới n ... Hết lặp |
| Lặp điều kiện | Trong khi ... Hết lặp |

Phần nằm trong nhánh hoặc trong vòng lặp thì **thụt vào**.

## Bảng theo dõi biến

Dò chương trình trồng cây ở trên, mỗi lần kiểm tra điều kiện ghi một dòng:

| Lần kiểm tra | cao | thang | cao < 100? |
| --- | --- | --- | --- |
| 1 | 50 | 0 | đúng, lặp |
| 2 | 65 | 1 | đúng, lặp |
| 3 | 80 | 2 | đúng, lặp |
| 4 | 95 | 3 | đúng, lặp |
| 5 | 110 | 4 | sai, dừng |

Vòng lặp chạy 4 lần nhưng điều kiện được kiểm tra 5 lần.

Cách dò: mỗi biến một cột, làm đúng từng dòng lệnh, **không đoán trước**. Nơi giá trị trong bảng khác điều em mong đợi chính là nơi có lỗi.

## Bốn lỗi kinh điển

| Lỗi | Dấu hiệu | Cách sửa |
| --- | --- | --- |
| Quên khởi tạo | Báo lỗi hoặc kết quả lạ | Thêm `tong = 0` trước vòng lặp |
| Lặp thừa hoặc thiếu một lần | Kết quả lệch một chút | Xem lại số đầu, số cuối, `<` hay `<=` |
| Sai dấu so sánh | Không lặp lần nào, hoặc dừng sai chỗ | Đọc điều kiện thành lời |
| Lặp vô hạn | Chương trình không dừng | Tìm dòng làm điều kiện đổi thành sai |

## Bài tập

1. Dùng For hay While: (a) in 10 dòng chào; (b) tung xúc xắc tới khi ra mặt 6.
2. Lập bảng theo dõi. Kết quả xuất ra là gì?

```text
p = 1
Cho i từ 1 tới 4
    p = p * i
Hết lặp
Xuất p
```

3. Đoạn này muốn in 5, 4, 3, 2, 1. Sai ở đâu?

```text
n = 5
Trong khi n > 0
    Xuất n
Hết lặp
```

4. Viết giả mã tính tổng các số lẻ từ 1 tới n. Thử với n = 7.
5. Tờ giấy dày 1 đơn vị, mỗi lần gấp đôi thì độ dày nhân 2. Sau mấy lần gấp thì dày hơn 100?

### Đáp án

1. (a) For, vì biết trước 10 lần. (b) While, vì không biết bao giờ ra mặt 6.
2. Kết quả là 24:

| i | p sau dòng lệnh |
| --- | --- |
| 1 | 1 |
| 2 | 2 |
| 3 | 6 |
| 4 | 24 |

3. Thiếu `n = n - 1` sau dòng Xuất, nên in số 5 mãi không dừng.
4. Một cách viết:

```text
Nhập n
tong = 0
Cho i từ 1 tới n
    Nếu i mod 2 == 1 thì tong = tong + i
Hết lặp
Xuất tong
```

Với n = 7: 1 + 3 + 5 + 7 = 16.

5. 7 lần, độ dày lúc đó là 128. Sau 6 lần mới được 64.

```text
day = 1
lan = 0
Trong khi day <= 100
    day = day * 2
    lan = lan + 1
Hết lặp
Xuất lan
```

## Tự kiểm tra

- [ ] Em chọn được For hay While và nói được lý do.
- [ ] Em chỉ ra được dòng làm vòng lặp dừng.
- [ ] Em lập được bảng theo dõi mà không bỏ dòng nào.

Bài tiếp: [Sản phẩm học phần 1: trò đoán số](/tai-lieu/hp1-san-pham-tro-doan-so).
