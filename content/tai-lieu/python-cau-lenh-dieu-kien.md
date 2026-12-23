Từ bài này chương trình của bạn biết rẽ nhánh: điểm từ 5 thì in "Đậu", dưới 5 thì in "Thi lại". Bạn sẽ viết được `if`, `elif`, `else` và biết sắp các điều kiện đúng thứ tự.

## Câu "nếu… thì…" trong Python

Bảo vệ ở cổng gửi xe nghĩ thế này: *nếu* xe có vé tháng *thì* cho qua, *không thì* thu 5000. Viết sang Python:

```python
co_ve_thang = False

if co_ve_thang:
    print("Mời qua")
else:
    print("Gửi xe 5000 đồng")

print("Chúc một ngày tốt lành")
```

```text ket-qua
Gửi xe 5000 đồng
Chúc một ngày tốt lành
```

Có ba chi tiết phải đúng:

1. Cuối dòng `if` và `else` có **dấu hai chấm**.
2. Những dòng thuộc về `if` phải **thụt vào 4 dấu cách** (VS Code tự làm khi bạn Enter sau dấu hai chấm).
3. `else` đứng thẳng hàng với `if` và không kèm điều kiện nào.

Dòng `print("Chúc một ngày tốt lành")` không thụt vào nên nó nằm ngoài, trường hợp nào cũng chạy. Trong Python, thụt lề (indentation) không phải để trang trí. Nó quyết định dòng nào thuộc về khối nào.

## Viết điều kiện

Điều kiện là một biểu thức cho ra `True` hoặc `False`. Bạn đã gặp các phép so sánh `==`, `!=`, `<`, `>`, `<=`, `>=` ở bài [toán tử](/tai-lieu/python-toan-tu-nhap-xuat).

Ghép nhiều điều kiện bằng ba từ:

- `and`: đúng khi **cả hai** vế đúng.
- `or`: đúng khi **ít nhất một** vế đúng.
- `not`: đảo ngược đúng thành sai, sai thành đúng.

```python
diem_giua_ky = 6
so_buoi_vang = 4

du_dieu_kien = diem_giua_ky >= 4 and so_buoi_vang <= 3
print(du_dieu_kien)
print(diem_giua_ky >= 4 or so_buoi_vang <= 3)
print(not du_dieu_kien)
```

```text ket-qua
False
True
True
```

Kiểm tra một số nằm trong khoảng, Python cho viết gọn như trong toán: `0 <= diem <= 10`.

## Nhiều nhánh với elif

`elif` là viết tắt của "else if", nghĩa là "nếu không thì xét tiếp". Xếp loại học lực có nhiều mức nên cần nó:

```text nhap
7.8
```

```python
diem = float(input("Điểm: "))

if diem >= 8.5:
    loai = "A"
elif diem >= 7:
    loai = "B"
elif diem >= 5.5:
    loai = "C"
elif diem >= 4:
    loai = "D"
else:
    loai = "F"

print("Xếp loại:", loai)
```

```text
Điểm: 7.8
Xếp loại: B
```

Python xét từ trên xuống, gặp điều kiện đúng **đầu tiên** thì chạy nhánh đó rồi nhảy ra khỏi cả cụm. 7.8 cũng lớn hơn 5.5 và 4, nhưng các nhánh đó không được xét nữa. Vì vậy ở nhánh `elif diem >= 7` bạn không cần viết thêm `and diem < 8.5`: đã xuống tới đây thì chắc chắn điểm nhỏ hơn 8.5 rồi.

### Sắp ngược thứ tự thì sai

```python
diem = 9

if diem >= 4:
    print("D")
elif diem >= 8.5:
    print("A")
```

```text ket-qua
D
```

Được 9 điểm mà bị xếp loại D! Nhánh đầu đã đúng nên nhánh sau không bao giờ tới lượt. Quy tắc: điều kiện **khó đạt nhất** đặt lên trên cùng.

### Nhiều if khác với if – elif

Đây là câu hỏi thi giấy ưa thích. Hai đoạn dưới khác nhau ở đúng một từ:

```python
n = 12

if n % 2 == 0:
    print("chia hết cho 2")
if n % 3 == 0:
    print("chia hết cho 3")

print("---")

if n % 2 == 0:
    print("chia hết cho 2")
elif n % 3 == 0:
    print("chia hết cho 3")
```

```text ket-qua
chia hết cho 2
chia hết cho 3
---
chia hết cho 2
```

Hai `if` rời là hai câu hỏi độc lập, câu nào cũng được hỏi. `if – elif` là một câu hỏi chọn một đáp án.

## if lồng trong if

Khi câu hỏi thứ hai chỉ có nghĩa sau khi câu thứ nhất đúng, bạn đặt `if` bên trong `if`. Ví dụ vé xem phim: người từ 13 tuổi mới được vào suất tối, trong đó sinh viên được giảm giá.

```python
tuoi = 19
la_sinh_vien = True

if tuoi >= 13:
    if la_sinh_vien:
        gia = 60000
    else:
        gia = 85000
    print("Giá vé:", gia)
else:
    print("Chưa đủ tuổi xem suất này")
```

```text ket-qua
Giá vé: 60000
```

Lồng quá ba tầng thì rất khó đọc. Lúc đó hãy thử ghép bằng `and`, hoặc kiểm tra trường hợp loại ra trước.

## Kiểm tra dữ liệu trước khi tính

Đề hay cài bẫy "nếu dữ liệu không hợp lệ thì in…". Hãy xét trường hợp xấu trước, phần còn lại sẽ nhẹ đầu:

```text nhap
11
```

```python
diem = float(input("Điểm (0 đến 10): "))

if diem < 0 or diem > 10:
    print("Điểm không hợp lệ")
elif diem >= 5:
    print("Đậu")
else:
    print("Thi lại")
```

```text
Điểm (0 đến 10): 11
Điểm không hợp lệ
```

Khi chạy thử, đừng chỉ thử một số cho vui. Hãy thử đúng **giá trị biên**: 0, 4.9, 5, 10, và một số sai như -1 hoặc 11. Lỗi viết nhầm `>` thay cho `>=` chỉ lộ ra ở số 5.

## Lỗi hay gặp

**Dùng một dấu bằng để so sánh.**

```python loi
diem = 10
if diem = 10:
    print("Tuyệt đối")
```

```text
  File "bai4.py", line 2
    if diem = 10:
       ^^^^^^^^^
SyntaxError: invalid syntax. Maybe you meant '==' or ':=' instead of '='?
```

Python gợi ý luôn: dùng `==`.

**Quên dấu hai chấm.**

```python loi
diem = 7
if diem >= 5
    print("Đậu")
```

```text
  File "bai4.py", line 2
    if diem >= 5
                ^
SyntaxError: expected ':'
```

**Quên thụt lề.**

```python loi
diem = 7
if diem >= 5:
print("Đậu")
```

```text
  File "bai4.py", line 3
    print("Đậu")
    ^^^^^
IndentationError: expected an indented block after 'if' statement on line 2
```

**So sánh chuỗi với số.** Quên đổi kiểu sau `input` thì `diem >= 5` sẽ báo:

```text
TypeError: '>=' not supported between instances of 'str' and 'int'
```

Sửa ở dòng nhập: `diem = float(input("Điểm: "))`.

**Viết điều kiện `or` kiểu nói chuyện.** Câu "nếu buổi là sáng hoặc chiều" hay bị viết thành `if buoi == "sáng" or "chiều":`. Đoạn này không báo lỗi nhưng **luôn đúng**, vì một chuỗi không rỗng đứng một mình được Python coi là đúng. Phải viết đủ hai vế: `if buoi == "sáng" or buoi == "chiều":`.

## Bài tập

1. Nhập một số nguyên, in "chẵn" hoặc "lẻ".
2. Nhập hai số, in số lớn hơn. Nếu bằng nhau thì in "Bằng nhau".
3. Nhập ba số, in số lớn nhất. Không dùng hàm có sẵn `max`.
4. Phí gửi hàng: đến 1 kg là 20000 đồng; trên 1 kg đến 5 kg là 35000; trên 5 kg là 35000 cộng 5000 cho mỗi kg vượt quá 5. Nhập cân nặng (số thực), in phí.
5. Nhập một năm, cho biết có phải năm nhuận không. Năm nhuận chia hết cho 4 nhưng không chia hết cho 100, hoặc chia hết cho 400.
6. Nhập độ dài ba cạnh. Nếu không tạo thành tam giác thì báo; nếu có thì in "đều", "cân" hoặc "thường".

### Đáp án

**Bài 1.**

```text nhap
7
```

```python
n = int(input("n = "))
if n % 2 == 0:
    print("chẵn")
else:
    print("lẻ")
```

```text
n = 7
lẻ
```

**Bài 2.**

```text nhap
4
9
```

```python
a = float(input("a = "))
b = float(input("b = "))
if a > b:
    print("Số lớn hơn:", a)
elif b > a:
    print("Số lớn hơn:", b)
else:
    print("Bằng nhau")
```

```text
a = 4
b = 9
Số lớn hơn: 9.0
```

**Bài 3.** Giả sử số đầu lớn nhất, rồi để hai số sau "thách đấu". Cách này mở rộng được cho 100 số.

```text nhap
4
9
6
```

```python
a = int(input("a = "))
b = int(input("b = "))
c = int(input("c = "))
lon_nhat = a
if b > lon_nhat:
    lon_nhat = b
if c > lon_nhat:
    lon_nhat = c
print("Lớn nhất:", lon_nhat)
```

```text
a = 4
b = 9
c = 6
Lớn nhất: 9
```

Ở đây phải là hai `if` rời, không được dùng `elif`. Thử với 4, 6, 9 bạn sẽ thấy vì sao.

**Bài 4.**

```text nhap
7.5
```

```python
kg = float(input("Cân nặng (kg): "))
if kg <= 0:
    print("Cân nặng không hợp lệ")
elif kg <= 1:
    print("Phí:", 20000)
elif kg <= 5:
    print("Phí:", 35000)
else:
    print("Phí:", 35000 + (kg - 5) * 5000)
```

```text
Cân nặng (kg): 7.5
Phí: 47500.0
```

**Bài 5.** Thử với 2024 (nhuận), 2026 (không), 1900 (không) và 2000 (nhuận).

```text nhap
1900
```

```python
nam = int(input("Năm: "))
if (nam % 4 == 0 and nam % 100 != 0) or nam % 400 == 0:
    print("Năm nhuận")
else:
    print("Không phải năm nhuận")
```

```text
Năm: 1900
Không phải năm nhuận
```

**Bài 6.** Ba cạnh tạo thành tam giác khi tổng hai cạnh bất kỳ lớn hơn cạnh còn lại. Phải xét "đều" trước "cân", vì tam giác đều nào cũng thỏa điều kiện của cân.

```text nhap
5
5
8
```

```python
a = float(input("a = "))
b = float(input("b = "))
c = float(input("c = "))
if a + b <= c or a + c <= b or b + c <= a:
    print("Không phải tam giác")
elif a == b == c:
    print("Tam giác đều")
elif a == b or b == c or a == c:
    print("Tam giác cân")
else:
    print("Tam giác thường")
```

```text
a = 5
b = 5
c = 8
Tam giác cân
```
