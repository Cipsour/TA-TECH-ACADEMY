Học xong bài này bạn biết đặt tên cho dữ liệu, biết bốn kiểu dữ liệu cơ bản và giải thích được vì sao `"5" + "5"` ra `55` chứ không phải `10`.

## Biến là cái nhãn dán lên một giá trị

Bạn đi siêu thị, mỗi hộp hàng có dán nhãn giá. Khi cần, bạn đọc nhãn. **Biến** (variable) cũng vậy: một cái tên dán lên một giá trị để lát nữa gọi lại.

```python
gia_ly = 35000
so_ly = 3
tong = gia_ly * so_ly
print("Tổng tiền:", tong)
```

```text ket-qua
Tổng tiền: 105000
```

Dấu `=` ở đây **không** đọc là "bằng" như trong toán. Hãy đọc là "gán": tính vế phải trước, rồi dán tên bên trái lên kết quả. Vì thế dòng sau vô lý trong toán nhưng hoàn toàn bình thường trong Python:

```python
diem = 7
diem = diem + 1
print(diem)
```

```text ket-qua
8
```

Python nhìn vế phải trước: `diem` đang là 7, cộng 1 thành 8. Sau đó dán nhãn `diem` sang số 8. Số 7 cũ không còn ai gọi tên nữa.

### Bẫy đề thi: biến không tự cập nhật

```python
gia = 10000
tong = gia * 2
gia = 50000
print(tong)
```

```text ket-qua
20000
```

Nhiều bạn trả lời 100000. Nhưng `tong` đã được tính xong ở dòng 2, lúc đó `gia` là 10000. Dòng 3 đổi `gia` không làm `tong` tính lại. Python chạy từng dòng từ trên xuống, không phải bảng tính Excel.

Muốn chắc tay với dạng câu hỏi này, hãy kẻ bảng trên giấy, mỗi dòng code một hàng:

| Sau dòng | gia | tong |
| --- | --- | --- |
| 1 | 10000 | |
| 2 | 10000 | 20000 |
| 3 | 50000 | 20000 |

Thầy gọi đây là **chạy tay**. Bạn sẽ dùng nó suốt cả môn, nhất là khi thi giấy.

## Đặt tên biến

Quy tắc bắt buộc: tên chỉ gồm chữ, số và dấu gạch dưới `_`; không bắt đầu bằng số; không có dấu cách; không trùng từ khóa của Python như `if`, `for`, `class`.

Thói quen tốt: viết thường, các từ nối bằng `_`, và tên nói lên ý nghĩa. `diem_toan` hay hơn `d`, càng hay hơn `x1`. Python cho phép tên có dấu tiếng Việt, nhưng bạn nên viết không dấu để đỡ gõ nhầm.

## Bốn kiểu dữ liệu cơ bản

Mỗi giá trị trong Python thuộc một **kiểu** (type). Kiểu quyết định bạn làm được gì với giá trị đó.

| Kiểu | Nghĩa | Ví dụ | Dùng cho |
| --- | --- | --- | --- |
| `int` | số nguyên | `42`, `-3` | số lượng, tuổi |
| `float` | số thực | `8.5`, `2.0` | điểm, cân nặng |
| `str` | chuỗi ký tự (string) | `"An"`, `"0912"` | tên, mã, số điện thoại |
| `bool` | đúng/sai | `True`, `False` | trạng thái đậu/trượt |

Hỏi kiểu của một giá trị bằng `type`:

```python
tuoi = 18
diem = 8.5
ten = "Minh"
da_nop_bai = True
print(type(tuoi))
print(type(diem))
print(type(ten))
print(type(da_nop_bai))
```

```text ket-qua
<class 'int'>
<class 'float'>
<class 'str'>
<class 'bool'>
```

Để ý ba điều. Số thực dùng **dấu chấm**, không dùng dấu phẩy. `True` và `False` viết hoa chữ đầu. Và số điện thoại nên để kiểu `str`: bạn không bao giờ cộng trừ nó, còn nếu để số thì chữ số 0 ở đầu không giữ được.

## Cùng dấu +, khác kiểu, khác việc

```python
print(5 + 5)
print("5" + "5")
print("Ha" * 3)
```

```text ket-qua
10
55
HaHaHa
```

Với số, `+` là cộng. Với chuỗi, `+` là **nối**. Chuỗi nhân với số nguyên thì lặp lại bấy nhiêu lần. Còn trộn chuỗi với số bằng `+` thì Python từ chối, vì nó không đoán bạn muốn cộng hay muốn nối.

## Đổi kiểu

Gọi tên kiểu như một lệnh để đổi: `int(...)`, `float(...)`, `str(...)`.

```python
nam_sinh_chu = "2007"
nam_sinh = int(nam_sinh_chu)
print(2026 - nam_sinh)

print(float("8.5") + 1)
print(int(7.9))
print("Tuổi: " + str(19))
```

```text ket-qua
19
9.5
7
Tuổi: 19
```

Chú ý `int(7.9)` ra **7**: nó cắt bỏ phần sau dấu chấm chứ không làm tròn. Muốn làm tròn thì dùng `round(7.9)`, kết quả là 8.

Việc đổi kiểu sẽ dùng liên tục khi bạn cho người dùng nhập từ bàn phím, vì mọi thứ nhập vào đều là chuỗi. Phần đó nằm ở bài [toán tử và nhập xuất](/tai-lieu/python-toan-tu-nhap-xuat).

## Số thực không chính xác tuyệt đối

```python
print(0.1 + 0.2)
print(round(0.1 + 0.2, 2))
```

```text ket-qua
0.30000000000000004
0.3
```

Python không tính sai. Máy lưu số thực ở hệ nhị phân, mà 0,1 viết ra hệ nhị phân thì dài vô hạn nên phải cắt bớt. Giống như bạn viết 1/3 thành 0,333. Khi in điểm hay tiền, dùng `round(số, 2)` để lấy hai chữ số sau dấu chấm. Với tiền Việt, tốt nhất cứ dùng số nguyên.

## Lỗi hay gặp

**Dùng biến chưa có, hoặc gõ sai tên.**

```python loi
diem_toan = 8
print(diem_tona)
```

```text
Traceback (most recent call last):
  File "bai2.py", line 2, in <module>
    print(diem_tona)
          ^^^^^^^^^
NameError: name 'diem_tona' is not defined. Did you mean: 'diem_toan'?
```

`NameError` nghĩa là Python chưa từng thấy cái tên này. Mười lần thì chín lần là gõ sai chính tả.

**Cộng chuỗi với số.**

```python loi
tuoi = 19
print("Tuổi: " + tuoi)
```

```text
Traceback (most recent call last):
  File "bai2.py", line 2, in <module>
    print("Tuổi: " + tuoi)
          ~~~~~~~~~^~~~~~
TypeError: can only concatenate str (not "int") to str
```

`TypeError` là lỗi kiểu dữ liệu. "Concatenate" nghĩa là nối. Sửa bằng `"Tuổi: " + str(tuoi)`, hoặc đơn giản hơn là dùng dấu phẩy: `print("Tuổi:", tuoi)`.

**Đổi một chuỗi không phải số nguyên.**

```python loi
diem = int("8.5")
```

```text
Traceback (most recent call last):
  File "bai2.py", line 1, in <module>
    diem = int("8.5")
ValueError: invalid literal for int() with base 10: '8.5'
```

Chuỗi `"8.5"` có dấu chấm nên `int` không nhận. Dùng `float("8.5")`.

**Gõ số thực bằng dấu phẩy.** `diem = 8,5` không báo lỗi, nhưng Python hiểu là hai số 8 và 5 đi thành cặp. Lỗi im lặng kiểu này khó chịu nhất, nên hãy tập quen tay dùng dấu chấm.

## Bài tập

1. Tạo ba biến lưu tên, tuổi, chiều cao (mét) của bạn. In mỗi biến một dòng kèm nhãn.
2. Không chạy máy, cho biết kiểu của từng giá trị: `12`, `"12"`, `12.0`, `"True"`, `False`.
3. Chạy tay rồi mới kiểm tra: `a = 3`, `b = a`, `a = 10`, `print(a, b)`.
4. Cho `chuoi_gia = "45000"` và `so_luong = 4`. In ra thành tiền là một con số.
5. Có hai cốc: `coc_a = "trà"`, `coc_b = "sữa"`. Viết code đổi chỗ để `coc_a` chứa sữa còn `coc_b` chứa trà, không được gõ lại chữ "trà" hay "sữa".
6. Điểm chuyên cần 9, giữa kỳ 6.5, cuối kỳ 7.25, trọng số lần lượt 10%, 30%, 60%. Tính điểm tổng kết, làm tròn 1 chữ số.

### Đáp án

**Bài 1.**

```python
ten = "An"
tuoi = 18
chieu_cao = 1.68
print("Tên:", ten)
print("Tuổi:", tuoi)
print("Chiều cao:", chieu_cao)
```

```text ket-qua
Tên: An
Tuổi: 18
Chiều cao: 1.68
```

**Bài 2.** Lần lượt là `int`, `str`, `float`, `str`, `bool`. Có nháy thì luôn là chuỗi, kể cả `"True"`. Có dấu chấm thì là số thực, kể cả `12.0`.

**Bài 3.** In ra `10 3`. Dòng `b = a` dán thêm nhãn `b` vào số 3. Sau đó nhãn `a` chuyển sang 10, còn `b` vẫn ở số 3.

**Bài 4.** Phải đổi sang số trước. Nếu quên, `"45000" * 4` sẽ ra chuỗi `45000450004500045000`.

```python
chuoi_gia = "45000"
so_luong = 4
print(int(chuoi_gia) * so_luong)
```

```text ket-qua
180000
```

**Bài 5.** Ngoài đời, muốn đổi nước giữa hai cốc bạn cần cốc thứ ba. Python cũng vậy.

```python
coc_a = "trà"
coc_b = "sữa"
tam = coc_a
coc_a = coc_b
coc_b = tam
print(coc_a, coc_b)
```

```text ket-qua
sữa trà
```

Python còn có cách viết tắt `coc_a, coc_b = coc_b, coc_a`. Bạn nên hiểu cách ba cốc trước, vì đề thi giấy hay hỏi.

**Bài 6.**

```python
tong_ket = 9 * 0.1 + 6.5 * 0.3 + 7.25 * 0.6
print(round(tong_ket, 1))
```

```text ket-qua
7.2
```
