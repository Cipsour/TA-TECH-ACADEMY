AI viết xong bài tập của bạn trong mười giây. Vào phòng thi giấy, bạn ngồi một mình với cây bút. Bài này chỉ cách dùng ChatGPT, Gemini, Claude hay Copilot để *giỏi lên*, và cách kiểm tra khi AI trả lời sai.

## Hai kiểu dùng, hai kết quả

Bạn thuê người tập tạ hộ thì người đó khỏe lên, không phải bạn. Dùng AI để học cũng vậy.

| Dùng để học | Dùng để né |
| --- | --- |
| "Giải thích dòng 4 giúp mình" | "Giải bài này" |
| "Cho gợi ý, đừng đưa code" | chép nguyên, sửa tên biến |
| "Ra thêm 3 bài tương tự" | nộp rồi quên |
| "Code mình sai ở suy nghĩ nào?" | "Sửa cho chạy được" |

Cột phải không phải lúc nào cũng xấu. Người đi làm vẫn nhờ AI viết code. Nhưng họ đọc hiểu được thứ nhận về. Bạn đang ở giai đoạn *xây* khả năng đó.

Trước hết, **đọc quy định của môn học**. Có thầy cô cho dùng AI ở bài tập, có thầy cô cấm hẳn, có nơi yêu cầu ghi rõ đã dùng vào việc gì. Không chắc thì hỏi. Đồ án nộp chung với bạn khác lại càng phải thống nhất trước.

## Quy tắc 15 phút

Thầy đề nghị trình tự này cho mỗi bài tập:

1. Đọc đề, viết ra giấy: đầu vào là gì, đầu ra là gì, một ví dụ tự tính tay.
2. Tự làm ít nhất 15 phút. Chưa chạy cũng được, nhưng phải có chữ.
3. Bí thì hỏi AI **gợi ý**, chưa xin lời giải.
4. Làm xong, nhờ AI nhận xét bài của mình.
5. **Hôm sau, đóng hết lại và viết lại từ trang trắng.** Viết không nổi nghĩa là hôm qua bạn mới *thấy hiểu*, chưa phải *làm được*.

Bước 5 là bước quyết định, cũng là bước hay bị bỏ nhất.

## Hỏi thế nào cho ra câu trả lời dùng được

Câu lệnh gửi cho AI gọi là **prompt**. Hỏi "sửa lỗi giúp mình" thì AI phải đoán. Hỏi tốt cần bốn phần: bạn là ai, bạn đang có gì, bạn muốn gì, và điều gì không được làm.

**Xin gợi ý:**

```text
Mình là sinh viên năm nhất, mới học tới vòng lặp for và if, chưa học list.
Đề: nhập n, in các ước của n.
Mình định cho i chạy từ 1 tới n nhưng không biết kiểm tra ước thế nào.
Hãy cho mình MỘT gợi ý bằng lời. Đừng viết code.
```

**Hiểu một thông báo lỗi:**

```text
Đây là code và nguyên văn lỗi của mình: [dán vào]
Mình nhập 5, mong ra 120 nhưng gặp lỗi này.
Giải thích lỗi nghĩa là gì và nguyên nhân nằm ở dòng nào.
Để mình tự sửa, đừng đưa code đã sửa.
```

**Luyện đọc code trước khi thi:**

```text
Ra cho mình 5 đoạn Python ngắn về vòng lặp lồng nhau, mỗi đoạn dưới 8 dòng.
Hỏi mình đoạn đó in ra gì. Đưa từng câu một, chờ mình trả lời rồi mới chấm.
```

**Đóng vai giám khảo:**

```text
Đây là hàm của mình và đặc tả đề bài: [dán vào]
Hãy liệt kê các trường hợp đầu vào có thể làm hàm sai. Chưa cần sửa.
```

Chú ý câu "chưa học list" ở ví dụ đầu. Không nói thì AI hay trả lời bằng cú pháp bạn chưa gặp, đọc càng rối thêm.

## AI sai một cách rất tự tin

AI tạo ra câu trả lời *nghe hợp lý*. Phần lớn là đúng, nhưng khi sai nó vẫn giữ nguyên giọng chắc chắn ấy. Bạn phải là người kiểm tra.

Thử với đề: "viết hàm trả về số lớn **thứ hai** trong list". Đây là kiểu lời giải nhìn qua rất ổn mà bạn có thể nhận được:

```python
def lon_thu_hai(ds):
    ds = sorted(ds)
    return ds[-2]

print(lon_thu_hai([3, 9, 5]))
```

```text ket-qua
5
```

Chạy thử một lần, đúng. Nhiều bạn dừng ở đây và nộp. Người cẩn thận sẽ hỏi: có hai số lớn nhất bằng nhau thì sao? Viết `assert` (xem lại bài [hàm và kiểm thử](/tai-lieu/python-ham-dac-ta-kiem-thu)):

```python loi
def lon_thu_hai(ds):
    ds = sorted(ds)
    return ds[-2]

assert lon_thu_hai([3, 9, 5]) == 5
assert lon_thu_hai([9, 9, 5]) == 5
```

```text
Traceback (most recent call last):
  File "bai_ai.py", line 6, in <module>
    assert lon_thu_hai([9, 9, 5]) == 5
           ^^^^^^^^^^^^^^^^^^^^^^^^^^^
AssertionError
```

Hàm trả về 9, vì `ds[-2]` là phần tử *đứng* thứ hai chứ không phải *giá trị* lớn thứ hai. Còn list chỉ có một phần tử thì sẽ vỡ với `IndexError`. Bản sửa, có đặc tả rõ ràng:

```python
def lon_thu_hai(ds):
    """Giá trị lớn thứ hai (khác giá trị lớn nhất). Không có thì trả None."""
    khac_nhau = sorted(set(ds))
    if len(khac_nhau) < 2:
        return None
    return khac_nhau[-2]

assert lon_thu_hai([3, 9, 5]) == 5
assert lon_thu_hai([9, 9, 5]) == 5
assert lon_thu_hai([7]) is None
assert lon_thu_hai([4, 4]) is None
print("OK")
```

```text ket-qua
OK
```

Bài học không phải là "AI dở". Đề viết mơ hồ thì ai cũng phải đoán. *Bạn* phải quyết định trường hợp bằng nhau xử lý ra sao, rồi viết kiểm thử giữ đúng quyết định đó.

## Danh sách kiểm tra trước khi tin

Với mỗi đoạn code AI đưa, hãy tự trả lời:

- Mình giải thích được **từng dòng** cho một bạn khác không? Dòng nào không giải thích được thì hỏi tiếp hoặc bỏ.
- Chạy với trường hợp biên chưa: list rỗng, số 0, số âm, phần tử trùng nhau?
- Có dùng thứ môn học chưa dạy hoặc đề cấm không?
- Hàm hay thư viện nó nhắc tới có thật không? AI đôi khi bịa ra tên hàm. Thử chạy, hoặc gõ `help(ten_ham)` trong Python.
- Kết quả có khớp ví dụ mình **tự tính tay** không?

Còn một chuyện ngoài kỹ thuật: đừng dán mật khẩu, thông tin cá nhân của người khác hay đề thi đang diễn ra vào AI.

## Lỗi hay gặp

**Hỏi rồi đọc lướt, thấy "à hiểu rồi".** Cảm giác hiểu khi đọc lời giải rất dễ chịu và rất dễ lừa. Phép thử duy nhất là viết lại được từ trang trắng.

**Dán lỗi, dán bản sửa, lại lỗi, lại dán.** Sau năm vòng, code đầy những đoạn không ai hiểu. Quá hai vòng không xong thì dừng, quay về bản chạy được gần nhất và tự [gỡ lỗi từng bước](/tai-lieu/python-doc-loi-go-loi).

**Nộp code vượt xa trình độ của mình.** Tuần thứ tư mà bài có `lambda` với `yield` thì người chấm sẽ hỏi. Không trả lời được là mất điểm, có khi nặng hơn.

**Bật gợi ý tự động khi đang luyện cơ bản.** Copilot viết giúp cả vòng lặp trước khi bạn kịp nghĩ. Trong hai tháng đầu, hãy tắt nó khi làm bài tập.

## Bài tập

1. Viết lại câu hỏi "code em không chạy, giúp em với" thành một prompt đủ bốn phần cho một lỗi bạn vừa gặp gần đây.
2. Chọn một bài bạn từng nhờ AI giải. Viết lại từ trang trắng, bấm giờ. Ghi ra chỗ đầu tiên bị khựng lại, đó là chỗ cần học lại.
3. Hàm dưới được giới thiệu là "kiểm tra số nguyên tố". Viết các `assert` tìm ra hai đầu vào làm nó sai.

```python khong-chay
def la_nguyen_to(n):
    for i in range(2, int(n ** 0.5)):
        if n % i == 0:
            return False
    return True
```

4. Sửa hàm ở bài 3 và giải thích bằng lời vì sao chỉ cần thử tới căn bậc hai của `n`.
5. Đề "viết hàm tính điểm trung bình của lớp" còn mơ hồ ở những chỗ nào? Liệt kê ít nhất ba câu cần hỏi lại trước khi code.

### Đáp án

**Bài 1.** Một ví dụ: "Mình mới học if và for. Code dưới đây tính tổng các số chẵn từ 1 tới n: [code]. Nhập 6, mong ra 12 nhưng ra 6. Hãy chỉ ra dòng nào sai và vì sao, đừng viết lại code cho mình."

**Bài 2.** Không có đáp án chung. Khựng ở "bắt đầu từ đâu" thì luyện viết đặc tả. Khựng ở cú pháp thì gõ lại [cheat-sheet](/tai-lieu/python-cheat-sheet) vài lần.

**Bài 3 và 4.** Hàm trả về `True` cho `1`, và cho cả `4`, `6`, `9`, `15`, `25`. Lý do: `range` không lấy số cuối. Với 9, `int(9 ** 0.5)` là 3 nên vòng lặp dừng trước 3, đúng cái ước cần thử.

```python
def la_nguyen_to(n):
    if n < 2:
        return False
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False
    return True

assert la_nguyen_to(1) == False
assert la_nguyen_to(2) == True
assert la_nguyen_to(4) == False
assert la_nguyen_to(9) == False
assert la_nguyen_to(97) == True
print("OK")
```

```text ket-qua
OK
```

Chỉ cần thử tới căn bậc hai vì ước luôn đi thành cặp: 36 = 4 × 9. Nếu cả hai số trong cặp đều lớn hơn căn của `n` thì tích của chúng đã lớn hơn `n`. Vậy có ước thì ít nhất một ước nằm trong khoảng đã thử.

**Bài 5.** Chẳng hạn: Bạn vắng thi tính 0 hay bỏ qua? Lớp rỗng trả về gì? Làm tròn mấy chữ số? Điểm có trọng số không? Dữ liệu vào là list số hay dict tên và điểm?
