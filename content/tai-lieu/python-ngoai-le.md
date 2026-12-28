Người dùng gõ "hai mươi" vào ô tuổi, chương trình của bạn sập và hiện một đống chữ đỏ. Bài này chỉ cách bắt lỗi đó, nói lại cho người dùng một câu tử tế rồi chạy tiếp.

## Hai loại lỗi khác nhau

**Lỗi cú pháp** (`SyntaxError`) là viết sai quy tắc, Python không chạy dòng nào. Loại này phải sửa code, không "bắt" được.

**Ngoại lệ** (exception) là code viết đúng cú pháp, nhưng *lúc chạy* gặp tình huống không làm tiếp được: chia cho 0, đổi chữ thành số, mở tệp không tồn tại. Không ai xử lý thì chương trình dừng.

Những ngoại lệ bạn đã gặp ở các bài trước:

| Tên | Xảy ra khi |
| --- | --- |
| `ValueError` | đúng kiểu nhưng giá trị vô lý: `int("abc")` |
| `TypeError` | sai kiểu: `"5" + 5` |
| `ZeroDivisionError` | chia cho 0 |
| `IndexError` | chỉ số vượt list |
| `KeyError` | khóa không có trong dict |
| `FileNotFoundError` | mở tệp không tồn tại |

## try và except

Đi xe máy, bạn đội mũ bảo hiểm không phải vì định ngã, mà vì *có thể* ngã. Đoạn code có thể hỏng thì đặt trong `try`, cách ứng phó đặt trong `except`.

```text nhap
hai mươi
```

```python
try:
    tuoi = int(input("Tuổi: "))
    print("Năm sau bạn", tuoi + 1, "tuổi")
except ValueError:
    print("Tuổi phải là số nguyên nhé")
print("Chương trình vẫn chạy tiếp")
```

```text
Tuổi: hai mươi
Tuổi phải là số nguyên nhé
Chương trình vẫn chạy tiếp
```

Luồng chạy: Python làm từng dòng trong `try`. Dòng nào gây lỗi thì **bỏ luôn các dòng còn lại trong `try`**, nhảy xuống `except` khớp tên. Vì vậy dòng "Năm sau bạn…" không được in. Nếu không có lỗi nào, `except` bị bỏ qua.

## Hỏi lại tới khi nhập đúng

Kết hợp với `while True` ở bài [vòng lặp while](/tai-lieu/python-vong-lap-while), bạn có đoạn code dùng được cho mọi bài tập lớn. Hãy gói nó thành hàm:

```text nhap
abc
-5
20
```

```python
def nhap_so_nguyen(loi_nhac, nho_nhat, lon_nhat):
    """Hỏi tới khi nhận được số nguyên trong [nho_nhat, lon_nhat]."""
    while True:
        try:
            so = int(input(loi_nhac))
        except ValueError:
            print("Phải nhập số nguyên.")
            continue
        if nho_nhat <= so <= lon_nhat:
            return so
        print(f"Phải từ {nho_nhat} đến {lon_nhat}.")

tuoi = nhap_so_nguyen("Tuổi: ", 1, 120)
print("Đã nhận:", tuoi)
```

```text
Tuổi: abc
Phải nhập số nguyên.
Tuổi: -5
Phải từ 1 đến 120.
Tuổi: 20
Đã nhận: 20
```

Có hai loại sai và hai cách xử lý. Gõ chữ thì `int` tự ném ngoại lệ, ta bắt. Gõ -5 thì `int` thấy bình thường, ta phải tự kiểm tra bằng `if`.

## Nhiều loại lỗi

Mỗi loại một nhánh, giống `elif`:

```python
def chia_deu(tong_tien, so_nguoi_chu):
    try:
        so_nguoi = int(so_nguoi_chu)
        return tong_tien / so_nguoi
    except ValueError:
        print("Số người phải là số")
    except ZeroDivisionError:
        print("Phải có ít nhất một người")
    return None

print(chia_deu(300000, "4"))
print(chia_deu(300000, "bốn"))
print(chia_deu(300000, "0"))
```

```text ket-qua
75000.0
Số người phải là số
None
Phải có ít nhất một người
None
```

Hai loại xử lý giống nhau thì gộp: `except (ValueError, ZeroDivisionError):`. Muốn xem nội dung lỗi thì đặt tên cho nó: `except ValueError as e: print(e)`.

## else và finally

Cụm đầy đủ có bốn phần:

```python
def thu(chu):
    try:
        so = int(chu)
    except ValueError:
        print(chu, "-> lỗi")
    else:
        print(chu, "-> gấp đôi là", so * 2)
    finally:
        print("xong một lượt")

thu("7")
thu("x")
```

```text ket-qua
7 -> gấp đôi là 14
xong một lượt
x -> lỗi
xong một lượt
```

- `else`: chạy khi `try` **không** lỗi.
- `finally`: chạy trong **mọi** trường hợp, dùng để dọn dẹp như đóng tệp.

Đề thi giấy hay cho cụm này rồi hỏi in ra gì. Nhớ: lỗi thì `except` rồi `finally`, không lỗi thì `else` rồi `finally`.

## Tự báo lỗi bằng raise

Khi viết hàm cho người khác dùng, gặp đầu vào vô lý thì nên báo ngay, đừng lặng lẽ trả về một con số sai. `raise` là "ném" ngoại lệ:

```python
def diem_tb(ds_diem):
    """Trung bình các điểm. Mỗi điểm phải từ 0 đến 10."""
    for d in ds_diem:
        if d < 0 or d > 10:
            raise ValueError(f"Điểm không hợp lệ: {d}")
    return sum(ds_diem) / len(ds_diem)

try:
    print(diem_tb([8, 6]))
    print(diem_tb([8, 60]))
except ValueError as e:
    print("Lỗi:", e)
```

```text ket-qua
7.0
Lỗi: Điểm không hợp lệ: 60
```

Hàm *phát hiện* lỗi bằng `raise`, nơi gọi *quyết định* làm gì bằng `try`. Chia vai như vậy thì cùng một hàm dùng được cho cả chương trình dòng lệnh lẫn trang web.

Cần tên lỗi riêng thì tạo lớp con của `Exception` (phần này để dành tới khi bạn học [lớp và kế thừa](/tai-lieu/python-lop-ke-thua)): `class KhongDuTien(Exception): pass`. Lệnh `pass` nghĩa là "không làm gì", giữ chỗ cho thân lớp trống.

## Dùng ngoại lệ hay dùng if?

Kiểm tra trước được một cách đơn giản và chắc chắn thì dùng `if`: mẫu số khác 0, list không rỗng. Kiểm tra trước khó hoặc không đáng tin thì dùng `try`: chuỗi có đổi thành số được không, tệp có mở được không.

## Lỗi hay gặp

**except trống nuốt hết mọi lỗi.**

```python
diem = [7, 8]
try:
    print(sum(diem) / len(diemm))
except:
    print("Có lỗi gì đó")
```

```text ket-qua
Có lỗi gì đó
```

Bạn gõ nhầm `diemm`, đáng lẽ `NameError` chỉ ngay ra chỗ sai, nhưng `except:` trống đã giấu mất. Luôn ghi rõ tên lỗi bạn *dự đoán* sẽ gặp.

**Nhét cả chương trình vào try.** Khi lỗi, bạn không biết dòng nào hỏng. Chỉ đặt trong `try` đúng dòng có thể gây lỗi.

**Dùng biến chưa được gán vì try bị bỏ dở.**

```python loi
try:
    so = int("abc")
except ValueError:
    print("Không đổi được")
print(so)
```

```text
Không đổi được
Traceback (most recent call last):
  File "bai14.py", line 5, in <module>
    print(so)
          ^^
NameError: name 'so' is not defined
```

Phép gán chưa kịp xảy ra. Đặt giá trị mặc định trong `except`, hoặc đưa phần dùng `so` vào `else`.

**Thứ tự except sai.** `except Exception` đặt trên `except ValueError` thì nhánh dưới không bao giờ chạy, vì `Exception` là lớp cha nên nhận hết. Lỗi cụ thể đặt trước, lỗi chung đặt sau.

## Bài tập

1. Mỗi dòng sau gây ngoại lệ gì: `int("3.5")`, `[1, 2][5]`, `{"a": 1}["b"]`, `"a" + 1`, `10 % 0`?
2. Viết hàm `doi_so(chu)` trả về số thực, không đổi được thì trả về `None`.
3. Viết hàm `lay(ds, i, mac_dinh)` trả về `ds[i]`, vượt chỉ số thì trả `mac_dinh`. Dùng `try`.
4. Không chạy máy, đoạn sau in gì?

```python khong-chay
def f(x):
    try:
        print("A")
        y = 10 / x
        print("B")
    except ZeroDivisionError:
        print("C")
    else:
        print("D")
    finally:
        print("E")

f(5)
f(0)
```

5. Cho `["8", "7.5", "vắng", "9"]`. Tính trung bình các giá trị hợp lệ và đếm số mục bị bỏ qua.
6. Viết lại `rut(so_du, tien)`: trả về số dư mới, ném `ValueError` nếu `tien` không dương hoặc lớn hơn số dư. Kiểm thử cả trường hợp ném lỗi.

### Đáp án

**Bài 1.** `ValueError`, `IndexError`, `KeyError`, `TypeError`, `ZeroDivisionError`.

**Bài 2.**

```python
def doi_so(chu):
    try:
        return float(chu)
    except ValueError:
        return None

print(doi_so("7.5"), doi_so("bảy"))
```

```text ket-qua
7.5 None
```

**Bài 3.**

```python
def lay(ds, i, mac_dinh):
    try:
        return ds[i]
    except IndexError:
        return mac_dinh

print(lay([5, 6], 1, 0), lay([5, 6], 9, 0))
```

```text ket-qua
6 0
```

**Bài 4.** `f(5)` in A, B, D, E. `f(0)` in A, C, E. Mỗi chữ một dòng.

**Bài 5.**

```python
du_lieu = ["8", "7.5", "vắng", "9"]
hop_le = []
bo_qua = 0
for muc in du_lieu:
    try:
        hop_le.append(float(muc))
    except ValueError:
        bo_qua += 1
print(f"Trung bình {sum(hop_le) / len(hop_le):.2f}, bỏ qua {bo_qua} mục")
```

```text ket-qua
Trung bình 8.17, bỏ qua 1 mục
```

**Bài 6.** Để kiểm thử "phải ném lỗi", đặt `assert False` ngay sau lời gọi: nếu chạy tới đó nghĩa là hàm đã không ném.

```python
def rut(so_du, tien):
    if tien <= 0:
        raise ValueError("Số tiền rút phải dương")
    if tien > so_du:
        raise ValueError("Không đủ số dư")
    return so_du - tien

assert rut(100, 30) == 70
assert rut(100, 100) == 0
for sai in (0, -5, 101):
    try:
        rut(100, sai)
        assert False, f"rut(100, {sai}) phải ném lỗi"
    except ValueError:
        pass
print("OK")
```

```text ket-qua
OK
```
