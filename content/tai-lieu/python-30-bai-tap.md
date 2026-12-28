30 bài, chia tám chủ đề, từ dễ tới khó trong mỗi phần. Đáp án có ngay dưới từng phần nhưng được gập lại. Thỏa thuận nhé: tự làm ít nhất 15 phút rồi mới mở.

Cách dùng hiệu quả nhất: làm một phần sau khi học xong bài tương ứng. Bài nào phải mở đáp án thì đánh dấu lại, ba ngày sau làm lại từ trang trắng. Đáp án chỉ là *một* cách làm. Cách của bạn khác mà vẫn đúng với mọi ví dụ thì vẫn là đúng.

## Phần 1. Biến, toán tử, nhập xuất

**Bài 1.** Nhập giá gốc và phần trăm giảm. In giá sau giảm, làm tròn đến đồng.

**Bài 2.** Nhập nhiệt độ F, in nhiệt độ C với một chữ số thập phân: C = (F - 32) × 5 / 9.

**Bài 3.** Bây giờ là `h` giờ (0–23). Nhập `h` và số giờ `k`, in xem `k` giờ nữa là mấy giờ. Ví dụ 22 giờ, thêm 5 giờ là 3 giờ.

### Đáp án

**Bài 1.**

```text nhap
250000
15
```

```python
gia = int(input("Giá gốc: "))
giam = float(input("Giảm (%): "))
con_lai = gia * (1 - giam / 100)
print(f"Phải trả: {con_lai:,.0f} đồng")
```

```text
Giá gốc: 250000
Giảm (%): 15
Phải trả: 212,500 đồng
```

**Bài 2.** Nhớ ngoặc quanh `f - 32`.

```text nhap
100
```

```python
f = float(input("Độ F: "))
print(f"{(f - 32) * 5 / 9:.1f} độ C")
```

```text
Độ F: 100
37.8 độ C
```

**Bài 3.** Đồng hồ quay vòng 24 giờ, nghĩ ngay tới phần dư.

```text nhap
22
5
```

```python
h = int(input("Bây giờ: "))
k = int(input("Thêm: "))
print((h + k) % 24, "giờ")
```

```text
Bây giờ: 22
Thêm: 5
3 giờ
```

## Phần 2. Điều kiện

**Bài 4.** Nhập một ký tự chữ cái không dấu, in "nguyên âm" (a, e, i, o, u, kể cả hoa) hoặc "phụ âm".

**Bài 5.** Vé xe buýt: dưới 6 tuổi miễn phí; sinh viên 3000 đồng; từ 60 tuổi miễn phí; còn lại 7000. Viết hàm `gia_ve(tuoi, la_sinh_vien)`.

**Bài 6.** Giải phương trình bậc nhất ax + b = 0. Xét đủ trường hợp `a = 0`.

**Bài 7.** Nhập tháng và năm, in số ngày của tháng đó, có tính năm nhuận.

### Đáp án

**Bài 4.**

```text nhap
E
```

```python
c = input("Chữ cái: ").lower()
if c in "aeiou":
    print("nguyên âm")
else:
    print("phụ âm")
```

```text
Chữ cái: E
nguyên âm
```

**Bài 5.** Hai nhóm miễn phí gộp bằng `or`. Xét trước, vì người 62 tuổi đi học vẫn được miễn phí.

```python
def gia_ve(tuoi, la_sinh_vien):
    if tuoi < 6 or tuoi >= 60:
        return 0
    if la_sinh_vien:
        return 3000
    return 7000

assert gia_ve(5, False) == 0
assert gia_ve(6, False) == 7000
assert gia_ve(19, True) == 3000
assert gia_ve(60, True) == 0
print("OK")
```

```text ket-qua
OK
```

**Bài 6.**

```python
def giai(a, b):
    if a != 0:
        return f"x = {-b / a}"
    if b == 0:
        return "Vô số nghiệm"
    return "Vô nghiệm"

print(giai(2, -6))
print(giai(0, 0))
print(giai(0, 5))
```

```text ket-qua
x = 3.0
Vô số nghiệm
Vô nghiệm
```

**Bài 7.**

```python
def so_ngay(thang, nam):
    if thang == 2:
        nhuan = (nam % 4 == 0 and nam % 100 != 0) or nam % 400 == 0
        return 29 if nhuan else 28
    if thang in (4, 6, 9, 11):
        return 30
    return 31

print(so_ngay(2, 2024), so_ngay(2, 2026), so_ngay(4, 2026), so_ngay(12, 2026))
```

```text ket-qua
29 28 30 31
```

## Phần 3. Vòng lặp

**Bài 8.** Tính S = 1 + 1/2 + 1/3 + … + 1/n với n = 10, làm tròn 4 chữ số.

**Bài 9.** In các số từ 1 đến 20. Chia hết cho 3 thì in "Fizz", cho 5 thì "Buzz", cho cả hai thì "FizzBuzz". In trên một dòng.

**Bài 10.** Một tờ giấy dày 0.1 mm. Gấp đôi bao nhiêu lần thì dày hơn 1 mét (giả sử gấp mãi được)?

**Bài 11.** In hình chữ nhật rỗng bằng dấu `*`, cao 4, rộng 7.

**Bài 12.** Bài toán cổ: vừa gà vừa chó, bó lại cho tròn, ba mươi sáu con, một trăm chân chẵn. Dùng vòng lặp tìm số gà, số chó.

### Đáp án

**Bài 8.**

```python
s = 0
for i in range(1, 11):
    s += 1 / i
print(round(s, 4))
```

```text ket-qua
2.929
```

Kết quả 2.9290, Python không in số 0 ở cuối. Muốn thấy đủ thì dùng `f"{s:.4f}"`.

**Bài 9.** Phải xét "chia hết cho cả hai" trước tiên.

```python
for i in range(1, 21):
    if i % 15 == 0:
        print("FizzBuzz", end=" ")
    elif i % 3 == 0:
        print("Fizz", end=" ")
    elif i % 5 == 0:
        print("Buzz", end=" ")
    else:
        print(i, end=" ")
print()
```

```text ket-qua
1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz 16 17 Fizz 19 Buzz
```

**Bài 10.** Không biết trước số lần nên dùng `while`. 1 mét là 1000 mm.

```python
day = 0.1
lan = 0
while day <= 1000:
    day *= 2
    lan += 1
print(lan, "lần, dày", day, "mm")
```

```text ket-qua
14 lần, dày 1638.4 mm
```

**Bài 11.** Hàng đầu và hàng cuối đặc, hàng giữa chỉ có hai dấu sao ở rìa.

```python
cao = 4
rong = 7
for i in range(1, cao + 1):
    if i == 1 or i == cao:
        print("*" * rong)
    else:
        print("*" + " " * (rong - 2) + "*")
```

```text ket-qua
*******
*     *
*     *
*******
```

**Bài 12.** Thử từng số gà, số chó suy ra được nên không cần vòng lặp thứ hai.

```python
for ga in range(37):
    cho = 36 - ga
    if ga * 2 + cho * 4 == 100:
        print(f"{ga} gà, {cho} chó")
```

```text ket-qua
22 gà, 14 chó
```

## Phần 4. Hàm và kiểm thử

**Bài 13.** Viết `la_chinh_phuong(n)` với n nguyên không âm, chỉ dùng số nguyên. Kèm kiểm thử.

**Bài 14.** Viết `dem_nguyen_to(a, b)` đếm số nguyên tố trong đoạn từ `a` tới `b`, tính cả hai đầu. Tách một hàm phụ.

**Bài 15.** Mật khẩu mạnh có ít nhất 8 ký tự, có chữ hoa, chữ thường và chữ số. Viết `mat_khau_manh(s)` cùng ít nhất 5 `assert`.

### Đáp án

**Bài 13.**

```python
def la_chinh_phuong(n):
    i = 0
    while i * i < n:
        i += 1
    return i * i == n

assert la_chinh_phuong(0) and la_chinh_phuong(1) and la_chinh_phuong(49)
assert not la_chinh_phuong(2) and not la_chinh_phuong(48)
print("OK")
```

```text ket-qua
OK
```

**Bài 14.**

```python
def la_nguyen_to(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True

def dem_nguyen_to(a, b):
    dem = 0
    for n in range(a, b + 1):
        if la_nguyen_to(n):
            dem += 1
    return dem

assert dem_nguyen_to(1, 10) == 4
assert dem_nguyen_to(7, 7) == 1
assert dem_nguyen_to(8, 10) == 0
print(dem_nguyen_to(1, 100))
```

```text ket-qua
25
```

**Bài 15.** Mỗi điều kiện một biến cờ. Mỗi `assert` sai đúng một điều kiện, nhờ đó biết hàm có kiểm tra đủ không.

```python
def mat_khau_manh(s):
    co_hoa = False
    co_thuong = False
    co_so = False
    for c in s:
        if c.isupper():
            co_hoa = True
        elif c.islower():
            co_thuong = True
        elif c.isdigit():
            co_so = True
    return len(s) >= 8 and co_hoa and co_thuong and co_so

assert mat_khau_manh("Python123")
assert not mat_khau_manh("Py123")
assert not mat_khau_manh("python123")
assert not mat_khau_manh("PYTHON123")
assert not mat_khau_manh("PythonHay")
print("OK")
```

```text ket-qua
OK
```

## Phần 5. List và tuple

**Bài 16.** Viết `tach_chan_le(ds)` trả về hai list: các số chẵn và các số lẻ.

**Bài 17.** Viết `xoay_phai(ds, k)` xoay list sang phải k vị trí. `[1, 2, 3, 4, 5]` xoay 2 thành `[4, 5, 1, 2, 3]`. `k` có thể lớn hơn độ dài.

**Bài 18.** Viết `day_tang_dai_nhat(ds)` trả về độ dài đoạn liên tiếp tăng dần dài nhất. `[1, 3, 2, 4, 6, 5]` cho 3 (đoạn 2, 4, 6).

**Bài 19.** Ma trận là list các list. Viết `chuyen_vi(m)` đổi hàng thành cột.

### Đáp án

**Bài 16.**

```python
def tach_chan_le(ds):
    chan = []
    le = []
    for x in ds:
        if x % 2 == 0:
            chan.append(x)
        else:
            le.append(x)
    return chan, le

print(tach_chan_le([3, 4, 7, 10]))
```

```text ket-qua
([4, 10], [3, 7])
```

**Bài 17.** Cắt lát ở vị trí `len(ds) - k`. Phép `%` xử lý `k` quá lớn. List rỗng phải chặn trước, nếu không sẽ chia dư cho 0.

```python
def xoay_phai(ds, k):
    if not ds:
        return []
    k = k % len(ds)
    cat = len(ds) - k
    return ds[cat:] + ds[:cat]

assert xoay_phai([1, 2, 3, 4, 5], 2) == [4, 5, 1, 2, 3]
assert xoay_phai([1, 2, 3], 3) == [1, 2, 3]
assert xoay_phai([1, 2, 3], 4) == [3, 1, 2]
assert xoay_phai([], 4) == []
print("OK")
```

```text ket-qua
OK
```

**Bài 18.** Đi một lượt, đang tăng thì nối dài, đứt thì đếm lại từ 1.

```python
def day_tang_dai_nhat(ds):
    if not ds:
        return 0
    dai = 1
    ky_luc = 1
    for i in range(1, len(ds)):
        if ds[i] > ds[i - 1]:
            dai += 1
        else:
            dai = 1
        if dai > ky_luc:
            ky_luc = dai
    return ky_luc

assert day_tang_dai_nhat([1, 3, 2, 4, 6, 5]) == 3
assert day_tang_dai_nhat([5, 4, 3]) == 1
assert day_tang_dai_nhat([1, 2, 3]) == 3
assert day_tang_dai_nhat([]) == 0
print("OK")
```

```text ket-qua
OK
```

**Bài 19.** Cột thứ `j` gồm phần tử `j` của từng hàng.

```python
def chuyen_vi(m):
    kq = []
    for j in range(len(m[0])):
        cot = []
        for hang in m:
            cot.append(hang[j])
        kq.append(cot)
    return kq

print(chuyen_vi([[1, 2, 3], [4, 5, 6]]))
```

```text ket-qua
[[1, 4], [2, 5], [3, 6]]
```

## Phần 6. Dictionary và set

**Bài 20.** Viết `gop(a, b)` gộp hai dict tồn kho. Món có ở cả hai thì cộng số lượng, không làm đổi `a` và `b`.

**Bài 21.** Viết `la_dao_chu(s, t)` kiểm tra hai từ có phải đảo chữ của nhau không, ví dụ "listen" và "silent".

**Bài 22.** Cho list tuple (tên, môn, điểm). Tạo dict lồng `{tên: {môn: điểm}}`.

**Bài 23.** Ba danh sách đăng ký ba câu lạc bộ. In những bạn tham gia ít nhất hai câu lạc bộ, theo thứ tự ABC.

### Đáp án

**Bài 20.**

```python
def gop(a, b):
    kq = a.copy()
    for mon, sl in b.items():
        kq[mon] = kq.get(mon, 0) + sl
    return kq

kho1 = {"bút": 5, "vở": 2}
kho2 = {"vở": 3, "tẩy": 1}
print(gop(kho1, kho2))
print(kho1)
```

```text ket-qua
{'bút': 5, 'vở': 5, 'tẩy': 1}
{'bút': 5, 'vở': 2}
```

**Bài 21.** Hai từ là đảo chữ khi số lần xuất hiện của từng chữ cái giống nhau.

```python
def dem_chu(s):
    dem = {}
    for c in s.lower():
        dem[c] = dem.get(c, 0) + 1
    return dem

def la_dao_chu(s, t):
    return dem_chu(s) == dem_chu(t)

assert la_dao_chu("listen", "Silent")
assert not la_dao_chu("aab", "abb")
print("OK")
```

```text ket-qua
OK
```

So `set(s) == set(t)` là sai, ca thứ hai chứng minh điều đó.

**Bài 22.**

```python
du_lieu = [("An", "Toán", 8), ("Bình", "Toán", 6), ("An", "Lý", 7)]
bang = {}
for ten, mon, diem in du_lieu:
    if ten not in bang:
        bang[ten] = {}
    bang[ten][mon] = diem
print(bang)
print(bang["An"]["Lý"])
```

```text ket-qua
{'An': {'Toán': 8, 'Lý': 7}, 'Bình': {'Toán': 6}}
7
```

**Bài 23.** Ít nhất hai nghĩa là nằm trong giao của một cặp nào đó.

```python
nhac = {"An", "Bình", "Chi"}
bong_da = {"Bình", "Dũng"}
co_vua = {"Chi", "Dũng", "Hà"}
nhieu = (nhac & bong_da) | (nhac & co_vua) | (bong_da & co_vua)
print(sorted(nhieu))
```

```text ket-qua
['Bình', 'Chi', 'Dũng']
```

## Phần 7. Tìm kiếm, sắp xếp, đệ quy

**Bài 24.** Viết `sap_xep_chen(ds)` sắp tăng dần tại chỗ bằng thuật toán chèn: lấy từng phần tử, đẩy lùi các phần tử lớn hơn, đặt vào chỗ trống.

**Bài 25.** Viết `tron(a, b)` trộn hai list đã sắp tăng dần thành một list tăng dần, không dùng `sort` hay `sorted`.

**Bài 26.** Viết đệ quy `nhi_phan(n)` trả về chuỗi biểu diễn nhị phân của n. Ví dụ 10 cho `"1010"`.

**Bài 27.** Viết tìm kiếm nhị phân bằng đệ quy, trả về `True` hoặc `False`.

### Đáp án

**Bài 24.**

```python
def sap_xep_chen(ds):
    for i in range(1, len(ds)):
        x = ds[i]
        j = i - 1
        while j >= 0 and ds[j] > x:
            ds[j + 1] = ds[j]
            j -= 1
        ds[j + 1] = x

a = [7, 3, 9, 1]
sap_xep_chen(a)
print(a)
```

```text ket-qua
[1, 3, 7, 9]
```

**Bài 25.** Hai ngón tay chỉ vào đầu hai list, bên nào nhỏ hơn thì lấy. Hết một bên thì chép nốt bên kia.

```python
def tron(a, b):
    kq = []
    i = 0
    j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            kq.append(a[i])
            i += 1
        else:
            kq.append(b[j])
            j += 1
    return kq + a[i:] + b[j:]

assert tron([1, 4, 9], [2, 4, 10, 12]) == [1, 2, 4, 4, 9, 10, 12]
assert tron([], [3]) == [3]
print("OK")
```

```text ket-qua
OK
```

**Bài 26.** Bit cuối là `n % 2`, phần trước là nhị phân của `n // 2`.

```python
def nhi_phan(n):
    if n < 2:
        return str(n)
    return nhi_phan(n // 2) + str(n % 2)

print(nhi_phan(10), nhi_phan(0), nhi_phan(255))
```

```text ket-qua
1010 0 11111111
```

**Bài 27.** Có hai trường hợp cơ sở: đoạn rỗng, và gặp đúng ở giữa.

```python
def co_trong(ds, x):
    if not ds:
        return False
    giua = len(ds) // 2
    if ds[giua] == x:
        return True
    if ds[giua] < x:
        return co_trong(ds[giua + 1:], x)
    return co_trong(ds[:giua], x)

so = [2, 5, 8, 11, 14]
assert all(co_trong(so, x) for x in so)
assert not co_trong(so, 6)
assert not co_trong([], 1)
print("OK")
```

```text ket-qua
OK
```

## Phần 8. Lớp, ngoại lệ, tệp

**Bài 28.** Viết lớp `PhanSo(tu, mau)`. Mẫu bằng 0 thì ném `ValueError`. Tự rút gọn khi tạo. Có `__str__` và phương thức `cong(khac)` trả về phân số mới.

**Bài 29.** Viết lớp `NhanVien` có `ten`, `luong_ngay`, `so_ngay` và phương thức `luong()`. Lớp con `QuanLy` được thêm phụ cấp. In bảng lương của một list lẫn cả hai loại.

**Bài 30.** Viết chương trình sổ chi tiêu: đọc `chi.txt` mỗi dòng dạng `loại,số tiền`, bỏ qua dòng hỏng, cộng theo từng loại, ghi `tong.txt` sắp giảm dần theo tiền. Tệp chưa có thì báo một câu rồi kết thúc êm.

### Đáp án

**Bài 28.** Hàm `ucln` là thuật toán Euclid ở bài đệ quy.

```python
def ucln(a, b):
    if b == 0:
        return a
    return ucln(b, a % b)

class PhanSo:
    def __init__(self, tu, mau):
        if mau == 0:
            raise ValueError("Mẫu số phải khác 0")
        uoc = ucln(abs(tu), abs(mau))
        if mau < 0:
            uoc = -uoc
        self.tu = tu // uoc
        self.mau = mau // uoc

    def __str__(self):
        return f"{self.tu}/{self.mau}"

    def cong(self, khac):
        tu = self.tu * khac.mau + khac.tu * self.mau
        return PhanSo(tu, self.mau * khac.mau)

print(PhanSo(1, 2).cong(PhanSo(1, 6)))
print(PhanSo(3, -6))
try:
    PhanSo(1, 0)
except ValueError as e:
    print("Lỗi:", e)
```

```text ket-qua
2/3
-1/2
Lỗi: Mẫu số phải khác 0
```

**Bài 29.** Vòng lặp không cần biết ai là quản lý. Mỗi đối tượng tự biết cách tính lương của mình.

```python
class NhanVien:
    def __init__(self, ten, luong_ngay, so_ngay):
        self.ten = ten
        self.luong_ngay = luong_ngay
        self.so_ngay = so_ngay

    def luong(self):
        return self.luong_ngay * self.so_ngay

class QuanLy(NhanVien):
    def __init__(self, ten, luong_ngay, so_ngay, phu_cap):
        super().__init__(ten, luong_ngay, so_ngay)
        self.phu_cap = phu_cap

    def luong(self):
        return super().luong() + self.phu_cap

ds = [NhanVien("An", 300000, 22), QuanLy("Bình", 500000, 20, 2000000)]
for nv in ds:
    print(f"{nv.ten:<6}{nv.luong():>12,}")
```

```text ket-qua
An       6,600,000
Bình    12,000,000
```

**Bài 30.** Chia ba hàm: đọc, tính, ghi. Đoạn đầu tạo dữ liệu mẫu để bạn chạy thử được ngay.

```python
def doc_chi(duong_dan):
    ds = []
    with open(duong_dan, encoding="utf-8") as f:
        for dong in f:
            try:
                loai, tien = dong.strip().split(",")
                ds.append((loai, int(tien)))
            except ValueError:
                print("Bỏ qua:", dong.strip())
    return ds

def cong_theo_loai(ds):
    tong = {}
    for loai, tien in ds:
        tong[loai] = tong.get(loai, 0) + tien
    return tong

def ghi_tong(duong_dan, tong):
    thu_tu = sorted(tong.items(), key=lambda cap: cap[1], reverse=True)
    with open(duong_dan, "w", encoding="utf-8") as f:
        for loai, tien in thu_tu:
            f.write(f"{loai}: {tien}\n")

with open("chi.txt", "w", encoding="utf-8") as f:
    f.write("ăn,30000\nxe,20000\năn,45000\nsách\n")

try:
    ghi_tong("tong.txt", cong_theo_loai(doc_chi("chi.txt")))
    with open("tong.txt", encoding="utf-8") as f:
        print(f.read())
except FileNotFoundError:
    print("Chưa có tệp chi.txt")
```

```text ket-qua
Bỏ qua: sách
ăn: 75000
xe: 20000
```

## Lỗi hay gặp khi tự luyện

- **Chỉ thử một ví dụ.** Thử thêm list rỗng, số 0, số âm, giá trị trùng nhau.
- **Làm 10 bài một tối rồi nghỉ một tuần.** Mỗi ngày hai bài thì nhớ lâu hơn.
- **Chỉ luyện trên máy trong khi thi giấy.** Mỗi tuần viết tay ít nhất ba bài, rồi gõ lại đúng từng chữ để xem mình sai cú pháp ở đâu.

Làm xong cả 30 bài thì sang [đề thi thử cuối kỳ](/tai-lieu/python-de-thi-thu-cuoi-ky).
