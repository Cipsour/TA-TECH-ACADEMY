Tờ này để in ra dán cạnh màn hình, hoặc lướt lại tối trước hôm thi. Mỗi mục chỉ giữ thứ hay dùng nhất. Quên *vì sao* thì bấm vào bài học tương ứng.

## Biến, kiểu, nhập xuất

```python khong-chay
ten = input("Tên: ")               # luôn là chuỗi
tuoi = int(input("Tuổi: "))        # số nguyên
diem = float(input("Điểm: "))      # số thực
print("Chào", ten, "tuổi", tuoi)
print(f"{ten}: {diem:.2f}")        # 2 chữ số thập phân
print(f"{1250000:,}")              # 1,250,000
print("A", end=" ")                # không xuống dòng
```

| Kiểu | Ví dụ | Đổi sang |
| --- | --- | --- |
| `int` | `7` | `int("7")` |
| `float` | `7.5` | `float("7.5")` |
| `str` | `"An"` | `str(7)` |
| `bool` | `True` | `bool(0)` là `False` |

Đọc thêm: [biến và kiểu](/tai-lieu/python-bien-kieu-du-lieu), [toán tử và nhập xuất](/tai-lieu/python-toan-tu-nhap-xuat).

## Toán tử

| Nhóm | Toán tử |
| --- | --- |
| Số học | `+` `-` `*` `/` `//` (chia nguyên) `%` (dư) `**` (mũ) |
| So sánh | `==` `!=` `<` `>` `<=` `>=` |
| Logic | `and` `or` `not` |
| Gán tắt | `+=` `-=` `*=` `//=` |
| Thuộc về | `in` `not in` |

`17 // 5` là 3. `17 % 5` là 2. `10 / 2` là 5.0. Chẵn: `n % 2 == 0`. Chữ số cuối: `n % 10`.

## Điều kiện

```python khong-chay
if diem >= 8:
    loai = "Giỏi"
elif diem >= 5:
    loai = "Đạt"
else:
    loai = "Chưa đạt"

loai = "Đậu" if diem >= 5 else "Trượt"   # viết gọn
```

## Vòng lặp

```python khong-chay
for i in range(5): ...           # 0 1 2 3 4
for i in range(1, n + 1): ...    # 1 đến n
for i in range(10, 0, -2): ...   # 10 8 6 4 2
for ky_tu in "abc": ...          # từng ký tự
for i, x in enumerate(ds, start=1): ...   # kèm số thứ tự
for a, b in zip(ds1, ds2): ...   # hai dãy song song

while True:
    n = int(input("n > 0: "))
    if n > 0:
        break                    # thoát vòng lặp

while n > 0:
    print(n % 10)
    n //= 10                     # nhớ cập nhật n
```

Dấu `...` là chỗ của phần thân. `continue` bỏ phần còn lại của lượt này, sang lượt sau.

Ba khuôn phải thuộc:

```python
ds = [4, 9, 2]
tong = 0
dem = 0
lon_nhat = ds[0]
for x in ds:
    tong += x
    if x % 2 == 0:
        dem += 1
    if x > lon_nhat:
        lon_nhat = x
print(tong, dem, lon_nhat)
```

```text ket-qua
15 2 9
```

## Hàm và kiểm thử

```python
def tien(so_luong: int, gia: int = 10000) -> int:
    """Đặc tả: nhận gì, trả gì, điều kiện đầu vào."""
    return so_luong * gia

assert tien(3) == 30000
assert tien(2, gia=5000) == 10000
```

`return` trả giá trị cho chương trình, `print` chỉ hiện chữ. Không có `return` thì kết quả là `None`. Đọc thêm: [hàm, đặc tả, kiểm thử](/tai-lieu/python-ham-dac-ta-kiem-thu).

## Chuỗi

| Viết | Việc làm |
| --- | --- |
| `len(s)`, `s[0]`, `s[-1]`, `s[1:4]`, `s[::-1]` | độ dài, ký tự, cắt, đảo |
| `s.lower()`, `s.upper()`, `s.title()` | đổi hoa thường |
| `s.strip()` | bỏ khoảng trắng hai đầu |
| `s.split(",")` | cắt thành list |
| `"-".join(ds)` | nối list chuỗi |
| `s.replace("a", "b")`, `s.count("a")`, `s.find("a")` | thay, đếm, tìm (không có: -1) |
| `s.isdigit()` | toàn chữ số? |

Chuỗi không sửa được tại chỗ. Phải gán lại: `s = s.upper()`.

## List, tuple

| Viết | Việc làm |
| --- | --- |
| `ds.append(x)`, `ds.insert(i, x)` | thêm cuối, chèn |
| `ds.pop()`, `ds.pop(i)`, `ds.remove(x)` | lấy ra, xóa theo giá trị |
| `ds.sort()`, `sorted(ds)` | sắp tại chỗ (trả `None`), tạo bản mới |
| `ds.index(x)`, `ds.count(x)` | vị trí, số lần |
| `ds.copy()` | bản sao riêng |
| `sum(ds)`, `max(ds)`, `min(ds)`, `len(ds)` | tổng, lớn, nhỏ, độ dài |
| `[x * 2 for x in ds if x > 0]` | tạo list mới |
| `a, b = (1, 2)` | tách gói tuple |

## Dict, set

| Viết | Việc làm |
| --- | --- |
| `d[k] = v` | thêm hoặc sửa |
| `d.get(k, 0)` | lấy, không có thì 0 |
| `k in d`, `del d[k]` | kiểm tra khóa, xóa |
| `for k, v in d.items():` | duyệt cả cặp |
| `dem[x] = dem.get(x, 0) + 1` | đếm tần số |
| `set(ds)`, `s.add(x)` | bỏ trùng, thêm |
| `a & b`, `a \| b`, `a - b` | giao, hợp, hiệu |

Dict rỗng là `{}`, set rỗng là `set()`.

## Lớp

```python
class SinhVien:
    def __init__(self, ten, diem):
        self.ten = ten
        self.diem = diem

    def __str__(self):
        return f"{self.ten}: {self.diem}"

class LopTruong(SinhVien):
    def __init__(self, ten, diem, phu_cap):
        super().__init__(ten, diem)
        self.phu_cap = phu_cap

print(LopTruong("An", 8, 100))
```

```text ket-qua
An: 8
```

## Ngoại lệ và tệp

```python khong-chay
try:
    n = int(input("n = "))
except ValueError as e:
    print("Lỗi:", e)
else:
    print("Không lỗi")
finally:
    print("Luôn chạy")

raise ValueError("Điểm phải từ 0 đến 10")

with open("a.txt", "w", encoding="utf-8") as f:   # w ghi đè, a nối thêm
    f.write("một dòng\n")
with open("a.txt", encoding="utf-8") as f:
    for dong in f:
        print(dong.strip())
```

## Đệ quy, tìm kiếm

```python
def giai_thua(n):
    if n == 0:                      # trường hợp cơ sở
        return 1
    return n * giai_thua(n - 1)     # bài toán nhỏ hơn

def nhi_phan(ds, x):                # ds đã sắp tăng dần
    trai, phai = 0, len(ds) - 1
    while trai <= phai:
        giua = (trai + phai) // 2
        if ds[giua] == x:
            return giua
        if ds[giua] < x:
            trai = giua + 1
        else:
            phai = giua - 1
    return -1

print(giai_thua(5), nhi_phan([1, 3, 6, 8], 6))
```

```text ket-qua
120 2
```

## Thấy lỗi thì nghĩ tới gì

| Lỗi | Kiểm tra |
| --- | --- |
| `SyntaxError` | thiếu `:`, ngoặc, nháy; nhìn cả dòng trên |
| `NameError` | gõ sai tên, chưa khởi tạo |
| `TypeError` | chưa `int(input())`, quên `return` |
| `IndexError` | lệch 1 ở `range` |
| `KeyError` | dùng `.get()` hoặc `in` |

Đọc thêm: [đọc lỗi và gỡ lỗi](/tai-lieu/python-doc-loi-go-loi).

## Lỗi hay mất điểm khi thi giấy

- Quên dấu `:` và quên `f` trước chuỗi.
- Đề bảo "trả về" mà viết `print`.
- `range(1, n)` khi cần tới `n`.
- Đặt `tong = 0` bên trong vòng lặp.
- Gán `ds = ds.sort()` hoặc `ds = ds.append(x)`.
- Thụt lề không rõ. Viết giấy thì kẻ một vạch dọc mờ cho mỗi tầng.
