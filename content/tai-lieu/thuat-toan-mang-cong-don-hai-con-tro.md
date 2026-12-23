Có hai kỹ thuật ngắn, mỗi cái chỉ dăm dòng code, nhưng xuất hiện dày đặc trong đề HSG: **mảng cộng dồn** và **hai con trỏ**. Học xong, em trả lời được hàng trăm nghìn câu hỏi "tổng từ vị trí l tới r" trong chớp mắt, và tìm được đoạn con thỏa điều kiện chỉ với một lượt đi qua dãy.

## Phần 1. Mảng cộng dồn

Căng tin ghi số ly nước bán mỗi ngày: 5, 3, 8, 6, 2, 7. Cô hỏi: từ ngày 2 tới ngày 5 bán bao nhiêu? Cộng tay: 3 + 8 + 6 + 2 = 19. Cô hỏi thêm 100 000 câu như thế với dãy dài 100 000 ngày thì cộng lại từ đầu mỗi lần là không kịp.

Hãy nghĩ tới đồng hồ nước. Muốn biết tháng này dùng bao nhiêu, người ta lấy **số cuối tháng trừ số đầu tháng**. Ta làm một "đồng hồ" như vậy: `s[i]` là tổng của i ngày đầu.

| i | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| a[i] | – | 5 | 3 | 8 | 6 | 2 | 7 |
| s[i] | 0 | 5 | 8 | 16 | 22 | 24 | 31 |

Tổng từ ngày 2 tới ngày 5 là `s[5] - s[1]` = 24 − 5 = 19. Công thức: **s[r] − s[l − 1]**.

```text nhap
6 3
5 3 8 6 2 7
2 5
1 6
4 4
```

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> s(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        s[i] = s[i - 1] + x;
    }
    while (q--) {
        int l, r;
        cin >> l >> r;
        cout << s[r] - s[l - 1] << "\n";
    }
}
```

```text ket-qua
19
31
6
```

Làm bảng tốn O(n), mỗi câu hỏi O(1). Tổng cộng O(n + q).

Ô `s[0] = 0` rất quan trọng. Nhờ nó mà câu hỏi bắt đầu từ ngày 1 không cần xử lý riêng.

### Bản hai chiều

Với bảng số, `s[i][j]` là tổng hình chữ nhật từ góc trên trái tới ô (i, j). Khi cộng phần trên và phần bên trái, góc chung bị cộng hai lần nên phải trừ đi một lần.

```python
a = [[1, 2, 3],
     [4, 5, 6],
     [7, 8, 9]]
n, m = 3, 3
s = [[0] * (m + 1) for _ in range(n + 1)]
for i in range(1, n + 1):
    for j in range(1, m + 1):
        s[i][j] = a[i-1][j-1] + s[i-1][j] + s[i][j-1] - s[i-1][j-1]

def tong(x1, y1, x2, y2):          # tọa độ tính từ 1
    return s[x2][y2] - s[x1-1][y2] - s[x2][y1-1] + s[x1-1][y1-1]

print(tong(2, 2, 3, 3), 5 + 6 + 8 + 9)
```

```text ket-qua
28 28
```

## Phần 2. Hai con trỏ

Đề: cho dãy số **dương**, tìm đoạn liên tiếp dài nhất có tổng không vượt quá S.

Tưởng tượng một cái cửa sổ trượt trên dãy, mép trái `l`, mép phải `r`. Mỗi bước, mở mép phải thêm một ô. Nếu tổng vượt S thì kéo mép trái lên cho tới khi vừa.

```python
a = [3, 1, 2, 4, 1, 1, 5]
S = 8
l = tong = tot = 0
for r in range(len(a)):
    tong += a[r]
    while tong > S:
        tong -= a[l]
        l += 1
    tot = max(tot, r - l + 1)
    print(f"r={r} doan {a[l:r+1]} tong {tong}")
print("Dai nhat:", tot)
```

```text ket-qua
r=0 doan [3] tong 3
r=1 doan [3, 1] tong 4
r=2 doan [3, 1, 2] tong 6
r=3 doan [1, 2, 4] tong 7
r=4 doan [1, 2, 4, 1] tong 8
r=5 doan [2, 4, 1, 1] tong 8
r=6 doan [1, 1, 5] tong 7
Dai nhat: 4
```

Có vòng `while` nằm trong vòng `for`, sao không phải O(n²)? Vì `l` chỉ tiến, không bao giờ lùi. Cả chương trình `l` tăng nhiều nhất n lần, `r` tăng n lần. Tổng 2n bước: O(n).

### Hai con trỏ đi từ hai đầu

Dãy đã sắp tăng, tìm hai số có tổng bằng S. Đặt một ngón tay ở đầu, một ngón ở cuối. Tổng nhỏ quá thì đẩy tay trái lên, lớn quá thì kéo tay phải xuống.

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a = {1, 4, 6, 9, 12, 15};
    int S = 18;
    int l = 0, r = a.size() - 1;
    while (l < r) {
        int t = a[l] + a[r];
        if (t == S) { cout << a[l] << " + " << a[r] << "\n"; break; }
        if (t < S) l++;
        else r--;
    }
    if (l >= r) cout << "Khong co\n";
}
```

```text ket-qua
6 + 12
```

## Chọn cái nào

| Dấu hiệu trong đề | Dùng |
| --- | --- |
| Rất nhiều câu hỏi tổng trên đoạn, dãy không đổi | mảng cộng dồn |
| Đoạn liên tiếp dài nhất/ngắn nhất, các số không âm | hai con trỏ (cửa sổ) |
| Có số âm, hỏi đoạn có tổng đúng bằng K | cộng dồn + `map` |
| Tìm cặp trong dãy đã sắp | hai con trỏ từ hai đầu |

Vì sao có số âm thì cửa sổ hỏng? Vì khi đó mở rộng thêm có thể làm tổng *giảm*, việc kéo mép trái không còn chắc chắn đúng.

## Lỗi hay gặp

- Viết `s[r] - s[l]`, mất luôn phần tử thứ l.
- Khai báo `s` kiểu `int` trong khi tổng tới 10¹⁴.
- Trong cửa sổ, cập nhật đáp án **trước** khi co lại, nên tính cả đoạn không hợp lệ.
- Quên trường hợp một phần tử đã lớn hơn S. Đoạn code trên vẫn đúng: cửa sổ rỗng, độ dài 0.

## Bài tập

1. Dùng bảng s ở phần 1, tính nhẩm tổng từ ngày 3 tới ngày 6.
2. Cho dãy nhiệt độ n ngày và số k. Tìm k ngày liên tiếp có tổng nhiệt độ lớn nhất.
3. Cho dãy số dương và S. Tìm độ dài **ngắn nhất** của đoạn liên tiếp có tổng `>= S`, không có thì in 0. Thử với `[2, 3, 1, 2, 4, 3]`, S = 7.
4. Cho dãy có thể có số âm và số K. Đếm số đoạn liên tiếp có tổng đúng bằng K. Thử với `[1, 2, -2, 3, -1]`, K = 3.

### Đáp án

**Bài 1.** s[6] − s[2] = 31 − 8 = 23.

**Bài 2.** Với mỗi i từ k tới n, xét `s[i] - s[i - k]` và lấy lớn nhất. Nhớ khởi tạo bằng đoạn đầu tiên chứ không phải 0, vì nhiệt độ có thể âm.

**Bài 3.** Lần này cập nhật đáp án **trong** vòng `while`, khi đoạn còn hợp lệ.

```python
a, S = [2, 3, 1, 2, 4, 3], 7
l = tong = 0
tot = len(a) + 1
for r, x in enumerate(a):
    tong += x
    while tong >= S:
        tot = min(tot, r - l + 1)
        tong -= a[l]
        l += 1
print(tot if tot <= len(a) else 0)
```

```text ket-qua
2
```

**Bài 4.** Đoạn (l, r] có tổng K khi `s[r] - s[l] = K`, tức `s[l] = s[r] - K`. Vừa đi vừa đếm các giá trị s đã gặp.

```python
a, K = [1, 2, -2, 3, -1], 3
da_gap = {0: 1}
s = dem = 0
for x in a:
    s += x
    dem += da_gap.get(s - K, 0)
    da_gap[s] = da_gap.get(s, 0) + 1
print(dem)
```

```text ket-qua
4
```

Bốn đoạn đó là [1, 2], [2, −2, 3], [3] và [1, 2, −2, 3, −1].
