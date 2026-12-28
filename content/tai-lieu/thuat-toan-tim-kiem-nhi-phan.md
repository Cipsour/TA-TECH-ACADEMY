Thầy nghĩ một số từ 1 tới 100. Em đoán, thầy chỉ trả lời "lớn hơn", "nhỏ hơn" hoặc "đúng". Em sẽ chắc chắn đoán ra trong tối đa 7 lần, nếu lần nào cũng đoán số ở giữa. Bài này biến trò chơi đó thành thuật toán, rồi dùng nó cho những đề mà thoạt nhìn chẳng thấy "tìm kiếm" ở đâu.

## Ý tưởng: mỗi câu hỏi bỏ đi một nửa

Đoán 50, thầy nói "lớn hơn": 50 số đầu bị loại. Đoán 75, "nhỏ hơn": còn 51 tới 74. Cứ thế, 100 → 50 → 25 → 12 → 6 → 3 → 1.

Điều kiện bắt buộc: dãy phải **đã sắp xếp**. Nếu dãy lộn xộn thì câu "lớn hơn" không loại được bên nào.

## Tìm một số trong dãy

Giữ hai mốc `trai` và `phai`. Số cần tìm, nếu có, luôn nằm trong đoạn từ `trai` tới `phai`.

```python
def tim(a, x):
    trai, phai = 0, len(a) - 1
    while trai <= phai:
        giua = (trai + phai) // 2
        print(f"doan [{trai}, {phai}], xem a[{giua}] = {a[giua]}")
        if a[giua] == x:
            return giua
        if a[giua] < x:
            trai = giua + 1
        else:
            phai = giua - 1
    return -1

a = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
print("Vi tri:", tim(a, 23))
print("Vi tri:", tim(a, 40))
```

```text ket-qua
doan [0, 9], xem a[4] = 16
doan [5, 9], xem a[7] = 56
doan [5, 6], xem a[5] = 23
Vi tri: 5
doan [0, 9], xem a[4] = 16
doan [5, 9], xem a[7] = 56
doan [5, 6], xem a[5] = 23
doan [6, 6], xem a[6] = 38
Vi tri: -1
```

Khi `trai` vượt qua `phai`, đoạn rỗng: không có số cần tìm. Độ phức tạp là O(log n).

## Tìm vị trí đầu tiên thỏa điều kiện

Đề HSG ít khi hỏi "có số 23 không". Thường là "có bao nhiêu bạn đạt **từ** 8 điểm trở lên". Lúc đó ta cần vị trí đầu tiên có giá trị `>= x`.

```cpp
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int viTriDau(const vector<int>& a, int x) {
    int trai = 0, phai = a.size();       // phai = n nghĩa là "không có"
    while (trai < phai) {
        int giua = trai + (phai - trai) / 2;
        if (a[giua] >= x) phai = giua;   // giua có thể là đáp án, giữ lại
        else trai = giua + 1;            // giua chắc chắn không phải
    }
    return trai;
}

int main() {
    vector<int> diem = {4, 5, 6, 7, 8, 8, 9, 10};
    int p = viTriDau(diem, 8);
    cout << "Tu 8 diem: " << diem.size() - p << " ban\n";
    cout << (lower_bound(diem.begin(), diem.end(), 8) - diem.begin() == p) << "\n";
}
```

```text ket-qua
Tu 8 diem: 4 ban
1
```

Hàm có sẵn `lower_bound` của C++ làm đúng việc này. Trong Python là `bisect_left`:

```python
from bisect import bisect_left, bisect_right

diem = [4, 5, 6, 7, 8, 8, 9, 10]
print(len(diem) - bisect_left(diem, 8))
print(bisect_right(diem, 8) - bisect_left(diem, 8))
```

```text ket-qua
4
2
```

Dòng thứ hai đếm số bạn được đúng 8 điểm.

## Tìm nhị phân theo đáp án

Đây là chỗ hay nhất. Xem đề sau.

> Trường có 3 máy in. Máy in một trang mất lần lượt 2, 3 và 5 giây. Cần in 20 trang, các máy chạy cùng lúc. Ít nhất bao nhiêu giây thì xong?

Tính thẳng ra đáp án thì khó. Nhưng nếu ai đó hỏi "**trong T giây có kịp không?**" thì quá dễ: máy thứ i in được `T // t[i]` trang, cộng lại xem đủ 20 chưa.

Và câu trả lời có tính chất quý: T giây đã kịp thì T + 1 giây cũng kịp. Dãy trả lời có dạng *không, không, ..., không, có, có, có*. Tìm chữ "có" đầu tiên chính là tìm nhị phân.

```python
may = [2, 3, 5]
can = 20

def kip(t):
    return sum(t // m for m in may) >= can

trai, phai = 0, min(may) * can      # chắc chắn kịp: máy nhanh nhất làm một mình
while trai < phai:
    giua = (trai + phai) // 2
    if kip(giua):
        phai = giua
    else:
        trai = giua + 1
print(trai, [trai // m for m in may])
print(kip(trai - 1), kip(trai))
```

```text ket-qua
20 [10, 6, 4]
False True
```

Công thức chung cho dạng này:

1. Đề hỏi "nhỏ nhất sao cho..." hoặc "lớn nhất sao cho...".
2. Viết hàm kiểm tra một giá trị T cụ thể.
3. Chứng minh được: đúng tại T thì đúng tại mọi giá trị về một phía.
4. Chọn hai đầu mút chắc chắn bao đáp án, rồi chia đôi.

## Lỗi hay gặp

- **Quên sắp xếp.** Code không báo lỗi, chỉ trả về kết quả sai.
- **Lặp mãi không dừng.** Trong kiểu `while trai < phai`, viết `trai = giua` thay vì `giua + 1` thì khi còn hai phần tử, `trai` đứng yên mãi. Trường hợp cần `trai = giua` (tìm giá trị *lớn nhất* thỏa mãn), phải lấy giữa làm tròn lên: `(trai + phai + 1) // 2`.
- **Trộn hai kiểu.** `trai <= phai` đi với `giua - 1` và `giua + 1`. `trai < phai` đi với `phai = giua`. Chọn một kiểu, thuộc kiểu đó.
- **Đầu mút quá nhỏ.** Nếu đáp án nằm ngoài đoạn ban đầu thì tìm cách mấy cũng sai.
- **Tràn số** khi tổng trong hàm kiểm tra lớn. Dùng `long long`.

## Bài tập

1. Chơi trò đoán số từ 1 tới 1000 thì cần tối đa bao nhiêu lần?
2. Cho dãy tăng dần và số x. In vị trí **cuối cùng** của x, không có thì in -1.
3. Tìm phần nguyên của căn bậc hai của n (n ≤ 10¹⁸) mà không dùng hàm `sqrt`.
4. Có n khúc gỗ dài `a[i]` cm. Cần cắt ra ít nhất k đoạn **bằng nhau**, dài nhất có thể, độ dài nguyên. Không được nối các đoạn. Thử với `a = [80, 74, 43, 54]`, k = 11.

### Đáp án

**Bài 1.** 10 lần, vì 2¹⁰ = 1024 > 1000 còn 2⁹ = 512 chưa đủ.

**Bài 2.** Lấy `p = bisect_right(a, x) - 1`. Nếu `p >= 0` và `a[p] == x` thì in p, ngược lại in -1.

**Bài 3.** Tìm số lớn nhất có bình phương không vượt n, nên lấy giữa làm tròn lên.

```text nhap
99
```

```cpp
#include <iostream>
using namespace std;

int main() {
    long long n;
    cin >> n;
    long long trai = 0, phai = 1000000000;
    while (trai < phai) {
        long long giua = (trai + phai + 1) / 2;
        if (giua * giua <= n) trai = giua;
        else phai = giua - 1;
    }
    cout << trai << "\n";
}
```

```text ket-qua
9
```

**Bài 4.** Đoạn dài L cắt được `a[i] // L` đoạn từ khúc i. L càng dài thì càng ít đoạn, nên chia đôi theo L.

```python
a, k = [80, 74, 43, 54], 11
trai, phai = 0, max(a)
while trai < phai:
    giua = (trai + phai + 1) // 2
    if sum(x // giua for x in a) >= k:
        trai = giua
    else:
        phai = giua - 1
print(trai)
```

```text ket-qua
20
```

Độ dài 20 cho 4 + 3 + 2 + 2 = 11 đoạn, vừa đủ. Độ dài 21 chỉ được 3 + 3 + 2 + 2 = 10.
