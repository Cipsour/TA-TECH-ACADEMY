Thư viện là code người khác đã viết và kiểm thử, bạn chỉ việc gọi. Bài này đi qua những thư viện hay gặp trong môn nhập môn: `math`, `random`, `datetime`, `collections` có sẵn, rồi NumPy, pandas và Matplotlib phải cài thêm.

## import: mượn đồ từ kho

Python có sẵn một kho lớn gọi là **thư viện chuẩn** (standard library). Đồ trong kho không tự bày ra bàn, bạn phải `import` mới dùng được. Có ba cách viết, đề nào cũng gặp:

```python
import math
from math import sqrt
import math as m

print(math.sqrt(16))
print(sqrt(16))
print(m.sqrt(16))
```

```text ket-qua
4.0
4.0
4.0
```

Cách đầu rõ ràng nhất: nhìn `math.sqrt` là biết `sqrt` của ai. Cách hai gọn khi chỉ cần một hai món. Cách ba đặt biệt danh, thường dùng với thư viện tên dài. Đừng viết `from math import *`, nó đổ hết đồ ra bàn và có thể đè lên hàm bạn tự viết.

Các dòng `import` đặt ở đầu file.

## math: toán học

```python
import math

print(math.pi)
print(math.floor(7.9), math.ceil(7.1))
print(math.gcd(48, 18))
print(math.factorial(5))
print(math.isclose(0.1 + 0.2, 0.3))
```

```text ket-qua
3.141592653589793
7 8
6
120
True
```

`floor` làm tròn xuống, `ceil` làm tròn lên. `ceil` rất hợp với bài kiểu "37 người, mỗi xe 7 chỗ, cần mấy xe?": `math.ceil(37 / 7)`. `isclose` so hai số thực gần bằng nhau, thay cho `==`.

## random: ngẫu nhiên

```python khong-chay
import random

print(random.randint(1, 6))
print(random.choice(["An", "Bình", "Chi"]))

lop = ["An", "Bình", "Chi", "Dũng"]
random.shuffle(lop)
print(lop)
print(random.sample(range(1, 46), 6))
```

Mỗi lần chạy ra một kết quả khác nên thầy không ghi ở đây, bạn tự chạy nhé.

- `randint(1, 6)`: số nguyên từ 1 đến 6, **lấy cả 6**. Khác với `range`.
- `choice(ds)`: bốc một phần tử.
- `shuffle(ds)`: xáo trộn thẳng trên list, trả về `None`. Đừng gán.
- `sample(ds, k)`: bốc `k` phần tử không trùng.

Khi cần kết quả lặp lại được để dò lỗi, gọi `random.seed(1)` ở đầu chương trình.

## datetime: ngày tháng

Còn bao nhiêu ngày tới kỳ thi? Hai ngày trừ nhau ra một khoảng thời gian:

```python
from datetime import date, timedelta

bat_dau = date(2027, 1, 4)
thi = date(2027, 3, 1)
print((thi - bat_dau).days, "ngày")
print((bat_dau + timedelta(days=7)).strftime("%d/%m/%Y"))
```

```text ket-qua
56 ngày
11/01/2027
```

`date.today()` cho ngày hôm nay. `strftime` định dạng ngày ra chuỗi: `%d` ngày, `%m` tháng, `%Y` năm đủ bốn số.

## collections và statistics

Khuôn đếm tần số ở bài [dictionary](/tai-lieu/python-dictionary) đã có người viết sẵn, tên là `Counter`:

```python
from collections import Counter
from statistics import mean, median

phieu = ["trà sữa", "cà phê", "trà sữa", "nước cam", "trà sữa", "cà phê"]
dem = Counter(phieu)
print(dem["trà sữa"], dem["bia"])
print(dem.most_common(2))

diem = [4, 7, 9, 10, 10]
print(mean(diem), median(diem))
```

```text ket-qua
3 0
[('trà sữa', 3), ('cà phê', 2)]
8 9
```

Khóa không có thì `Counter` trả về 0, không báo lỗi. `median` là trung vị: số đứng giữa khi đã sắp xếp.

Khi thi, nếu đề ghi "không dùng thư viện" thì phải viết tay. Hãy coi thư viện là cách để *kiểm tra lại* bài viết tay của mình.

## Cài thêm thư viện bằng pip

NumPy, pandas, Matplotlib không có sẵn. **pip** là công cụ tải thư viện từ kho chung PyPI. Gõ trong terminal, không phải trong file `.py`:

```text
python -m pip install numpy pandas matplotlib
```

Viết `python -m pip` thay vì chỉ `pip` để chắc chắn cài vào đúng bản Python bạn đang dùng. Máy bạn chạy bằng `py` thì gõ `py -m pip`.

Từ đây trở xuống, bạn phải cài xong mới chạy được code.

## NumPy: tính trên cả dãy một lần

Cộng 0.5 điểm cho cả lớp với list phải viết vòng lặp. **Mảng** (array) của NumPy cho làm một phát:

```python khong-chay
import numpy as np

diem = np.array([7.5, 9.0, 4.0, 6.5])
print(diem + 0.5)
print(diem.mean(), diem.max())
print(diem >= 5)
print(diem[diem >= 5])
```

```text
[8.  9.5 4.5 7. ]
6.75 9.0
[ True  True False  True]
[7.5 9.  6.5]
```

Phép tính áp lên từng phần tử. Dòng cuối là **lọc bằng điều kiện**: giữ lại các vị trí `True`. So với list: `[1, 2] * 2` cho `[1, 2, 1, 2]`, còn `np.array([1, 2]) * 2` cho `[2 4]`.

Mảng hai chiều là bảng số, có hàng và cột:

```python khong-chay
import numpy as np

bang = np.array([[8, 7, 9], [5, 6, 4]])
print(bang.shape)
print(bang[0, 2])
print(bang.mean(axis=1))
```

```text
(2, 3)
9
[8. 5.]
```

`shape` là 2 hàng 3 cột. `bang[0, 2]` là hàng 0 cột 2. `axis=1` tính theo từng hàng, tức điểm trung bình mỗi bạn. `axis=0` tính theo từng cột, tức trung bình mỗi môn.

## pandas: Excel trong Python

**DataFrame** là một bảng có tên cột. Bạn làm được phần lớn những gì hay làm trong Excel:

```python khong-chay
import pandas as pd

df = pd.DataFrame({
    "ten": ["An", "Bình", "Chi", "Dũng"],
    "lop": ["A", "B", "A", "B"],
    "diem": [8, 4.5, 9, 6],
})
print(df[df["diem"] >= 5])
print(df.groupby("lop")["diem"].mean())
```

```text
    ten lop  diem
0    An   A   8.0
2   Chi   A   9.0
3  Dũng   B   6.0
lop
A    8.50
B    5.25
Name: diem, dtype: float64
```

- `df["diem"]` lấy một cột. `df[điều_kiện]` lọc các hàng.
- `groupby("lop")` gom hàng theo lớp rồi tính, chính là khuôn gom nhóm bằng dict bạn từng viết tay.
- Dữ liệu thật thường đọc từ tệp: `pd.read_csv("lop.csv")`.

Cột số ngoài cùng bên trái là **chỉ mục** của hàng. Sau khi lọc, nó giữ số cũ nên nhảy từ 0 sang 2, không phải lỗi.

## Matplotlib: vẽ biểu đồ

```python khong-chay
import matplotlib.pyplot as plt

mon = ["Toán", "Lý", "Python"]
diem = [7, 6, 8.5]
plt.bar(mon, diem)
plt.title("Điểm học kỳ 1")
plt.ylabel("Điểm")
plt.ylim(0, 10)
plt.savefig("diem.png")
plt.show()
```

Một cửa sổ hiện ra với ba cột. `bar` vẽ cột để so sánh, `plot` vẽ đường để xem thay đổi theo thời gian, `hist` xem điểm số phân bố ra sao. Gọi `savefig` **trước** `show`, nếu làm ngược thì ảnh lưu ra thường bị trắng.

## Lỗi hay gặp

**Chưa cài hoặc cài nhầm chỗ.**

```python loi
import thu_vien_khong_co
```

```text
Traceback (most recent call last):
  File "bai15.py", line 1, in <module>
    import thu_vien_khong_co
ModuleNotFoundError: No module named 'thu_vien_khong_co'
```

Với NumPy và các bạn của nó, chạy lại lệnh `python -m pip install`. Đã cài mà vẫn báo thì VS Code đang dùng bản Python khác: bấm vào số phiên bản ở góc dưới bên phải để chọn lại.

**Đặt tên file là `random.py`, `numpy.py`, `pandas.py`.** Python nạp nhầm file của bạn. Đổi tên file là xong.

**Gọi hàm thiếu tên thư viện.** `import math` rồi viết `sqrt(16)` thì gặp `NameError: name 'sqrt' is not defined`.

**Hai mảng NumPy lệch độ dài.**

```text
ValueError: operands could not be broadcast together with shapes (3,) (2,)
```

In `.shape` của cả hai để xem mảng nào thiếu.

## Bài tập

1. 137 sinh viên đi thực tế, mỗi xe 45 chỗ. Dùng `math` tính số xe.
2. Viết hàm `tung_xuc_xac(n)` tung `n` lần, trả về dict số lần ra mỗi mặt.
3. Nhập ngày sinh của bạn vào code, tính tới ngày 01/01/2027 bạn sống được bao nhiêu ngày.
4. Dùng `Counter` tìm 2 ký tự xuất hiện nhiều nhất trong `"mississippi"`.
5. (NumPy) Cho mảng điểm `[3, 7, 5, 10, 4]`. In số bạn đậu và điểm trung bình của nhóm đậu.
6. (pandas) Từ DataFrame trong bài, thêm cột `ket_qua` ghi "Đậu" hoặc "Trượt" rồi sắp giảm dần theo điểm.

### Đáp án

**Bài 1.**

```python
import math
print(math.ceil(137 / 45))
```

```text ket-qua
4
```

**Bài 2.** Kết quả ngẫu nhiên, nhưng tổng số lần luôn phải bằng `n`. Kiểm thử điều chắc chắn đó.

```python
import random

def tung_xuc_xac(n):
    dem = {mat: 0 for mat in range(1, 7)}
    for _ in range(n):
        dem[random.randint(1, 6)] += 1
    return dem

kq = tung_xuc_xac(600)
assert sum(kq.values()) == 600
print(len(kq))
```

```text ket-qua
6
```

`{mat: 0 for mat in range(1, 7)}` tạo nhanh một dict gồm sáu mặt, mặt nào cũng bắt đầu từ 0. Tên `_` là cách nói "mình không cần biến này".

**Bài 3.** Ví dụ sinh ngày 15/08/2008.

```python
from datetime import date
print((date(2027, 1, 1) - date(2008, 8, 15)).days)
```

```text ket-qua
6713
```

**Bài 4.** Hai ký tự `i` và `s` cùng xuất hiện 4 lần.

```python
from collections import Counter
print(Counter("mississippi").most_common(2))
```

```text ket-qua
[('i', 4), ('s', 4)]
```

**Bài 5.** `True` được tính là 1 nên `sum` trên mảng điều kiện chính là đếm.

```python khong-chay
import numpy as np
diem = np.array([3, 7, 5, 10, 4])
dau = diem >= 5
print(dau.sum())
print(diem[dau].mean())
```

```text
3
7.333333333333333
```

**Bài 6.** `np.where(điều_kiện, a, b)` chọn `a` ở những hàng đúng và `b` ở những hàng sai, giống `if – else` cho cả cột.

```python khong-chay
import numpy as np
import pandas as pd

df = pd.DataFrame({
    "ten": ["An", "Bình", "Chi", "Dũng"],
    "diem": [8, 4.5, 9, 6],
})
df["ket_qua"] = np.where(df["diem"] >= 5, "Đậu", "Trượt")
print(df.sort_values("diem", ascending=False))
```

```text
    ten  diem ket_qua
2   Chi   9.0     Đậu
0    An   8.0     Đậu
3  Dũng   6.0     Đậu
1  Bình   4.5   Trượt
```
