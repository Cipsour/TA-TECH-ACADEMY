Học xong bài này bạn viết được chương trình lặp khi *chưa biết trước số lần*: hỏi mật khẩu tới khi đúng, chơi đoán số tới khi trúng, tách chữ số của một số bất kỳ.

## Khi nào for không đủ

[Vòng lặp for](/tai-lieu/python-vong-lap-for) hợp khi bạn biết có bao nhiêu lượt: 5 bàn, 40 sinh viên. Nhưng máy ATM hỏi mã PIN thì sao? Người gõ đúng ngay lần đầu, người gõ tới lần ba. `while` nghĩa là "**chừng nào** điều kiện còn đúng thì còn làm".

```python
tien = 100000
ngay = 0
while tien >= 30000:
    tien -= 30000
    ngay += 1
print(f"Ăn sáng được {ngay} ngày, còn {tien} đồng")
```

```text ket-qua
Ăn sáng được 3 ngày, còn 10000 đồng
```

Trước **mỗi** lượt, Python hỏi lại điều kiện. Đúng thì chạy khối thụt vào, rồi quay lại hỏi tiếp. Sai thì đi xuống dưới. Nếu ngay lần đầu đã sai, khối bên trong không chạy lượt nào.

## Ba bộ phận của một vòng while

Vòng `while` tử tế nào cũng đủ ba phần. Thiếu một phần là có chuyện.

1. **Khởi tạo**: cho biến một giá trị trước khi lặp (`tien = 100000`).
2. **Điều kiện**: khi nào còn lặp (`tien >= 30000`).
3. **Cập nhật**: bên trong phải có thứ làm điều kiện tiến dần tới sai (`tien -= 30000`).

Quên phần ba thì chương trình chạy mãi, gọi là **vòng lặp vô hạn**. Máy không hỏng đâu: bấm **Ctrl + C** trong terminal để dừng. Khi đó Python in ra `KeyboardInterrupt`, nghĩa là "bị ngắt từ bàn phím", không phải lỗi của bạn.

## Đổi qua lại giữa for và while

Hai đoạn này in ra y hệt nhau:

```python
for i in range(1, 4):
    print("for", i)

i = 1
while i <= 3:
    print("while", i)
    i += 1
```

```text ket-qua
for 1
for 2
for 3
while 1
while 2
while 3
```

Đề thi hay yêu cầu "viết lại bằng while". Bạn cứ tách `range(đầu, cuối, bước)` ra ba phần: đầu thành khởi tạo, cuối thành điều kiện, bước thành cập nhật.

Vậy chọn cái nào? Biết trước số lượt hoặc duyệt từng phần tử thì dùng `for`, ngắn và khó quên cập nhật. Lặp tới khi *điều gì đó xảy ra* thì dùng `while`.

## Hỏi lại cho tới khi nhập đúng

Đây là chỗ `while` có ích nhất trong bài tập ở trường:

```text nhap
15
-2
8
```

```python
diem = float(input("Nhập điểm (0-10): "))
while diem < 0 or diem > 10:
    print("Điểm phải từ 0 đến 10.")
    diem = float(input("Nhập lại: "))
print("Đã ghi điểm", diem)
```

```text
Nhập điểm (0-10): 15
Điểm phải từ 0 đến 10.
Nhập lại: -2
Điểm phải từ 0 đến 10.
Nhập lại: 8
Đã ghi điểm 8.0
```

Điều kiện của `while` là điều kiện **sai**: còn sai thì còn hỏi. Vòng lặp kết thúc nghĩa là dữ liệu chắc chắn hợp lệ, phía dưới cứ yên tâm tính.

## Cộng tới khi gặp tín hiệu dừng

Thu ngân quét từng món, bấm 0 để chốt đơn. Số 0 đóng vai **giá trị lính canh** (sentinel): giá trị đặc biệt báo hiệu hết dữ liệu.

```text nhap
12000
35000
8000
0
```

```python
tong = 0
so_mon = 0
gia = int(input("Giá (0 để chốt): "))
while gia != 0:
    tong += gia
    so_mon += 1
    gia = int(input("Giá (0 để chốt): "))
print(f"{so_mon} món, tổng {tong} đồng")
```

```text
Giá (0 để chốt): 12000
Giá (0 để chốt): 35000
Giá (0 để chốt): 8000
Giá (0 để chốt): 0
3 món, tổng 55000 đồng
```

Dòng `input` xuất hiện hai lần: một lần mồi trước vòng lặp, một lần ở cuối mỗi lượt. Có cách viết khác, chỉ cần một lần, dùng `while True` và `break`.

## while True và break

`while True` luôn đúng, nên chỉ thoát ra khi gặp `break`:

```text nhap
50
25
37
```

```python
bi_mat = 37
so_lan = 0
while True:
    doan = int(input("Bạn đoán: "))
    so_lan += 1
    if doan == bi_mat:
        print(f"Chính xác! Bạn cần {so_lan} lần.")
        break
    elif doan < bi_mat:
        print("Lớn hơn nữa")
    else:
        print("Nhỏ hơn nữa")
```

```text
Bạn đoán: 50
Nhỏ hơn nữa
Bạn đoán: 25
Lớn hơn nữa
Bạn đoán: 37
Chính xác! Bạn cần 3 lần.
```

Trò chơi thật thì số bí mật phải ngẫu nhiên. Thay dòng đầu bằng `import random` và `bi_mat = random.randint(1, 100)` là xong. Lệnh `import` nạp thêm công cụ có sẵn, xem kỹ ở bài [thư viện phổ biến](/tai-lieu/python-thu-vien-pho-bien).

Nhớ rằng `while True` mà không có đường nào dẫn tới `break` thì là vòng lặp vô hạn.

## Tách từng chữ số

`n % 10` lấy chữ số cuối, `n // 10` bỏ chữ số cuối. Lặp lại tới khi không còn gì:

```python
n = 5274
tong = 0
while n > 0:
    chu_so = n % 10
    tong += chu_so
    n = n // 10
print("Tổng các chữ số:", tong)
```

```text ket-qua
Tổng các chữ số: 18
```

Chạy tay để thấy `n` nhỏ dần:

| Lượt | n đầu lượt | chu_so | tong | n cuối lượt |
| --- | --- | --- | --- | --- |
| 1 | 5274 | 4 | 4 | 527 |
| 2 | 527 | 7 | 11 | 52 |
| 3 | 52 | 2 | 13 | 5 |
| 4 | 5 | 5 | 18 | 0 |

## Lỗi hay gặp

**Quên cập nhật biến.** Đoạn sau in số 1 mãi không dừng (đừng chạy, hoặc chạy rồi bấm Ctrl + C):

```python khong-chay
i = 1
while i <= 5:
    print(i)
```

Thêm `i += 1` vào trong vòng lặp, thụt thẳng hàng với `print`.

**Cập nhật bị bỏ qua vì continue.** Đoạn này treo ở số 3:

```python khong-chay
i = 0
while i < 5:
    if i == 3:
        continue
    print(i)
    i += 1
```

Khi `i` bằng 3, `continue` nhảy về đầu, dòng `i += 1` không bao giờ được chạy nữa. Với `while`, hãy cập nhật trước `continue`.

**Điều kiện dừng bị nhảy qua.** `while n != 0` cùng `n -= 2` và `n` lẻ thì `n` đi 3, 1, -1, -3… không bao giờ đúng bằng 0. Viết `while n > 0` an toàn hơn.

**Lệch một lượt.** `while i < 5` với `i` bắt đầu từ 1 chỉ chạy 4 lượt. Hãy chạy tay lượt đầu và lượt cuối, đó là nơi lỗi hay trốn.

**Dùng biến chưa khởi tạo.** Thiếu dòng `tong = 0`:

```python loi
i = 1
while i <= 3:
    tong += i
    i += 1
```

```text
Traceback (most recent call last):
  File "bai6.py", line 3, in <module>
    tong += i
    ^^^^
NameError: name 'tong' is not defined
```

## Bài tập

1. Viết lại bằng `while`: `for i in range(10, 0, -3): print(i)`.
2. Nhập mật khẩu tới khi đúng `python123`, tối đa 3 lần. Sai cả ba thì in "Khóa tài khoản".
3. Gửi tiết kiệm 10 triệu, lãi 6% một năm, lãi nhập gốc. Sau bao nhiêu năm thì có ít nhất 15 triệu?
4. Nhập một số nguyên dương, in số viết ngược. Ví dụ 1230 cho 321.
5. Tìm ước chung lớn nhất của hai số bằng thuật toán Euclid: chừng nào `b` khác 0 thì thay `a, b` bằng `b, a % b`.
6. Nhập điểm liên tục, nhập -1 để dừng. In số điểm đã nhập và điểm trung bình. Cẩn thận trường hợp nhập -1 ngay từ đầu.

### Đáp án

**Bài 1.**

```python
i = 10
while i > 0:
    print(i)
    i -= 3
```

```text ket-qua
10
7
4
1
```

**Bài 2.** Dùng một biến `bool` để nhớ xem đã vào được chưa.

```text nhap
123456
python123
```

```python
so_lan = 0
vao_duoc = False
while so_lan < 3 and not vao_duoc:
    mat_khau = input("Mật khẩu: ")
    so_lan += 1
    if mat_khau == "python123":
        vao_duoc = True
if vao_duoc:
    print("Đăng nhập thành công")
else:
    print("Khóa tài khoản")
```

```text
Mật khẩu: 123456
Mật khẩu: python123
Đăng nhập thành công
```

**Bài 3.**

```python
tien = 10_000_000
nam = 0
while tien < 15_000_000:
    tien *= 1.06
    nam += 1
print(f"Sau {nam} năm có {tien:,.0f} đồng")
```

```text ket-qua
Sau 7 năm có 15,036,303 đồng
```

Dấu `_` trong số chỉ để dễ đọc, Python bỏ qua nó.

**Bài 4.**

```text nhap
1230
```

```python
n = int(input("n = "))
nguoc = 0
while n > 0:
    nguoc = nguoc * 10 + n % 10
    n //= 10
print("Viết ngược:", nguoc)
```

```text
n = 1230
Viết ngược: 321
```

**Bài 5.**

```text nhap
48
18
```

```python
a = int(input("a = "))
b = int(input("b = "))
while b != 0:
    a, b = b, a % b
print("ƯCLN:", a)
```

```text
a = 48
b = 18
ƯCLN: 6
```

Các cặp lần lượt là (48, 18), (18, 12), (12, 6), (6, 0).

**Bài 6.** Phải kiểm tra `so_luong` trước khi chia, nếu không sẽ gặp `ZeroDivisionError`.

```text nhap
8
6.5
-1
```

```python
tong = 0
so_luong = 0
while True:
    diem = float(input("Điểm (-1 để dừng): "))
    if diem == -1:
        break
    tong += diem
    so_luong += 1
if so_luong == 0:
    print("Chưa nhập điểm nào")
else:
    print(f"{so_luong} điểm, trung bình {tong / so_luong:.2f}")
```

```text
Điểm (-1 để dừng): 8
Điểm (-1 để dừng): 6.5
Điểm (-1 để dừng): -1
2 điểm, trung bình 7.25
```
