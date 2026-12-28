Hai bạn cùng giải một bài, cùng ra đáp án đúng. Bạn A được trọn điểm, bạn B bị báo "quá thời gian" ở nửa số test. Học xong bài này, em tự tính được code của mình thuộc loại nào và đoán được nó có kịp giờ không, **trước khi** nộp.

## Một đề bài, hai cách làm

Cho n số nguyên khác nhau. Đếm xem có bao nhiêu cặp có tổng bằng S.

Cách của bạn B: thử hết mọi cặp. Cách của bạn A: đi qua từng số `x`, hỏi "số `S - x` đã gặp chưa?". Thầy không đo bằng đồng hồ vì máy nhanh máy chậm khác nhau. Thầy cho mỗi cách tự **đếm số bước**.

```python
def thu_moi_cap(a, s):
    buoc = dem = 0
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            buoc += 1
            if a[i] + a[j] == s:
                dem += 1
    return dem, buoc

def dung_tap_hop(a, s):
    buoc = dem = 0
    da_gap = set()
    for x in a:
        buoc += 1
        if s - x in da_gap:
            dem += 1
        da_gap.add(x)
    return dem, buoc

for n in [10, 100, 1000]:
    a = list(range(1, n + 1))
    print(n, thu_moi_cap(a, n), dung_tap_hop(a, n))
```

```text ket-qua
10 (4, 45) (4, 10)
100 (49, 4950) (49, 100)
1000 (499, 499500) (499, 1000)
```

Số đầu trong ngoặc là đáp án: hai cách luôn giống nhau. Số sau là số bước. Khi n tăng 10 lần, cách A tăng 10 lần, còn cách B tăng khoảng **100 lần**. Với n = 100 000, cách B cần gần 5 tỉ bước.

## Big-O là gì

Big-O trả lời câu hỏi: *n tăng lên thì số bước tăng theo kiểu nào?*

Cách B chạy đúng n(n − 1)/2 bước. Khi n lớn, phần n² lấn át hết, nên ta bỏ hệ số 1/2, bỏ phần −n, chỉ ghi **O(n²)**. Cách A là **O(n)**.

Nói chính xác hơn, việc hỏi "có trong `set` chưa" tốn O(1) *trung bình*. Với bài thi thông thường em cứ coi là một bước.

## Đọc độ phức tạp từ code

Em chỉ cần vài quy tắc.

**Hai vòng lặp nối tiếp nhau thì cộng.** O(n) + O(n) vẫn là O(n).

**Vòng lặp lồng nhau thì nhân.** Vòng ngoài n lần, vòng trong m lần: O(n·m).

**Mỗi lần chia đôi thì là log.** Bắt đầu từ n, chia 2 cho tới khi còn 1, mất khoảng log₂(n) lần:

```python
for n in [16, 1000, 1000000, 10**9]:
    x, buoc = n, 0
    while x > 1:
        x //= 2
        buoc += 1
    print(n, "->", buoc)
```

```text ket-qua
16 -> 4
1000 -> 9
1000000 -> 19
1000000000 -> 29
```

Một tỉ mà chỉ 29 bước. Đó là lý do thuật toán "chia đôi" được yêu thích đến vậy.

**Hàm có sẵn cũng tốn bước.** `sort` là O(n log n). Với danh sách Python, `x in ds`, `max(ds)`, `ds.insert(0, x)`, `ds.count(x)` đều là O(n). Đặt chúng trong vòng lặp là thành O(n²) mà nhìn code không thấy vòng lặp thứ hai đâu.

## Ước lượng có kịp giờ không

Thay n lớn nhất trong đề vào công thức. Ước lượng thô mỗi giây: C++ làm được khoảng 10⁸ bước đơn giản, Python khoảng 10⁷. Con số thật tùy máy chấm và tùy mỗi bước nặng nhẹ ra sao, nên hãy chừa khoảng dư.

| n | O(log n) | O(n) | O(n log n) | O(n²) |
| --- | --- | --- | --- | --- |
| 1 000 | 10 | 1 000 | 10⁴ | 10⁶ |
| 100 000 | 17 | 10⁵ | 1,7 · 10⁶ | 10¹⁰ |
| 1 000 000 | 20 | 10⁶ | 2 · 10⁷ | 10¹² |

Đọc bảng: n = 100 000 mà dùng O(n²) thì cần 10¹⁰ bước, C++ cũng mất cỡ 100 giây. Phải đổi thuật toán, viết code gọn hơn không cứu được.

Làm ngược lại còn có ích hơn: thấy đề cho n ≤ 5000 thì biết O(n²) là đủ, đừng mất công nghĩ cách khó.

## Ví dụ: kiểm tra số nguyên tố

Thử chia từ 2 tới n − 1 là O(n). Nhưng nếu n = a × b thì số nhỏ hơn trong hai số không vượt quá √n. Chỉ cần thử tới đó.

```cpp
#include <iostream>
using namespace std;

int main() {
    long long n = 1000000007;
    long long buoc = 0;
    bool nguyenTo = n >= 2;
    for (long long i = 2; i * i <= n; i++) {
        buoc++;
        if (n % i == 0) { nguyenTo = false; break; }
    }
    cout << (nguyenTo ? "nguyen to" : "hop so") << ", " << buoc << " buoc\n";
}
```

```text ket-qua
nguyen to, 31621 buoc
```

Từ một tỉ bước còn hơn ba vạn. Độ phức tạp là O(√n).

## Lỗi hay gặp

- **Chỉ thử với n = 5.** Code nào chạy với n = 5 cũng nhanh. Hãy tự sinh một test có n bằng giới hạn của đề.
- **Quên phần tệ nhất.** Có `break` thì có lúc dừng sớm, nhưng người ra đề luôn cho test bắt em chạy đến cuối.
- **Tưởng hai vòng lặp là O(n²).** Nếu vòng trong chỉ chạy 10 lần cố định thì vẫn là O(n).
- **Quên bộ nhớ.** Bảng 100 000 × 100 000 số `int` cần khoảng 40 GB. Không máy chấm nào cho.

## Bài tập

1. Cho biết độ phức tạp: một vòng lặp `i` từ 1 tới n, bên trong có vòng lặp `j` từ 1 tới 5.
2. Đoạn sau là O(gì): `i = 1`, rồi `while i < n: i = i * 3`?
3. Đề cho n ≤ 200 000, thời gian 1 giây, dùng C++. O(n²) kịp không? O(n log n) kịp không?
4. Bạn em viết `for x in a: if a.count(x) == 1: print(x)` để tìm các số chỉ xuất hiện một lần. Tính độ phức tạp và viết lại cho nhanh hơn.
5. Tính số bước của ba vòng lặp lồng nhau `i < j < k` khi n = 10. Viết chương trình kiểm chứng.

### Đáp án

**Bài 1.** 5n bước, là O(n). **Bài 2.** Mỗi vòng nhân 3 nên là O(log n); cơ số không quan trọng.

**Bài 3.** n² = 4 · 10¹⁰, không kịp. n log n khoảng 200 000 × 18 = 3,6 · 10⁶, thoải mái.

**Bài 4.** `count` là O(n), đặt trong vòng lặp thành O(n²). Đếm trước một lượt bằng từ điển thì còn O(n):

```python
a = [4, 7, 4, 1, 9, 7]
dem = {}
for x in a:
    dem[x] = dem.get(x, 0) + 1
for x in a:
    if dem[x] == 1:
        print(x)
```

```text ket-qua
1
9
```

**Bài 5.** Đó là số cách chọn 3 vị trí trong 10: 10 × 9 × 8 / 6 = 120.

```python
n, buoc = 10, 0
for i in range(n):
    for j in range(i + 1, n):
        for k in range(j + 1, n):
            buoc += 1
print(buoc)
```

```text ket-qua
120
```

Tổng quát là n(n − 1)(n − 2)/6, tức O(n³).
