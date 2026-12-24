Sau bài này bạn gói được một đoạn code thành hàm có tên, viết được đặc tả nói rõ hàm nhận gì trả gì, và tự kiểm tra hàm đúng hay sai bằng vài dòng `assert` thay vì ngồi nhìn màn hình rồi đoán.

## Hàm: đặt tên cho một việc

Quán cà phê có máy pha. Bạn bỏ hạt vào, bấm nút, nhận ly cà phê. Bạn không cần biết bên trong máy làm gì. **Hàm** (function) cũng thế: đưa đầu vào, nhận đầu ra, dùng lại bao nhiêu lần cũng được. Bạn đã dùng hàm người khác viết sẵn rồi: `print`, `input`, `int`, `round`. Giờ tự viết:

```python
def diem_trung_binh(giua_ky, cuoi_ky):
    ket_qua = giua_ky * 0.4 + cuoi_ky * 0.6
    return ket_qua

an = diem_trung_binh(7, 8)
binh = diem_trung_binh(5, 6.5)
print(f"An: {an:.1f}")
print(f"Bình: {binh:.1f}")
```

```text ket-qua
An: 7.6
Bình: 5.9
```

- `def` báo rằng đây là định nghĩa hàm. Sau nó là tên, ngoặc tròn, dấu hai chấm.
- `giua_ky`, `cuoi_ky` là **tham số** (parameter): chỗ trống chờ điền.
- `7`, `8` là **đối số** (argument): giá trị thật điền vào khi gọi.
- `return` trả kết quả về nơi gọi và **kết thúc hàm ngay lập tức**.

Dòng `def` chỉ dạy Python cách làm. Phải *gọi* hàm (`diem_trung_binh(7, 8)`) thì code bên trong mới chạy.

## return khác print

Đây là chỗ mất gốc nhiều nhất về hàm. `print` đưa chữ lên màn hình cho *người* xem. `return` đưa giá trị lại cho *chương trình* dùng tiếp.

```python
def cong_in(a, b):
    print(a + b)

def cong_tra(a, b):
    return a + b

x = cong_in(2, 3)
y = cong_tra(2, 3)
print("x =", x)
print("y =", y)
```

```text ket-qua
5
x = None
y = 5
```

`cong_in` có in ra 5, nhưng không trả về gì, nên `x` nhận `None`, giá trị đặc biệt nghĩa là "không có gì". Khi đề viết "viết hàm **trả về**…", hãy dùng `return`. Dùng `print` ở đó là sai đề, dù màn hình nhìn vẫn đúng.

## Biến trong hàm sống ở trong hàm

```python
def tinh_thue(tien):
    thue = tien * 0.1
    return thue

thue = 999
print(tinh_thue(200))
print(thue)
```

```text ket-qua
20.0
999
```

Có hai biến tên `thue` nhưng chúng không liên quan. Biến tạo trong hàm là **biến cục bộ** (local): sinh ra khi gọi, biến mất khi hàm xong. Vì vậy muốn mang kết quả ra ngoài thì phải `return`. Muốn đưa dữ liệu vào thì truyền qua tham số, đừng để hàm tự với tay lấy biến bên ngoài.

## Tham số mặc định và gọi theo tên

```python
def tien_nuoc(so_ly, gia=25000, giam=0):
    return so_ly * gia * (1 - giam)

print(tien_nuoc(2))
print(tien_nuoc(2, 30000))
print(tien_nuoc(2, giam=0.1))
```

```text ket-qua
50000
60000
45000.0
```

`gia=25000` là **giá trị mặc định**: không truyền thì lấy 25000. Dòng cuối chỉ đích danh tham số `giam` và bỏ qua `gia`. Tham số có mặc định phải đứng sau tham số không có.

## Đặc tả: hợp đồng của hàm

**Đặc tả** (specification) trả lời ba câu hỏi: hàm nhận gì, trả gì, và đầu vào phải thỏa điều kiện nào. Trong Python, bạn viết nó trong **docstring**, chuỗi nằm giữa hai cụm ba dấu nháy ngay dưới dòng `def`.

```python
def xep_loai(diem: float) -> str:
    """Xếp loại theo điểm hệ 10.

    Đầu vào: diem là số thực, 0 <= diem <= 10.
    Trả về: "Giỏi" nếu diem >= 8, "Khá" nếu diem >= 6.5,
            "Trung bình" nếu diem >= 5, còn lại là "Yếu".
    """
    if diem >= 8:
        return "Giỏi"
    if diem >= 6.5:
        return "Khá"
    if diem >= 5:
        return "Trung bình"
    return "Yếu"

print(xep_loai(6.5))
```

```text ket-qua
Khá
```

`diem: float` và `-> str` là **gợi ý kiểu** (type hint): nhận số thực, trả chuỗi. Python không tự kiểm tra, đó là lời nhắn cho người đọc và cho VS Code.

Ở đây không cần `elif` vì `return` đã kết thúc hàm. Xuống được tới dòng dưới nghĩa là các điều kiện trên đều sai.

Mẹo làm bài thi: **viết đặc tả trước, viết code sau**. Khi bạn đã ghi rõ "trả về chuỗi" thì khó mà viết nhầm thành `print`.

## Kiểm thử bằng assert

`assert` là câu khẳng định. Đúng thì im lặng đi tiếp, sai thì dừng chương trình ngay. Mỗi dòng `assert` là một **ca kiểm thử** (test case).

```python
def la_nam_nhuan(nam: int) -> bool:
    """Trả về True nếu nam là năm nhuận."""
    return (nam % 4 == 0 and nam % 100 != 0) or nam % 400 == 0

assert la_nam_nhuan(2024) == True
assert la_nam_nhuan(2026) == False
assert la_nam_nhuan(1900) == False
assert la_nam_nhuan(2000) == True
print("Tất cả ca kiểm thử đều qua")
```

```text ket-qua
Tất cả ca kiểm thử đều qua
```

Chọn ca kiểm thử không phải chọn bừa. Với mỗi hàm, hãy có đủ ba loại:

- **Thông thường**: dữ liệu hay gặp (2024, 2026).
- **Biên**: ngay tại ranh giới đổi kết quả (với `xep_loai` là 5, 6.5, 8, và cả 4.9).
- **Đặc biệt**: số 0, chuỗi rỗng, trường hợp luật có ngoại lệ (1900, 2000).

Xem kiểm thử bắt lỗi thế nào. Hàm dưới viết nhầm `>` thay cho `>=`:

```python loi
def dau(diem):
    return diem > 5

assert dau(8) == True
assert dau(3) == False
assert dau(5) == True, "5 điểm phải đậu"
```

```text
Traceback (most recent call last):
  File "bai7.py", line 6, in <module>
    assert dau(5) == True, "5 điểm phải đậu"
           ^^^^^^^^^^^^^^
AssertionError: 5 điểm phải đậu
```

Hai ca đầu qua hết. Chỉ ca biên mới lòi ra lỗi. Phần chữ sau dấu phẩy là lời nhắn hiện lên khi sai.

Với kết quả số thực, đừng so bằng `==` vì sai số làm tròn. Dùng `assert abs(ket_qua - 7.6) < 0.001`, trong đó `abs` là giá trị tuyệt đối.

## Chia bài toán thành nhiều hàm

Đề dài thì tách mỗi việc một hàm, tên bắt đầu bằng động từ. Ví dụ đếm số nguyên tố tới `n`: một hàm trả lời "số này có nguyên tố không?", hàm kia chỉ lo đếm.

```python
def la_nguyen_to(n):
    if n < 2:
        return False
    for uoc in range(2, n):
        if n % uoc == 0:
            return False
    return True

def dem_nguyen_to(gioi_han):
    dem = 0
    for so in range(2, gioi_han + 1):
        if la_nguyen_to(so):
            dem += 1
    return dem

print(dem_nguyen_to(20))
```

```text ket-qua
8
```

Hàm thứ hai đọc lên gần như tiếng Việt. Và khi kết quả sai, bạn kiểm thử riêng từng hàm nên biết ngay lỗi nằm ở đâu.

## Lỗi hay gặp

**Truyền thiếu đối số.**

```python loi
def dien_tich(dai, rong):
    return dai * rong

print(dien_tich(5))
```

```text
Traceback (most recent call last):
  File "bai7.py", line 4, in <module>
    print(dien_tich(5))
          ~~~~~~~~~^^^
TypeError: dien_tich() missing 1 required positional argument: 'rong'
```

**Lấy kết quả của hàm chỉ có print.** Biểu hiện là lỗi có chữ `NoneType`:

```text
TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'
```

Thấy `NoneType` thì việc đầu tiên là tìm xem hàm nào quên `return`.

**Return đặt trong vòng lặp quá sớm.** Hàm chỉ xét phần tử đầu rồi thoát. Trong `la_nguyen_to`, dòng `return True` phải nằm **sau** vòng `for`, không phải trong đó.

**Gọi hàm trước khi định nghĩa.** Python đọc từ trên xuống nên báo `NameError`. Đặt các `def` lên đầu file, phần chạy để cuối file.

**Quên ngoặc khi gọi.** `print(chao)` in ra thứ kỳ lạ kiểu `<function chao at 0x7f...>`. Phải viết `chao()`.

## Bài tập

1. Viết hàm `doi_do_f(c)` đổi độ C sang độ F theo công thức F = C × 1.8 + 32. Kiểm thử với 0, 100, -40.
2. Viết hàm `lon_nhat(a, b, c)` trả về số lớn nhất, không dùng `max`. Viết ít nhất 4 `assert`.
3. Viết hàm `tong_uoc(n)` trả về tổng các ước dương của `n` nhỏ hơn chính nó. Ví dụ 6 cho 6.
4. Dùng bài 3, viết `la_hoan_hao(n)`, rồi in các số hoàn hảo từ 2 đến 500. Số hoàn hảo bằng tổng các ước nhỏ hơn nó.
5. Viết đặc tả và hàm `tien_taxi(km)`: 1 km đầu 14000 đồng, từ km thứ 2 đến hết km 20 giá 12000 mỗi km, từ sau km 20 giá 10000 mỗi km. `km` là số nguyên dương.
6. Hàm `dem_chan(n)` dưới đây phải trả về số lượng số chẵn từ 1 tới `n`, nhưng luôn cho kết quả sai. Viết một `assert` làm lộ lỗi rồi sửa.

```python khong-chay
def dem_chan(n):
    dem = 0
    for i in range(1, n):
        if i % 2 == 0:
            dem += 1
            return dem
```

### Đáp án

**Bài 1.**

```python
def doi_do_f(c):
    """Đổi độ C (số thực) sang độ F (số thực)."""
    return c * 1.8 + 32

assert abs(doi_do_f(0) - 32) < 0.001
assert abs(doi_do_f(100) - 212) < 0.001
assert abs(doi_do_f(-40) - (-40)) < 0.001
print("OK")
```

```text ket-qua
OK
```

**Bài 2.** Bốn ca: số lớn nhất ở ba vị trí khác nhau, và trường hợp bằng nhau.

```python
def lon_nhat(a, b, c):
    """Trả về số lớn nhất trong ba số."""
    kq = a
    if b > kq:
        kq = b
    if c > kq:
        kq = c
    return kq

assert lon_nhat(9, 2, 3) == 9
assert lon_nhat(1, 9, 3) == 9
assert lon_nhat(1, 2, 9) == 9
assert lon_nhat(-5, -5, -5) == -5
print("OK")
```

```text ket-qua
OK
```

**Bài 3 và 4.**

```python
def tong_uoc(n):
    """Tổng các ước dương của n, không kể n. Yêu cầu n >= 1."""
    tong = 0
    for i in range(1, n):
        if n % i == 0:
            tong += i
    return tong

def la_hoan_hao(n):
    """Trả về True nếu n là số hoàn hảo. Yêu cầu n >= 1."""
    return tong_uoc(n) == n

assert tong_uoc(6) == 6
assert tong_uoc(7) == 1
for n in range(2, 501):
    if la_hoan_hao(n):
        print(n)
```

```text ket-qua
6
28
496
```

**Bài 5.** Ca biên là 1, 2, 20 và 21.

```python
def tien_taxi(km: int) -> int:
    """Tiền taxi theo đồng. Yêu cầu km là số nguyên, km >= 1."""
    if km <= 1:
        return 14000
    if km <= 20:
        return 14000 + (km - 1) * 12000
    return 14000 + 19 * 12000 + (km - 20) * 10000

assert tien_taxi(1) == 14000
assert tien_taxi(2) == 26000
assert tien_taxi(20) == 242000
assert tien_taxi(21) == 252000
print("OK")
```

```text ket-qua
OK
```

**Bài 6.** `assert dem_chan(10) == 5` làm lộ lỗi: hàm trả về 1. Có hai chỗ sai: `return` nằm trong vòng lặp nên thoát ngay khi gặp số chẵn đầu tiên, và `range(1, n)` bỏ sót chính `n`.

```python
def dem_chan(n):
    dem = 0
    for i in range(1, n + 1):
        if i % 2 == 0:
            dem += 1
    return dem

assert dem_chan(10) == 5
assert dem_chan(1) == 0
print("OK")
```

```text ket-qua
OK
```
