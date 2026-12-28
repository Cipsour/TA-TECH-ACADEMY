Có những bài em làm đúng thuật toán mà vẫn mất nửa số điểm. Hai thủ phạm quen mặt: đọc dữ liệu quá chậm và số bị tràn. Học xong bài này, em biết nhìn vào giới hạn của đề để chọn đúng kiểu dữ liệu, và biết hai dòng lệnh giúp đọc cả triệu số không bị quá giờ.

## Một phép nhân ra kết quả vô lý

```cpp
#include <iostream>
using namespace std;

int main() {
    int a = 100000, b = 100000;
    cout << a * b << endl;
    return 0;
}
```

```text ket-qua
1410065408
```

Đáp án đúng là 10 tỉ. Máy không hỏng. Biến `int` có 32 bit, chứa được tối đa 2 147 483 647 (khoảng 2,1 tỉ). Kết quả lớn hơn nên bị **tràn số**.

Theo chuẩn C++, tràn số ở kiểu có dấu là hành vi không xác định: con số trên là kết quả trên máy thầy, máy khác hoặc cài đặt khác có thể ra số khác. Nguy hiểm là chương trình không báo lỗi gì cả, chỉ lặng lẽ in sai.

## Sửa: long long, nhưng phải đặt đúng chỗ

```cpp
#include <iostream>
using namespace std;

int main() {
    int a = 100000, b = 100000;
    long long sai = a * b;            // nhân xong mới cất
    long long dung = 1LL * a * b;     // nhân bằng long long ngay từ đầu
    cout << sai << endl;
    cout << dung << endl;
    return 0;
}
```

```text ket-qua
1410065408
10000000000
```

Dòng `sai` vẫn sai dù biến là `long long`. Máy tính vế phải trước: `int * int` cho ra `int`, đã tràn, rồi mới cất kết quả hỏng vào hộp to. Nhân thêm `1LL` ở đầu thì cả phép tính chuyển sang `long long`.

Cách đỡ phải nghĩ khi thi: khai báo luôn `long long a, b;` cho các biến tham gia nhân hoặc cộng dồn.

## Nhìn đề, chọn kiểu

Trước khi viết code, tính giá trị **lớn nhất có thể** của đáp án.

| Đề cho | Đáp án lớn nhất | Kiểu |
| --- | --- | --- |
| n ≤ 1000 số, mỗi số ≤ 1000 | tổng 10⁶ | `int` |
| n ≤ 10⁵ số, mỗi số ≤ 10⁹ | tổng 10¹⁴ | `long long` |
| đếm số cặp, n ≤ 10⁵ | khoảng 5 · 10⁹ | `long long` |
| cạnh ≤ 10⁹, tính diện tích | 10¹⁸ | `long long` |
| 25! | khoảng 1,55 · 10²⁵ | vượt cả `long long`, cần xử lý số lớn |

Dòng thứ ba hay bị quên nhất: từng số thì nhỏ, nhưng *số lượng cặp* lại lớn.

## Đọc nhanh

Mặc định `cin` giữ đồng bộ với `scanf` của C và mỗi lần đọc lại đẩy hết những gì đang chờ in ra màn hình. Với vài số thì không sao. Với 10⁶ số thì tốn thời gian đáng kể. Thêm hai dòng ở đầu `main`:

```text nhap
5
10 20 30 40 50
```

```cpp
#include <iostream>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    long long tong = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        tong += x;
    }
    cout << tong << "\n";
    return 0;
}
```

```text ket-qua
150
```

Hai điều đi kèm:

- Đã tắt đồng bộ thì **không trộn** `cin/cout` với `scanf/printf`.
- In nhiều dòng thì dùng `"\n"` thay `endl`. `endl` ép ghi ra ngay mỗi lần nên chậm.

## Đọc khi không biết có bao nhiêu số

Vài đề không cho n. Biểu thức `cin >> x` có giá trị đúng khi đọc được, sai khi hết dữ liệu, nên đặt thẳng vào `while`:

```text nhap
3 8 1
12 7
```

```cpp
#include <iostream>
using namespace std;

int main() {
    int x, dem = 0, lonNhat = 0;
    while (cin >> x) {
        dem++;
        if (x > lonNhat) lonNhat = x;
    }
    cout << dem << " so, lon nhat " << lonNhat << "\n";
}
```

```text ket-qua
5 so, lon nhat 12
```

Thử ở nhà bằng bàn phím thì báo hết dữ liệu bằng Ctrl+Z rồi Enter (Windows) hoặc Ctrl+D (Linux, macOS). Ở đây `lonNhat = 0` chỉ đúng khi các số không âm; có số âm thì phải khởi tạo bằng một số rất nhỏ.

## Số thực: đừng so sánh bằng ==

```cpp
#include <iostream>
#include <iomanip>
#include <cmath>
using namespace std;

int main() {
    double t = 0.1 + 0.2;
    cout << (t == 0.3 ? "bang" : "khac") << "\n";
    cout << (fabs(t - 0.3) < 1e-9 ? "bang" : "khac") << "\n";
    cout << fixed << setprecision(3) << t << "\n";
}
```

```text ket-qua
khac
bang
0.300
```

Máy lưu 0.1 dưới dạng nhị phân nên chỉ gần đúng, giống như 1/3 viết thành 0,333. Muốn so sánh, xem hiệu có đủ nhỏ không. Tốt hơn nữa: tránh số thực khi có thể. So sánh `a/b > c/d` với mẫu dương thì viết `a*d > c*b`.

## Lỗi hay gặp

- **Mã 0 điểm ở test lớn, đúng ở test nhỏ.** Nghĩ ngay tới tràn số.
- **`int mid = (l + r) / 2` với l, r gần 2 tỉ.** Tổng tràn. Viết `l + (r - l) / 2`.
- **`for (int i = 1; i * i <= n; i++)` với n tới 10¹⁸.** `i * i` tràn trước khi vượt n. Khai báo `long long i`.
- **`getline` đọc ra dòng rỗng.** Lệnh `cin >> n` trước đó để lại ký tự xuống dòng. Thêm `cin.ignore();` trước `getline`.
- **Dùng `pow(10, 2)` rồi ép về `int`.** `pow` trả số thực, có thể ra 99.999... tùy máy. Với số nguyên, tự nhân bằng vòng lặp.

## Bài tập

1. Không chạy máy, cho biết `int` có đủ không: (a) tổng 50 000 số, mỗi số ≤ 10 000; (b) tổng 50 000 số, mỗi số ≤ 100 000; (c) tích hai số ≤ 40 000.
2. Đọc n rồi n số nguyên (n ≤ 10⁶, trị tuyệt đối mỗi số ≤ 10⁹). In tổng và trung bình với 2 chữ số thập phân.
3. Lớp trưởng muốn biết n bạn bắt tay nhau từng đôi thì có bao nhiêu cái bắt tay, với n ≤ 10⁹.
4. Tìm n lớn nhất để n! còn nằm trong `long long`. Viết chương trình kiểm tra **trước khi nhân** xem có tràn không.

### Đáp án

**Bài 1.** (a) 5 · 10⁸, đủ. (b) 5 · 10⁹, không đủ. (c) 1,6 · 10⁹, đủ nhưng đã sát giới hạn.

**Bài 2.**

```text nhap
3
1000000000 1000000000 1
```

```cpp
#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    long long tong = 0, x;
    for (int i = 0; i < n; i++) { cin >> x; tong += x; }
    cout << tong << "\n" << fixed << setprecision(2) << (double)tong / n << "\n";
}
```

```text ket-qua
2000000001
666666667.00
```

**Bài 3.** Mỗi bạn bắt tay n − 1 bạn khác, mỗi cái bắt tay bị đếm hai lần, nên có `n * (n - 1) / 2`. Với n = 10⁹ thì tích trung gian gần 10¹⁸, `long long` vẫn chứa được. Nhớ khai báo `long long n`.

**Bài 4.** Trước khi nhân `gt * (n + 1)`, xem `gt` có vượt `LLONG_MAX / (n + 1)` không.

```cpp
#include <iostream>
#include <climits>
using namespace std;

int main() {
    long long gt = 1;
    int n = 1;
    while (gt <= LLONG_MAX / (n + 1)) {
        n++;
        gt *= n;
    }
    cout << n << "! = " << gt << "\n";
}
```

```text ket-qua
20! = 2432902008176640000
```
