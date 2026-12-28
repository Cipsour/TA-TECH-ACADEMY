Tắt chương trình là mọi biến biến mất. Học xong bài này, sổ điểm của bạn được lưu vào tệp, lần sau mở lên vẫn còn. Bạn sẽ đọc, ghi được tệp chữ và tệp CSV, không bị lỗi tiếng Việt.

## Mở tệp giống mở vở

Muốn viết vào vở, bạn mở ra, viết, rồi gấp lại. Tệp cũng vậy. Khối `with` lo giúp phần gấp lại: hết khối là tệp tự đóng, kể cả khi giữa chừng có lỗi.

```python
with open("ghi_chu.txt", "w", encoding="utf-8") as f:
    f.write("Ôn vòng lặp\n")
    f.write("Làm bài tập 5\n")

with open("ghi_chu.txt", "r", encoding="utf-8") as f:
    noi_dung = f.read()

print(noi_dung)
```

```text ket-qua
Ôn vòng lặp
Làm bài tập 5
```

Tách câu `open(...)` ra từng phần:

- `"ghi_chu.txt"`: tên tệp. Viết trống vậy thì tệp nằm ở **thư mục mà terminal đang đứng**.
- `"w"`: chế độ mở (xem bảng dưới).
- `encoding="utf-8"`: bảng mã chữ. UTF-8 chứa đủ tiếng Việt. Nhiều bản Python trên Windows mặc định dùng bảng mã khác, nên hãy **luôn ghi rõ**.
- `as f`: đặt tên `f` cho tệp đang mở.

`\n` là ký tự xuống dòng. Khác với `print`, lệnh `write` không tự xuống dòng, và chỉ nhận chuỗi.

| Chế độ | Việc làm | Nếu tệp đã có | Nếu chưa có |
| --- | --- | --- | --- |
| `"r"` | đọc | đọc từ đầu | báo lỗi |
| `"w"` | ghi mới | **xóa sạch nội dung cũ** | tạo mới |
| `"a"` | ghi nối vào cuối | giữ nội dung cũ | tạo mới |

Chữ đậm ở hàng `"w"` là thật. Mở nhầm chế độ này là mất dữ liệu ngay lúc mở, chưa cần ghi gì.

## Đọc từng dòng

Phần lớn bài tập có mỗi dòng một dữ liệu. Tệp là một [iterable](/tai-lieu/python-set-iterable), nên bạn `for` thẳng trên nó:

```python
with open("diem.txt", "w", encoding="utf-8") as f:
    f.write("8\n6.5\n9\n")

tong = 0
so_dong = 0
with open("diem.txt", encoding="utf-8") as f:
    for dong in f:
        dong = dong.strip()
        if dong == "":
            continue
        tong += float(dong)
        so_dong += 1
print(f"{so_dong} điểm, trung bình {tong / so_dong:.2f}")
```

```text ket-qua
3 điểm, trung bình 7.83
```

Ba thói quen trong đoạn trên cứu bạn khỏi đa số lỗi đọc tệp:

- `strip()` bỏ `\n` và dấu cách hai đầu. Mỗi dòng đọc ra đều dính `\n` ở cuối.
- Bỏ qua dòng trống, vì cuối tệp rất hay có một dòng như vậy.
- Đổi kiểu trước khi tính. Đọc từ tệp luôn ra chuỗi, giống `input`.

Bạn để ý lần mở thứ hai không ghi `"r"`? Không ghi thì mặc định là đọc.

## Dữ liệu nhiều cột

Mỗi dòng gồm mã, tên, điểm, ngăn bằng dấu phẩy. Kiểu tệp này gọi là **CSV** (comma-separated values), Excel mở được. Dùng `split(",")` để cắt:

```python
with open("lop.csv", "w", encoding="utf-8") as f:
    f.write("SV01,An,8\nSV02,Bình,4.5\nSV03,Chi,9\n")

lop = []
with open("lop.csv", encoding="utf-8") as f:
    for dong in f:
        ma, ten, diem = dong.strip().split(",")
        lop.append({"ma": ma, "ten": ten, "diem": float(diem)})

for sv in lop:
    if sv["diem"] >= 5:
        print(sv["ten"], sv["diem"])
```

```text ket-qua
An 8.0
Chi 9.0
```

Sau vòng lặp, `lop` là list các [dict](/tai-lieu/python-dictionary), kiểu dữ liệu bạn đã quen. Từ đây mọi thứ như chưa từng có tệp.

### Dùng thư viện csv

Nếu tên có dấu phẩy bên trong, `split` sẽ cắt sai. Thư viện `csv` có sẵn trong Python xử lý đúng các trường hợp đó, và đọc luôn dòng tiêu đề:

```python
import csv

with open("lop.csv", "w", encoding="utf-8", newline="") as f:
    ghi = csv.writer(f)
    ghi.writerow(["ten", "diem"])
    ghi.writerow(["Nguyễn Văn An", 8])
    ghi.writerow(["Trần, Bình", 6])

with open("lop.csv", encoding="utf-8", newline="") as f:
    for dong in csv.DictReader(f):
        print(dong["ten"], "|", dong["diem"])
```

```text ket-qua
Nguyễn Văn An | 8
Trần, Bình | 6
```

`newline=""` để tránh bị chèn dòng trống xen kẽ trên Windows. Nếu mở tệp bằng Excel mà tiếng Việt bị vỡ, hãy ghi với `encoding="utf-8-sig"`.

## Tệp có thể không tồn tại

Lần đầu chạy chương trình, tệp dữ liệu chưa có. Bắt đúng ngoại lệ đó và bắt đầu với danh sách rỗng:

```python
def doc_ten(duong_dan):
    """Trả về list các dòng không rỗng. Chưa có tệp thì trả list rỗng."""
    try:
        with open(duong_dan, encoding="utf-8") as f:
            return [dong.strip() for dong in f if dong.strip()]
    except FileNotFoundError:
        return []

def ghi_ten(duong_dan, ds):
    with open(duong_dan, "w", encoding="utf-8") as f:
        for ten in ds:
            f.write(ten + "\n")

ds = doc_ten("ban_be.txt")
print("Lúc đầu:", ds)
ds.append("Hà")
ds.append("Đức")
ghi_ten("ban_be.txt", ds)
print("Mở lại:", doc_ten("ban_be.txt"))
```

```text ket-qua
Lúc đầu: []
Mở lại: ['Hà', 'Đức']
```

Đây là bộ khung của mọi chương trình quản lý nhỏ: **đọc tệp vào list, thao tác trên list, ghi list ra tệp**. Đừng cố sửa trực tiếp một dòng nằm giữa tệp, rất dễ hỏng.

## Lưu dữ liệu phức tạp bằng JSON

Dict lồng list mà tự ghi từng dòng thì cực. **JSON** là định dạng chữ gần giống dict của Python:

```python
import json

so = {"An": [8, 7], "Bình": [6]}
with open("so_diem.json", "w", encoding="utf-8") as f:
    json.dump(so, f, ensure_ascii=False, indent=2)

with open("so_diem.json", encoding="utf-8") as f:
    doc_lai = json.load(f)
print(doc_lai["An"], doc_lai == so)
```

```text ket-qua
[8, 7] True
```

`ensure_ascii=False` giữ nguyên chữ có dấu trong tệp. `indent=2` xuống dòng cho dễ đọc. Lưu ý: khóa là số thì khi đọc lại sẽ thành chuỗi.

## Lỗi hay gặp

**Không tìm thấy tệp.**

```python loi
with open("diem.txt", encoding="utf-8") as f:
    print(f.read())
```

```text
FileNotFoundError: [Errno 2] No such file or directory: 'diem.txt'
```

Tệp có thật mà vẫn báo vậy thì chương trình đang đứng ở thư mục khác. In ra để biết: `import os` rồi `print(os.getcwd())`. Cũng kiểm tra Windows có ẩn đuôi tệp không, đôi khi tên thật là `diem.txt.txt`.

**Đường dẫn Windows có dấu gạch chéo ngược.** `"D:\new\ten.txt"` hỏng, vì `\n` bị hiểu là xuống dòng và `\t` là tab. Viết `r"D:\new\ten.txt"` hoặc `"D:/new/ten.txt"`.

**Sai bảng mã.**

```text
UnicodeDecodeError: 'charmap' codec can't decode byte 0x81 in position 12: character maps to <undefined>
```

Bạn quên `encoding="utf-8"` khi đọc.

**Ghi số thẳng vào tệp.**

```python loi
with open("diem.txt", "w", encoding="utf-8") as f:
    f.write(8)
```

```text
Traceback (most recent call last):
  File "bai13.py", line 2, in <module>
    f.write(8)
    ~~~~~~~^^^
TypeError: write() argument must be str, not int
```

Viết `f.write(f"{8}\n")` hoặc `f.write(str(8) + "\n")`.

**Dùng tệp sau khi ra khỏi with.** Báo `ValueError: I/O operation on closed file.` Đọc hết dữ liệu vào biến trong khối `with`, ra ngoài thì dùng biến.

**read() hai lần, lần sau rỗng.** Con trỏ đọc đã ở cuối tệp. Lưu kết quả lần đầu vào biến.

## Bài tập

1. Ghi các số từ 1 đến 10 vào `so.txt`, mỗi số một dòng. Đọc lại và in tổng.
2. Viết hàm `dem_dong_tu(duong_dan)` trả về số dòng và số từ của tệp.
3. Chép tệp `a.txt` sang `b.txt`, thêm số thứ tự đầu mỗi dòng.
4. Đọc tệp CSV `ten,diem`, ghi ra `dau.csv` những bạn từ 5 điểm trở lên, sắp giảm dần theo điểm.
5. Tệp điểm có dòng hỏng (`An,tám` hoặc thiếu cột). Viết hàm đọc bỏ qua dòng hỏng và in ra số thứ tự của những dòng đó.

### Đáp án

**Bài 1.**

```python
with open("so.txt", "w", encoding="utf-8") as f:
    for i in range(1, 11):
        f.write(f"{i}\n")

tong = 0
with open("so.txt", encoding="utf-8") as f:
    for dong in f:
        tong += int(dong)
print(tong)
```

```text ket-qua
55
```

`int` tự bỏ khoảng trắng và `\n` ở hai đầu nên chỗ này không `strip()` vẫn chạy.

**Bài 2.**

```python
def dem_dong_tu(duong_dan):
    so_dong = 0
    so_tu = 0
    with open(duong_dan, encoding="utf-8") as f:
        for dong in f:
            so_dong += 1
            so_tu += len(dong.split())
    return so_dong, so_tu

with open("tho.txt", "w", encoding="utf-8") as f:
    f.write("Học ăn học nói\nHọc gói học mở\n")
print(dem_dong_tu("tho.txt"))
```

```text ket-qua
(2, 8)
```

**Bài 3.** Mở hai tệp trong cùng một `with`.

```python
with open("a.txt", "w", encoding="utf-8") as f:
    f.write("táo\ncam\n")

with open("a.txt", encoding="utf-8") as vao, open("b.txt", "w", encoding="utf-8") as ra:
    for i, dong in enumerate(vao, start=1):
        ra.write(f"{i}. {dong}")

with open("b.txt", encoding="utf-8") as f:
    print(f.read())
```

```text ket-qua
1. táo
2. cam
```

**Bài 4.** `key=lambda sv: sv[1]` nghĩa là "sắp theo phần tử thứ hai của mỗi cặp", ở đây là điểm.

```python
with open("lop.csv", "w", encoding="utf-8") as f:
    f.write("An,6\nBình,3\nChi,9\n")

dau = []
with open("lop.csv", encoding="utf-8") as f:
    for dong in f:
        ten, diem = dong.strip().split(",")
        if float(diem) >= 5:
            dau.append((ten, float(diem)))
dau.sort(key=lambda sv: sv[1], reverse=True)

with open("dau.csv", "w", encoding="utf-8") as f:
    for ten, diem in dau:
        f.write(f"{ten},{diem}\n")

with open("dau.csv", encoding="utf-8") as f:
    print(f.read())
```

```text ket-qua
Chi,9.0
An,6.0
```

**Bài 5.** Thiếu cột thì phép tách gói báo `ValueError`, điểm viết chữ thì `float` cũng báo `ValueError`. Một nhánh bắt được cả hai.

```python
def doc_diem(duong_dan):
    kq = {}
    with open(duong_dan, encoding="utf-8") as f:
        for i, dong in enumerate(f, start=1):
            try:
                ten, diem = dong.strip().split(",")
                kq[ten] = float(diem)
            except ValueError:
                print("Bỏ qua dòng", i)
    return kq

with open("diem.csv", "w", encoding="utf-8") as f:
    f.write("An,8\nBình,tám\nChi\nDũng,7\n")
print(doc_diem("diem.csv"))
```

```text ket-qua
Bỏ qua dòng 2
Bỏ qua dòng 3
{'An': 8.0, 'Dũng': 7.0}
```
