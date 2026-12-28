Đèn cầu thang bật khi trời tối **và** có người đi qua. Câu đó đã là một mạch logic. Sau bài này, em lập được bảng chân trị cho mạch ba đầu vào, viết biểu thức từ một câu mô tả, và đi ngược lại từ bảng ra biểu thức. Đây là chủ đề Boolean logic trong Paper 2 của IGCSE Computer Science, còn AND, OR, NOT thì AP CSP và mọi ngôn ngữ lập trình đều dùng.

## Sáu cổng cần nhớ

Mỗi cổng nhận 0 hoặc 1 và cho ra 0 hoặc 1.

| A | B | AND | OR | XOR | NAND | NOR |
|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 | 0 |
| 1 | 0 | 0 | 1 | 1 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 |

NOT chỉ có một đầu vào: 0 thành 1, 1 thành 0.

Đừng học thuộc 20 con số. Nhớ một câu cho mỗi cổng:

- **AND** ra 1 khi *tất cả* là 1.
- **OR** ra 1 khi *có ít nhất một* 1.
- **XOR** ra 1 khi hai đầu vào *khác nhau*.
- **NAND** là AND rồi đảo. **NOR** là OR rồi đảo.

Lời nói thường ngày hay làm lẫn OR với XOR. "Uống trà hoặc cà phê" ở quán thường nghĩa là chọn một (XOR). Trong logic, OR tính cả trường hợp có cả hai.

### Hình vẽ ký hiệu

Khi vẽ mạch, em phải dùng đúng ký hiệu trong đề cương:

- AND: lưng phẳng, mặt trước tròn như chữ D.
- OR: lưng cong, mũi nhọn.
- XOR: như OR, thêm một đường cong phía sau lưng.
- NOT: tam giác có vòng tròn nhỏ ở đầu.
- NAND, NOR: hình AND, OR thêm vòng tròn nhỏ ở đầu ra. Vòng tròn đó nghĩa là "đảo".

## Từ câu nói tới biểu thức

Bài toán: *Chuông báo động (X) kêu khi hệ thống đang bật (S), và cửa mở (D) hoặc cửa sổ mở (W).*

**Bước 1. Ghi rõ 1 nghĩa là gì.** S = 1: đang bật. D = 1: cửa mở. W = 1: cửa sổ mở. X = 1: chuông kêu.

**Bước 2. Gạch chân các từ nối.** "và" thành AND, "hoặc" thành OR, "không", "chưa" thành NOT.

**Bước 3. Đặt ngoặc theo ý câu.**

```text
X = S AND (D OR W)
```

Bỏ ngoặc thì khác hẳn. `S AND D OR W` được hiểu là `(S AND D) OR W`, vì AND tính trước OR. Lúc đó cửa sổ mở là chuông kêu, dù hệ thống đã tắt.

## Lập bảng chân trị có cột trung gian

Ba đầu vào có 2³ = 8 dòng. Viết các dòng theo thứ tự đếm nhị phân từ 000 tới 111 để không sót. Thêm một cột cho phần trong ngoặc:

| S | D | W | D OR W | X |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 1 | 0 |
| 0 | 1 | 0 | 1 | 0 |
| 0 | 1 | 1 | 1 | 0 |
| 1 | 0 | 0 | 0 | 0 |
| 1 | 0 | 1 | 1 | 1 |
| 1 | 1 | 0 | 1 | 1 |
| 1 | 1 | 1 | 1 | 1 |

Rồi đọc lại bằng lời: hệ thống tắt (bốn dòng đầu) chuông không bao giờ kêu. Hợp lý. Bước đọc lại này bắt được nhiều lỗi hơn là dò từng số.

## Đi ngược: từ bảng ra biểu thức

Cho bảng sau, tìm biểu thức của X:

| A | B | X |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 0 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

Chỉ nhìn dòng có X = 1. Dòng đó A = 1, B = 0. Đầu vào nào bằng 0 thì thêm NOT:

```text
X = A AND NOT B
```

Có nhiều dòng ra 1 thì viết mỗi dòng một cụm AND, rồi nối các cụm bằng OR. Ví dụ XOR có hai dòng ra 1:

```text
X = (NOT A AND B) OR (A AND NOT B)
```

## Để máy lập bảng giúp mình tự chấm

```python
from itertools import product

print("S D W | X")
for s, d, w in product([0, 1], repeat=3):
    x = s and (d or w)
    print(s, d, w, "|", x)
```

```text ket-qua
S D W | X
0 0 0 | 0
0 0 1 | 0
0 1 0 | 0
0 1 1 | 0
1 0 0 | 0
1 0 1 | 1
1 1 0 | 1
1 1 1 | 1
```

Muốn thử mạch khác, chỉ sửa dòng `x = ...`. Với XOR viết `a != b`. Với NOT viết `int(not a)` để in ra 0 hoặc 1 thay vì True, False.

## Hai mạch nhìn khác mà giống nhau

`NOT (A AND B)` và `(NOT A) OR (NOT B)` cho cùng một bảng. Đây là luật De Morgan, dùng nhiều khi viết code. Ví dụ "không phải vừa đủ tuổi vừa có vé" cũng là "chưa đủ tuổi hoặc không có vé". Kiểm chứng:

```python
from itertools import product

giong = all((not (a and b)) == ((not a) or (not b)) for a, b in product([False, True], repeat=2))
print("Hai bieu thuc giong nhau:", giong)
```

```text ket-qua
Hai bieu thuc giong nhau: True
```

Chú ý: `NOT (A AND B)` **không** bằng `NOT A AND NOT B`. Với A = 1, B = 0, vế trái ra 1, vế phải ra 0.

## Mất điểm ở đâu?

- Thiếu dòng trong bảng vì viết không theo thứ tự. Ba đầu vào luôn đủ 8 dòng.
- Quên vòng tròn nhỏ ở NAND, NOR, nên thành AND, OR.
- Tự rút gọn mạch khi đề bảo vẽ đúng theo biểu thức. Đề không hỏi rút gọn thì đừng rút gọn.
- Không để ý 1 nghĩa là gì. "Cửa đóng = 1" và "cửa mở = 1" cho hai biểu thức khác nhau.

## Bài tập

1. Lập bảng chân trị cho `X = NOT A OR B`.
2. Lập bảng cho `X = (A XOR B) AND NOT C`. Có mấy dòng ra 1?
3. Quạt (F) chạy khi nhiệt độ cao (T = 1) và phòng có người (P = 1), hoặc khi bấm nút bật tay (M = 1). Viết biểu thức. F bằng bao nhiêu khi T = 1, P = 0, M = 0?
4. Vẽ mạch của câu 3. Cần mấy cổng, loại nào?
5. Bảng có X = 1 đúng ở hai dòng (A, B, C) = (0, 1, 1) và (1, 1, 1). Viết biểu thức, rồi thử viết ngắn hơn.
6. Cổng NAND có hai đầu vào nối chung vào A. Đầu ra là gì?

### Đáp án

1. (0,0) → 1; (0,1) → 1; (1,0) → 0; (1,1) → 1. Chỉ ra 0 khi A = 1 và B = 0.
2. Hai dòng ra 1: (0,1,0) và (1,0,0). Các dòng có C = 1 đều ra 0.
3. `F = (T AND P) OR M`. Với T = 1, P = 0, M = 0: (1 AND 0) OR 0 = 0, quạt không chạy.
4. Hai cổng: một AND nhận T, P; một OR nhận đầu ra của AND cùng với M. Đầu ra của OR là F.
5. `X = (NOT A AND B AND C) OR (A AND B AND C)`. A bằng gì cũng được, nên rút gọn còn `X = B AND C`.
6. NOT A. A = 0 thì NAND(0,0) = 1; A = 1 thì NAND(1,1) = 0. Vì thế chỉ cần cổng NAND cũng ghép được cổng NOT.
