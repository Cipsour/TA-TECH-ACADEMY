Đây là tờ tra nhanh khi luyện đề HSG: mẫu chương trình, kiểu dữ liệu, các hàm STL hay dùng và vài đoạn code ngắn em nên thuộc tới mức gõ không cần nhìn. Code dùng chuẩn C++17. Trước khi thi, hỏi kỹ xem máy chấm hỗ trợ chuẩn nào.

## Khung bài thi

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    if (fopen("BAI1.INP", "r")) {
        freopen("BAI1.INP", "r", stdin);
        freopen("BAI1.OUT", "w", stdout);
    }
    // viết bài ở đây
    return 0;
}
```

Có file `BAI1.INP` thì đọc file, không có thì đọc bàn phím, nên em thử ở nhà và nộp cùng một bản. Đổi đúng tên file theo đề, đúng cả chữ hoa chữ thường. `bits/stdc++.h` chỉ có ở trình dịch GCC; nếu báo không tìm thấy thì khai báo riêng `iostream`, `vector`, `algorithm`, `string`...

## Nhìn giới hạn, đoán thuật toán

Ước lượng thô cho C++ với thời gian 1 giây: khoảng 10⁸ phép tính đơn giản.

| n tối đa | Độ phức tạp nên nhắm | Thường là |
| --- | --- | --- |
| 20 | O(2ⁿ) | quay lui, duyệt tập con |
| 500 | O(n³) | ba vòng lặp |
| 5 000 | O(n²) | hai vòng lặp, quy hoạch động 2 chiều |
| 10⁵ – 10⁶ | O(n log n) hoặc O(n) | sắp xếp, tìm nhị phân, hai con trỏ |
| 10⁹ trở lên | O(√n) hoặc O(log n) | thử ước, lũy thừa nhanh, công thức |

## Kiểu số

| Kiểu | Giới hạn gần đúng | Dùng khi |
| --- | --- | --- |
| `int` | ±2,1 · 10⁹ | chỉ số, số lượng |
| `long long` | ±9,2 · 10¹⁸ | tổng, tích, đáp án lớn |
| `double` | đúng khoảng 15 chữ số | trung bình, hình học |

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    long long tich = 1LL * 200000 * 300000;   // 1LL ép tính bằng long long
    cout << tich << "\n";
    cout << fixed << setprecision(2) << 10.0 / 3 << "\n";
    cout << -7 / 2 << " " << -7 % 2 << "\n";  // cắt về phía 0, dư âm
    cout << (7 + 2 - 1) / 2 << "\n";          // chia làm tròn lên với số dương
}
```

```text ket-qua
60000000000
3.33
-3 -1
4
```

## vector, sort, pair

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> a = {5, 2, 8, 2, 9};
    sort(a.begin(), a.end());                       // tăng dần
    for (int x : a) cout << x << " ";
    cout << "\n";

    a.erase(unique(a.begin(), a.end()), a.end());   // bỏ trùng, phải sort trước
    cout << a.size() << "\n";
    sort(a.rbegin(), a.rend());                     // giảm dần
    cout << a[0] << "\n";

    vector<pair<int, string>> hs = {{8, "Lan"}, {9, "Minh"}, {8, "An"}};
    sort(hs.begin(), hs.end(), [](const auto& x, const auto& y) {
        if (x.first != y.first) return x.first > y.first;  // điểm giảm dần
        return x.second < y.second;                        // bằng điểm thì theo tên
    });
    for (auto& [diem, ten] : hs) cout << ten << " " << diem << "\n";
}
```

```text ket-qua
2 2 5 8 9
4
9
Minh 9
An 8
Lan 8
```

Hàm so sánh phải trả `false` khi hai phần tử bằng nhau. Dùng `<=` hoặc `>=` có thể làm chương trình chết giữa chừng.

## Tìm nhị phân có sẵn

Chỉ dùng trên dãy **đã sắp tăng**. `lower_bound` trả vị trí đầu tiên có giá trị `>= x`, `upper_bound` là `> x`. Hiệu hai vị trí là số lần x xuất hiện.

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    vector<int> a = {1, 3, 3, 3, 7, 10};
    int l = lower_bound(a.begin(), a.end(), 3) - a.begin();
    int r = upper_bound(a.begin(), a.end(), 3) - a.begin();
    cout << l << " " << r << " " << r - l << "\n";
    cout << binary_search(a.begin(), a.end(), 8) << "\n";
}
```

```text ket-qua
1 4 3
0
```

## map, set, stack, queue

| Cấu trúc | Dùng khi | Lệnh chính |
| --- | --- | --- |
| `map<K,V>` | đếm, tra theo khóa | `m[k]++`, `m.count(k)` |
| `set<T>` | tập không trùng, luôn có thứ tự | `insert`, `erase`, `count` |
| `stack<T>` | ngoặc đúng, quay lại bước trước | `push`, `top`, `pop` |
| `queue<T>` | BFS | `push`, `front`, `pop` |
| `priority_queue<T>` | luôn lấy phần tử lớn nhất | `push`, `top`, `pop` |

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    string s = "banana";
    map<char, int> dem;
    for (char c : s) dem[c]++;
    for (auto& [c, k] : dem) cout << c << k << " ";
    cout << "\n";

    priority_queue<int, vector<int>, greater<int>> nho;  // lấy số NHỎ nhất
    for (int x : {5, 1, 4}) nho.push(x);
    cout << nho.top() << "\n";
}
```

```text ket-qua
a3 b1 n2
1
```

## Xâu

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    string s = "HSG2027";
    cout << s.size() << " " << s.substr(0, 3) << " " << s.find("20") << "\n";
    int so = stoi(s.substr(3));
    cout << so + 1 << " " << to_string(so).size() << "\n";
    string t = s;
    reverse(t.begin(), t.end());
    cout << t << " " << (s == t ? "doi xung" : "khong doi xung") << "\n";
    cout << (char)tolower(s[0]) << " " << '7' - '0' << "\n";
}
```

```text ket-qua
7 HSG 3
2028 4
7202GSH khong doi xung
h 7
```

`find` không thấy thì trả `string::npos`, không phải -1. Đọc cả dòng có dấu cách: `getline(cin, s)`; nếu trước đó có `cin >>` thì thêm `cin.ignore();`.

## Số học phải thuộc

```cpp
#include <bits/stdc++.h>
using namespace std;

bool laSNT(long long n) {
    if (n < 2) return false;
    for (long long i = 2; i * i <= n; i++)
        if (n % i == 0) return false;
    return true;
}

long long luyThua(long long a, long long b, long long m) {
    long long kq = 1 % m;
    a %= m;
    while (b > 0) {
        if (b & 1) kq = kq * a % m;
        a = a * a % m;
        b >>= 1;
    }
    return kq;
}

int main() {
    cout << laSNT(97) << " " << laSNT(91) << "\n";
    cout << __gcd(24, 36) << "\n";
    cout << luyThua(2, 100, 1000000007) << "\n";

    int n = 30;                              // sàng Eratosthenes
    vector<bool> nt(n + 1, true);
    nt[0] = nt[1] = false;
    for (int i = 2; i * i <= n; i++)
        if (nt[i]) for (int j = i * i; j <= n; j += i) nt[j] = false;
    for (int i = 0; i <= n; i++) if (nt[i]) cout << i << " ";
    cout << "\n";
}
```

```text ket-qua
1 0
12
976371285
2 3 5 7 11 13 17 19 23 29
```

Bội chung nhỏ nhất: `a / __gcd(a, b) * b`. Chia trước, nhân sau để đỡ tràn.

## Lỗi hay gặp

- Mảng khai báo thiếu một ô. Đề cho n tới 100000 và em đánh số từ 1 thì cần `a[100001]` trở lên.
- Mảng lớn đặt trong `main` làm tràn ngăn xếp. Đặt ngoài `main` hoặc dùng `vector`.
- `v.size() - 1` khi `v` rỗng cho ra số khổng lồ, vì `size()` là số không âm. Viết `(int)v.size() - 1`.
- Quên đặt lại biến đếm khi đề có nhiều bộ test.
- Còn sót dòng in thử. Máy chấm coi đó là đáp án sai.

## Tự kiểm tra: gõ lại không nhìn

1. Viết khung bài thi có đọc file trong 1 phút.
2. Đếm số giá trị khác nhau của dãy n số bằng hai cách: `set` và `sort` + `unique`.
3. Cho dãy số, in ra số xuất hiện nhiều nhất; nếu bằng nhau thì in số nhỏ hơn.
4. Đếm số nguyên tố không vượt quá 10⁶.

### Đáp án

**Bài 2.** `set<int> s(a.begin(), a.end()); cout << s.size();` hoặc đoạn `erase(unique(...))` ở trên.

**Bài 3.** `map` duyệt khóa từ nhỏ tới lớn, nên chỉ cập nhật khi **lớn hơn hẳn** là tự động giữ số nhỏ.

```text nhap
7
4 2 4 9 2 1 7
```

```cpp
#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    map<int, int> dem;
    for (int i = 0, x; i < n; i++) { cin >> x; dem[x]++; }
    int tot = 0, so = 0;
    for (auto& [x, k] : dem) if (k > tot) { tot = k; so = x; }
    cout << so << " " << tot << "\n";
}
```

```text ket-qua
2 2
```

**Bài 4.** Dùng sàng với `n = 1000000` rồi đếm số ô còn `true`. Kết quả đúng là 78498.
