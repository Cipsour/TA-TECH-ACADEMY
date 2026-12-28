Cuối bài bạn viết được chương trình hỏi người dùng vài con số rồi in ra kết quả thẳng hàng, đẹp mắt. Hầu như bài tập nào ở trường cũng bắt đầu bằng khung này: nhập, tính, xuất.

Bạn cần biết biến và bốn kiểu dữ liệu trước. Chưa chắc thì xem lại [bài về biến](/tai-lieu/python-bien-kieu-du-lieu).

## Bảy phép tính số học

| Toán tử | Việc làm | Ví dụ | Kết quả |
| --- | --- | --- | --- |
| `+` `-` `*` | cộng, trừ, nhân | `7 * 2` | `14` |
| `/` | chia thật | `7 / 2` | `3.5` |
| `//` | chia lấy phần nguyên | `7 // 2` | `3` |
| `%` | chia lấy phần dư | `7 % 2` | `1` |
| `**` | lũy thừa | `7 ** 2` | `49` |

Ba phép chia là chỗ dễ mất điểm. Hãy nghĩ tới việc chia kẹo: có 17 viên chia cho 5 bạn. Mỗi bạn được `17 // 5` là 3 viên, còn thừa `17 % 5` là 2 viên.

```python
keo = 17
so_ban = 5
print("Mỗi bạn:", keo // so_ban)
print("Còn thừa:", keo % so_ban)
print("Chia thật:", keo / so_ban)
print("Chia hết vẫn ra số thực:", 10 / 2)
```

```text ket-qua
Mỗi bạn: 3
Còn thừa: 2
Chia thật: 3.4
Chia hết vẫn ra số thực: 5.0
```

Dòng cuối đáng nhớ: `/` **luôn** cho số thực, kể cả khi chia hết.

### Phần dư dùng vào việc gì?

Rất nhiều việc. Số chẵn là số có `n % 2` bằng 0. Chữ số cuối của một số là `n % 10`. Đổi 200 phút thành giờ và phút:

```python
tong_phut = 200
gio = tong_phut // 60
phut = tong_phut % 60
print(gio, "giờ", phut, "phút")
```

```text ket-qua
3 giờ 20 phút
```

## Thứ tự tính

Giống toán ở phổ thông: ngoặc trước, rồi `**`, rồi `*` `/` `//` `%`, cuối cùng `+` `-`. Cùng mức thì tính từ trái sang phải (riêng `**` tính từ phải sang).

```python
print(2 + 3 * 4)
print((2 + 3) * 4)
print(100 / 10 * 2)
print(-3 ** 2)
```

```text ket-qua
14
20
20.0
-9
```

Dòng 3 hay bị đọc nhầm thành 100 chia cho 20. Dòng 4 ra âm vì `**` làm trước dấu trừ. Thầy khuyên: hễ phải dừng lại nghĩ thì hãy thêm ngoặc, không ai trừ điểm ngoặc thừa.

Ngoài ra có cách viết tắt khi cập nhật biến: `tong += 5` nghĩa là `tong = tong + 5`. Tương tự có `-=`, `*=`, `/=`.

## Phép so sánh trả về True hoặc False

`==` bằng, `!=` khác, `<`, `>`, `<=`, `>=`. Kết quả là kiểu `bool`.

```python
diem = 6.5
print(diem >= 5)
print(diem == 10)
print(diem != 10)
```

```text ket-qua
True
False
True
```

Một dấu `=` để gán, hai dấu `==` để hỏi "có bằng nhau không?". Phép so sánh là nguyên liệu cho [câu lệnh điều kiện](/tai-lieu/python-cau-lenh-dieu-kien).

## Nhập từ bàn phím với input

`input("câu hỏi")` in câu hỏi ra, đứng chờ bạn gõ và bấm Enter, rồi trả về thứ bạn vừa gõ.

```text nhap
Lan
19
```

```python
ten = input("Tên bạn: ")
tuoi = int(input("Tuổi: "))
print("Chào", ten)
print("Sang năm bạn", tuoi + 1, "tuổi")
```

Màn hình trông như sau, trong đó `Lan` và `19` là phần bạn gõ:

```text
Tên bạn: Lan
Tuổi: 19
Chào Lan
Sang năm bạn 20 tuổi
```

Điều quan trọng nhất của cả bài: **`input` luôn trả về chuỗi**, kể cả khi bạn gõ số. Vì vậy phải bọc `int(...)` nếu cần số nguyên, `float(...)` nếu cần số thực. Đọc dòng 2 từ trong ra ngoài: hỏi trước, lấy chuỗi `"19"`, đổi thành số 19, rồi gán vào `tuoi`.

## In đẹp bằng f-string

Dùng dấu phẩy trong `print` nhanh nhưng khó điều khiển. **f-string** là chuỗi có chữ `f` đứng trước nháy, bên trong cặp ngoặc nhọn `{}` bạn đặt biến hoặc phép tính.

```python
ten = "Lan"
toan = 8
ly = 6.5
print(f"{ten} có điểm trung bình {(toan + ly) / 2}")
```

```text ket-qua
Lan có điểm trung bình 7.25
```

Sau dấu hai chấm trong ngoặc nhọn là cách định dạng:

```python
diem = 7.4567
tien = 1250000
ti_le = 0.875
print(f"{diem:.2f}")
print(f"{tien:,}")
print(f"{ti_le:.1%}")
print(f"[{'An':<8}][{'An':>8}][{'An':^8}]")
```

```text ket-qua
7.46
1,250,000
87.5%
[An      ][      An][   An   ]
```

- `.2f`: hai chữ số sau dấu chấm.
- `,`: ngăn cách hàng nghìn (kiểu quốc tế, dùng dấu phẩy).
- `.1%`: đổi ra phần trăm, một chữ số lẻ.
- `<8`, `>8`, `^8`: chiếm 8 ô, căn trái, phải, giữa. Rất hợp để in bảng.

Nếu đề bắt in kiểu Việt Nam `1.250.000`, thêm `.replace(",", ".")` để thay dấu phẩy bằng dấu chấm: `f"{tien:,}".replace(",", ".")`.

## Ghép lại: tính tiền điện

Đề: nhập số điện tháng trước và tháng này, giá 2000 đồng một số, thuế 8%. In số điện dùng và tiền phải trả.

```text nhap
1250
1370
```

```python
so_cu = int(input("Số cũ: "))
so_moi = int(input("Số mới: "))

so_dien = so_moi - so_cu
tien = so_dien * 2000
phai_tra = tien * 1.08

print(f"Đã dùng: {so_dien} số")
print(f"Phải trả: {phai_tra:,.0f} đồng")
```

```text
Số cũ: 1250
Số mới: 1370
Đã dùng: 120 số
Phải trả: 259,200 đồng
```

Ba khối nhập, tính, xuất cách nhau bằng dòng trống. Hãy giữ thói quen này: lúc sai, bạn biết ngay cần soi khối nào.

## Lỗi hay gặp

**Quên đổi kiểu sau input.** Nhập 3 và 4, mong ra 7:

```text nhap
3
4
```

```python
a = input("a = ")
b = input("b = ")
print("Tổng:", a + b)
```

```text
a = 3
b = 4
Tổng: 34
```

Không có dòng lỗi nào cả, chỉ có kết quả sai. Hai chuỗi `"3"` và `"4"` được nối lại. Sửa thành `int(input("a = "))`.

**Người dùng gõ chữ khi chương trình chờ số.** Bạn gõ `hai mươi` vào chỗ hỏi tuổi:

```text
ValueError: invalid literal for int() with base 10: 'hai mươi'
```

Hiện tại chạy lại và gõ đúng là được. Cách để chương trình không sập nằm ở bài [ngoại lệ](/tai-lieu/python-ngoai-le).

**Thiếu ngoặc đóng.** Viết `tuoi = int(input("Tuổi: ")` thì thiếu một dấu `)`:

```python loi
tuoi = int(input("Tuổi: ")
print(tuoi)
```

```text
  File "bai3.py", line 1
    tuoi = int(input("Tuổi: ")
              ^
SyntaxError: '(' was never closed
```

Đếm số ngoặc mở và đóng, hai bên phải bằng nhau.

**Quên chữ f.** `print("Chào {ten}")` in ra đúng y chữ `Chào {ten}`. Thêm `f` trước dấu nháy.

**Chia cho 0.** `print(5 / 0)` báo `ZeroDivisionError: division by zero`. Kiểm tra lại xem mẫu số có bao giờ bằng 0 không.

## Bài tập

1. Tính nhẩm rồi kiểm tra: `15 // 4`, `15 % 4`, `15 / 4`, `2 ** 3 + 1`, `10 - 4 - 3`.
2. Nhập bán kính (số thực), in chu vi và diện tích hình tròn, 2 chữ số thập phân. Lấy pi = 3.14159.
3. Nhập số giây, in dạng giờ, phút, giây. Ví dụ 3725 giây là 1 giờ 2 phút 5 giây.
4. Nhập một số có ba chữ số, in tổng các chữ số. Ví dụ 472 cho 13.
5. In hóa đơn hai mặt hàng, tên căn trái 12 ô, tiền căn phải 10 ô có dấu ngăn nghìn: Vở 48000, Bút bi 5000.
6. Nhập số tiền cần trả lại (bội của 1000), tính số tờ 50 nghìn, 20 nghìn, 10 nghìn và số nghìn còn dư, ưu tiên tờ lớn trước.

### Đáp án

**Bài 1.** `3`, `3`, `3.75`, `9`, `3`. Câu cuối tính từ trái: 10 - 4 là 6, trừ 3 còn 3.

**Bài 2.**

```text nhap
2.5
```

```python
r = float(input("Bán kính: "))
pi = 3.14159
print(f"Chu vi: {2 * pi * r:.2f}")
print(f"Diện tích: {pi * r ** 2:.2f}")
```

```text
Bán kính: 2.5
Chu vi: 15.71
Diện tích: 19.63
```

**Bài 3.**

```text nhap
3725
```

```python
giay = int(input("Số giây: "))
gio = giay // 3600
con_lai = giay % 3600
phut = con_lai // 60
giay_le = con_lai % 60
print(f"{gio} giờ {phut} phút {giay_le} giây")
```

```text
Số giây: 3725
1 giờ 2 phút 5 giây
```

**Bài 4.** Lấy từng chữ số bằng `//` và `%`.

```text nhap
472
```

```python
n = int(input("Số có 3 chữ số: "))
tram = n // 100
chuc = n // 10 % 10
don_vi = n % 10
print("Tổng các chữ số:", tram + chuc + don_vi)
```

```text
Số có 3 chữ số: 472
Tổng các chữ số: 13
```

**Bài 5.**

```python
print(f"{'Vở':<12}{48000:>10,}")
print(f"{'Bút bi':<12}{5000:>10,}")
print(f"{'Tổng':<12}{48000 + 5000:>10,}")
```

```text ket-qua
Vở              48,000
Bút bi           5,000
Tổng            53,000
```

**Bài 6.** Sau mỗi loại tờ, giữ lại phần dư để chia tiếp.

```text nhap
137000
```

```python
tien = int(input("Tiền thừa: "))
to_50 = tien // 50000
tien = tien % 50000
to_20 = tien // 20000
tien = tien % 20000
to_10 = tien // 10000
tien = tien % 10000
print(f"50k: {to_50}, 20k: {to_20}, 10k: {to_10}, còn {tien} đồng")
```

```text
Tiền thừa: 137000
50k: 2, 20k: 1, 10k: 1, còn 7000 đồng
```
