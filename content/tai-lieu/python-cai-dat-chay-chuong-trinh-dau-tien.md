Xong bài này, máy Windows của bạn chạy được Python và bạn tự tay chạy một file `.py` in ra hóa đơn trà sữa. Nếu bạn từng học rồi mà vẫn lúng túng ở chỗ "gõ code vào đâu, bấm gì để chạy", hãy làm lại từ đây, đừng ngại.

## Ba thứ hay bị lẫn vào nhau

Rất nhiều bạn kẹt từ tuần đầu vì không phân biệt được ba thứ này:

- **Python** là chương trình đọc code của bạn và làm theo. Không cài nó thì code chỉ là chữ.
- **Trình soạn thảo** (editor) là nơi bạn gõ code. Bài này dùng Visual Studio Code, gọi tắt là VS Code. IDLE đi kèm Python cũng dùng được.
- **Terminal** là cửa sổ gõ lệnh. Bạn gõ `python bai1.py`, máy chạy file đó rồi in kết quả ngay bên dưới.

Hình dung thế này: file `.py` là tờ công thức nấu ăn, VS Code là cây bút để viết tờ công thức, còn Python là người đầu bếp đọc và làm từng dòng một, từ trên xuống.

## Cài Python trên Windows

1. Vào trang chính thức `python.org`, mở mục **Downloads**, chọn bản cho Windows. Bản 3.12 trở lên đều hợp với bộ tài liệu này. Nếu trường yêu cầu một phiên bản cụ thể, hãy cài đúng bản đó.
2. Nếu bạn tải bộ cài đặt (file `.exe`), ở màn hình đầu tiên hãy **tích vào ô "Add python.exe to PATH"** trước, rồi mới bấm **Install Now**. Ô này giúp Windows biết Python nằm ở đâu khi bạn gõ lệnh.
3. Trang tải cũng có thể mời bạn dùng **Python install manager**. Cách này cũng là cách chính thức, bạn cứ làm theo hướng dẫn trên màn hình.
4. Cài xong, **đóng hết cửa sổ terminal đang mở** rồi mở cái mới: bấm phím Windows, gõ `powershell`, Enter.

Gõ lệnh kiểm tra:

```text
python --version
```

Bạn thấy một dòng như `Python 3.13.2` (số có thể khác) là được. Nếu không thấy, thử `py --version`. `py` là lệnh gọi Python riêng của Windows, chạy được thì từ nay bạn gõ `py` thay cho `python`.

## Cài VS Code và tạo thư mục học

1. Tải VS Code tại `code.visualstudio.com` và cài như phần mềm bình thường.
2. Mở VS Code, bấm biểu tượng **Extensions** (bốn ô vuông ở cột trái), tìm **Python** của Microsoft, bấm **Install**. Extension là phần cài thêm, giúp VS Code tô màu code và có nút chạy.
3. Tạo thư mục `D:\hoc-python` (hoặc ổ C nếu máy bạn chỉ có một ổ). Tên thư mục và tên file nên viết **không dấu, không khoảng trắng**.
4. Trong VS Code chọn **File → Open Folder** và mở đúng thư mục đó.

Bước 4 rất quan trọng. Mở cả thư mục thì terminal trong VS Code sẽ đứng sẵn ở đó, và lệnh `python bai1.py` mới tìm thấy file.

## Chương trình đầu tiên

Bấm **File → New File**, lưu với tên `bai1.py`. Gõ tay đoạn sau, đừng chép dán:

```python
print("Xin chào, mình đang học Python")
print("Buổi học hôm nay dài", 90, "phút")
```

```text ket-qua
Xin chào, mình đang học Python
Buổi học hôm nay dài 90 phút
```

Bấm **Ctrl + S** để lưu. Sau đó chạy bằng một trong hai cách:

- Bấm nút tam giác ở góc trên bên phải VS Code.
- Hoặc mở **Terminal → New Terminal**, gõ `python bai1.py` rồi Enter.

Hãy tập cả cách thứ hai. Phòng máy lúc thi chưa chắc đã có nút tam giác quen thuộc.

### print làm gì?

`print` là lệnh in ra màn hình. Những gì cần in đặt trong cặp ngoặc tròn. Chữ phải nằm trong cặp nháy kép `"..."` hoặc nháy đơn `'...'`, còn số thì không cần nháy. Muốn in nhiều thứ trên một dòng, bạn ngăn chúng bằng dấu phẩy, Python tự chèn một dấu cách vào giữa.

Hai dòng dưới đây nhìn giống nhau nhưng khác hẳn:

```python
print(25 + 5)
print("25 + 5")
```

```text ket-qua
30
25 + 5
```

Dòng đầu, Python tính rồi in kết quả. Dòng sau có nháy nên Python coi là chữ và in y nguyên. Nhớ được chỗ này là bạn đã tránh được một nửa số lỗi của tuần đầu.

## Hóa đơn trà sữa

Bây giờ làm thứ có ích hơn một chút. Dấu `*` là phép nhân.

```python
# Hóa đơn nhóm 3 người
print("=== TRÀ SỮA CỔNG TRƯỜNG ===")
print("Trà sữa:", 3, "ly x 35000 =", 3 * 35000)
print("Bánh:", 2, "cái x 12000 =", 2 * 12000)
print("Tổng cộng:", 3 * 35000 + 2 * 12000)
```

```text ket-qua
=== TRÀ SỮA CỔNG TRƯỜNG ===
Trà sữa: 3 ly x 35000 = 105000
Bánh: 2 cái x 12000 = 24000
Tổng cộng: 129000
```

Dòng bắt đầu bằng dấu `#` là **chú thích** (comment). Python bỏ qua dòng đó, nó chỉ để người đọc hiểu code đang làm gì.

Bạn thấy số 35000 phải gõ hai lần chứ? Giá đổi là phải sửa hai chỗ. Bài sau, [biến và kiểu dữ liệu](/tai-lieu/python-bien-kieu-du-lieu), sẽ giải quyết chuyện này.

## Dấu >>> là gì?

Nếu bạn chỉ gõ `python` rồi Enter, terminal hiện ra `>>>`. Đó là chế độ gõ thử: gõ một dòng, Python trả lời ngay. Nó tiện để thử nhanh `7 * 8`, nhưng không lưu lại gì cả.

Khi đang ở `>>>` mà bạn gõ `python bai1.py` thì sẽ bị báo lỗi, vì lệnh đó dành cho terminal chứ không phải cho Python. Gõ `exit()` rồi Enter để thoát ra trước.

## Lỗi hay gặp

**1. Terminal không biết `python` là gì.**

```text
python : The term 'python' is not recognized as the name of a cmdlet, function, script file, or operable program.
```

Thường là do lúc cài quên tích ô PATH, hoặc chưa mở terminal mới. Thử `py --version`. Vẫn không được thì chạy lại bộ cài, chọn cài lại và tích ô "Add python.exe to PATH". Có máy gõ `python` lại mở ra Microsoft Store: vào **Settings**, tìm mục **App execution aliases**, tắt hai dòng `python.exe` và `python3.exe` rồi mở terminal mới.

**2. Chạy file mà máy bảo không có file.**

```text
python: can't open file 'C:\\Users\\An\\bai1.py': [Errno 2] No such file or directory
```

Đọc kỹ đường dẫn trong thông báo: terminal đang đứng ở `C:\Users\An`, còn file của bạn ở `D:\hoc-python`. Mở lại đúng thư mục bằng **File → Open Folder**, rồi mở terminal mới.

**3. Quên đóng nháy.**

```python loi
print("Xin chào)
```

```text
  File "bai1.py", line 1
    print("Xin chào)
          ^
SyntaxError: unterminated string literal (detected at line 1)
```

`SyntaxError` là lỗi cú pháp: câu viết sai quy tắc nên Python chưa chạy dòng nào cả. Ở đây chữ mở nháy mà không đóng. Dấu `^` chỉ đúng chỗ mở nháy.

**4. Viết hoa chữ P.**

```python loi
Print("Xin chào")
```

```text
Traceback (most recent call last):
  File "bai1.py", line 1, in <module>
    Print("Xin chào")
    ^^^^^
NameError: name 'Print' is not defined. Did you mean: 'print'?
```

Python phân biệt chữ hoa và chữ thường. `Print` và `print` là hai cái tên khác nhau. Dòng cuối còn gợi ý luôn cách sửa.

**5. Sửa code rồi mà kết quả vẫn như cũ.** Bạn quên bấm Ctrl + S. Trên tab tên file có chấm tròn nghĩa là chưa lưu.

## Bài tập

1. In ra ba dòng: họ tên, tên ngành học, và một câu bạn muốn nói với chính mình cuối kỳ này.
2. Dự đoán kết quả trước, viết ra giấy, rồi mới chạy: `print("3" , 4)`, `print(3 + 4)`, `print("3 + 4")`.
3. Một năm (365 ngày) có bao nhiêu giờ, bao nhiêu phút? Để Python tính và in ra hai dòng có chú thích rõ ràng.
4. In hóa đơn photo tài liệu: 48 trang giá 300 đồng một trang và 1 bìa giá 5000 đồng. Có dòng tổng cộng.
5. Đoạn này có ba lỗi. Tìm hết trên giấy rồi sửa trong máy: `Print('Tổng: , 5 + 7`
6. In một hình tam giác bằng dấu `*`, cao 4 dòng, mỗi dòng dùng một lệnh `print`.

### Đáp án

**Bài 1.** Nội dung của bạn sẽ khác, miễn là chữ nằm trong nháy.

```python
print("Nguyễn Văn An")
print("Công nghệ thông tin")
print("Cố lên, mỗi ngày một bài thôi")
```

**Bài 2.** Kết quả lần lượt là `3 4`, `7` và `3 + 4`. Dòng đầu in hai thứ cách nhau một dấu cách, không hề có phép cộng.

**Bài 3.**

```python
print("Số giờ:", 365 * 24)
print("Số phút:", 365 * 24 * 60)
```

```text ket-qua
Số giờ: 8760
Số phút: 525600
```

**Bài 4.**

```python
print("Photo 48 trang:", 48 * 300)
print("Bìa:", 5000)
print("Tổng cộng:", 48 * 300 + 5000)
```

```text ket-qua
Photo 48 trang: 14400
Bìa: 5000
Tổng cộng: 19400
```

**Bài 5.** Chữ `P` viết hoa, thiếu dấu nháy đóng sau `Tổng:`, thiếu ngoặc đóng ở cuối.

```python
print('Tổng:', 5 + 7)
```

```text ket-qua
Tổng: 12
```

**Bài 6.**

```python
print("*")
print("**")
print("***")
print("****")
```

```text ket-qua
*
**
***
****
```

Bốn dòng thì gõ tay được. Muốn 100 dòng thì cần [vòng lặp for](/tai-lieu/python-vong-lap-for).
