Đệ quy là phần khiến nhiều bạn bỏ cuộc nhất, vì cố tưởng tượng máy chạy hết các tầng cùng lúc. Bài này đưa bạn một cách nghĩ khác, chỉ cần hai câu hỏi. Cuối bài bạn viết được giai thừa, Fibonacci, tính tổng list bằng đệ quy và vẽ được sơ đồ gọi hàm trên giấy.

## Hỏi người đứng trước

Bạn xếp hàng mua cơm và muốn biết mình đứng thứ mấy, nhưng hàng dài không thấy đầu. Bạn hỏi người ngay trước: "Bạn thứ mấy?". Người đó cũng không biết, lại hỏi người trước nữa. Tới người đầu hàng, họ trả lời ngay: "Mình thứ nhất". Rồi câu trả lời truyền ngược lại: thứ 2, thứ 3, … và bạn chỉ việc cộng 1.

**Đệ quy** (recursion) là hàm gọi lại chính nó với bài toán **nhỏ hơn**. Câu chuyện trên có đủ hai phần của mọi hàm đệ quy:

1. **Trường hợp cơ sở** (base case): đủ nhỏ để trả lời ngay, không gọi tiếp. Đó là người đầu hàng.
2. **Bước đệ quy**: nhờ lời giải của bài toán nhỏ hơn, rồi làm thêm một chút. Đó là "hỏi người trước rồi cộng 1".

```python
def thu_tu(so_nguoi_phia_truoc):
    if so_nguoi_phia_truoc == 0:
        return 1
    return thu_tu(so_nguoi_phia_truoc - 1) + 1

print(thu_tu(4))
```

```text ket-qua
5
```

## Giai thừa

n! = n × (n-1) × … × 1. Nhìn lại thì phần sau chính là (n-1)!, nên n! = n × (n-1)!. Bài toán lớn chứa bài toán y hệt nhưng nhỏ hơn: dấu hiệu dùng được đệ quy.

```python
def giai_thua(n):
    """Yêu cầu n là số nguyên, n >= 0."""
    if n == 0:
        return 1
    return n * giai_thua(n - 1)

print(giai_thua(4))
```

```text ket-qua
24
```

Khi thi giấy, vẽ phần chạy tay theo hai chiều, đi xuống rồi đi lên:

```text
giai_thua(4)
= 4 * giai_thua(3)
= 4 * (3 * giai_thua(2))
= 4 * (3 * (2 * giai_thua(1)))
= 4 * (3 * (2 * (1 * giai_thua(0))))
= 4 * (3 * (2 * (1 * 1)))
= 24
```

Mỗi lời gọi có bộ biến riêng. `n` ở tầng ngoài là 4, ở tầng kế là 3, chúng không ghi đè nhau. Tầng ngoài đứng chờ tầng trong trả lời xong mới nhân. Vùng nhớ chất các tầng đang chờ gọi là **ngăn xếp lời gọi** (call stack), giống chồng đĩa: đặt lên sau thì lấy ra trước.

## Xem máy đi xuống và đi lên

Thêm `print` trước và sau lời gọi để thấy hai chiều đó:

```python
def dem(n):
    if n == 0:
        print("chạm đáy")
        return
    print("xuống", n)
    dem(n - 1)
    print("lên", n)

dem(3)
```

```text ket-qua
xuống 3
xuống 2
xuống 1
chạm đáy
lên 1
lên 2
lên 3
```

Đề thi rất thích hỏi đoạn này: lệnh đặt **trước** lời gọi thì chạy theo thứ tự đi xuống, đặt **sau** lời gọi thì chạy ngược lại. Hiểu được bảy dòng kết quả này là bạn đã qua chỗ khó nhất.

## Cách nghĩ khi viết: tin vào lời gọi nhỏ hơn

Đừng cố lần theo tất cả các tầng. Hãy giả vờ có bạn cùng lớp đã viết xong hàm cho bài nhỏ hơn, bạn chỉ việc dùng. Tính tổng một list:

- Bài nào nhỏ tới mức trả lời ngay? List rỗng, tổng là 0.
- Có tổng của phần sau rồi thì làm gì thêm? Cộng phần tử đầu.

```python
def tong(ds):
    if len(ds) == 0:
        return 0
    return ds[0] + tong(ds[1:])

print(tong([4, 7, 1]))
```

```text ket-qua
12
```

`ds[1:]` là list bỏ phần tử đầu, ngắn hơn một phần tử, nên sớm muộn cũng tới rỗng. Với chuỗi, làm y như vậy. Đảo ngược chuỗi:

```python
def dao(s):
    if s == "":
        return ""
    return dao(s[1:]) + s[0]

print(dao("Python"))
```

```text ket-qua
nohtyP
```

## Fibonacci và cái giá phải trả

Dãy Fibonacci: 0, 1, 1, 2, 3, 5, 8… Mỗi số bằng tổng hai số trước. Có hai lời gọi nên cần **hai** trường hợp cơ sở.

```python
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print([fib(i) for i in range(10)])
```

```text ket-qua
[0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
```

Đẹp, nhưng rất chậm khi `n` lớn. `fib(5)` gọi `fib(4)` và `fib(3)`, mà `fib(4)` lại gọi `fib(3)` lần nữa. Việc bị làm đi làm lại. Đếm thử số lời gọi:

```python
so_lan_goi = 0

def fib(n):
    global so_lan_goi
    so_lan_goi += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

fib(20)
print(so_lan_goi)
```

```text ket-qua
21891
```

`global` cho phép hàm sửa biến ở ngoài. Ở đây chỉ dùng để đếm, bình thường bạn nên tránh. Gần 22 nghìn lời gọi cho một số nhỏ như 20. Cách chữa là ghi lại kết quả đã tính vào một [dict](/tai-lieu/python-dictionary), gọi là **ghi nhớ** (memoization):

```python
def fib(n, nho=None):
    if nho is None:
        nho = {}
    if n < 2:
        return n
    if n not in nho:
        nho[n] = fib(n - 1, nho) + fib(n - 2, nho)
    return nho[n]

print(fib(50))
```

```text ket-qua
12586269025
```

## Đệ quy hay vòng lặp?

Mọi hàm đệ quy đều viết lại được bằng vòng lặp. Giai thừa hay tổng list thì vòng lặp gọn và tiết kiệm bộ nhớ hơn. Đệ quy tỏa sáng khi dữ liệu có hình cây hoặc lồng nhiều tầng: thư mục chứa thư mục, list chứa list.

```python
def tong_long(ds):
    tong = 0
    for x in ds:
        if isinstance(x, list):
            tong += tong_long(x)
        else:
            tong += x
    return tong

print(tong_long([1, [2, 3], [4, [5, 6]]]))
```

```text ket-qua
21
```

`isinstance(x, list)` hỏi "x có phải list không?". Trường hợp cơ sở ở đây ẩn: list không còn list con bên trong thì không gọi tiếp nữa.

## Lỗi hay gặp

**Quên trường hợp cơ sở, hoặc bài toán không nhỏ đi.**

```python loi
def giai_thua(n):
    return n * giai_thua(n - 1)

print(giai_thua(3))
```

```text
RecursionError: maximum recursion depth exceeded
```

Hàm đi qua 0 rồi xuống -1, -2, không bao giờ dừng. Python chặn lại khi số tầng vượt giới hạn, mặc định khoảng 1000. Gặp lỗi này thì kiểm tra hai thứ: có `if` cơ sở chưa, và lời gọi trong có thật sự nhỏ hơn không.

**Trường hợp cơ sở bị nhảy qua.** `if n == 0` với lời gọi `f(n - 2)`: bắt đầu từ số lẻ thì đi 3, 1, -1… và lọt mất. Dùng `if n <= 0`.

**Quên return ở bước đệ quy.** Viết `n * giai_thua(n - 1)` mà không có `return` thì hàm trả về `None`, tầng ngoài báo lỗi `unsupported operand type(s) for *: 'int' and 'NoneType'`.

**Gọi lại với đúng đầu vào cũ.** `return tong(ds)` thay vì `tong(ds[1:])`. Cũng ra `RecursionError`.

## Bài tập

1. Vẽ chạy tay `thu_tu(3)` theo kiểu của `giai_thua(4)` ở trên.
2. Viết đệ quy `luy_thua(a, n)` tính a mũ n với n nguyên không âm, không dùng `**`.
3. Viết đệ quy `tong_chu_so(n)`. Ví dụ 5274 cho 18.
4. Viết đệ quy `doi_xung(s)` kiểm tra chuỗi đọc xuôi ngược như nhau, ví dụ "level".
5. Viết đệ quy `ucln(a, b)` theo Euclid. Gợi ý: ƯCLN của a và b bằng ƯCLN của b và a % b.
6. Tháp Hà Nội: viết `chuyen(n, tu, den, tam)` in từng bước chuyển `n` đĩa từ cọc `tu` sang cọc `den`. Mỗi lần chuyển một đĩa, đĩa to không được đè lên đĩa nhỏ.

### Đáp án

**Bài 1.**

```text
thu_tu(3)
= thu_tu(2) + 1
= (thu_tu(1) + 1) + 1
= ((thu_tu(0) + 1) + 1) + 1
= ((1 + 1) + 1) + 1
= 4
```

**Bài 2.**

```python
def luy_thua(a, n):
    if n == 0:
        return 1
    return a * luy_thua(a, n - 1)

assert luy_thua(2, 10) == 1024
assert luy_thua(5, 0) == 1
print("OK")
```

```text ket-qua
OK
```

**Bài 3.** Chữ số cuối cộng với tổng phần còn lại. Số có một chữ số là trường hợp cơ sở.

```python
def tong_chu_so(n):
    if n < 10:
        return n
    return n % 10 + tong_chu_so(n // 10)

print(tong_chu_so(5274))
```

```text ket-qua
18
```

**Bài 4.** Hai đầu giống nhau và phần giữa cũng đối xứng.

```python
def doi_xung(s):
    if len(s) <= 1:
        return True
    return s[0] == s[-1] and doi_xung(s[1:-1])

print(doi_xung("level"), doi_xung("noon"), doi_xung("python"))
```

```text ket-qua
True True False
```

**Bài 5.**

```python
def ucln(a, b):
    if b == 0:
        return a
    return ucln(b, a % b)

print(ucln(48, 18))
```

```text ket-qua
6
```

**Bài 6.** Muốn chuyển `n` đĩa: nhờ chuyển `n - 1` đĩa trên sang cọc tạm, chuyển đĩa to nhất, rồi nhờ chuyển `n - 1` đĩa từ cọc tạm về đích.

```python
def chuyen(n, tu, den, tam):
    if n == 0:
        return
    chuyen(n - 1, tu, tam, den)
    print(f"Đĩa {n}: {tu} -> {den}")
    chuyen(n - 1, tam, den, tu)

chuyen(3, "A", "C", "B")
```

```text ket-qua
Đĩa 1: A -> C
Đĩa 2: A -> B
Đĩa 1: C -> B
Đĩa 3: A -> C
Đĩa 1: B -> A
Đĩa 2: B -> C
Đĩa 1: A -> C
```

Bạn không cần nghĩ ra bảy bước này. Bạn chỉ cần tin lời gọi nhỏ hơn làm đúng việc của nó.
