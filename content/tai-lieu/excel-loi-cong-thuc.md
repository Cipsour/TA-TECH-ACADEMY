Ô Excel hiện `#N/A` không có nghĩa là file hỏng. Mỗi thông báo lỗi chỉ ra một loại nguyên nhân, và em có thể lần ra trong vài phút nếu biết nhìn vào đâu. Sau bài này, em gặp lỗi sẽ sửa theo thứ tự chứ không xóa đi gõ lại.

## Tra nhanh

| Excel hiện | Excel muốn nói | Kiểm tra trước tiên |
|---|---|---|
| `#N/A` | Không tìm thấy thứ em bảo tìm | Dấu cách thừa, số lưu dạng chữ, vùng tra bị trôi |
| `#VALUE!` | Kiểu dữ liệu không hợp với phép tính | Ô có chữ lẫn trong phép cộng, trừ, nhân, chia |
| `#REF!` | Ô mà công thức trỏ tới không còn | Vừa xóa cột, dòng hay trang tính nào |
| `#DIV/0!` | Chia cho 0 hoặc cho ô trống | Ô mẫu số |
| `#NAME?` | Không hiểu một từ trong công thức | Sai tên hàm, thiếu nháy kép quanh chữ |
| `#SPILL!` | Kết quả cần nhiều ô nhưng bị vướng | Các ô bên dưới, bên phải có dữ liệu |
| `#####` | Cột quá hẹp, không phải lỗi công thức | Kéo rộng cột; nếu vẫn còn, ngày hoặc giờ đang bị âm |

Ba lỗi đầu dễ gặp và khó đoán nguyên nhân nhất, nên ta đi kỹ.

## #N/A: tìm không thấy

Bảng điểm đặt ở A1:C5:

| | A | B | C |
|---|---|---|---|
| **1** | Mã HS | Họ tên | Điểm |
| **2** | HS03 | Trần Hoa | 8 |
| **3** | HS01 | Lê Minh | 6.5 |
| **4** | HS04 | Vũ Nam | 9 |
| **5** | HS02 | Đỗ Lan | 7 |

Ô E2 chứa mã cần tra, ô F2 là công thức:

```text
=VLOOKUP(E2,$A$2:$C$5,3,FALSE)
```

E2 hiện HS04, nhìn rõ ràng có trong bảng, vậy mà F2 báo `#N/A`. Kiểm tra lần lượt:

**1. Dấu cách thừa.** Gõ `=LEN(E2)`. HS04 có 4 ký tự. Nếu ra 5 thì có một dấu cách nấp ở cuối. Sửa ngay trong công thức:

```text
=VLOOKUP(TRIM(E2),$A$2:$C$5,3,FALSE)
```

Nếu TRIM vẫn không ăn, có thể đó là dấu cách đặc biệt chép từ trang web. Thay nó trước: `=TRIM(SUBSTITUTE(E2,CHAR(160)," "))`.

**2. Số lưu dạng chữ.** Hay gặp với mã toàn số như 1024. Một bên là số, bên kia là chữ thì Excel coi là khác nhau. Gõ `=ISNUMBER(E2)` và `=ISNUMBER(A2)`: hai kết quả khác nhau là đúng bệnh. Sửa bằng `VALUE(E2)` để đổi chữ thành số, hoặc `E2&""` để đổi số thành chữ. Tốt nhất là sửa dữ liệu gốc cho cùng một kiểu.

**3. Vùng tra bị trôi.** Bấm đúp vào ô lỗi, Excel tô màu vùng đang dùng. Vùng tụt xuống dưới bảng thì quay lại dòng đầu, thêm `$` rồi kéo lại.

**4. Không có thật.** Mã chưa nhập vào bảng. Lúc này `#N/A` là câu trả lời đúng. Muốn hiện dễ hiểu hơn, dùng IFNA, vì hàm này chỉ thay đúng lỗi `#N/A` và vẫn để lộ các lỗi khác:

```text
=IFNA(VLOOKUP(E2,$A$2:$C$5,3,FALSE),"Không có mã này")
```

### Lỗi nguy hiểm hơn cả #N/A

Bỏ `FALSE` đi và tra HS03 trong bảng trên:

```text
=VLOOKUP("HS03",$A$2:$C$5,3)
```

Mã HS03 nằm ngay dòng đầu, điểm 8. Nhưng cách viết này bảo Excel tìm gần đúng và giả định cột mã đã xếp tăng dần. Cột mã ở đây không xếp, nên kết quả có thể là điểm của bạn khác, và **không có thông báo lỗi nào**. Vì vậy khi tra mã, luôn ghi `FALSE`.

## #VALUE!: sai kiểu dữ liệu

Ô B2 ghi `15 kg`, ô C2 ghi `20000`. Công thức `=B2*C2` báo `#VALUE!` vì `15 kg` là chữ.

Cách sửa đúng: ô B2 chỉ gõ 15, còn "kg" đưa lên tiêu đề cột thành `Khối lượng (kg)`. Nếu nhất định muốn thấy đơn vị trong ô, nhấn Ctrl + 1, chọn Custom và gõ mẫu `0" kg"`. Ô hiện `15 kg` nhưng giá trị vẫn là số 15.

Hai trường hợp khác:

- **Ngày gõ thành chữ.** `=B3-B2` với một ô ngày bị lưu dạng chữ như `31/12/2026` trên máy để kiểu tháng/ngày/năm. Ngày thật mặc định nằm sát phải ô, chữ nằm sát trái. Nhìn lề là đoán được.
- **Cộng bằng dấu + qua ô có chữ.** `=A2+A3+A4` báo lỗi nếu A3 là chữ "vắng". `=SUM(A2:A4)` thì bỏ qua chữ và vẫn ra tổng hai ô kia. Nhớ tự hỏi: bỏ qua ô "vắng" có đúng ý mình không?

## #REF!: chỗ trỏ tới đã mất

Công thức `=B2*C2`. Em xóa hẳn cột B. Công thức biến thành `=#REF!*B2`: ô cũ đã biến mất, Excel không đoán thay em được.

Làm ngay: **Ctrl + Z** để lấy lại cột. Nếu đã lưu và đóng file, bấm vào ô lỗi, tìm chữ `#REF!` trên thanh công thức và chọn lại ô đúng.

VLOOKUP cũng sinh ra `#REF!` khi số thứ tự cột lớn hơn số cột của vùng. Vùng A2:C5 có 3 cột, mà viết:

```text
=VLOOKUP(E2,$A$2:$C$5,4,FALSE)
```

thì Excel báo `#REF!`. Đổi 4 thành 3, hoặc mở rộng vùng.

Để tránh `#REF!`: trước khi xóa một cột, chọn một ô trong cột rồi vào Formulas → Trace Dependents. Mũi tên chỉ ra các ô đang dùng nó. Không cần cột nữa nhưng công thức còn dùng thì ẩn cột, đừng xóa.

## Quy trình bốn bước cho công thức dài

1. Đọc tên lỗi, đối chiếu bảng tra nhanh.
2. Bấm đúp vào ô, nhìn các vùng tô màu có nằm đúng chỗ không.
3. Vào Formulas → Evaluate Formula, bấm Evaluate từng lần để xem lỗi xuất hiện ở bước nào.
4. Sửa ở ô gốc, không sửa ở ô cuối. Một ô lỗi làm mọi ô dùng nó lỗi theo, nên 30 ô đỏ nhiều khi chỉ do một ô.

## Bài tập

Đoán lỗi và nêu cách sửa trước khi thử trên máy.

1. A1 chứa 10, B1 để trống. Công thức `=A1/B1`.
2. `=IF(C2>=5,Đạt,"Chưa đạt")`.
3. Tra mã `HS02` bằng công thức có `FALSE` nhưng báo `#N/A`. `=LEN(E2)` ra 6.
4. Tổng cột D ra 0 dù cột có 20 con số, tất cả nằm sát lề trái.
5. `=VLOOKUP(E2,$B$2:$C$5,2,FALSE)` với E2 là mã HS04, bảng điểm như ở đầu bài.

### Đáp án

1. `#DIV/0!`. Ô trống được coi là 0. Sửa: `=IF(B1=0,"",A1/B1)` nếu mẫu có thể chưa nhập.
2. `#NAME?` vì `Đạt` thiếu nháy kép, Excel tưởng đó là tên. Sửa thành `"Đạt"`.
3. Mã có 4 ký tự mà LEN ra 6, tức là thừa 2 ký tự. Dùng `TRIM(E2)`; nếu chưa được thì thay `CHAR(160)` trước.
4. Các số đang lưu dạng chữ. Chọn cột, bấm biểu tượng cảnh báo rồi chọn Convert to Number, hoặc dùng Data → Text to Columns → Finish.
5. `#N/A`. Cột đầu của vùng tra là B (họ tên), nên Excel tìm HS04 trong cột họ tên. Vùng tra phải bắt đầu từ cột A, và cột kết quả thành 3.
