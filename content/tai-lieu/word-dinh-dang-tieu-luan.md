Tối trước hạn nộp, em sửa một câu ở chương 1, thế là số trang trong mục lục sai hết. Chuyện đó chỉ xảy ra khi mục lục gõ tay. Làm theo bài này, em có một file tiểu luận mà mục lục tự cập nhật, bìa không đánh số và trang nội dung đầu tiên mang số 1.

Mở luôn bài tiểu luận đang viết dở để làm cùng. Lưu một bản sao trước.

## Hỏi quy định của trường trước

Mỗi trường, mỗi khoa có quy định trình bày riêng. Tìm file hướng dẫn của khoa trước khi chỉnh. Nếu thầy cô chưa cho, bảng dưới là một bộ thông số thường gặp, em dùng tạm rồi hỏi lại:

| Mục | Giá trị thường gặp |
|---|---|
| Khổ giấy | A4 dọc |
| Lề | Trái 3 cm (chừa đóng gáy), phải 2 cm, trên 2 cm, dưới 2 cm |
| Phông, cỡ chữ nội dung | Times New Roman, 13 |
| Giãn dòng | 1.5 dòng |
| Căn lề | Đều hai bên |
| Thụt dòng đầu đoạn | 1 cm |

Đặt khổ giấy và lề ở **Layout → Size** và **Layout → Margins → Custom Margins**. Word tiếng Việt có thể hiện tên khác, nhưng vị trí nút giống nhau.

## Style: định dạng một lần, dùng cho cả bài

Nhiều bạn bôi đen từng tiêu đề rồi bấm đậm, chỉnh cỡ 16. Mười tiêu đề là mười lần làm, và Word không biết đó là tiêu đề. Style giải quyết cả hai: nó là bộ định dạng có tên.

Ta cần bốn style:

| Style | Dùng cho | Gợi ý |
|---|---|---|
| Normal | Mọi đoạn nội dung | Times New Roman 13, giãn 1.5, đều hai bên |
| Heading 1 | Tên chương | 16, đậm, căn giữa |
| Heading 2 | Mục 1.1, 1.2 | 14, đậm |
| Heading 3 | Mục 1.1.1 | 13, đậm nghiêng |

**Cách sửa một style:** ở tab Home, khung Styles, bấm chuột phải vào Heading 1 → **Modify**. Chọn phông, cỡ, màu đen. Bấm **Format → Paragraph** ở góc dưới để chỉnh căn lề và khoảng cách trước, sau đoạn. OK.

**Cách dùng:** đặt con trỏ vào dòng tên chương, bấm Heading 1. Phím tắt là Ctrl + Alt + 1, tương tự số 2 và 3. Đi hết bài một lượt.

Kiểm tra: bật **View → Navigation Pane**. Bên trái hiện dàn ý của em. Mục nào thiếu thì mục đó chưa gán style; dòng nội dung nào lọt vào thì gán nhầm.

Thụt đầu dòng làm bằng **Paragraph → Special → First line**, không bấm dấu cách. Sang chương mới dùng **Ctrl + Enter**, không gõ Enter liên tục cho trôi xuống trang.

## Đánh số chương mục tự động

Bấm vào một dòng Heading 1. Ở Home, bấm nút **Multilevel List** và chọn mẫu có chữ `1 Heading 1`, `1.1 Heading 2`. Từ giờ chèn thêm một mục ở giữa, các mục sau tự đổi số.

Muốn hiện "Chương 1" thay cho "1": Multilevel List → Define New Multilevel List, chọn cấp 1, gõ chữ `Chương ` trước con số trong ô định dạng. Đừng xóa con số nền xám rồi gõ tay, vì gõ tay thì nó hết tự nhảy.

## Chia bài thành hai phần

Đây là chỗ hay sai nhất. Bìa, lời cảm ơn và mục lục không tính số trang (hoặc dùng i, ii, iii). Nội dung bắt đầu từ 1. Word chỉ đánh số khác nhau được khi hai phần nằm ở hai **section** khác nhau.

1. Đặt con trỏ ngay **trước** chữ đầu tiên của chương mở đầu.
2. Chọn **Layout → Breaks → Next Page** (nhóm Section Breaks). Không chọn Page trong nhóm Page Breaks.
3. Nhấn **Ctrl + Shift + 8** hoặc nút ¶ để hiện ký hiệu ẩn. Cuối phần trước phải có dòng "Section Break (Next Page)".

## Đánh số trang từ trang nội dung

1. Bấm đúp vào chân trang của trang nội dung đầu tiên. Góc khung hiện chữ Footer – Section 2.
2. Ở tab Header & Footer, **tắt nút Link to Previous**. Bỏ bước này thì hai phần dính nhau, xóa số ở bìa là mất số cả bài.
3. Chọn **Page Number → Format Page Numbers → Start at: 1**, OK.
4. Chọn **Page Number → Bottom of Page → Plain Number 2** (số ở giữa).
5. Cuộn lên phần 1. Nếu bìa có số thì xóa ở chân trang phần 1. Muốn dùng i, ii, iii thì Format Page Numbers ở phần 1 và chọn kiểu số La Mã thường.
6. Bấm đúp ra vùng nội dung để thoát.

## Mục lục tự động

Đặt con trỏ ở trang dành cho mục lục (nằm trong phần 1), chọn **References → Table of Contents → Custom Table of Contents**, Show levels là 3. Word gom mọi Heading 1, 2, 3 kèm số trang.

Sau mỗi lần sửa bài, bấm chuột phải vào mục lục → **Update Field → Update entire table**. Chọn "Update page numbers only" thì tiêu đề mới thêm không hiện. Không sửa chữ trực tiếp trong mục lục, lần cập nhật sau sẽ mất.

## Hình, bảng và tài liệu tham khảo

- Bấm chuột phải vào hình → **Insert Caption**, chọn nhãn. Chưa có nhãn "Hình" thì bấm New Label. Danh mục hình lấy ở References → Insert Table of Figures.
- Nhắc tới hình trong bài bằng **References → Cross-reference** ("xem Hình 3"), để số tự đổi.
- Nguồn tham khảo nhập ở References → Manage Sources, rồi Insert Citation và Bibliography. Kiểu trích dẫn (APA, IEEE…) theo khoa yêu cầu.

## Lỗi hay gặp

| Hiện tượng | Nguyên nhân | Sửa |
|---|---|---|
| Mục lục có cả một đoạn văn dài | Đoạn đó gán nhầm Heading | Gán lại Normal rồi Update |
| Bìa vẫn hiện số 1 | Link to Previous chưa tắt | Tắt ở Section 2, xóa số ở Section 1 |
| Trang nội dung bắt đầu từ 4 | Chưa đặt Start at 1 | Format Page Numbers |
| Chữ giãn xa nhau ở cuối đoạn | Căn đều kết hợp Shift + Enter | Thay bằng Enter |
| Gửi qua máy khác bị lệch | Khác phông hoặc phiên bản | Nộp kèm PDF: File → Save As → PDF |

## Bài tập

Tạo file mới gồm: bìa (tên trường, tên đề tài), một trang mục lục, ba chương, mỗi chương hai mục con, mỗi mục con chừng năm dòng. Yêu cầu: mục lục tự động hai cấp, trang của Chương 1 mang số 1, bìa và mục lục không có số.

Sau đó thử ba việc và trả lời:

1. Thêm mục 1.3 vào Chương 1 rồi cập nhật mục lục. Em phải chọn kiểu cập nhật nào?
2. Đổi cỡ chữ cả ba tên chương từ 16 lên 18 bằng ít thao tác nhất.
3. Xóa ký hiệu Section Break thì điều gì xảy ra với số trang?

### Đáp án

1. Update entire table. Chỉ cập nhật số trang thì mục 1.3 không xuất hiện.
2. Modify style Heading 1, đổi cỡ thành 18. Cả ba chương đổi cùng lúc. Nếu em phải bôi đen từng dòng, nghĩa là chưa dùng style.
3. Hai phần nhập làm một và phần đứng trước nhận định dạng của phần đứng sau, nên bìa và mục lục có số trang trở lại. Nhấn Ctrl + Z để phục hồi.

Tự chấm: Navigation Pane hiện đúng ba chương sáu mục, và khi em nhấn Ctrl rồi bấm vào một dòng mục lục, Word nhảy tới đúng chỗ.
