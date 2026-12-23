Hết bài này em viết được một chương trình C++ tính tiền mua vở: hỏi số quyển, hỏi giá, tự giảm giá khi mua nhiều, in ra số tiền phải trả. Em không cần biết C++ từ trước. Nếu đã học Python thì càng nhanh, vì tư duy giống hệt, chỉ khác cách viết.

## Viết và chạy ở đâu

C++ phải qua một bước gọi là **biên dịch**: máy đọc toàn bộ code của em, dịch thành file chạy, rồi mới chạy. Python thì đọc tới đâu chạy tới đó. Vì vậy trong C++, sai chính tả ở dòng cuối thì dòng đầu cũng chưa được chạy.

Em chọn một trong hai cách:

- **Chưa muốn cài gì:** tìm "online C++ compiler" trên trình duyệt, dán code, bấm Run.
- **Học lâu dài:** cài Code::Blocks (bản có kèm MinGW) hoặc Dev-C++. Tạo file mới, lưu tên `bai1.cpp`, bấm F9 (Code::Blocks) hoặc F11 (Dev-C++) để dịch và chạy.

## Chương trình đầu tiên

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << "Xin chao C++!" << endl;
    cout << 12 * 8000 << endl;
    return 0;
}
```

```text ket-qua
Xin chao C++!
96000
```

Đi từng dòng:

- `#include <iostream>`: xin mượn bộ công cụ nhập xuất. Không có dòng này thì máy không biết `cout` là gì.
- `using namespace std;`: để viết gọn `cout` thay vì `std::cout`.
- `int main() { ... }`: chương trình bắt đầu chạy từ đây. Mọi lệnh nằm trong cặp ngoặc nhọn.
- `cout << ...`: đẩy dữ liệu ra màn hình. `endl` là xuống dòng.
- Mỗi lệnh kết thúc bằng dấu **chấm phẩy**.

Thầy viết chữ không dấu trong code vì cửa sổ console trên Windows hay hiện sai tiếng Việt. Đi thi cũng chỉ in số và chữ không dấu.

## Biến: phải nói rõ kiểu

Python viết `so_vo = 12` là xong. C++ bắt em khai báo trước: biến này chứa loại dữ liệu nào.

| Kiểu | Chứa gì | Ví dụ |
| --- | --- | --- |
| `int` | số nguyên | `int soVo = 12;` |
| `double` | số thực | `double diem = 8.75;` |
| `char` | đúng một ký tự, nháy đơn | `char lop = 'A';` |
| `string` | chuỗi, nháy kép | `string ten = "Minh";` |
| `bool` | đúng hoặc sai | `bool dau = true;` |

Khai báo kiểu rồi thì giữ nguyên tới cuối. Biến `int` không thể tự biến thành chuỗi.

## Hỏi người dùng bằng cin

`cin >> x` đọc từ bàn phím vào biến `x`. Mẹo nhớ hướng mũi tên: `cout <<` đẩy ra màn hình, `cin >>` đẩy vào biến.

```text nhap
12 8000
```

```cpp
#include <iostream>
using namespace std;

int main() {
    int soVo, gia;
    cin >> soVo >> gia;
    cout << "Tien: " << soVo * gia << " dong" << endl;
    return 0;
}
```

```text ket-qua
Tien: 96000 dong
```

Em gõ hai số cách nhau dấu cách hay xuống dòng đều được, `cin` tự bỏ qua khoảng trắng.

## Rẽ nhánh: mua nhiều thì giảm

Cửa hàng giảm 10% cho ai mua từ 10 quyển. Điều kiện đặt trong ngoặc tròn, việc cần làm đặt trong ngoặc nhọn.

```text nhap
12 8000
```

```cpp
#include <iostream>
using namespace std;

int main() {
    int soVo, gia;
    cin >> soVo >> gia;
    int tien = soVo * gia;
    if (soVo >= 10) {
        tien = tien * 90 / 100;
        cout << "Duoc giam 10%" << endl;
    } else {
        cout << "Khong giam" << endl;
    }
    cout << "Phai tra: " << tien << endl;
    return 0;
}
```

```text ket-qua
Duoc giam 10%
Phai tra: 86400
```

Để ý `tien * 90 / 100` chứ không phải `tien * (90 / 100)`. Trong C++, hai số nguyên chia nhau cho ra số nguyên, nên `90 / 100` bằng 0 và khách được miễn phí luôn!

## Lặp: in bảng giá

```cpp
#include <iostream>
using namespace std;

int main() {
    int gia = 8000;
    for (int i = 1; i <= 5; i++) {
        cout << i << " quyen: " << i * gia << endl;
    }
    return 0;
}
```

```text ket-qua
1 quyen: 8000
2 quyen: 16000
3 quyen: 24000
4 quyen: 32000
5 quyen: 40000
```

Trong ngoặc của `for` có ba phần: bắt đầu `i = 1`; còn lặp khi `i <= 5`; sau mỗi vòng `i++` (tăng 1). Dòng này tương đương `for i in range(1, 6)` của Python.

## Lỗi hay gặp

- **Quên chấm phẩy.** Máy thường báo lỗi ở dòng *ngay sau* dòng thiếu. Thấy `expected ';'` thì nhìn lên một dòng.
- **Viết `if (a = 5)`.** Một dấu bằng là gán, lúc này `a` bị đổi thành 5 và điều kiện luôn đúng. So sánh phải là `==`.
- **Chấm phẩy sau `if (...)` hoặc `for (...)`.** Viết `for (...);` thì vòng lặp chạy không, khối lệnh bên dưới chỉ chạy một lần.
- **Dùng biến chưa gán giá trị.** `int tong;` rồi cộng dồn luôn sẽ ra số lung tung. Viết `int tong = 0;`.
- **`5 / 2` ra 2.** Muốn 2.5 thì viết `5.0 / 2`.

## Bài tập

1. Đọc chiều dài và chiều rộng (số nguyên), in chu vi và diện tích hình chữ nhật.
2. Đọc một số nguyên, in `chan` hoặc `le`. Gợi ý: `%` là phép lấy dư.
3. Đọc n, in tổng 1 + 2 + ... + n bằng vòng lặp.
4. Đọc điểm Toán, Văn, Anh (số thực). In điểm trung bình và in `Gioi` nếu trung bình từ 8.0, `Kha` nếu từ 6.5, còn lại in `Can co gang`.
5. Đọc n, in hình tam giác sao có n dòng, dòng thứ i có i dấu `*`.

### Đáp án

**Bài 1 và 2.** Chu vi là `(d + r) * 2`, diện tích `d * r`. Kiểm tra chẵn: `if (n % 2 == 0)`.

**Bài 3.**

```text nhap
100
```

```cpp
#include <iostream>
using namespace std;

int main() {
    int n, tong = 0;
    cin >> n;
    for (int i = 1; i <= n; i++) tong += i;
    cout << tong << endl;
    return 0;
}
```

```text ket-qua
5050
```

**Bài 4.** Xét từ mức cao xuống. Đã vào nhánh `else if` nghĩa là chắc chắn dưới 8.0 rồi, không cần viết thêm điều kiện đó.

```text nhap
7.5 6 8
```

```cpp
#include <iostream>
using namespace std;

int main() {
    double toan, van, anh;
    cin >> toan >> van >> anh;
    double tb = (toan + van + anh) / 3;
    cout << tb << endl;
    if (tb >= 8.0) cout << "Gioi" << endl;
    else if (tb >= 6.5) cout << "Kha" << endl;
    else cout << "Can co gang" << endl;
    return 0;
}
```

```text ket-qua
7.16667
Kha
```

**Bài 5.** Vòng ngoài chọn dòng, vòng trong in sao của dòng đó.

```text nhap
4
```

```cpp
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= i; j++) cout << "*";
        cout << endl;
    }
    return 0;
}
```

```text ket-qua
*
**
***
****
```

Làm trọn năm bài rồi, em đọc tiếp bài về nhập xuất và tràn số. Đó là chỗ người mới mất điểm nhiều nhất dù thuật toán đúng.
