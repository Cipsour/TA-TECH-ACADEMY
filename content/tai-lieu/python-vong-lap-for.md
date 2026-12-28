Bạn sắp viết được những thứ lặp đi lặp lại mà không phải gõ lại: in bảng cửu chương, cộng dồn từ 1 đến 100, đếm chữ cái trong tên. Quan trọng hơn, bạn sẽ chạy tay được vòng lặp trên giấy, kỹ năng cần nhất khi thi.

## Từ mười dòng xuống hai dòng

Lớp có 5 bàn, cần in nhãn dán cho từng bàn. Không có vòng lặp thì phải gõ năm lệnh `print`. Có vòng lặp:

```python
for ban in range(1, 6):
    print("Bàn số", ban)
print("In xong")
```

```text ket-qua
Bàn số 1
Bàn số 2
Bàn số 3
Bàn số 4
Bàn số 5
In xong
```

Đọc thành lời: "với `ban` lần lượt là 1, 2, 3, 4, 5, hãy làm phần thụt vào". Mỗi lượt, `ban` nhận giá trị kế tiếp. Hết giá trị thì đi tiếp xuống dòng không thụt lề. Quy tắc dấu hai chấm và thụt lề giống hệt [câu lệnh if](/tai-lieu/python-cau-lenh-dieu-kien).

## range: các cách gọi

| Cách viết | Cho ra | Nhớ |
| --- | --- | --- |
| `range(5)` | 0, 1, 2, 3, 4 | bắt đầu từ 0, đủ 5 số |
| `range(2, 6)` | 2, 3, 4, 5 | có đầu, **không có cuối** |
| `range(1, 10, 3)` | 1, 4, 7 | bước nhảy 3 |
| `range(5, 0, -1)` | 5, 4, 3, 2, 1 | đếm lùi |

Số cuối không bao giờ được lấy. Muốn chạy đến đúng `n` thì viết `range(1, n + 1)`. Quên `+ 1` là lỗi phổ biến nhất của cả bài này.

## Ba khuôn mẫu dùng cả đời

Hầu hết bài vòng lặp là biến thể của ba khuôn sau. Thuộc chúng thì gặp đề mới bạn không bắt đầu từ tờ giấy trắng.

### Cộng dồn

```python
tong = 0
for i in range(1, 6):
    tong += i
print("Tổng:", tong)
```

```text ket-qua
Tổng: 15
```

Tưởng tượng `tong` là con heo đất. Trước khi bỏ tiền, heo rỗng: `tong = 0`. Mỗi lượt bỏ thêm `i`. Đập heo **sau khi** xong hết, nên `print` nằm ngoài vòng lặp.

Chạy tay đoạn trên:

| Lượt | i | tong trước | tong sau |
| --- | --- | --- | --- |
| 1 | 1 | 0 | 1 |
| 2 | 2 | 1 | 3 |
| 3 | 3 | 3 | 6 |
| 4 | 4 | 6 | 10 |
| 5 | 5 | 10 | 15 |

### Đếm những thứ thỏa điều kiện

Từ 1 đến 50 có bao nhiêu số chia hết cho 7?

```python
dem = 0
for so in range(1, 51):
    if so % 7 == 0:
        dem += 1
print("Có", dem, "số")
```

```text ket-qua
Có 7 số
```

`if` nằm trong `for`, `dem += 1` nằm trong `if`: ba tầng thụt lề, mỗi tầng 4 dấu cách.

### Tìm lớn nhất, nhỏ nhất

Nhập điểm của 4 bạn, tìm điểm cao nhất:

```text nhap
6.5
8
9.25
7
```

```python
cao_nhat = -1
for i in range(1, 5):
    diem = float(input(f"Điểm bạn {i}: "))
    if diem > cao_nhat:
        cao_nhat = diem
print("Cao nhất:", cao_nhat)
```

```text
Điểm bạn 1: 6.5
Điểm bạn 2: 8
Điểm bạn 3: 9.25
Điểm bạn 4: 7
Cao nhất: 9.25
```

Khởi đầu bằng -1 vì điểm nào cũng lớn hơn -1, nên bạn đầu tiên chắc chắn sẽ "phá kỷ lục". Với dữ liệu có thể âm, ví dụ nhiệt độ, đừng dùng -1 mà hãy lấy luôn giá trị đầu tiên làm kỷ lục ban đầu.

## Duyệt từng ký tự của chuỗi

`for` không chỉ đi với `range`. Đưa cho nó một chuỗi, nó lấy ra từng ký tự:

```python
ten = "Hà Nội"
so_chu_cai = 0
for ky_tu in ten:
    if ky_tu != " ":
        so_chu_cai += 1
print("Số chữ cái:", so_chu_cai)
```

```text ket-qua
Số chữ cái: 5
```

Sau này bạn sẽ dùng đúng cú pháp này để duyệt [danh sách](/tai-lieu/python-list-tuple), tệp và nhiều thứ khác.

## Vòng lặp lồng nhau

Đặt vòng lặp trong vòng lặp thì **mỗi lượt ngoài, vòng trong chạy trọn vẹn từ đầu**. Giống kim đồng hồ: kim giờ nhích một nấc thì kim phút phải đi hết một vòng.

```python
for hang in range(1, 4):
    for cot in range(1, 5):
        print(hang * cot, end="\t")
    print()
```

```text ket-qua
1	2	3	4	
2	4	6	8	
3	6	9	12	
```

Mặc định `print` in xong thì xuống dòng. `end="\t"` bảo nó kết thúc bằng một khoảng tab, nên các số nằm cùng hàng. Lệnh `print()` trống ở vòng ngoài để xuống dòng sau mỗi hàng.

Vẽ hình bằng dấu sao cũng là vòng lặp lồng, nhưng dùng phép nhân chuỗi thì gọn hơn: `print("*" * hang)`.

## break và continue

`break` thoát hẳn khỏi vòng lặp. `continue` bỏ phần còn lại của lượt này và sang lượt sau.

```python
for so in range(1, 10):
    if so == 3:
        continue
    if so == 6:
        break
    print(so)
```

```text ket-qua
1
2
4
5
```

Số 3 bị bỏ qua. Tới số 6 thì dừng hẳn, 7, 8, 9 không được xét. Khi có hai vòng lồng nhau, `break` chỉ thoát vòng trong cùng chứa nó.

## Lỗi hay gặp

**Đặt lại biến cộng dồn bên trong vòng lặp.**

```python
for i in range(1, 6):
    tong = 0
    tong += i
print("Tổng:", tong)
```

```text ket-qua
Tổng: 5
```

Kết quả sai mà không báo lỗi: mỗi lượt, heo đất lại bị đổ sạch. Đưa `tong = 0` lên trên `for`.

**In trong vòng lặp thay vì sau vòng lặp.** Nếu màn hình hiện 1, 3, 6, 10, 15 thay vì chỉ 15 thì `print` đang bị thụt vào thừa một nấc.

**Quên range.**

```python loi
for i in 5:
    print(i)
```

```text
Traceback (most recent call last):
  File "bai5.py", line 1, in <module>
    for i in 5:
             ^
TypeError: 'int' object is not iterable
```

"Iterable" là thứ có thể lấy ra từng phần tử. Số 5 không lấy ra từng cái được, `range(5)` thì được.

**Đưa số thực vào range.** `range(10 / 2)` báo `TypeError: 'float' object cannot be interpreted as an integer`. Phép `/` luôn cho số thực, dùng `10 // 2`.

**Thụt lề không đều.** Dòng này thụt 4 dấu cách, dòng kia 3, Python báo `IndentationError: unindent does not match any outer indentation level`. Bôi đen cả khối rồi dùng Shift + Tab và Tab để căn lại.

## Bài tập

1. In các số chẵn từ 2 đến 20 trên cùng một dòng, cách nhau một dấu cách.
2. Nhập `n`, tính `n!` = 1 × 2 × … × n.
3. Nhập một số, in bảng cửu chương của số đó, dạng `7 x 1 = 7`.
4. Nhập một câu, đếm số nguyên âm không dấu `a, e, i, o, u` (tính cả chữ hoa).
5. Nhập `n`, kiểm tra `n` có phải số nguyên tố không. Số nguyên tố lớn hơn 1 và chỉ chia hết cho 1 và chính nó.
6. Nhập chiều cao `h`, in tam giác cân bằng dấu `*`.

### Đáp án

**Bài 1.**

```python
for so in range(2, 21, 2):
    print(so, end=" ")
print()
```

```text ket-qua
2 4 6 8 10 12 14 16 18 20
```

**Bài 2.** Khuôn cộng dồn, nhưng nhân nên phải bắt đầu từ 1. Bắt đầu từ 0 thì nhân mãi vẫn là 0.

```text nhap
5
```

```python
n = int(input("n = "))
tich = 1
for i in range(1, n + 1):
    tich *= i
print(f"{n}! = {tich}")
```

```text
n = 5
5! = 120
```

**Bài 3.**

```text nhap
7
```

```python
so = int(input("Bảng cửu chương của: "))
for i in range(1, 11):
    print(f"{so} x {i} = {so * i}")
```

```text
Bảng cửu chương của: 7
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 4 = 28
7 x 5 = 35
7 x 6 = 42
7 x 7 = 49
7 x 8 = 56
7 x 9 = 63
7 x 10 = 70
```

**Bài 4.** Toán tử `in` hỏi "có nằm trong không?". `.lower()` đổi chuỗi sang chữ thường.

```text nhap
Hoc Python Online
```

```python
cau = input("Câu: ")
dem = 0
for ky_tu in cau.lower():
    if ky_tu in "aeiou":
        dem += 1
print("Số nguyên âm:", dem)
```

```text
Câu: Hoc Python Online
Số nguyên âm: 5
```

**Bài 5.** Giả sử là số nguyên tố, rồi đi tìm bằng chứng ngược lại. Tìm được một ước là dừng.

```text nhap
91
```

```python
n = int(input("n = "))
la_nguyen_to = n > 1
for uoc in range(2, n):
    if n % uoc == 0:
        la_nguyen_to = False
        break
print("Nguyên tố" if la_nguyen_to else "Không phải nguyên tố")
```

```text
n = 91
Không phải nguyên tố
```

Dòng cuối là `if` viết gọn trên một dòng: in chuỗi đầu nếu điều kiện đúng, ngược lại in chuỗi sau. 91 bằng 7 × 13, một số rất hay lừa người.

**Bài 6.** Hàng `i` có `h - i` dấu cách rồi tới `2 * i - 1` dấu sao.

```text nhap
4
```

```python
h = int(input("h = "))
for i in range(1, h + 1):
    print(" " * (h - i) + "*" * (2 * i - 1))
```

```text
h = 4
   *
  ***
 *****
*******
```
