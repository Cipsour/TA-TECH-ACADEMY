Sau bài này bạn tự định nghĩa được một kiểu dữ liệu riêng, ví dụ `SinhVien` hay `TaiKhoan`, gắn cho nó dữ liệu và hành động, rồi tạo lớp con từ lớp có sẵn. Chữ `self` mà ai mới học cũng thắc mắc sẽ được giải thích ngay ở phần đầu.

## Khuôn bánh và cái bánh

Bạn có một cái khuôn hình ngôi sao. Khuôn không ăn được. Nhưng từ khuôn đó, bạn làm ra bao nhiêu cái bánh cũng được, mỗi cái rắc đường khác nhau.

- **Lớp** (class) là cái khuôn: mô tả một sinh viên thì có những thông tin gì, làm được gì.
- **Đối tượng** (object) là cái bánh: sinh viên An cụ thể, sinh viên Bình cụ thể.

Thật ra bạn dùng lớp từ đầu tới giờ rồi. `list` là một lớp, `[1, 2]` là một đối tượng, `append` là phương thức của nó.

```python
class SinhVien:
    def __init__(self, ten, diem):
        self.ten = ten
        self.diem = diem

    def xep_loai(self):
        if self.diem >= 8:
            return "Giỏi"
        if self.diem >= 5:
            return "Đạt"
        return "Chưa đạt"

an = SinhVien("An", 8.5)
binh = SinhVien("Bình", 4)
print(an.ten, an.xep_loai())
print(binh.ten, binh.xep_loai())
```

```text ket-qua
An Giỏi
Bình Chưa đạt
```

Mổ xẻ từng phần:

- `class SinhVien:` đặt tên lớp. Quy ước viết hoa chữ đầu mỗi từ, không gạch dưới.
- `__init__` (hai gạch dưới mỗi bên) là **hàm khởi tạo**. Nó tự chạy khi bạn viết `SinhVien("An", 8.5)`.
- `self.ten` là **thuộc tính** (attribute): dữ liệu gắn với từng đối tượng.
- `xep_loai` là **phương thức** (method): hàm nằm trong lớp.

### self là ai?

`self` là *chính đối tượng đang được gọi*. Khi bạn viết `an.xep_loai()`, Python ngầm chuyển thành `SinhVien.xep_loai(an)`. Vậy trong hàm, `self` là `an`, nên `self.diem` là 8.5. Khi gọi `binh.xep_loai()` thì `self` là `binh`.

Hai hệ quả phải nhớ. Khi **định nghĩa**, phương thức luôn có `self` đứng đầu. Khi **gọi**, bạn không truyền `self`, Python tự làm.

Còn `self.ten = ten` nghĩa là: lấy giá trị tham số `ten` vừa nhận, cất vào thuộc tính `ten` của đối tượng. Bỏ `self.` đi thì `ten` chỉ là biến cục bộ, xong hàm là mất, đúng như bài [hàm](/tai-lieu/python-ham-dac-ta-kiem-thu) đã nói.

## Phương thức thay đổi trạng thái

Tài khoản ngân hàng có số dư. Nạp và rút làm số dư thay đổi, nhưng phải theo luật: không được rút quá số đang có.

```python
class TaiKhoan:
    def __init__(self, chu, so_du=0):
        self.chu = chu
        self.so_du = so_du

    def nap(self, tien):
        self.so_du += tien

    def rut(self, tien):
        """Trả về True nếu rút được, False nếu không đủ tiền."""
        if tien > self.so_du:
            return False
        self.so_du -= tien
        return True

tk = TaiKhoan("Lan", 100000)
tk.nap(50000)
print(tk.rut(120000), tk.so_du)
print(tk.rut(120000), tk.so_du)
```

```text ket-qua
True 30000
False 30000
```

Đây là cái lợi của lớp: dữ liệu và luật chơi nằm cùng một chỗ. Bạn có thể dùng dict `{"chu": "Lan", "so_du": 100000}`, nhưng khi đó ai cũng trừ tiền thẳng được, không qua bước kiểm tra nào.

## In đối tượng cho đẹp: `__str__`

`print(an)` mặc định ra thứ khó hiểu kiểu `<__main__.SinhVien object at 0x...>`. Thêm phương thức `__str__` trả về **chuỗi** bạn muốn hiện:

```python
class SinhVien:
    def __init__(self, ten, diem):
        self.ten = ten
        self.diem = diem

    def __str__(self):
        return f"{self.ten} ({self.diem} điểm)"

    def __eq__(self, khac):
        return self.ten == khac.ten and self.diem == khac.diem

an = SinhVien("An", 8.5)
print(an)
print(an == SinhVien("An", 8.5))
```

```text ket-qua
An (8.5 điểm)
True
```

Những tên có hai gạch dưới hai bên được Python gọi giúp bạn vào đúng lúc: `__init__` khi tạo, `__str__` khi in, `__eq__` khi so sánh `==`. Không viết `__eq__` thì hai đối tượng riêng biệt luôn bị coi là khác nhau, dù thông tin bên trong giống hệt.

## Danh sách các đối tượng

Kiến thức list dùng lại nguyên vẹn, chỉ thay `sv["diem"]` bằng `sv.diem`:

```python
class SinhVien:
    def __init__(self, ten, diem):
        self.ten = ten
        self.diem = diem

lop = [SinhVien("An", 8.5), SinhVien("Bình", 4), SinhVien("Chi", 7)]
lop.sort(key=lambda sv: sv.diem, reverse=True)
for sv in lop:
    print(sv.ten, sv.diem)
print("Trung bình:", sum(sv.diem for sv in lop) / len(lop))
```

```text ket-qua
An 8.5
Chi 7
Bình 4
Trung bình: 6.5
```

## Lớp con: giống cha, thêm cái riêng

Lớp trưởng cũng là sinh viên, có tên, có điểm, nhưng thêm chức vụ và được cộng điểm rèn luyện. Không cần viết lại từ đầu. **Kế thừa** (inheritance) cho phép lớp con lấy hết những gì lớp cha có, rồi thêm hoặc thay.

```python
class SinhVien:
    def __init__(self, ten, diem):
        self.ten = ten
        self.diem = diem

    def tong_ket(self):
        return self.diem

    def gioi_thieu(self):
        return f"{self.ten}: {self.tong_ket()}"

class CanBoLop(SinhVien):
    def __init__(self, ten, diem, chuc_vu):
        super().__init__(ten, diem)
        self.chuc_vu = chuc_vu

    def tong_ket(self):
        return min(10, self.diem + 0.5)

ds = [SinhVien("An", 8), CanBoLop("Bình", 8, "Lớp trưởng")]
for sv in ds:
    print(sv.gioi_thieu())
print(ds[1].chuc_vu)
print(isinstance(ds[1], SinhVien))
```

```text ket-qua
An: 8
Bình: 8.5
Lớp trưởng
True
```

- `class CanBoLop(SinhVien)`: trong ngoặc là lớp cha.
- `super().__init__(ten, diem)`: nhờ hàm khởi tạo của cha làm phần chung, con chỉ lo phần thêm.
- `tong_ket` viết lại trong lớp con gọi là **ghi đè** (override). Đối tượng `CanBoLop` dùng bản mới.
- `gioi_thieu` không viết lại nên dùng bản của cha.

Để ý kỹ dòng `Bình: 8.5`. `gioi_thieu` nằm ở lớp cha, nhưng `self` là một `CanBoLop` nên `self.tong_ket()` gọi bản của con. Cùng lời gọi, mỗi loại đối tượng phản ứng theo cách của mình. Tên gọi trong sách là **đa hình** (polymorphism), và đây là câu hỏi đọc code rất hay ra.

Khi nào nên kế thừa? Thử nói câu "B **là một** A". Cán bộ lớp là một sinh viên: được. Lớp học là một sinh viên: vô lý, lớp học *có* nhiều sinh viên, nên để list sinh viên làm thuộc tính của lớp học.

## Lỗi hay gặp

**Quên self trong định nghĩa.**

```python loi
class Den:
    def bat():
        print("Sáng")

d = Den()
d.bat()
```

```text
Traceback (most recent call last):
  File "bai12.py", line 6, in <module>
    d.bat()
    ~~~~~^^
TypeError: Den.bat() takes 0 positional arguments but 1 was given
```

"1 was given" chính là `d` mà Python tự truyền. Sửa thành `def bat(self):`.

**Quên self khi lưu.**

```python loi
class SinhVien:
    def __init__(self, ten):
        ten = ten

print(SinhVien("An").ten)
```

```text
Traceback (most recent call last):
  File "bai12.py", line 5, in <module>
    print(SinhVien("An").ten)
          ^^^^^^^^^^^^^^^^^^
AttributeError: 'SinhVien' object has no attribute 'ten'
```

`AttributeError` nghĩa là đối tượng không có thuộc tính đó. Xem lại `__init__` đã có `self.ten = ten` chưa.

**Viết `_init_` một gạch dưới.** Python không nhận ra, nên báo `TypeError: SinhVien() takes no arguments` khi bạn tạo đối tượng. Phải là hai gạch dưới mỗi bên.

**Lớp con quên gọi super().** Thuộc tính của cha không được tạo, tới lúc dùng mới báo `AttributeError`.

**`__str__` dùng print thay vì return.** Báo `TypeError: __str__ returned non-string (type NoneType)`.

## Bài tập

1. Viết lớp `HinhChuNhat` có `dai`, `rong` và hai phương thức `dien_tich()`, `chu_vi()`.
2. Thêm `__str__` để `print` ra dạng `Hình chữ nhật 5 x 3`.
3. Viết lớp `HinhVuong` kế thừa `HinhChuNhat`, chỉ nhận một cạnh.
4. Viết lớp `BoDem` có phương thức `tang()`, `giam()`, `gia_tri()`. Giá trị bắt đầu từ 0 và không bao giờ âm.
5. Viết lớp `LopHoc` chứa danh sách sinh viên, có `them(sv)`, `diem_tb()` và `thu_khoa()`. Lớp rỗng thì hai phương thức sau trả về `None`.
6. Không chạy máy, cho biết đoạn sau in gì:

```python khong-chay
class A:
    def ten(self):
        return "A"
    def chao(self):
        return "Tôi là " + self.ten()

class B(A):
    def ten(self):
        return "B"

print(A().chao())
print(B().chao())
```

### Đáp án

**Bài 1, 2, 3.**

```python
class HinhChuNhat:
    def __init__(self, dai, rong):
        self.dai = dai
        self.rong = rong

    def dien_tich(self):
        return self.dai * self.rong

    def chu_vi(self):
        return 2 * (self.dai + self.rong)

    def __str__(self):
        return f"Hình chữ nhật {self.dai} x {self.rong}"

class HinhVuong(HinhChuNhat):
    def __init__(self, canh):
        super().__init__(canh, canh)

h = HinhChuNhat(5, 3)
print(h, h.dien_tich(), h.chu_vi())
v = HinhVuong(4)
print(v.dien_tich(), v.chu_vi())
```

```text ket-qua
Hình chữ nhật 5 x 3 15 16
16 16
```

`HinhVuong` không viết lại công thức nào. Chỉ việc nói "dài và rộng đều bằng cạnh", phần còn lại dùng của cha.

**Bài 4.**

```python
class BoDem:
    def __init__(self):
        self.so = 0

    def tang(self):
        self.so += 1

    def giam(self):
        if self.so > 0:
            self.so -= 1

    def gia_tri(self):
        return self.so

b = BoDem()
b.giam()
assert b.gia_tri() == 0
b.tang()
b.tang()
b.giam()
assert b.gia_tri() == 1
print("OK")
```

```text ket-qua
OK
```

**Bài 5.**

```python
class SinhVien:
    def __init__(self, ten, diem):
        self.ten = ten
        self.diem = diem

class LopHoc:
    def __init__(self):
        self.ds = []

    def them(self, sv):
        self.ds.append(sv)

    def diem_tb(self):
        if not self.ds:
            return None
        return sum(sv.diem for sv in self.ds) / len(self.ds)

    def thu_khoa(self):
        if not self.ds:
            return None
        return max(self.ds, key=lambda sv: sv.diem)

lop = LopHoc()
assert lop.diem_tb() is None
lop.them(SinhVien("An", 7))
lop.them(SinhVien("Chi", 9))
print(lop.diem_tb(), lop.thu_khoa().ten)
```

```text ket-qua
8.0 Chi
```

`if not self.ds` là cách viết gọn của "nếu list rỗng".

**Bài 6.** In `Tôi là A` rồi `Tôi là B`. `chao` của lớp cha gọi `self.ten()`, mà `self` ở dòng cuối là đối tượng của `B`.
