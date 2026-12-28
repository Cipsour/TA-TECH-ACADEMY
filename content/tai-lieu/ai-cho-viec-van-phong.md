Soạn email, tóm tắt cuộc họp, viết báo cáo tuần: ba việc này lặp đi lặp lại và AI giúp được phần nháp. Bài này đưa anh chị ba mẫu yêu cầu dùng ngay, kèm bước kiểm tra trước khi gửi. Phần đầu tiên là chuyện dữ liệu, vì dán nhầm một file có thể gây rắc rối lớn hơn nhiều so với thời gian tiết kiệm được.

## Trước hết: cái gì không dán vào AI?

Chia dữ liệu làm ba loại:

| Loại | Ví dụ | Xử lý |
|---|---|---|
| Công khai | Nội dung trên website công ty, thông cáo | Dán được |
| Nội bộ | Biên bản họp, số bán hàng, kế hoạch | Chỉ dùng công cụ công ty cho phép, bỏ tên và số nhạy cảm |
| Riêng tư, mật | CCCD, số điện thoại khách, lương, hồ sơ bệnh, hợp đồng, mật khẩu | Không dán |

Kiểm tra ba điều với công cụ đang dùng: công ty có cho phép không, nội dung có bị dùng để huấn luyện mô hình không (thường có mục chọn trong Cài đặt), và lịch sử trò chuyện lưu ở đâu. Các mục này đổi theo từng công cụ, từng loại tài khoản, nên hãy đọc trang chính sách hiện hành, đừng đoán.

**Cách che thông tin:** thay bằng ký hiệu, làm xong thì thay ngược lại trong Word.

```text
Gốc:  Chị Trần Thị Hoa (0901 xxx 234) nợ 18.500.000đ, quá hạn 12 ngày.
Che:  Khách A nợ [SỐ TIỀN], quá hạn 12 ngày.
```

Việc soạn thư nhắc nợ không cần biết chị Hoa là ai.

## Việc 1: email

Ba loại email tốn thời gian nhất là từ chối, nhắc việc và trả lời khiếu nại, vì phải cân giọng. Nói rõ quan hệ và điều muốn người nhận làm.

```text
Soạn email trả lời khách hàng phàn nàn giao hàng trễ.
Sự thật: đơn đặt 12/12, hẹn 15/12, giao 18/12. Trễ do kho nhập nhầm địa chỉ, lỗi của bên mình.
Bên mình đề nghị: hoàn phí giao hàng 30.000đ, chuyển trong 2 ngày làm việc.
Yêu cầu: nhận lỗi ngay câu đầu, không đổ cho đơn vị vận chuyển, dưới 130 chữ.
Kết bằng một việc khách cần làm: trả lời số tài khoản nhận hoàn phí qua kênh chăm sóc chính thức.
Chỉ hứa đúng những điều ghi ở trên.
```

Kết quả tốt sẽ có dạng:

> Chào anh/chị, bên em xin lỗi vì đã giao đơn hàng trễ 3 ngày so với hẹn. Nguyên nhân là kho nhập nhầm địa chỉ, đây là lỗi của bên em. Bên em xin hoàn phí giao hàng 30.000đ và chuyển trong 2 ngày làm việc kể từ khi nhận được thông tin tài khoản…

Kiểm trước khi gửi: ngày tháng đúng chưa, có lời hứa nào ngoài phạm vi không ("tặng kèm voucher" là thứ AI hay tự thêm), xưng hô có khớp với các email trước không.

## Việc 2: tóm tắt biên bản họp

Tóm tắt thành đoạn văn thì khó dùng. Hãy đòi bảng việc cần làm.

```text
Từ biên bản dưới đây, lập:
1. Ba dòng: các quyết định ĐÃ CHỐT.
2. Bảng: Việc | Người làm | Hạn | Trích câu gốc.
3. Danh sách: điều đang bàn dở, chưa chốt.
Không suy đoán. Thiếu người hoặc hạn thì ghi "chưa rõ".
```

Với đoạn biên bản: *"Tuấn sẽ gửi báo giá in trước thứ năm. Hội trường thì Vy bảo để hỏi lại, có thể là phòng B. Mọi người đồng ý mời 80 khách."* Kết quả phải là:

| Việc | Người làm | Hạn | Trích |
|---|---|---|---|
| Gửi báo giá in | Tuấn | Trước thứ năm | "Tuấn sẽ gửi báo giá in trước thứ năm" |
| Hỏi lại hội trường | Vy | Chưa rõ | "Vy bảo để hỏi lại, có thể là phòng B" |

Đã chốt: mời 80 khách. Chưa chốt: phòng B. Nếu AI ghi "đã đặt phòng B", đó là lỗi phải bắt được. Rà nhanh bằng cách tìm từng câu trích trong biên bản gốc với Ctrl + F.

## Việc 3: báo cáo tuần

AI viết lời tốt hơn tính số. Phân công hợp lý là **Excel tính, AI diễn giải, người kiểm**.

Số liệu đã tính xong:

| Chỉ số | Tuần trước | Tuần này | Thay đổi |
|---|---|---|---|
| Đơn hàng | 120 | 138 | +15% |
| Doanh thu (triệu) | 96 | 103,5 | +7,8% |
| Giá trị trung bình đơn (nghìn) | 800 | 750 | −6,25% |

```text
Viết báo cáo tuần cho trưởng phòng, tối đa 150 chữ, dựa trên bảng này. Không tính thêm số mới.
Dòng 1: điều quan trọng nhất. Sau đó 3 gạch đầu dòng: kết quả, điểm cần chú ý, việc tuần tới.
Phân biệt rõ số liệu và phỏng đoán; phỏng đoán phải ghi "có thể".
Việc tuần tới: kiểm tra chương trình giảm giá combo.
```

Bản viết ổn sẽ nêu được: số đơn tăng nhanh hơn doanh thu vì mỗi đơn nhỏ đi. Nguyên nhân "có thể" do khuyến mãi, chưa khẳng định. Nếu AI viết "nhờ chiến dịch quảng cáo hiệu quả" mà anh chị không hề nhắc tới quảng cáo thì xóa.

## Lưu lại thành quy trình

Mẫu yêu cầu nào dùng tốt hai lần thì cất vào một file chung, theo khuôn:

1. Tên việc và khi nào dùng.
2. Mẫu yêu cầu, chỗ cần thay để trong `[ngoặc vuông]`.
3. Danh sách kiểm trước khi gửi, 3–5 dòng.
4. Một ví dụ kết quả đạt.

Nhiều công cụ cho lưu sẵn hướng dẫn thành trợ lý riêng. Có khuôn trên rồi thì việc cài chỉ là chép sang. Muốn biết có đáng không, bấm giờ ba lần làm tay và ba lần làm với AI, **tính cả thời gian kiểm và sửa**.

## Lỗi hay gặp

- Gửi nguyên văn còn sót `[Tên khách hàng]`. Tìm dấu `[` trước khi gửi.
- Email nội bộ hai dòng mà nhờ AI viết thành mười dòng. Người nhận mất thời gian hơn.
- Tự động gửi ngay từ ngày đầu. Hãy để AI tạo bản nháp, người bấm gửi, ít nhất tới khi đã kiểm vài chục lần.

## Bài tập

1. Che thông tin đoạn sau để nhờ soạn thư mời: "Anh Lê Quốc Bảo, CCCD 0790xxxxxxxx, lương mong muốn 22 triệu, phỏng vấn 9:00 ngày 08/01 tại phòng 3."
2. Viết yêu cầu soạn email nhắc đồng nghiệp gửi số liệu đã trễ 2 ngày, giọng không trách móc.
3. Từ bảng ở Việc 3, câu nào được viết, câu nào không? (a) "Doanh thu tăng 7,8%." (b) "Khách hài lòng hơn tuần trước." (c) "Giá trị mỗi đơn giảm, có thể do combo giảm giá."
4. Kiểm lại ba phần trăm trong bảng.

### Đáp án

1. Thư mời chỉ cần giờ và nơi: "Ứng viên A, phỏng vấn 9:00 ngày 08/01 tại phòng 3." Bỏ hẳn CCCD và mức lương, không chỉ che.
2. Cần có: số liệu nào, để làm gì, hạn mới, ngỏ ý giúp. Ví dụ: "Email cho đồng nghiệp ngang cấp, thân. Mình cần số bán tháng 12 để chốt báo cáo gửi sếp 16:00 thứ sáu. Bạn ấy trễ 2 ngày, có thể đang bận. Xin số trước 11:00 thứ sáu, hỏi có vướng gì mình phụ được. Dưới 70 chữ, không nhắc chữ trễ."
3. (a) Được, có trong bảng. (b) Không, bảng không đo hài lòng. (c) Được, vì đã ghi "có thể"; nên kiểm tra bằng cách tách riêng đơn có combo.
4. 18/120 = 15%. 7,5/96 = 7,8125%, làm tròn 7,8%. −50/800 = −6,25%. Cả ba đúng; và 103,5 triệu chia 138 đơn đúng bằng 750 nghìn.
