Bài này giúp bạn lưu điểm của cả lớp trong một biến duy nhất, lấy ra, sửa, thêm, xóa, tính toán trên đó, và tránh được cái bẫy "sửa bản sao mà bản gốc cũng đổi".

## Vì sao cần list

Điểm của 3 bạn thì tạo `diem1`, `diem2`, `diem3` còn được. 40 bạn thì sao? **List** (danh sách) là một dãy ngăn tủ đánh số, mỗi ngăn chứa một giá trị, cả dãy mang một tên.

```python
diem = [7.5, 9, 4, 6.5]
print(diem)
print("Số bạn:", len(diem))
print("Bạn đầu tiên:", diem[0])
print("Bạn cuối cùng:", diem[-1])
```

```text ket-qua
[7.5, 9, 4, 6.5]
Số bạn: 4
Bạn đầu tiên: 7.5
Bạn cuối cùng: 6.5
```

`len` cho biết độ dài. Số trong ngoặc vuông là **chỉ số** (index), và nó **bắt đầu từ 0**. Với 4 phần tử, chỉ số chạy từ 0 đến 3. Số âm đếm từ cuối: `-1` là cuối cùng, `-2` là áp chót.

| Giá trị | 7.5 | 9 | 4 | 6.5 |
| --- | --- | --- | --- | --- |
| Chỉ số | 0 | 1 | 2 | 3 |
| Đếm từ cuối | -4 | -3 | -2 | -1 |

## Cắt lát

`danh_sach[đầu:cuối]` lấy một đoạn, có đầu và không có cuối, giống `range`.

```python
thu = ["T2", "T3", "T4", "T5", "T6", "T7"]
print(thu[1:4])
print(thu[:2])
print(thu[4:])
print(thu[::-1])
```

```text ket-qua
['T3', 'T4', 'T5']
['T2', 'T3']
['T6', 'T7']
['T7', 'T6', 'T5', 'T4', 'T3', 'T2']
```

Bỏ trống đầu là lấy từ đầu, bỏ trống cuối là lấy tới hết. `[::-1]` là đảo ngược. Chuỗi cũng dùng được y hệt: `"Python"[:2]` cho `"Py"`.

## Thêm, sửa, xóa

```python
lop = ["An", "Bình"]
lop.append("Chi")
lop.insert(0, "Dũng")
print(lop)

lop[1] = "Ân"
lop.remove("Bình")
print(lop)

nguoi_cuoi = lop.pop()
print("Vừa lấy ra:", nguoi_cuoi)
print("Còn lại:", lop)
```

```text ket-qua
['Dũng', 'An', 'Bình', 'Chi']
['Dũng', 'Ân', 'Chi']
Vừa lấy ra: Chi
Còn lại: ['Dũng', 'Ân']
```

- `append(x)`: thêm vào cuối. Dùng nhiều nhất.
- `insert(i, x)`: chèn vào vị trí `i`, các phần tử sau lùi lại.
- `remove(x)`: xóa phần tử **có giá trị** `x` đầu tiên tìm thấy.
- `pop()`: lấy phần tử cuối ra khỏi list và trả về nó. `pop(i)` làm với vị trí `i`.

Cách viết có dấu chấm `lop.append(...)` gọi là **phương thức** (method): hàm gắn liền với một đối tượng. Tạm hiểu là "bảo `lop` tự thêm vào".

## Duyệt list

Có hai cách. Chỉ cần giá trị thì duyệt thẳng. Cần cả số thứ tự thì dùng `enumerate`:

```python
lop = ["An", "Bình", "Chi"]
for ten in lop:
    print("Chào", ten)

for i, ten in enumerate(lop, start=1):
    print(f"{i}. {ten}")
```

```text ket-qua
Chào An
Chào Bình
Chào Chi
1. An
2. Bình
3. Chi
```

Khi phải **sửa** từng phần tử, bạn cần chỉ số để ghi lại vào đúng ngăn:

```python
diem = [6, 7.5, 4]
for i in range(len(diem)):
    diem[i] = diem[i] + 0.5
print(diem)
```

```text ket-qua
[6.5, 8.0, 4.5]
```

Nếu viết `for d in diem: d = d + 0.5` thì list không đổi gì. `d` chỉ là nhãn tạm, gán lại nhãn không động tới ngăn tủ.

## Tạo list mới từ list cũ

Khuôn quen thuộc: bắt đầu bằng list rỗng, duyệt, thỏa điều kiện thì `append`.

```python
diem = [7.5, 9, 4, 6.5, 3]
dau = []
for d in diem:
    if d >= 5:
        dau.append(d)
print(dau)

dau_gon = [d for d in diem if d >= 5]
print(dau_gon)
```

```text ket-qua
[7.5, 9, 6.5]
[7.5, 9, 6.5]
```

Cách gọn ở dưới gọi là **list comprehension**. Đọc nó là "lấy `d`, với mỗi `d` trong `diem`, nếu `d >= 5`". Bạn chưa quen thì cứ viết cách dài, điểm như nhau. Nhưng phải *đọc* được cách gọn vì đề hay ra.

Python cũng có sẵn `sum(diem)`, `max(diem)`, `min(diem)`. Điểm trung bình là `sum(diem) / len(diem)`. Tuy vậy, đề có thể cấm dùng, nên khuôn cộng dồn ở bài [vòng lặp for](/tai-lieu/python-vong-lap-for) vẫn phải thuộc.

## Bẫy: hai tên, một list

```python
a = [1, 2, 3]
b = a
b.append(99)
print("a =", a)

c = a.copy()
c.append(0)
print("a =", a)
print("c =", c)
```

```text ket-qua
a = [1, 2, 3, 99]
a = [1, 2, 3, 99]
c = [1, 2, 3, 99, 0]
```

`b = a` không tạo list mới. Nó chỉ dán thêm một nhãn lên cùng một list, như hai người cùng cầm chìa khóa một căn phòng. Muốn có bản riêng thì dùng `a.copy()` hoặc `a[:]`.

Vì lý do đó, khi bạn đưa một list vào hàm và hàm `append` vào nó, list bên ngoài cũng đổi theo.

## Tuple: list bị khóa

**Tuple** viết bằng ngoặc tròn, dùng giống list nhưng **không sửa được** sau khi tạo.

```python
toa_do = (10.5, 106.7)
print(toa_do[0])

ten, tuoi = ("Lan", 19)
print(ten, tuoi)

def nho_va_lon(day):
    return min(day), max(day)

nho, lon = nho_va_lon([4, 9, 1])
print(nho, lon)
```

```text ket-qua
10.5
Lan 19
1 9
```

Dòng `ten, tuoi = ...` gọi là **tách gói** (unpacking): mỗi biến nhận một phần tử theo thứ tự. Khi hàm `return` hai giá trị, thật ra nó trả về một tuple.

Dùng tuple khi dữ liệu đi thành bộ cố định và không nên bị sửa: tọa độ, ngày tháng, cặp (tên, điểm). Tuple một phần tử phải có dấu phẩy: `(5,)`. Viết `(5)` thì chỉ là số 5.

| | list | tuple |
| --- | --- | --- |
| Viết | `[1, 2]` | `(1, 2)` |
| Sửa, thêm, xóa | được | không |
| Hợp với | danh sách thay đổi | bộ giá trị cố định |

## Lỗi hay gặp

**Vượt chỉ số.**

```python loi
diem = [7, 8, 9]
print(diem[3])
```

```text
Traceback (most recent call last):
  File "bai8.py", line 2, in <module>
    print(diem[3])
          ~~~~^^^
IndexError: list index out of range
```

Ba phần tử thì chỉ số cuối là 2. Hay gặp nhất khi viết `range(len(diem) + 1)`.

**Gán kết quả của append.**

```python
lop = ["An"]
lop = lop.append("Bình")
print(lop)
```

```text ket-qua
None
```

`append` sửa thẳng vào list và trả về `None`. Bạn vừa đem `None` đè lên cả lớp. Viết `lop.append("Bình")`, không gán.

**Sửa tuple.**

```python loi
diem_thi = (7, 8)
diem_thi[0] = 10
```

```text
Traceback (most recent call last):
  File "bai8.py", line 2, in <module>
    diem_thi[0] = 10
    ~~~~~~~~^^^
TypeError: 'tuple' object does not support item assignment
```

**Xóa phần tử khi đang duyệt chính list đó.** Xóa `4, 3` trong `[4, 3, 8]` bằng `for d in diem: if d < 5: diem.remove(d)` sẽ sót số 3, vì sau khi xóa thì các phần tử dồn lên và vòng lặp nhảy qua mất một ngăn. Hãy tạo list mới chứa những phần tử muốn giữ.

## Bài tập

1. Cho `a = [5, 2, 8, 1, 9]`. Không chạy máy, viết kết quả của `a[2]`, `a[-2]`, `a[1:3]`, `a[:3]`, `len(a[1:])`.
2. Nhập 5 số nguyên trên một dòng, cách nhau dấu cách. In tổng và số lớn nhất.
3. Viết hàm `dem_duoi_tb(diem)` trả về số bạn có điểm thấp hơn điểm trung bình cả lớp.
4. Viết hàm `dao_nguoc(ds)` trả về list mới đảo ngược, không dùng `[::-1]`, `reverse` hay `reversed`, không làm đổi list gốc.
5. Viết hàm `bo_trung(ds)` trả về list bỏ các phần tử lặp, giữ thứ tự xuất hiện đầu tiên.
6. Cho danh sách tuple `[("An", 7), ("Bình", 9), ("Chi", 9)]`. In tên tất cả bạn đạt điểm cao nhất.

### Đáp án

**Bài 1.** `8`, `1`, `[2, 8]`, `[5, 2, 8]`, `4`.

**Bài 2.** `split()` cắt chuỗi theo dấu cách thành list các chuỗi. Sau đó đổi từng cái sang số.

```text nhap
4 7 1 9 3
```

```python
dong = input("5 số: ")
so = [int(x) for x in dong.split()]
print("Tổng:", sum(so))
print("Lớn nhất:", max(so))
```

```text
5 số: 4 7 1 9 3
Tổng: 24
Lớn nhất: 9
```

**Bài 3.**

```python
def dem_duoi_tb(diem):
    """Số phần tử nhỏ hơn trung bình. List rỗng trả về 0."""
    if len(diem) == 0:
        return 0
    tb = sum(diem) / len(diem)
    dem = 0
    for d in diem:
        if d < tb:
            dem += 1
    return dem

assert dem_duoi_tb([5, 7, 9]) == 1
assert dem_duoi_tb([6, 6]) == 0
assert dem_duoi_tb([]) == 0
print("OK")
```

```text ket-qua
OK
```

**Bài 4.** Đi từ chỉ số cuối về 0.

```python
def dao_nguoc(ds):
    kq = []
    for i in range(len(ds) - 1, -1, -1):
        kq.append(ds[i])
    return kq

goc = [1, 2, 3]
print(dao_nguoc(goc), goc)
```

```text ket-qua
[3, 2, 1] [1, 2, 3]
```

**Bài 5.** `x not in kq` hỏi "x chưa có trong kq phải không?".

```python
def bo_trung(ds):
    kq = []
    for x in ds:
        if x not in kq:
            kq.append(x)
    return kq

print(bo_trung([3, 1, 3, 2, 1]))
```

```text ket-qua
[3, 1, 2]
```

**Bài 6.** Lượt đầu tìm điểm cao nhất, lượt sau lọc tên.

```python
lop = [("An", 7), ("Bình", 9), ("Chi", 9)]
cao_nhat = max([diem for ten, diem in lop])
for ten, diem in lop:
    if diem == cao_nhat:
        print(ten)
```

```text ket-qua
Bình
Chi
```
