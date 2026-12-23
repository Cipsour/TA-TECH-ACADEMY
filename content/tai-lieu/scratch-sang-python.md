Em đã làm được game Scratch thì em **đã biết lập trình** rồi: biến, vòng lặp, điều kiện, danh sách. Sang Python chỉ là đổi từ kéo khối sang gõ chữ. Bài này đặt từng khối Scratch cạnh dòng Python tương ứng, cuối bài em viết được trò đoán số hoàn chỉnh.

Cài Python từ python.org, hoặc mở một trang chạy Python trực tuyến. Mới bắt đầu, thầy hay cho học sinh dùng Thonny vì giao diện gọn, có sẵn Python bên trong.

## Bảng đối chiếu

| Khối Scratch | Python |
| --- | --- |
| nói [Xin chào!] | `print("Xin chào!")` |
| hỏi [Tên em?] và đợi, rồi lấy `trả lời` | `ten = input("Tên em? ")` |
| đặt [Điểm] thành 0 | `diem = 0` |
| thay đổi [Điểm] một lượng 1 | `diem = diem + 1` hoặc `diem += 1` |
| nếu ... thì ... nếu không thì | `if ...:` và `else:` |
| lặp lại 10 | `for i in range(10):` |
| `lặp lại cho đến khi A` | `while not A:` |
| liên tục | `while True:` |
| lấy ngẫu nhiên từ 1 đến 6 | `random.randint(1, 6)` |
| kết hợp [a] [b] | `"a" + "b"` |
| 7 chia lấy dư 2 | `7 % 2` |
| ... và ..., ... hoặc ..., không phải ... | `and`, `or`, `not` |
| khối của tôi (tự định nghĩa) | `def ten_ham():` |

Có một chỗ dễ nhầm: Scratch hỏi "có bằng nhau không" bằng một dấu `=`. Python dùng **hai** dấu `==`. Một dấu `=` trong Python là "đặt thành".

## Khối ôm nhau trở thành thụt lề

Trong Scratch, khối `nếu` há miệng ôm các khối bên trong. Nhìn là biết lệnh nào thuộc về nó. Python không có cái miệng đó, nên dùng **dấu hai chấm và thụt vào 4 dấu cách**.

```python
diem = 7
if diem >= 5:
    print("Đậu rồi")
    print("Chúc mừng!")
print("Hết chương trình")
```

```text ket-qua
Đậu rồi
Chúc mừng!
Hết chương trình
```

Đổi `diem = 3`, chỉ còn dòng cuối được in. Hai dòng thụt vào nằm "trong miệng" của `if`, dòng cuối nằm ngoài.

## Vòng lặp: có thêm quà

Khối `lặp lại 5` của Scratch chỉ lặp. Vòng `for` của Python còn cho em một biến đếm miễn phí:

```python
for i in range(5):
    print("Lần", i, "->", i * 10)
```

```text ket-qua
Lần 0 -> 0
Lần 1 -> 10
Lần 2 -> 20
Lần 3 -> 30
Lần 4 -> 40
```

Đếm từ **0** tới 4, vẫn đủ năm lần. Muốn đếm từ 1 tới 5 thì viết `range(1, 6)`: lấy số đầu, không lấy số cuối.

## Hỏi và đợi: nhớ đổi sang số

Scratch tự hiểu `trả lời` là số khi em đem cộng trừ. Python thì không. `input()` luôn đưa cho em **chữ**.

```text nhap
12
```

```python
tuoi = input("Em mấy tuổi? ")
print()
print(tuoi + "1")
print(int(tuoi) + 1)
```

```text ket-qua
Em mấy tuổi?
121
13
```

Dòng đầu dán chữ "1" vào sau chữ "12". Dòng sau đổi thành số bằng `int(...)` rồi mới cộng.

## Danh sách: đếm từ 0

Khối `phần tử thứ 1 của [Túi đồ]` trong Scratch lấy món đầu tiên. Trong Python, món đầu tiên có số thứ tự **0**.

```python
tui_do = ["kiếm", "khiên"]
tui_do.append("bình máu")
print(tui_do[0], len(tui_do))
for mon in tui_do:
    print("-", mon)
print("khiên" in tui_do)
```

```text ket-qua
kiếm 3
- kiếm
- khiên
- bình máu
True
```

## Khối của tôi thành hàm

```python
def cong_diem(diem, so_tao, combo):
    if combo >= 3:
        so_tao = so_tao * 2
    return diem + so_tao

diem = 0
diem = cong_diem(diem, 5, combo=1)
diem = cong_diem(diem, 4, combo=3)
print(diem)
```

```text ket-qua
13
```

Hàm Python mạnh hơn khối tự tạo ở chỗ **trả về** được kết quả bằng `return`. Trong Scratch, em phải cất tạm vào một biến.

## Làm thật: trò đoán số

Máy nghĩ một số, em đoán, máy trả lời lớn hơn hay nhỏ hơn. Trong Scratch em sẽ dùng `lặp lại cho đến khi`. Python:

```text nhap
50
25
37
```

```python
bi_mat = 37
so_lan = 0
doan = None
while doan != bi_mat:
    doan = int(input("Đoán: "))
    so_lan += 1
    if doan < bi_mat:
        print("Lớn hơn nữa")
    elif doan > bi_mat:
        print("Nhỏ hơn nữa")
print("Đúng rồi! Em đoán", so_lan, "lần")
```

```text ket-qua
Đoán: Nhỏ hơn nữa
Đoán: Lớn hơn nữa
Đoán: Đúng rồi! Em đoán 3 lần
```

(Kết quả trên chạy tự động nên không hiện số gõ vào. Trên máy em, sau chữ "Đoán:" sẽ là số em gõ.)

Để máy tự nghĩ số, thêm `import random` ở dòng đầu và đổi thành `bi_mat = random.randint(1, 100)`.

`elif` là "nếu không thì, nếu...". Trong Scratch em phải lồng một khối `nếu` vào nhánh `nếu không thì`.

## Nhớ chú mèo? Có con rùa

Thư viện `turtle` cho em vẽ bằng lệnh di chuyển, quen thuộc như khối Bút vẽ. Đoạn này cần chạy trên máy có cửa sổ:

```python khong-chay
import turtle

rua = turtle.Turtle()
for _ in range(4):
    rua.forward(100)
    rua.right(90)
turtle.done()
```

## Lỗi hay gặp

- **`IndentationError`**: thụt lề lộn xộn, hoặc sau dấu hai chấm không có dòng nào thụt vào.
- **`SyntaxError: expected ':'`**: quên dấu hai chấm cuối dòng `if`, `for`, `while`, `def`.
- **`NameError`**: gõ sai tên biến, hoặc `Print` thay cho `print`. Python phân biệt chữ hoa chữ thường.
- **`TypeError` khi cộng**: một bên là chữ, một bên là số. Dùng `int(...)` hoặc `str(...)`.
- **Chương trình chạy mãi**: trong `while` không có dòng nào làm điều kiện thay đổi. Bấm Ctrl+C để dừng.

## Bài tập

1. Viết bằng Python: hỏi tên, hỏi tuổi, rồi in "Chào Lan, 5 năm nữa em 17 tuổi".
2. Đổi kịch bản sau sang Python: *đặt [Tổng] thành 0; đặt [i] thành 1; lặp lại 10: thay đổi [Tổng] một lượng (i), thay đổi [i] một lượng 1; nói (Tổng)*.
3. Tung xúc xắc 10 lần, đếm số lần ra mặt 6.
4. Nâng cấp trò đoán số: chỉ cho đoán tối đa 7 lần, hết lượt thì in ra số bí mật.

### Đáp án

**Bài 1.**

```text nhap
Lan
12
```

```python
ten = input()
tuoi = int(input())
print(f"Chào {ten}, 5 năm nữa em {tuoi + 5} tuổi")
```

```text ket-qua
Chào Lan, 5 năm nữa em 17 tuổi
```

Chữ `f` trước dấu nháy cho phép đặt biến trong ngoặc nhọn, thay cho nhiều khối `kết hợp` lồng nhau.

**Bài 2.** Biến đếm do `for` lo, không cần tự tăng i.

```python
tong = 0
for i in range(1, 11):
    tong += i
print(tong)
```

```text ket-qua
55
```

**Bài 3.** Mỗi lần chạy ra một kết quả khác nhau.

```python
import random

dem = 0
for _ in range(10):
    if random.randint(1, 6) == 6:
        dem += 1
print("Số lần ra 6:", dem)
```

**Bài 4.** Dùng `for` cho 7 lượt, đoán trúng thì `break`. Nhánh `else` của `for` chỉ chạy khi vòng lặp **không** bị `break`.

```text nhap
50
37
```

```python
bi_mat = 37
for luot in range(1, 8):
    doan = int(input())
    if doan == bi_mat:
        print("Đúng ở lượt", luot)
        break
    print("Lớn hơn" if doan < bi_mat else "Nhỏ hơn")
else:
    print("Hết lượt. Số bí mật là", bi_mat)
```

```text ket-qua
Nhỏ hơn
Đúng ở lượt 2
```
