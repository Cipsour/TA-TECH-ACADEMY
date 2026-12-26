Tìm kiếm và sắp xếp là phần sinh viên hay học thuộc lòng rồi quên. Trong bài này bạn sẽ tự viết được tìm kiếm tuyến tính, tìm kiếm nhị phân, sắp xếp chọn, sắp xếp nổi bọt, và quan trọng hơn: chạy tay được từng bước trên giấy.

## Tìm tuyến tính: dò từ đầu đến cuối

Tìm bạn Chi trong hàng người, bạn nhìn từng mặt một. Gặp thì dừng, hết hàng mà không thấy thì kết luận không có.

```python
def tim_tuyen_tinh(ds, x):
    """Trả về chỉ số đầu tiên của x trong ds, không có thì trả -1."""
    for i in range(len(ds)):
        if ds[i] == x:
            return i
    return -1

ma_sv = [105, 102, 109, 101]
print(tim_tuyen_tinh(ma_sv, 109))
print(tim_tuyen_tinh(ma_sv, 777))
```

```text ket-qua
2
-1
```

Trả về -1 khi không thấy là quy ước hay dùng, vì -1 không trùng với vị trí nào đếm từ đầu. Cách này chạy được trên **mọi** list, sắp hay chưa sắp đều được. Tệ nhất là phải nhìn hết `n` phần tử.

Chú ý vị trí của `return -1`: ngoài vòng `for`. Nếu bạn thêm `else: return -1` ngay trong vòng lặp, hàm chỉ xem người đầu tiên rồi bỏ cuộc.

## Tìm nhị phân: mỗi lần bỏ đi một nửa

Tra từ "python" trong từ điển giấy, bạn không lật từ trang 1. Bạn mở giữa cuốn, thấy chữ M, biết P nằm nửa sau, bỏ hẳn nửa trước. Làm được thế vì từ điển **đã sắp xếp**. Đó là điều kiện bắt buộc.

```python
def tim_nhi_phan(ds, x):
    """ds phải sắp tăng dần. Trả về chỉ số của x, không có thì trả -1."""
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

so = [3, 8, 12, 17, 25, 31, 46]
print(tim_nhi_phan(so, 31))
print(tim_nhi_phan(so, 10))
```

```text ket-qua
5
-1
```

Chạy tay khi tìm 31:

| Bước | trai | phai | giua | ds[giua] | Kết luận |
| --- | --- | --- | --- | --- | --- |
| 1 | 0 | 6 | 3 | 17 | 17 < 31, bỏ nửa trái |
| 2 | 4 | 6 | 5 | 31 | tìm thấy ở vị trí 5 |

Chạy tay khi tìm 10, để thấy vòng lặp kết thúc thế nào:

| Bước | trai | phai | giua | ds[giua] | Kết luận |
| --- | --- | --- | --- | --- | --- |
| 1 | 0 | 6 | 3 | 17 | bỏ nửa phải |
| 2 | 0 | 2 | 1 | 8 | bỏ nửa trái |
| 3 | 2 | 2 | 2 | 12 | bỏ nửa phải, `phai` thành 1 |

Giờ `trai` là 2, `phai` là 1, đoạn cần tìm đã rỗng, trả về -1.

Nhanh hơn bao nhiêu? Với 1000 phần tử, dò tuyến tính tệ nhất là 1000 lần nhìn. Nhị phân chỉ khoảng 10 lần, vì 1000 chia đôi liên tiếp 10 lần là còn dưới 1. Bạn sẽ thấy sách ghi hai mức này là **O(n)** và **O(log n)**. Tạm hiểu: O(n) là dữ liệu gấp đôi thì việc gấp đôi, O(log n) là dữ liệu gấp đôi thì chỉ thêm một bước.

## Sắp xếp chọn (selection sort)

Xếp bài trên tay: tìm lá nhỏ nhất, đặt lên đầu. Tìm lá nhỏ nhất trong phần còn lại, đặt vào vị trí thứ hai. Cứ thế.

```python
def sap_xep_chon(ds):
    """Sắp ds tăng dần, sửa thẳng trên ds."""
    n = len(ds)
    for i in range(n - 1):
        vi_tri_min = i
        for j in range(i + 1, n):
            if ds[j] < ds[vi_tri_min]:
                vi_tri_min = j
        ds[i], ds[vi_tri_min] = ds[vi_tri_min], ds[i]
        print(f"Lượt {i + 1}: {ds}")

a = [29, 10, 14, 37, 13]
sap_xep_chon(a)
```

```text ket-qua
Lượt 1: [10, 29, 14, 37, 13]
Lượt 2: [10, 13, 14, 37, 29]
Lượt 3: [10, 13, 14, 37, 29]
Lượt 4: [10, 13, 14, 29, 37]
```

`i` là vị trí đang cần điền. Vòng trong đi tìm **vị trí** của số nhỏ nhất, chưa đổi chỗ gì cả. Hết vòng trong mới đổi đúng một lần. Lượt 3 không có gì thay đổi vì 14 đã đứng đúng chỗ.

Đề hay hỏi "viết trạng thái mảng sau mỗi lượt". Giữ dòng `print` như trên để tự kiểm tra bài chạy tay của mình.

## Sắp xếp nổi bọt (bubble sort)

So từng cặp đứng cạnh nhau, sai thứ tự thì đổi chỗ. Sau lượt đầu, số lớn nhất trôi về cuối, giống bọt khí nổi lên mặt nước.

```python
def sap_xep_noi_bot(ds):
    n = len(ds)
    for luot in range(n - 1):
        da_doi = False
        for j in range(n - 1 - luot):
            if ds[j] > ds[j + 1]:
                ds[j], ds[j + 1] = ds[j + 1], ds[j]
                da_doi = True
        print(f"Lượt {luot + 1}: {ds}")
        if not da_doi:
            break

a = [29, 10, 14, 37, 13]
sap_xep_noi_bot(a)
```

```text ket-qua
Lượt 1: [10, 14, 29, 13, 37]
Lượt 2: [10, 14, 13, 29, 37]
Lượt 3: [10, 13, 14, 29, 37]
Lượt 4: [10, 13, 14, 29, 37]
```

Hai chi tiết đáng tiền:

- `range(n - 1 - luot)`: phần cuối đã yên vị thì không so nữa. Trừ 1 vì ta nhìn tới `j + 1`.
- `da_doi`: đi hết một lượt mà không đổi gì thì dãy đã sắp xong, dừng sớm.

Cả hai thuật toán có hai vòng lồng nhau nên tốn khoảng n × n phép so, ghi là **O(n²)**. Dữ liệu gấp đôi thì việc gấp bốn.

## Ngoài đời thì dùng sorted

Tự viết để hiểu và để thi. Khi làm chương trình thật, bạn dùng đồ có sẵn vì nó nhanh và đã được kiểm thử kỹ.

```python
diem = [7, 9, 4]
print(sorted(diem))
print(sorted(diem, reverse=True))
print("gốc:", diem)
diem.sort()
print("sau sort:", diem)
```

```text ket-qua
[4, 7, 9]
[9, 7, 4]
gốc: [7, 9, 4]
sau sort: [4, 7, 9]
```

`sorted(ds)` trả về list mới, giữ nguyên bản gốc. `ds.sort()` sửa thẳng bản gốc và trả về `None`.

### Sắp theo tiêu chí riêng

Tham số `key` nhận một hàm. Python gọi hàm đó cho từng phần tử rồi sắp theo kết quả.

```python
lop = [("An", 7), ("Bình", 9), ("Chi", 7), ("Dũng", 9)]

def lay_diem(sv):
    return sv[1]

print(sorted(lop, key=lay_diem, reverse=True))
print(sorted(lop, key=lambda sv: (-sv[1], sv[0])))
```

```text ket-qua
[('Bình', 9), ('Dũng', 9), ('An', 7), ('Chi', 7)]
[('Bình', 9), ('Dũng', 9), ('An', 7), ('Chi', 7)]
```

`lambda sv: ...` là hàm viết gọn một dòng, không cần đặt tên: nhận `sv`, trả về phần sau dấu hai chấm. Ở dòng cuối, nó trả về một tuple nên Python so điểm trước (dấu trừ để giảm dần), bằng nhau mới so tên.

Lưu ý với tên tiếng Việt: Python so theo bảng mã nên chữ có dấu như "Đ" và "Ă" đứng sau "Z". Sắp đúng kiểu danh bạ Việt cần xử lý thêm, bài tập nhập môn thường không yêu cầu.

## Lỗi hay gặp

**Gán kết quả của sort.** `ds = ds.sort()` làm `ds` thành `None`, dòng sau sẽ báo `TypeError: 'NoneType' object is not subscriptable` hoặc tương tự. Viết `ds.sort()` hoặc `ds = sorted(ds)`.

**Nhị phân trên list chưa sắp.** Không báo lỗi, chỉ trả về -1 dù phần tử có trong list. Rất khó phát hiện, nên hãy ghi điều kiện "đã sắp" vào đặc tả.

**Nhị phân chạy mãi.** Viết `trai = giua` thay vì `trai = giua + 1`. Khi còn hai phần tử, `giua` bằng `trai` và không ai nhúc nhích nữa.

**Vượt chỉ số trong nổi bọt.**

```python loi
ds = [3, 1, 2]
for j in range(len(ds)):
    if ds[j] > ds[j + 1]:
        ds[j], ds[j + 1] = ds[j + 1], ds[j]
```

```text
Traceback (most recent call last):
  File "bai11.py", line 3, in <module>
    if ds[j] > ds[j + 1]:
               ~~^^^^^^^
IndexError: list index out of range
```

Ở lượt cuối `j` bằng 2, `ds[3]` không tồn tại. Sửa thành `range(len(ds) - 1)`.

**Sắp list lẫn chuỗi và số.** `sorted([3, "2"])` báo `TypeError: '<' not supported between instances of 'str' and 'int'`. Đổi hết về một kiểu trước.

## Bài tập

1. Chạy tay sắp xếp chọn với `[5, 1, 4, 2]`, ghi trạng thái sau mỗi lượt.
2. Chạy tay tìm nhị phân số 8 trong `[2, 5, 8, 11, 14, 20]`, ghi `trai`, `phai`, `giua` mỗi bước.
3. Viết hàm `tim_tat_ca(ds, x)` trả về list mọi chỉ số có giá trị `x`.
4. Sửa sắp xếp nổi bọt để sắp **giảm dần**, không in từng lượt, trả về list mới và giữ nguyên list gốc.
5. Sắp danh sách từ `["chuối", "ổi", "sầu riêng", "cam"]` theo độ dài tăng dần.
6. Viết hàm `chen(ds, x)`: `ds` đã sắp tăng dần, trả về list mới có thêm `x` vẫn đúng thứ tự, không dùng `sort` hay `sorted`.

### Đáp án

**Bài 1.** Lượt 1: `[1, 5, 4, 2]`. Lượt 2: `[1, 2, 4, 5]`. Lượt 3: `[1, 2, 4, 5]`.

**Bài 2.** Bước 1: `trai = 0`, `phai = 5`, `giua = 2`, `ds[2]` là 8. Tìm thấy ngay ở vị trí 2. Bạn thử thêm với số 14 sẽ thấy hai bước.

**Bài 3.**

```python
def tim_tat_ca(ds, x):
    kq = []
    for i, gia_tri in enumerate(ds):
        if gia_tri == x:
            kq.append(i)
    return kq

print(tim_tat_ca([4, 7, 4, 4], 4))
print(tim_tat_ca([4, 7], 9))
```

```text ket-qua
[0, 2, 3]
[]
```

**Bài 4.** Chép list ra trước, đổi `>` thành `<`.

```python
def sap_giam(ds):
    kq = ds.copy()
    n = len(kq)
    for luot in range(n - 1):
        for j in range(n - 1 - luot):
            if kq[j] < kq[j + 1]:
                kq[j], kq[j + 1] = kq[j + 1], kq[j]
    return kq

goc = [3, 9, 1, 5]
print(sap_giam(goc), goc)
```

```text ket-qua
[9, 5, 3, 1] [3, 9, 1, 5]
```

**Bài 5.** Đưa thẳng hàm `len` vào `key`, không có ngoặc tròn.

```python
print(sorted(["chuối", "ổi", "sầu riêng", "cam"], key=len))
```

```text ket-qua
['ổi', 'cam', 'chuối', 'sầu riêng']
```

**Bài 6.** Chép các số nhỏ hơn hoặc bằng `x`, đặt `x`, rồi chép phần còn lại.

```python
def chen(ds, x):
    i = 0
    while i < len(ds) and ds[i] <= x:
        i += 1
    return ds[:i] + [x] + ds[i:]

assert chen([1, 4, 9], 5) == [1, 4, 5, 9]
assert chen([1, 4], 0) == [0, 1, 4]
assert chen([1, 4], 7) == [1, 4, 7]
assert chen([], 3) == [3]
print("OK")
```

```text ket-qua
OK
```

Lặp lại việc "chèn đúng chỗ" cho từng phần tử chính là **sắp xếp chèn** (insertion sort).
