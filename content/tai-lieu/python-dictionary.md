Bạn sắp tra được điểm của một bạn chỉ bằng tên, đếm được mỗi từ xuất hiện mấy lần trong một đoạn văn, và lưu được hồ sơ sinh viên có nhiều thông tin trong một biến.

## Tra bằng tên, không tra bằng số thứ tự

Với [list](/tai-lieu/python-list-tuple), muốn lấy điểm của Bình bạn phải nhớ Bình ngồi ngăn số mấy. Danh bạ điện thoại không làm thế: bạn tìm "Mẹ", ra số của mẹ. **Dictionary** (từ điển, gọi tắt là dict) hoạt động như danh bạ. Mỗi mục gồm một **khóa** (key) và một **giá trị** (value).

```python
diem = {"An": 7.5, "Bình": 9, "Chi": 4}
print(diem["Bình"])
print(len(diem))
```

```text ket-qua
9
3
```

Ngoặc nhọn bao ngoài, dấu hai chấm nối khóa với giá trị, dấu phẩy ngăn các mục. Khóa không được trùng nhau. Giá trị thì tùy ý, trùng cũng được.

## Thêm, sửa, xóa

```python
diem = {"An": 7.5, "Bình": 9}
diem["Chi"] = 4
diem["An"] = 8
print(diem)

del diem["Bình"]
print(diem)
```

```text ket-qua
{'An': 8, 'Bình': 9, 'Chi': 4}
{'An': 8, 'Chi': 4}
```

Thêm và sửa dùng chung một cách viết. Khóa chưa có thì Python tạo mới, đã có thì ghi đè. Tiện, nhưng cũng nguy hiểm: gõ nhầm `diem["Ann"] = 8` thì bạn vừa thêm một người không tồn tại, và chẳng có thông báo nào.

## Hỏi trước khi lấy

Lấy một khóa không có thì chương trình dừng với `KeyError`. Có hai cách an toàn:

```python
diem = {"An": 8, "Chi": 4}

if "Dũng" in diem:
    print(diem["Dũng"])
else:
    print("Chưa có điểm của Dũng")

print(diem.get("Dũng"))
print(diem.get("Dũng", 0))
```

```text ket-qua
Chưa có điểm của Dũng
None
0
```

`in` kiểm tra **khóa**, không kiểm tra giá trị. `get(khóa, mặc_định)` trả về giá trị nếu có, không có thì trả giá trị mặc định bạn cho.

## Duyệt dict

```python
diem = {"An": 8, "Bình": 9, "Chi": 4}

for ten in diem:
    print(ten, end=" ")
print()

for ten, d in diem.items():
    print(f"{ten}: {d}")

print(sum(diem.values()) / len(diem))
```

```text ket-qua
An Bình Chi 
An: 8
Bình: 9
Chi: 4
7.0
```

Duyệt thẳng thì ra khóa. Cần cả hai thì dùng `.items()`, mỗi lượt cho một cặp để tách vào hai biến. Chỉ cần giá trị thì dùng `.values()`. Từ Python 3.7, dict giữ đúng thứ tự bạn thêm vào.

## Khuôn mẫu đếm tần số

Đây là bài kinh điển về dict, đề nào cũng có một biến thể: đếm từ, đếm ký tự, đếm phiếu bầu.

```python
phieu = ["trà sữa", "cà phê", "trà sữa", "nước cam", "trà sữa"]
dem = {}
for mon in phieu:
    if mon in dem:
        dem[mon] += 1
    else:
        dem[mon] = 1
print(dem)
```

```text ket-qua
{'trà sữa': 3, 'cà phê': 1, 'nước cam': 1}
```

Hãy hình dung người kiểm phiếu với tờ giấy trắng. Gặp món mới thì ghi tên và vạch một gạch. Gặp món cũ thì thêm một gạch. Bốn dòng `if – else` rút gọn được thành một: `dem[mon] = dem.get(mon, 0) + 1`.

Tìm món thắng cuộc:

```python
dem = {"trà sữa": 3, "cà phê": 1, "nước cam": 1}
thang = None
cao_nhat = 0
for mon, so_phieu in dem.items():
    if so_phieu > cao_nhat:
        cao_nhat = so_phieu
        thang = mon
print(thang, cao_nhat)
```

```text ket-qua
trà sữa 3
```

## Khuôn mẫu gom nhóm

Giá trị trong dict có thể là một list. Gom sinh viên theo quê:

```python
sinh_vien = [("An", "Huế"), ("Bình", "Hà Nội"), ("Chi", "Huế")]
nhom = {}
for ten, que in sinh_vien:
    if que not in nhom:
        nhom[que] = []
    nhom[que].append(ten)
print(nhom)
```

```text ket-qua
{'Huế': ['An', 'Chi'], 'Hà Nội': ['Bình']}
```

Gặp quê mới thì mở một list rỗng trước, rồi mới `append`. Quên bước mở list là gặp `KeyError` ngay.

## Hồ sơ nhiều thông tin: list các dict

Một dict tả một người. Một list chứa nhiều dict là cả lớp. Dữ liệu trên web và trong tệp JSON cũng có dạng này.

```python
lop = [
    {"ma": "SV01", "ten": "An", "diem": [8, 7]},
    {"ma": "SV02", "ten": "Bình", "diem": [5, 6.5]},
]

for sv in lop:
    tb = sum(sv["diem"]) / len(sv["diem"])
    print(f"{sv['ma']} {sv['ten']:<6} {tb:.2f}")
```

```text ket-qua
SV01 An     7.50
SV02 Bình   5.75
```

Đọc `sv["diem"]` từ trái sang: lấy dict `sv`, mở mục `"diem"`, được một list. Muốn điểm đầu tiên của người đầu tiên thì viết `lop[0]["diem"][0]`. Cứ từng lớp một, đừng cố hiểu cả cụm cùng lúc.

## Khóa phải là thứ không đổi được

Chuỗi, số, tuple làm khóa được. List thì không, vì list có thể bị sửa giữa chừng và Python sẽ không tìm lại được mục đó nữa. Cần khóa gồm hai phần, ví dụ ô cờ hàng 2 cột 3, hãy dùng tuple: `ban_co[(2, 3)] = "X"`.

## Lỗi hay gặp

**Khóa không tồn tại.**

```python loi
diem = {"An": 8}
print(diem["an"])
```

```text
Traceback (most recent call last):
  File "bai9.py", line 2, in <module>
    print(diem["an"])
          ~~~~^^^^^^
KeyError: 'an'
```

Khóa phân biệt hoa thường, cả khoảng trắng thừa. Dữ liệu từ `input` nên qua `.strip()` để bỏ dấu cách hai đầu.

**Dùng list làm khóa.**

```python loi
o = {}
o[[1, 2]] = "X"
```

```text
TypeError: unhashable type: 'list'
```

"Unhashable" tạm hiểu là không dùng làm khóa được. Tùy phiên bản Python, câu báo lỗi có thể dài hơn một chút. Đổi `[1, 2]` thành `(1, 2)`.

**Quên .items().**

```python loi
diem = {"An": 8, "Bình": 9}
for ten, d in diem:
    print(ten, d)
```

```text
Traceback (most recent call last):
  File "bai9.py", line 2, in <module>
    for ten, d in diem:
        ^^^^^^
ValueError: too many values to unpack (expected 2)
```

Oái oăm là lượt đầu lại chạy trót lọt: chuỗi `"An"` có đúng 2 ký tự nên tách được thành `A` và `n`. Tới `"Bình"` thì vỡ. Thấy lỗi "unpack" khi duyệt dict, hãy nghĩ ngay tới `.items()`.

**Thêm hoặc xóa mục khi đang duyệt.** Báo `RuntimeError: dictionary changed size during iteration`. Duyệt trên bản sao danh sách khóa: `for k in list(diem):`.

## Bài tập

1. Tạo dict bảng giá 3 món. Nhập tên món, in giá; không có thì in "Quán không bán món này".
2. Đếm số lần xuất hiện của mỗi chữ cái trong `"banana"`.
3. Nhập một câu, đếm số lần mỗi từ xuất hiện, không phân biệt hoa thường.
4. Cho giỏ hàng `{"bút": 3, "vở": 5}` và bảng giá `{"bút": 5000, "vở": 12000, "tẩy": 3000}`. Tính tổng tiền.
5. Viết hàm `dao_dict(d)` đổi khóa thành giá trị và ngược lại. Hai khóa có cùng giá trị thì gom khóa vào list.
6. Cho list các dict sinh viên như trong bài, viết hàm `thu_khoa(lop)` trả về tên bạn có điểm trung bình cao nhất. Lớp rỗng thì trả về `None`.

### Đáp án

**Bài 1.**

```text nhap
trà đá
```

```python
gia = {"trà sữa": 35000, "cà phê": 25000, "nước cam": 30000}
mon = input("Món: ").strip()
if mon in gia:
    print("Giá:", gia[mon])
else:
    print("Quán không bán món này")
```

```text
Món: trà đá
Quán không bán món này
```

**Bài 2.**

```python
dem = {}
for chu in "banana":
    dem[chu] = dem.get(chu, 0) + 1
print(dem)
```

```text ket-qua
{'b': 1, 'a': 3, 'n': 2}
```

**Bài 3.** Đổi chữ thường, cắt thành từ, rồi dùng khuôn đếm.

```text nhap
Học Python học mãi
```

```python
cau = input("Câu: ")
dem = {}
for tu in cau.lower().split():
    dem[tu] = dem.get(tu, 0) + 1
for tu, so_lan in dem.items():
    print(tu, so_lan)
```

```text
Câu: Học Python học mãi
học 2
python 1
mãi 1
```

**Bài 4.**

```python
gio = {"bút": 3, "vở": 5}
gia = {"bút": 5000, "vở": 12000, "tẩy": 3000}
tong = 0
for mon, so_luong in gio.items():
    tong += so_luong * gia[mon]
print(tong)
```

```text ket-qua
75000
```

**Bài 5.** Đây là khuôn gom nhóm, với "nhóm" là giá trị cũ.

```python
def dao_dict(d):
    kq = {}
    for khoa, gia_tri in d.items():
        if gia_tri not in kq:
            kq[gia_tri] = []
        kq[gia_tri].append(khoa)
    return kq

print(dao_dict({"An": 8, "Bình": 9, "Chi": 8}))
```

```text ket-qua
{8: ['An', 'Chi'], 9: ['Bình']}
```

**Bài 6.**

```python
def thu_khoa(lop):
    """Trả về tên có điểm trung bình cao nhất, None nếu lớp rỗng."""
    ten_nhat = None
    tb_nhat = -1
    for sv in lop:
        tb = sum(sv["diem"]) / len(sv["diem"])
        if tb > tb_nhat:
            tb_nhat = tb
            ten_nhat = sv["ten"]
    return ten_nhat

lop = [
    {"ten": "An", "diem": [8, 7]},
    {"ten": "Bình", "diem": [9, 6.5]},
]
assert thu_khoa(lop) == "Bình"
assert thu_khoa([]) is None
print("OK")
```

```text ket-qua
OK
```
