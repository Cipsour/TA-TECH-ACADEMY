Hai chuyện trong một bài: dùng set để loại trùng và so sánh hai danh sách thật nhanh, và hiểu từ "iterable" mà thông báo lỗi cứ nhắc tới hoài. Phần sau nghe hàn lâm, nhưng nó giải thích vì sao bạn `for` được trên chuỗi, list, dict mà không `for` được trên số 5.

## Set: cái túi không chứa hai thứ giống nhau

Bạn điểm danh bằng cách cho sinh viên ký tên, có bạn ký hai lần. Cần biết có bao nhiêu *người*, không phải bao nhiêu *chữ ký*. **Set** (tập hợp) tự bỏ phần tử trùng.

```python
chu_ky = ["An", "Bình", "An", "Chi", "Bình"]
nguoi = set(chu_ky)
print("Chữ ký:", len(chu_ky))
print("Số người:", len(nguoi))
print("Chi có mặt?", "Chi" in nguoi)
```

```text ket-qua
Chữ ký: 5
Số người: 3
Chi có mặt? True
```

Set viết bằng ngoặc nhọn như dict nhưng không có dấu hai chấm: `{1, 2, 3}`. Set rỗng phải viết `set()`, vì `{}` đã dành cho dict rỗng.

Có hai điều set **không** làm:

- Không giữ thứ tự. In một set các chuỗi ra, thứ tự có thể khác nhau giữa các lần chạy.
- Không có chỉ số. `nguoi[0]` sẽ báo lỗi.

Vì vậy khi cần in cho đẹp, hãy `sorted(...)` để nhận về một list đã sắp:

```python
nguoi = {"Chi", "An", "Bình"}
print(sorted(nguoi))
```

```text ket-qua
['An', 'Bình', 'Chi']
```

### Thêm và xóa

```python
the = {1, 2}
the.add(3)
the.add(2)
the.discard(1)
the.discard(100)
print(sorted(the))
```

```text ket-qua
[2, 3]
```

`add(2)` lần nữa không báo lỗi, chỉ là không có gì thay đổi. `discard` xóa nếu có, không có thì thôi. Còn `remove` thì báo `KeyError` nếu không tìm thấy.

## Bốn phép toán trên tập hợp

Vẽ hai vòng tròn giao nhau như hồi lớp 10. Danh sách A học Python, danh sách B học tiếng Anh:

```python
python = {"An", "Bình", "Chi"}
anh = {"Chi", "Dũng", "Bình"}

print("Học cả hai:", sorted(python & anh))
print("Học ít nhất một:", sorted(python | anh))
print("Chỉ học Python:", sorted(python - anh))
print("Học đúng một môn:", sorted(python ^ anh))
```

```text ket-qua
Học cả hai: ['Bình', 'Chi']
Học ít nhất một: ['An', 'Bình', 'Chi', 'Dũng']
Chỉ học Python: ['An']
Học đúng một môn: ['An', 'Dũng']
```

| Ký hiệu | Tên | Đọc là |
| --- | --- | --- |
| `&` | giao | có ở cả hai |
| `\|` | hợp | có ở ít nhất một bên |
| `-` | hiệu | có bên trái, không có bên phải |
| `^` | hiệu đối xứng | có ở đúng một bên |

Bài toán "ai chưa nộp bài" giải gọn trong một phép trừ: `ca_lop - da_nop`. Làm bằng list thì phải hai vòng lặp.

Hỏi tập này có nằm trọn trong tập kia không, dùng `<=`: `{1, 2} <= {1, 2, 3}` cho `True`.

### Khi nào chọn set?

Khi bạn hỏi "có trong đó không?" rất nhiều lần trên dữ liệu lớn. Với list, Python phải dò từng phần tử từ đầu. Với set, nó tính ra chỗ cần tìm rồi tới thẳng nơi, giống tra mục lục thay vì lật từng trang. Dữ liệu vài chục phần tử thì bạn không cảm thấy khác biệt.

## Iterable là gì?

**Iterable** là bất cứ thứ gì đứng được sau chữ `in` của vòng `for`, nghĩa là lấy ra được từng phần tử một. Bạn đã dùng năm loại rồi:

```python
for x in "abc":
    print(x, end=" ")
for x in [1, 2]:
    print(x, end=" ")
for x in (3, 4):
    print(x, end=" ")
for x in {"k": 1, "m": 2}:
    print(x, end=" ")
for x in range(5, 7):
    print(x, end=" ")
print()
```

```text ket-qua
a b c 1 2 3 4 k m 5 6 
```

Biết khái niệm này để làm gì? Vì rất nhiều hàm nhận **bất kỳ iterable nào**, không riêng list:

```python
print(list("abc"))
print(sum(range(1, 101)))
print(max("python"))
print(sorted({3, 1, 2}))
print(tuple(range(3)))
```

```text ket-qua
['a', 'b', 'c']
5050
y
[1, 2, 3]
(0, 1, 2)
```

`max("python")` cho `y` vì chữ cái được so theo thứ tự trong bảng mã, `y` đứng sau cùng.

Khi học lên chút nữa, bạn sẽ gặp từ **sequence** (dãy): iterable có thứ tự và có chỉ số, gồm chuỗi, list, tuple, `range`. Set là iterable nhưng không phải sequence. Đó là lý do `for` chạy được trên set mà `[0]` thì không.

## Ba trợ thủ khi duyệt

### zip: đi song song hai dãy

```python
ten = ["An", "Bình", "Chi"]
diem = [8, 6.5, 9]
for t, d in zip(ten, diem):
    print(f"{t} được {d}")
```

```text ket-qua
An được 8
Bình được 6.5
Chi được 9
```

`zip` nghĩa đen là khóa kéo: ghép răng thứ nhất với răng thứ nhất. Hai dãy lệch độ dài thì nó dừng ở dãy ngắn hơn.

### enumerate: kèm số thứ tự

Đã gặp ở bài [list](/tai-lieu/python-list-tuple): `for i, x in enumerate(ds, start=1)`.

### any và all

`any` đúng khi có ít nhất một phần tử đúng. `all` đúng khi mọi phần tử đều đúng.

```python
diem = [8, 6.5, 3]
print(any(d < 4 for d in diem))
print(all(d >= 5 for d in diem))
```

```text ket-qua
True
False
```

Đọc dòng đầu: "có điểm nào dưới 4 không?". Đọc dòng sau: "tất cả từ 5 trở lên chứ?".

## Cạm bẫy: iterable chỉ dùng được một lần

`zip`, `enumerate`, `map` trả về thứ chỉ duyệt được **một lượt**, như vé xem phim xé rồi là hết.

```python
cap = zip([1, 2], ["a", "b"])
print(list(cap))
print(list(cap))
```

```text ket-qua
[(1, 'a'), (2, 'b')]
[]
```

Cần dùng lại thì đổi sang list ngay từ đầu: `cap = list(zip(...))`.

## Lỗi hay gặp

**Lấy phần tử theo chỉ số từ set.**

```python loi
s = {10, 20}
print(s[0])
```

```text
Traceback (most recent call last):
  File "bai10.py", line 2, in <module>
    print(s[0])
          ~^^^
TypeError: 'set' object is not subscriptable
```

"Not subscriptable" nghĩa là không dùng ngoặc vuông được. Đổi sang list trước, hoặc `sorted(s)[0]` nếu cần phần tử nhỏ nhất.

**Tưởng `{}` là set rỗng.**

```python loi
da_gap = {}
da_gap.add("An")
```

```text
Traceback (most recent call last):
  File "bai10.py", line 2, in <module>
    da_gap.add("An")
    ^^^^^^^^^^
AttributeError: 'dict' object has no attribute 'add'
```

Thông báo nói rõ: thứ bạn có là dict. Viết `da_gap = set()`.

**Biến chuỗi thành set ký tự.** `set("An")` cho `{"A", "n"}` chứ không phải `{"An"}`, vì chuỗi cũng là iterable. Muốn một phần tử thì viết `{"An"}`.

**Cho list vào set.** Báo lỗi `unhashable type: 'list'`, cùng lý do với khóa của [dict](/tai-lieu/python-dictionary). Dùng tuple thay thế.

## Bài tập

1. Nhập một dòng gồm nhiều số, cho biết có bao nhiêu số khác nhau.
2. Cho `ca_lop` gồm An, Bình, Chi, Dũng và `da_nop` gồm Bình, Dũng. In danh sách chưa nộp theo thứ tự ABC.
3. Viết hàm `co_trung(ds)` trả về `True` nếu list có phần tử lặp. Thân hàm chỉ một dòng.
4. Hai danh sách `mon = ["Toán", "Lý", "Tin"]`, `diem = [7, 5.5, 9]`. Tạo dict tên môn và điểm bằng `zip`.
5. Viết hàm `la_pangram(cau)` kiểm tra câu tiếng Anh có đủ 26 chữ cái không.
6. Viết hàm `phan_tu_lap_dau(ds)` trả về phần tử đầu tiên bị lặp lại khi đọc từ trái sang, không có thì trả `None`. Với `[4, 7, 2, 7, 4]` kết quả là 7.

### Đáp án

**Bài 1.**

```text nhap
3 5 3 8 5
```

```python
so = [int(x) for x in input("Các số: ").split()]
print("Số giá trị khác nhau:", len(set(so)))
```

```text
Các số: 3 5 3 8 5
Số giá trị khác nhau: 3
```

**Bài 2.**

```python
ca_lop = {"An", "Bình", "Chi", "Dũng"}
da_nop = {"Bình", "Dũng"}
print(sorted(ca_lop - da_nop))
```

```text ket-qua
['An', 'Chi']
```

**Bài 3.** Nếu bỏ trùng mà số lượng giảm thì có phần tử lặp.

```python
def co_trung(ds):
    return len(set(ds)) < len(ds)

assert co_trung([1, 2, 1]) == True
assert co_trung([1, 2, 3]) == False
assert co_trung([]) == False
print("OK")
```

```text ket-qua
OK
```

**Bài 4.** `dict` nhận một dãy các cặp.

```python
mon = ["Toán", "Lý", "Tin"]
diem = [7, 5.5, 9]
print(dict(zip(mon, diem)))
```

```text ket-qua
{'Toán': 7, 'Lý': 5.5, 'Tin': 9}
```

**Bài 5.** Bảng chữ cái phải nằm trọn trong tập ký tự của câu.

```python
def la_pangram(cau):
    bang_chu = set("abcdefghijklmnopqrstuvwxyz")
    return bang_chu <= set(cau.lower())

print(la_pangram("The quick brown fox jumps over the lazy dog"))
print(la_pangram("Hello Python"))
```

```text ket-qua
True
False
```

**Bài 6.** Dùng set làm sổ ghi những gì đã gặp.

```python
def phan_tu_lap_dau(ds):
    da_gap = set()
    for x in ds:
        if x in da_gap:
            return x
        da_gap.add(x)
    return None

assert phan_tu_lap_dau([4, 7, 2, 7, 4]) == 7
assert phan_tu_lap_dau([1, 2]) is None
print("OK")
```

```text ket-qua
OK
```
