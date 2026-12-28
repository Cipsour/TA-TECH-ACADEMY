Người mới học thấy chữ đỏ thì cuống, rồi sửa bừa. Người có kinh nghiệm thấy chữ đỏ thì mừng, vì máy vừa chỉ chỗ sai. Bài này tập cho bạn đọc thông báo lỗi trong 30 giây và tìm ra cả loại lỗi không có thông báo nào.

Bạn nên đọc phần đầu ngay từ tuần học thứ hai. Các phần sau dùng tới hàm và list, để lại cũng được.

## Traceback: đọc từ dưới lên

**Traceback** (dấu vết lỗi) là bản tường trình Python in ra khi chương trình dừng giữa chừng.

```python loi
def trung_binh(ds):
    return sum(ds) / len(ds)

def bao_cao(ten, ds):
    tb = trung_binh(ds)
    print(ten, tb)

bao_cao("An", [8, 7])
bao_cao("Bình", [])
```

```text
An 7.5
Traceback (most recent call last):
  File "bao_cao.py", line 9, in <module>
    bao_cao("Bình", [])
    ~~~~~~~^^^^^^^^^^^^
  File "bao_cao.py", line 5, in bao_cao
    tb = trung_binh(ds)
  File "bao_cao.py", line 2, in trung_binh
    return sum(ds) / len(ds)
           ~~~~~~~~^~~~~~~~~
ZeroDivisionError: division by zero
```

Đọc theo thứ tự này:

1. **Dòng cuối cùng**: loại lỗi và lý do. `ZeroDivisionError: division by zero`, có phép chia cho 0.
2. **Ngay trên đó**: chỗ lỗi nổ ra. Dòng 2, trong hàm `trung_binh`. Dấu `^` chỉ đúng phép chia.
3. **Đi ngược lên**: ai gọi tới đó. Dòng 5 trong `bao_cao`, rồi dòng 9 ở chương trình chính (`<module>`).

Lỗi *nổ* ở dòng 2, nhưng *nguyên nhân* nằm ở dòng 9: bạn đưa vào một list rỗng. Đây là bài học lớn nhất về traceback: chỗ nổ chưa chắc là chỗ sai.

Các ký hiệu `~` và `^` có thể hơi khác giữa những phiên bản Python. Tên lỗi và số dòng thì luôn có.

## Bảng tra nhanh

| Dòng cuối bắt đầu bằng | Nghĩ tới ngay |
| --- | --- |
| `SyntaxError` | thiếu `:`, thiếu ngoặc, thiếu nháy. Nhìn cả **dòng phía trên** |
| `IndentationError` | thụt lề lệch hoặc thiếu |
| `NameError` | gõ sai tên biến, hoặc dùng trước khi tạo |
| `TypeError` | trộn chuỗi với số, thiếu đối số, có `None` lọt vào |
| `ValueError` | `int()` nhận chuỗi không phải số nguyên |
| `IndexError` | chỉ số vượt list, thường do lệch 1 |
| `KeyError` | khóa không có trong dict |
| `AttributeError` | gõ sai tên phương thức, hoặc biến không phải kiểu bạn tưởng |
| `ModuleNotFoundError` | chưa cài thư viện, hoặc đặt tên file trùng thư viện |
| `RecursionError` | hàm đệ quy thiếu điểm dừng |

Riêng `SyntaxError`: Python báo dòng nó *bắt đầu không hiểu nổi*, có khi muộn hơn dòng bạn viết sai. Dòng 5 báo lỗi mà nhìn mãi không thấy gì thì kiểm tra dấu ngoặc ở dòng 4.

## Lỗi không có chữ đỏ

Khó hơn nhiều là **lỗi logic**: chương trình chạy trơn tru và cho kết quả sai. Ví dụ, hàm sau cần tính điểm trung bình sau khi bỏ điểm thấp nhất:

```python
def tb_bo_thap_nhat(ds):
    tong = 0
    thap = 0
    for d in ds:
        tong += d
        if d < thap:
            thap = d
    return (tong - thap) / (len(ds) - 1)

print(tb_bo_thap_nhat([6, 8, 10]))
```

```text ket-qua
12.0
```

Trung bình 12 trên thang 10, rõ ràng có vấn đề. Nhìn ra "rõ ràng có vấn đề" cũng là một kỹ năng: trước khi chạy, bạn hãy tự nhẩm kết quả đúng. Ở đây phải là (8 + 10) / 2 = 9.

### Bước 1: in ra để nhìn

Đặt `print` vào giữa để xem biến thật sự mang giá trị gì. Viết `{ten=}` trong f-string, Python in cả tên lẫn giá trị:

```python
ds = [6, 8, 10]
tong = 0
thap = 0
for d in ds:
    tong += d
    if d < thap:
        thap = d
    print(f"{d=} {tong=} {thap=}")
```

```text ket-qua
d=6 tong=6 thap=0
d=8 tong=14 thap=0
d=10 tong=24 thap=0
```

`thap` đứng yên ở 0. Không điểm nào nhỏ hơn 0, nên điều kiện không bao giờ đúng.

### Bước 2: đặt giả thuyết, sửa đúng một chỗ

Giả thuyết: giá trị ban đầu của `thap` sai. Sửa một dòng: `thap = ds[0]`. Chạy lại, ra 9.0. Đúng thì dừng. Sai thì **trả lại như cũ** rồi thử giả thuyết khác. Sửa ba chỗ một lúc thì bạn không bao giờ biết chỗ nào có tác dụng, và thường đẻ thêm lỗi.

### Bước 3: giữ lại bằng chứng

Biến ca lỗi vừa rồi thành một `assert`, để sau này sửa code không vô tình làm nó hỏng lại:

```python
def tb_bo_thap_nhat(ds):
    """Trung bình sau khi bỏ một điểm thấp nhất. Yêu cầu len(ds) >= 2."""
    tong = 0
    thap = ds[0]
    for d in ds:
        tong += d
        if d < thap:
            thap = d
    return (tong - thap) / (len(ds) - 1)

assert tb_bo_thap_nhat([6, 8, 10]) == 9
assert tb_bo_thap_nhat([10, 8, 6]) == 9
print("OK")
```

```text ket-qua
OK
```

## Dùng trình gỡ lỗi của VS Code

`print` đủ cho phần lớn bài tập. Khi code dài, **trình gỡ lỗi** (debugger) cho bạn dừng chương trình giữa chừng và xem mọi biến:

1. Bấm vào lề trái, cạnh số dòng. Một chấm đỏ hiện ra, gọi là **điểm dừng** (breakpoint).
2. Bấm **F5**, chọn **Python File** nếu được hỏi.
3. Chương trình dừng ở chấm đỏ. Khung bên trái hiện giá trị các biến.
4. **F10** chạy một dòng. **F11** chui vào trong hàm. **F5** chạy tiếp tới điểm dừng sau.

Đây chính là "chạy tay" nhưng máy kẻ bảng giúp. Muốn hiểu vòng lặp lồng nhau hoặc đệ quy, hãy cho chạy bằng F10 và F11 một lần.

## Khi bí thật sự

- **Thu nhỏ lại.** Chép ra file mới, xóa dần những gì không liên quan tới khi còn 5–10 dòng vẫn lỗi. Thường tới đây bạn tự thấy luôn.
- **Đọc to từng dòng** cho một người, hoặc một món đồ trên bàn. Bắt buộc phải giải thích thì bạn mới nhận ra mình đã giả định sai chỗ nào.
- **Hỏi cho đúng.** Khi nhắn thầy hay bạn, gửi đủ ba thứ: đoạn code dạng chữ (đừng chụp ảnh mờ), nguyên văn thông báo lỗi, và "mình nhập A, mong ra B, thực tế ra C".

## Lỗi hay gặp khi đi gỡ lỗi

**Đặt tên file trùng thư viện.** Bạn lưu file là `random.py` rồi viết `import random`. Python nạp chính file của bạn, và báo lỗi dạng:

```text
AttributeError: module 'random' has no attribute 'randint'
```

Đổi tên file thành `doan_so.py` là hết. Tránh các tên `math.py`, `json.py`, `test.py`.

**Sửa một file, chạy file khác.** Thêm `print("đây nè")` ở đầu file. Không thấy hiện ra thì bạn đang chạy nhầm file hoặc chưa lưu.

**Chữa triệu chứng.** Gặp `IndexError` thì thêm `try – except` cho hết chữ đỏ. Lỗi vẫn còn nguyên, chỉ là bạn không nhìn thấy nữa. Phải trả lời được "vì sao chỉ số lại vượt?" trước khi sửa. Cách dùng `try` cho đúng nằm ở bài [ngoại lệ](/tai-lieu/python-ngoai-le).

**Để quên print gỡ lỗi khi nộp bài.** Hệ thống chấm tự động so từng dòng kết quả, thừa một dòng là sai. Dọn sạch trước khi nộp.

## Bài tập

1. Chỉ nhìn dòng cuối `TypeError: can only concatenate str (not "float") to str`, đoán đoạn code đã làm gì.
2. Đoạn này báo `SyntaxError`. Thiếu gì, ở dòng nào?

```python loi
tong = (5 + 3
print(tong)
```

3. Hàm sau cần đếm số nguyên âm nhưng `dem("banana")` ra 1. In `{=}` để tìm nguyên nhân rồi sửa.

```python khong-chay
def dem(s):
    kq = 0
    for c in s:
        if c in "aeiou":
            kq = +1
    return kq
```

4. Hàm sau cần trả về số lớn nhất nhưng sai với list toàn số âm. Viết `assert` làm lộ lỗi rồi sửa.

```python khong-chay
def lon_nhat(ds):
    kq = 0
    for x in ds:
        if x > kq:
            kq = x
    return kq
```

5. Hàm sau cần trả về `True` nếu mọi số trong list đều chẵn. Có hai chỗ sai về logic. Tìm và sửa.

```python khong-chay
def deu_chan(ds):
    for x in ds:
        if x % 2 == 1:
            return False
        else:
            return True
```

### Đáp án

**Bài 1.** Dùng `+` nối một chuỗi với số thực, ví dụ `"Điểm: " + 8.5`. Sửa bằng f-string hoặc dấu phẩy trong `print`.

**Bài 2.** Lỗi ở dòng 1, thiếu ngoặc đóng. Python 3.10 trở lên báo thẳng `'(' was never closed` ở dòng 1. Nếu máy trường dùng bản cũ hơn, lỗi hay bị báo lạc xuống dòng 2.

**Bài 3.** `kq` luôn bằng 1 vì `kq = +1` là gán số dương 1, không phải cộng thêm. Phải viết `+=`.

```python
def dem(s):
    kq = 0
    for c in s:
        if c in "aeiou":
            kq += 1
    return kq

assert dem("banana") == 3
print("OK")
```

```text ket-qua
OK
```

**Bài 4.** `assert lon_nhat([-5, -2]) == -2` làm lộ lỗi, vì hàm trả về 0. Lấy phần tử đầu làm mốc.

```python
def lon_nhat(ds):
    kq = ds[0]
    for x in ds:
        if x > kq:
            kq = x
    return kq

assert lon_nhat([-5, -2]) == -2
assert lon_nhat([3, 9, 1]) == 9
print("OK")
```

```text ket-qua
OK
```

**Bài 5.** Nhánh `else: return True` khiến hàm kết luận ngay sau số đầu tiên. Và với list rỗng, vòng lặp không chạy nên hàm trả về `None`. Đưa `return True` ra sau vòng lặp thì chữa được cả hai.

```python
def deu_chan(ds):
    for x in ds:
        if x % 2 == 1:
            return False
    return True

assert deu_chan([2, 4]) == True
assert deu_chan([2, 3]) == False
assert deu_chan([]) == True
print("OK")
```

```text ket-qua
OK
```
