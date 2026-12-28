Quy hoạch động (QHĐ) nghe to tát, nhưng ý chính chỉ là: **đừng giải lại bài nhỏ mà mình đã giải rồi**. Sau bài này em tự giải được ba bài kinh điển là leo cầu thang, đổi tiền ít tờ nhất và xếp ba lô. Quan trọng hơn, em có một bộ bốn câu hỏi để bắt đầu với bài QHĐ lạ.

## Bài mở đầu: leo cầu thang

Cầu thang có n bậc. Mỗi bước em leo 1 hoặc 2 bậc. Có bao nhiêu cách leo?

Đừng nghĩ từ dưới lên. Hãy đứng ở bậc n và nhìn lại **bước cuối cùng**: em vừa tới từ bậc n − 1 hoặc từ bậc n − 2. Không còn khả năng nào khác. Vậy:

> f(n) = f(n − 1) + f(n − 2), với f(0) = 1 và f(1) = 1.

Viết thẳng thành hàm đệ quy thì đúng nhưng rất chậm. Đếm số lần gọi hàm là thấy:

```python
dem = 0

def cham(n):
    global dem
    dem += 1
    if n <= 1:
        return 1
    return cham(n - 1) + cham(n - 2)

def nhanh(n):
    f = [1] * (n + 1)
    for i in range(2, n + 1):
        f[i] = f[i - 1] + f[i - 2]
    return f[n]

print(cham(25), "so lan goi ham:", dem)
print(nhanh(25), "so vong lap:", 24)
print(nhanh(80))
```

```text ket-qua
121393 so lan goi ham: 242785
121393 so vong lap: 24
37889062373143906
```

Hàm `cham` tính f(3) đi tính f(3) lại hàng vạn lần. Hàm `nhanh` ghi kết quả vào bảng `f`, mỗi ô tính đúng một lần. Đó chính là quy hoạch động.

## Bốn câu hỏi trước khi viết code

1. **Trạng thái:** `f[i]` nghĩa là gì? Phải nói được thành một câu tiếng Việt trọn vẹn.
2. **Công thức:** bước cuối cùng có những lựa chọn nào? Mỗi lựa chọn đưa về ô nào đã tính?
3. **Gốc:** ô nào biết ngay đáp án?
4. **Thứ tự và đáp án:** tính ô nào trước, đáp án nằm ở ô nào?

Trả lời đủ bốn câu thì code thường chỉ còn mười dòng. Bí ở đâu, em biết ngay mình bí ở câu nào.

## Đổi tiền: khi tham lam thua

Có các đồng xu 1, 3, 4. Trả đúng 6 đồng bằng **ít xu nhất**.

Cách tự nhiên là lấy đồng to trước: 4 + 1 + 1, ba xu. Nhưng 3 + 3 chỉ hai xu. Lấy to trước (tham lam) sai với bộ tiền này.

Trả lời bốn câu hỏi:

1. `f[i]` là số xu ít nhất để trả đúng i đồng.
2. Xu cuối cùng là 1, 3 hoặc 4. Trước nó đã trả i − 1, i − 3 hoặc i − 4 đồng. Vậy `f[i] = 1 + min(f[i-1], f[i-3], f[i-4])`.
3. `f[0] = 0`.
4. Tính i từ 1 lên, đáp án ở `f[6]`.

| i | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| f[i] | 0 | 1 | 2 | 1 | 1 | 2 | 2 |

Em nên tự điền tay bảng này một lần. Sau đó mới tới code, có thêm phần **truy vết** để biết dùng những xu nào:

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> xu = {1, 3, 4};
    int n = 6;
    const int VO_CUC = 1000000000;
    vector<int> f(n + 1, VO_CUC), chon(n + 1, 0);
    f[0] = 0;
    for (int i = 1; i <= n; i++)
        for (int x : xu)
            if (i >= x && f[i - x] + 1 < f[i]) {
                f[i] = f[i - x] + 1;
                chon[i] = x;            // nhớ xu cuối cùng
            }
    if (f[n] >= VO_CUC) { cout << "Khong tra duoc\n"; return 0; }
    cout << f[n] << " xu:";
    for (int i = n; i > 0; i -= chon[i]) cout << " " << chon[i];
    cout << "\n";
}
```

```text ket-qua
2 xu: 3 3
```

Độ phức tạp O(n × số loại xu).

## Ba lô: lấy hay bỏ

Ba lô chứa được 7 kg. Mỗi món chỉ có một cái: lều 3 kg giá trị 4, bếp 4 kg giá trị 5, loa 5 kg giá trị 7, đèn 2 kg giá trị 3. Chọn sao cho tổng giá trị lớn nhất?

Lần này trạng thái cần hai chiều: `f[i][w]` là giá trị lớn nhất khi **chỉ xét i món đầu** và ba lô chứa được w kg. Với món thứ i chỉ có hai lựa chọn:

- Bỏ: giữ nguyên `f[i-1][w]`.
- Lấy (nếu đủ chỗ): `f[i-1][w - nặng] + giá trị`.

```python
mon = [("leu", 3, 4), ("bep", 4, 5), ("loa", 5, 7), ("den", 2, 3)]
W = 7
f = [[0] * (W + 1) for _ in range(len(mon) + 1)]
for i, (ten, nang, gt) in enumerate(mon, start=1):
    for w in range(W + 1):
        f[i][w] = f[i-1][w]
        if w >= nang:
            f[i][w] = max(f[i][w], f[i-1][w-nang] + gt)
    print(ten, f[i])

w, chon = W, []
for i in range(len(mon), 0, -1):
    if f[i][w] != f[i-1][w]:          # khác nghĩa là đã lấy món i
        chon.append(mon[i-1][0])
        w -= mon[i-1][1]
print(f[-1][W], chon)
```

```text ket-qua
leu [0, 0, 0, 4, 4, 4, 4, 4]
bep [0, 0, 0, 4, 5, 5, 5, 9]
loa [0, 0, 0, 4, 5, 7, 7, 9]
den [0, 0, 3, 4, 5, 7, 8, 10]
10 ['den', 'loa']
```

Độ phức tạp O(số món × W). Nếu W lên tới 10⁹ thì cách này không dùng được. Nhìn giới hạn trước khi chọn.

## Lỗi hay gặp

- **Viết code khi chưa nói được `f[i]` là gì.** Đây là lỗi gốc của gần như mọi bài QHĐ sai.
- **Khởi tạo bằng 0 khi tìm nhỏ nhất.** `min` với 0 luôn ra 0. Dùng một số rất lớn. Và đừng lấy `INT_MAX`, vì `INT_MAX + 1` bị tràn.
- **Ô chưa hợp lệ vẫn được dùng.** Kiểm tra `i >= x` trước khi đụng tới `f[i - x]`. Trong Python, chỉ số âm không báo lỗi mà lấy từ cuối danh sách, rất khó tìm.
- **Ba lô nén về một chiều mà duyệt w tăng dần.** Mỗi món sẽ bị lấy nhiều lần. Phải duyệt w từ lớn về nhỏ.
- **Đáp án không ở ô cuối.** Bài "dãy con tăng dài nhất" phải lấy `max` của cả bảng.

## Bài tập

1. Điền tay bảng đổi tiền với các xu 1, 5, 7 và số tiền từ 0 tới 10. Trả 10 đồng cần mấy xu?
2. Leo cầu thang, nhưng mỗi bước được 1, 2 hoặc 3 bậc. Có bao nhiêu cách leo 10 bậc?
3. Dãy nhà có số quà lần lượt 2, 7, 9, 3, 1. Em không được vào hai nhà **cạnh nhau**. Lấy được nhiều nhất bao nhiêu quà?
4. Tìm độ dài dãy con tăng dài nhất (không cần liên tiếp, giữ nguyên thứ tự) của `[5, 1, 4, 2, 3, 6]`.

### Đáp án

**Bài 1.** f = 0, 1, 2, 3, 4, 1, 2, 1, 2, 3, 2. Trả 10 đồng cần 2 xu (5 + 5), trong khi tham lam ra 7 + 1 + 1 + 1 là 4 xu.

**Bài 2.** f(n) = f(n−1) + f(n−2) + f(n−3), gốc f(0) = 1, f(1) = 1, f(2) = 2.

```python
f = [1, 1, 2]
for i in range(3, 11):
    f.append(f[-1] + f[-2] + f[-3])
print(f[10])
```

```text ket-qua
274
```

**Bài 3.** `f[i]` là số quà nhiều nhất khi xét i nhà đầu. Nhà thứ i: bỏ thì `f[i-1]`, vào thì `f[i-2] + qua[i]`.

```python
qua = [2, 7, 9, 3, 1]
f = [0, qua[0]]
for q in qua[1:]:
    f.append(max(f[-1], f[-2] + q))
print(f, f[-1])
```

```text ket-qua
[0, 2, 7, 11, 11, 12] 12
```

**Bài 4.** `f[i]` là độ dài dãy con tăng dài nhất **kết thúc tại** phần tử i. Xét mọi j đứng trước có `a[j] < a[i]`. Độ phức tạp O(n²).

```python
a = [5, 1, 4, 2, 3, 6]
f = []
for i in range(len(a)):
    truoc = [f[j] for j in range(i) if a[j] < a[i]]
    f.append(max(truoc, default=0) + 1)
print(f, max(f))
```

```text ket-qua
[1, 1, 2, 2, 3, 4] 4
```

Dãy con đó là 1, 2, 3, 6.
