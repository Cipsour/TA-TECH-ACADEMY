Đề này giúp bạn biết mình đang hổng chỗ nào *trước* ngày thi. Thời gian 90 phút, thang điểm 10. Đáp án và thang điểm chi tiết ở cuối bài.

Đây là đề thầy tự soạn theo đề cương nhập môn Python phổ biến ở đại học, không phải đề của trường nào. Cấu trúc đề ở trường bạn có thể khác, hãy hỏi giảng viên bộ môn.

## Cách làm bài thử cho đúng nghĩa

- Bấm giờ 90 phút, cất điện thoại, không mở tài liệu.
- Trường bạn thi giấy thì làm ra giấy. Thi máy thì gõ máy, nhưng tắt gợi ý AI.
- Gợi ý chia giờ: phần A 20 phút, phần B 15 phút, phần C 30 phút, phần D 20 phút, còn 5 phút soát lại.
- Bí một câu quá 5 phút thì bỏ qua, làm câu khác rồi quay lại.

## Phần A. Đọc code (3 điểm)

Mỗi câu 0,5 điểm. Viết chính xác những gì chương trình in ra.

**Câu A1**

```python khong-chay
a = 17
b = 5
print(a // b, a % b, a / 2)
print("3" * 2 + "1")
```

**Câu A2**

```python khong-chay
x = 15
if x > 10:
    print("P")
elif x > 5:
    print("Q")
if x % 5 == 0:
    print("R")
else:
    print("S")
```

**Câu A3**

```python khong-chay
tong = 0
for i in range(1, 10, 2):
    if i == 5:
        continue
    tong += i
print(i, tong)
```

**Câu A4**

```python khong-chay
def f(ds):
    ds.append(len(ds))
    ds = [0]
    return ds

a = [7, 8]
b = f(a)
print(a, b)
```

**Câu A5**

```python khong-chay
def g(n):
    if n <= 0:
        return
    print(n, end=" ")
    g(n - 2)
    print(n, end=" ")

g(5)
```

**Câu A6**

```python khong-chay
class A:
    def gia(self):
        return 10
    def tong(self):
        return self.gia() + 1

class B(A):
    def gia(self):
        return 20

for x in [A(), B()]:
    print(x.tong())
```

## Phần B. Tìm và sửa lỗi (2 điểm)

Mỗi câu 1 điểm. Chỉ ra lỗi, giải thích ngắn gọn, viết lại dòng đã sửa.

**Câu B1.** Hàm phải trả về số lượng từ có từ 4 ký tự trở lên trong câu. Có hai lỗi.

```python khong-chay
def dem_tu_dai(cau):
    dem = 0
    for tu in cau:
        if len(tu) > 4:
            dem += 1
    return dem
```

**Câu B2.** Hàm phải trả về vị trí của `x` trong list đã sắp tăng dần, không có thì trả -1. Có hai lỗi, trong đó một lỗi làm chương trình có thể chạy mãi không dừng.

```python khong-chay
def tim(ds, x):
    trai = 0
    phai = len(ds) - 1
    while trai < phai:
        giua = (trai + phai) // 2
        if ds[giua] == x:
            return giua
        elif ds[giua] < x:
            trai = giua
        else:
            phai = giua - 1
    return -1
```

## Phần C. Viết hàm (3 điểm)

Mỗi hàm cần có docstring nêu đầu vào và kết quả trả về.

**Câu C1 (1 điểm).** Viết `tong_chu_so_chan(n)` trả về tổng các chữ số chẵn của số nguyên không âm `n`. Ví dụ 5284 cho 14. Viết kèm hai `assert`.

**Câu C2 (1 điểm).** Viết `xep_hang(diem)` nhận dict tên và điểm, trả về list các tên sắp giảm dần theo điểm. Bằng điểm thì tên đứng trước theo ABC xếp trước. Được dùng `sorted`.

**Câu C3 (1 điểm).** Viết hàm **đệ quy** `dem_xuat_hien(ds, x)` trả về số lần `x` xuất hiện trong list `ds`. Không dùng vòng lặp, không dùng `count`.

## Phần D. Tổng hợp (2 điểm)

Tệp `sach.txt` lưu kho sách, mỗi dòng dạng `tên;số lượng;đơn giá`, ví dụ:

```text
Toán rời rạc;3;85000
Nhập môn Python;5;120000
Dòng hỏng
Giải tích;hai;90000
```

**D1 (0,75 điểm).** Viết lớp `Sach` có `ten`, `so_luong`, `don_gia`, phương thức `thanh_tien()` và `__str__` trả về dạng `Toán rời rạc x3 = 255000`.

**D2 (0,75 điểm).** Viết hàm `doc_kho(duong_dan)` trả về list các đối tượng `Sach`. Dòng sai định dạng thì bỏ qua. Tệp không tồn tại thì trả về list rỗng.

**D3 (0,5 điểm).** Viết đoạn chương trình dùng D1 và D2 để in từng cuốn sách và dòng cuối là tổng giá trị kho.

## Đáp án và thang điểm

Chấm nghiêm như chấm bài người khác. Sai cú pháp nhỏ (thiếu dấu `:`) trừ 0,25 mỗi loại lỗi, không trừ lặp lại.

### Đáp án

**A1.** `/` luôn cho số thực. Chuỗi nhân 2 là lặp lại hai lần, rồi nối thêm `1`.

```python
a = 17
b = 5
print(a // b, a % b, a / 2)
print("3" * 2 + "1")
```

```text ket-qua
3 2 8.5
331
```

**A2.** Hai cụm `if` độc lập nên in hai dòng: `P` rồi `R`.

**A3.** In `9 20`. `i` nhận 1, 3, 5, 7, 9. Bỏ 5, tổng là 1 + 3 + 7 + 9 = 20. Hết vòng lặp, `i` vẫn giữ giá trị cuối là 9.

**A4.** In `[7, 8, 2] [0]`. `append` sửa list gốc. Sau đó `ds = [0]` chỉ dán nhãn `ds` sang list khác, không động tới `a`.

**A5.** In `5 3 1 1 3 5`. Lệnh in trước lời gọi chạy lúc đi xuống, lệnh in sau chạy lúc đi lên.

**A6.** In `11` rồi `21`. `tong` của lớp cha gọi `self.gia()`, với `B` thì dùng bản ghi đè.

*Thang điểm phần A:* mỗi câu đúng hoàn toàn 0,5. Đúng giá trị nhưng sai xuống dòng 0,25.

**B1.** Lỗi 1: `for tu in cau` duyệt từng ký tự, phải là `cau.split()`. Lỗi 2: "từ 4 trở lên" là `>= 4`.

```python
def dem_tu_dai(cau):
    dem = 0
    for tu in cau.split():
        if len(tu) >= 4:
            dem += 1
    return dem

assert dem_tu_dai("Tôi thích lập trình Python") == 3
print("OK")
```

```text ket-qua
OK
```

**B2.** Lỗi 1: `trai = giua` khiến đoạn tìm không ngắn lại, chạy mãi. Phải là `giua + 1`. Lỗi 2: `trai < phai` bỏ sót khi còn đúng một phần tử, phải là `<=`.

```python
def tim(ds, x):
    trai = 0
    phai = len(ds) - 1
    while trai <= phai:
        giua = (trai + phai) // 2
        if ds[giua] == x:
            return giua
        elif ds[giua] < x:
            trai = giua + 1
        else:
            phai = giua - 1
    return -1

assert [tim([2, 5, 9], x) for x in (2, 5, 9, 4)] == [0, 1, 2, -1]
assert tim([7], 7) == 0
print("OK")
```

```text ket-qua
OK
```

*Thang điểm phần B:* mỗi lỗi tìm ra và giải thích đúng 0,25, sửa đúng 0,25.

**C1.**

```python
def tong_chu_so_chan(n):
    """Nhận số nguyên n >= 0, trả về tổng các chữ số chẵn."""
    tong = 0
    while n > 0:
        chu_so = n % 10
        if chu_so % 2 == 0:
            tong += chu_so
        n //= 10
    return tong

assert tong_chu_so_chan(5284) == 14
assert tong_chu_so_chan(135) == 0
print("OK")
```

```text ket-qua
OK
```

*Thang điểm:* tách chữ số 0,4; lọc và cộng 0,3; docstring 0,1; hai `assert` 0,2. Dùng `for c in str(n)` cũng được đủ điểm.

**C2.**

```python
def xep_hang(diem):
    """Nhận dict {tên: điểm}, trả về list tên giảm dần theo điểm, bằng nhau thì theo ABC."""
    return sorted(diem, key=lambda ten: (-diem[ten], ten))

assert xep_hang({"Chi": 8, "An": 9, "Bình": 8}) == ["An", "Bình", "Chi"]
assert xep_hang({}) == []
print("OK")
```

```text ket-qua
OK
```

*Thang điểm:* sắp đúng theo điểm 0,5; xử lý bằng điểm 0,3; trả về list tên 0,1; docstring 0,1.

**C3.**

```python
def dem_xuat_hien(ds, x):
    """Đếm số lần x xuất hiện trong list ds, bằng đệ quy."""
    if not ds:
        return 0
    con_lai = dem_xuat_hien(ds[1:], x)
    if ds[0] == x:
        return 1 + con_lai
    return con_lai

assert dem_xuat_hien([3, 1, 3, 3], 3) == 3
assert dem_xuat_hien([], 3) == 0
print("OK")
```

```text ket-qua
OK
```

*Thang điểm:* trường hợp cơ sở 0,3; lời gọi nhỏ hơn 0,3; cộng đúng 0,3; docstring 0,1. Dùng vòng lặp thì được tối đa 0,2.

**Phần D.**

```python
class Sach:
    def __init__(self, ten, so_luong, don_gia):
        self.ten = ten
        self.so_luong = so_luong
        self.don_gia = don_gia

    def thanh_tien(self):
        return self.so_luong * self.don_gia

    def __str__(self):
        return f"{self.ten} x{self.so_luong} = {self.thanh_tien()}"

def doc_kho(duong_dan):
    """Đọc tệp kho sách, trả về list Sach. Bỏ qua dòng hỏng."""
    kho = []
    try:
        with open(duong_dan, encoding="utf-8") as f:
            for dong in f:
                try:
                    ten, so_luong, don_gia = dong.strip().split(";")
                    kho.append(Sach(ten, int(so_luong), int(don_gia)))
                except ValueError:
                    continue
    except FileNotFoundError:
        return []
    return kho

# Tạo tệp mẫu để chạy thử, không cần viết phần này khi thi
with open("sach.txt", "w", encoding="utf-8") as f:
    f.write("Toán rời rạc;3;85000\nNhập môn Python;5;120000\nDòng hỏng\nGiải tích;hai;90000\n")

kho = doc_kho("sach.txt")
for sach in kho:
    print(sach)
print("Tổng giá trị kho:", sum(s.thanh_tien() for s in kho))
assert doc_kho("khong_co.txt") == []
```

```text ket-qua
Toán rời rạc x3 = 255000
Nhập môn Python x5 = 600000
Tổng giá trị kho: 855000
```

*Thang điểm D1:* `__init__` 0,25; `thanh_tien` 0,25; `__str__` có `return` 0,25. *D2:* đọc và tách 0,25; bỏ dòng hỏng 0,25; tệp không tồn tại 0,25. *D3:* in từng cuốn 0,25; tổng 0,25.

## Đọc kết quả của mình

Đừng chỉ nhìn tổng điểm, hãy nhìn phần nào mất nhiều nhất:

- **Phần A dưới 2 điểm:** bạn chưa chạy tay được. Quay lại [vòng lặp for](/tai-lieu/python-vong-lap-for), [while](/tai-lieu/python-vong-lap-while), mỗi ngày kẻ bảng ba đoạn code.
- **Phần B dưới 1 điểm:** luyện [đọc lỗi và gỡ lỗi](/tai-lieu/python-doc-loi-go-loi).
- **Phần C dưới 1,5 điểm:** đọc hiểu nhưng chưa tự viết được. Làm lại phần 4 tới phần 7 của [30 bài tập](/tai-lieu/python-30-bai-tap), viết từ trang trắng.
- **Phần D bỏ trống:** thường là do hết giờ. Lần sau làm D1 trước, vì `__init__` và `__str__` là điểm dễ lấy.

Một tuần sau hãy làm lại đúng đề này. Lần hai mà vẫn sai cùng một câu thì đó là lỗ hổng thật, cần nhờ thầy hoặc bạn giảng lại.

## Lỗi hay gặp trong phòng thi

- Đề hỏi "trả về" mà viết `print`. Gạch chân chữ này ngay khi đọc đề.
- Viết xong không chạy tay lại với ví dụ đề cho.
- Sa vào câu khó, bỏ trống câu dễ phía sau.
- Viết thụt lề không rõ. Người chấm không đoán giúp được dòng đó nằm trong hay ngoài vòng lặp.
