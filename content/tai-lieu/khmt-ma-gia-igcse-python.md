Em viết Python chạy tốt nhưng vào bài IGCSE Computer Science lại mất điểm vì viết mã giả (pseudocode) không đúng kiểu. Bài này đặt hai thứ cạnh nhau, chỉ ra các chỗ khác, rồi cho em chuyển đổi cả hai chiều.

## Năm thi nào còn cần mã giả?

Dành cho mã môn Cambridge IGCSE 0478:

- **Thi 2026, 2027, 2028:** lời giải cần viết code phải dùng mã giả theo kiểu trong đề cương. Riêng câu tình huống cuối Paper 2 (15 điểm), em được chọn mã giả hoặc Python, Visual Basic, Java.
- **Thi từ 2029:** đề cương mới bỏ yêu cầu viết mã giả, chuyển sang Python.

Hỏi trường em thi năm nào, rồi tải đúng đề cương năm đó trên trang Cambridge International. Đề cương có thể ra bản cập nhật giữa chừng, nên khi bài này khác đề cương thì tin đề cương.

## Bảng đối chiếu

| Việc | Mã giả IGCSE | Python |
|---|---|---|
| Khai báo | `DECLARE Tuoi : INTEGER` | Không cần |
| Hằng | `CONSTANT Thue ← 0.1` | `THUE = 0.1` |
| Gán | `Tuoi ← 15` | `tuoi = 15` |
| Nhập | `INPUT Tuoi` | `tuoi = int(input())` |
| Xuất | `OUTPUT "Tuổi: ", Tuoi` | `print("Tuổi:", tuoi)` |
| So sánh bằng | `=` | `==` |
| Khác | `<>` | `!=` |
| Chia lấy nguyên | `DIV(17, 5)` | `17 // 5` |
| Lấy dư | `MOD(17, 5)` | `17 % 5` |
| Độ dài chuỗi | `LENGTH(Ten)` | `len(ten)` |
| Viết hoa | `UCASE(Ten)` | `ten.upper()` |
| Cắt chuỗi | `SUBSTRING(Ten, 1, 3)` | `ten[0:3]` |
| Ghi chú | `// ghi chú` | `# ghi chú` |

Từ khóa mã giả viết HOA. Kiểu dữ liệu gồm `INTEGER`, `REAL`, `CHAR`, `STRING`, `BOOLEAN`.

Để ý dấu `=`. Trong Python, `=` là gán. Trong mã giả, gán là mũi tên `←`, còn `=` chỉ để so sánh. Người quen Python rất dễ lẫn hai dấu này, nên viết xong hãy rà lại từng dấu `=`.

## Rẽ nhánh

```text
IF Diem >= 5
  THEN
    OUTPUT "Đạt"
  ELSE
    OUTPUT "Chưa đạt"
ENDIF
```

Python dùng thụt lề để biết khối lệnh kết thúc. Mã giả phải có `ENDIF`. Quên nó thì người chấm không biết khối dừng ở đâu.

Khi so một biến với nhiều giá trị, dùng `CASE`:

```text
CASE OF Hang
  "A" : OUTPUT "Giỏi"
  "B" : OUTPUT "Khá"
  OTHERWISE OUTPUT "Cần cố gắng"
ENDCASE
```

## Ba loại vòng lặp

| | Mã giả | Dùng khi |
|---|---|---|
| Đếm | `FOR i ← 1 TO 10` … `NEXT i` | Biết trước số lần |
| Kiểm tra trước | `WHILE điều kiện DO` … `ENDWHILE` | Có thể không chạy lần nào |
| Kiểm tra sau | `REPEAT` … `UNTIL điều kiện` | Chạy ít nhất một lần |

Hai chỗ khác Python:

1. `FOR i ← 1 TO 10` chạy **cả số 10**. Trong Python phải viết `range(1, 11)`.
2. `REPEAT … UNTIL` dừng khi điều kiện **đúng**. Python không có lệnh này. Viết lại bằng `while True` kèm `break`. Còn nếu đổi sang `while`, điều kiện phải đảo ngược.

Kiểm tra dữ liệu nhập là chỗ REPEAT hợp nhất:

```text
REPEAT
  OUTPUT "Nhập điểm từ 0 đến 10: "
  INPUT Diem
UNTIL Diem >= 0 AND Diem <= 10
```

Cùng ý đó bằng Python:

```text nhap
12
-1
8
```

```python
while True:
    diem = float(input())
    if 0 <= diem <= 10:
        break
    print("Nhập lại")
print("Đã nhận", diem)
```

```text ket-qua
Nhập lại
Nhập lại
Đã nhận 8.0
```

## Mảng: bắt đầu từ 1 hay 0?

Mã giả thường khai báo mảng từ 1:

```text
DECLARE Diem : ARRAY[1:5] OF REAL
```

Danh sách Python luôn bắt đầu từ 0. Phần tử đầu là `Diem[1]` trong mã giả và `diem[0]` trong Python. Với chuỗi, `SUBSTRING("PYTHON", 1, 3)` thường lấy vị trí đầu là 1, ra `PYT`. Đề nói khác thì theo đề.

## Bài mẫu trọn vẹn

Đề: *Nhập điểm của 5 học sinh. In điểm trung bình và số bạn đạt từ 8 trở lên.*

```text
DECLARE Diem : ARRAY[1:5] OF REAL
DECLARE Tong : REAL
DECLARE Dem : INTEGER
DECLARE i : INTEGER
Tong ← 0
Dem ← 0
FOR i ← 1 TO 5
  INPUT Diem[i]
  Tong ← Tong + Diem[i]
  IF Diem[i] >= 8
    THEN
      Dem ← Dem + 1
  ENDIF
NEXT i
OUTPUT "Trung bình: ", Tong / 5
OUTPUT "Số bạn từ 8 trở lên: ", Dem
```

Python tương đương:

```text nhap
7
8.5
6
9
8
```

```python
diem = []
for i in range(5):
    diem.append(float(input()))

dem = 0
for d in diem:
    if d >= 8:
        dem = dem + 1

print("Trung bình:", sum(diem) / 5)
print("Số bạn từ 8 trở lên:", dem)
```

```text ket-qua
Trung bình: 7.7
Số bạn từ 8 trở lên: 3
```

Trong mã giả, đừng dùng `sum()` hay `append()`. Tự cộng dồn bằng biến `Tong` khởi tạo bằng 0. Đề muốn thấy em biết thuật toán: cộng dồn, đếm, tìm lớn nhất, tìm kiếm tuần tự, sắp xếp nổi bọt.

## Lần vết bằng trace table

Đề thường cho mã giả và bảo điền bảng giá trị. Quy tắc: mỗi lần một biến **đổi giá trị** thì ghi xuống dòng mới, làm đúng thứ tự lệnh. Với đoạn sau:

```text
X ← 10
Y ← 0
WHILE X > 3 DO
  X ← X - 3
  Y ← Y + X
ENDWHILE
OUTPUT Y
```

| X | Y | X > 3? | Xuất |
|---|---|---|---|
| 10 | 0 | Đúng | |
| 7 | 7 | Đúng | |
| 4 | 11 | Đúng | |
| 1 | 12 | Sai | 12 |

Đừng nhẩm rồi nhảy tới kết quả. Điểm nằm ở từng dòng.

## Bài tập

1. Sửa ba lỗi trong đoạn mã giả:

```text
Dem = 0
FOR i ← 1 TO 10
  IF i != 5
    THEN
      Dem ← Dem + 1
NEXT i
```

2. Viết mã giả nhập 6 số và in số lớn nhất.
3. Chuyển sang mã giả: `for i in range(0, 20, 2): print(i)`.
4. Đoạn `REPEAT … UNTIL X = 0` viết bằng `WHILE` thì điều kiện là gì? Còn khác nhau ở điểm nào?
5. Lập trace table cho đoạn trên với X ban đầu là 9.

### Đáp án

1. `Dem ← 0` (gán dùng mũi tên); `i <> 5`; thiếu `ENDIF` trước `NEXT i`.
2. Khởi tạo bằng số đầu tiên, không bằng 0, vì cả sáu số có thể âm:

```text
DECLARE So : INTEGER
DECLARE Max : INTEGER
DECLARE i : INTEGER
INPUT So
Max ← So
FOR i ← 2 TO 6
  INPUT So
  IF So > Max
    THEN
      Max ← So
  ENDIF
NEXT i
OUTPUT Max
```

3. `range(0, 20, 2)` dừng ở 18, nên viết `FOR i ← 0 TO 18 STEP 2`, `OUTPUT i`, `NEXT i`. Viết `TO 20` sẽ thừa số 20.
4. `WHILE X <> 0 DO`. REPEAT luôn chạy thân vòng ít nhất một lần, WHILE có thể không chạy lần nào.
5. (9, 0) → (6, 6) → (3, 9). Tới X = 3 thì `3 > 3` sai, vòng dừng, xuất 9.
