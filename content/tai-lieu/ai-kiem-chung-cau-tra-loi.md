AI viết câu sai cũng trôi chảy như câu đúng. Nó không đỏ mặt, không ngập ngừng. Vì vậy người dùng phải là người kiểm tra. Bài này cho em một cách kiểm chứng nhanh: biết câu nào cần soi, soi bằng gì, và khi nào không nên tin AI dù nó nói rất chắc.

## Vì sao AI nói sai mà vẫn tự tin?

Mô hình ngôn ngữ tạo ra câu chữ bằng cách chọn phần tiếp theo **hợp lý** dựa trên những gì nó học được. Thường thì hợp lý trùng với đúng. Lúc không trùng, ta có câu trả lời nghe rất thật mà bịa. Người ta gọi hiện tượng này là *ảo giác* (hallucination).

Những chỗ dễ sai:

- Tên sách, tên bài báo, số trang, đường link, điều luật.
- Con số cụ thể và ngày tháng.
- Chuyện mới xảy ra, giá cả, quy định vừa thay đổi.
- Thông tin về người, trường, công ty ít được nhắc tới.
- Tính toán nhiều bước làm bằng chữ, không dùng công cụ tính.

Một số công cụ có tìm web và kèm nguồn. Đỡ hơn, nhưng vẫn phải mở nguồn: có khi trang có thật mà không hề nói điều AI viết.

## Bước 1: tách câu trả lời thành từng khẳng định

Giả sử em hỏi về lợi ích của ngủ trưa cho bài thuyết trình và nhận được:

> Ngủ trưa giúp phục hồi sự tỉnh táo. Theo nghiên cứu của Đại học X năm 2019 trên 1.200 học sinh, ngủ 20 phút giúp điểm Toán tăng 34%. Vì vậy mọi trường nên cho học sinh ngủ trưa.

*(Đoạn ví dụ do thầy đặt ra để luyện tập, không phải kết quả nghiên cứu thật.)*

Tách ra:

| Khẳng định | Loại | Cần kiểm? |
|---|---|---|
| Ngủ trưa giúp tỉnh táo | Kiến thức chung | Vừa, tìm một nguồn y tế |
| Có nghiên cứu 2019, 1.200 học sinh | Sự kiện, con số | Rất cần |
| Điểm Toán tăng 34% | Con số | Rất cần |
| Mọi trường nên cho ngủ trưa | Ý kiến | Không kiểm đúng sai, mà xét lý lẽ |

Chỉ cần nhìn bảng, em biết dồn sức vào hai dòng giữa. Nếu không tìm ra nghiên cứu, bỏ cả hai dòng.

## Bước 2: soi theo mức rủi ro

Không ai kiểm mọi thứ. Hỏi: *nếu câu này sai thì chuyện gì xảy ra?*

- **Thấp:** gợi ý tên câu lạc bộ, ý tưởng trang trí. Dùng luôn.
- **Vừa:** kiến thức trong bài tập, bài đăng công khai. Kiểm bằng một nguồn tốt.
- **Cao:** sức khỏe, thuốc, tiền bạc, pháp lý, số liệu gửi khách hay cấp trên. Kiểm bằng nguồn chính thức **và** hỏi người có chuyên môn. AI chỉ giúp em chuẩn bị câu hỏi.

## Bước 3: chọn cách kiểm phù hợp

| Loại nội dung | Cách kiểm |
|---|---|
| Sự kiện, số liệu | Mở nguồn gốc: cơ quan ban hành, sách giáo khoa, bài báo gốc |
| Trích dẫn, sách, bài báo | Tìm đúng tên bài trong thư viện hoặc Google Scholar. Không ra thì coi như không có |
| Phép tính | Tính lại bằng máy tính hoặc Excel |
| Code | Chạy thử, có cả trường hợp lạ: danh sách rỗng, số 0, số âm |
| Tóm tắt tài liệu | Mở tài liệu, tìm (Ctrl + F) từng con số và tên trong bản tóm tắt |
| Bản dịch | Dịch ngược lại, đọc kỹ các câu có "không", "trừ khi", "ít nhất" |

Hỏi lại chính AI "bạn chắc không?" **không phải** là kiểm chứng. Có khi nó đổi câu đúng thành sai chỉ vì em tỏ ý nghi ngờ. Câu hỏi có ích hơn là: `Trong câu trả lời trên, những chi tiết nào em không có nguồn chắc chắn? Liệt kê để tôi tự kiểm.` Sau đó em vẫn phải tự kiểm.

## Làm thử: kiểm một phép tính

Đề: "Áo giá 350.000đ, giảm 20%, rồi giảm thêm 10% cho thành viên. Còn bao nhiêu?"

AI trả lời: "Tổng giảm 30%, còn 245.000đ."

Nghe có lý. Tính lại:

```python
gia = 350_000
sau_lan_1 = gia * 80 // 100
sau_lan_2 = sau_lan_1 * 90 // 100
print(sau_lan_1, sau_lan_2)
print("Giam thuc te:", (gia - sau_lan_2) * 100 // gia, "%")
```

```text ket-qua
280000 252000
Giam thuc te: 28 %
```

Lần giảm thứ hai tính trên 280.000đ, không phải trên giá gốc. Kết quả đúng là 252.000đ, tức giảm 28%. Chênh 7.000đ một áo, bán 200 áo là 1.400.000đ. Không cần biết lập trình cũng kiểm được, máy tính bỏ túi là đủ.

## Làm thử: kiểm một bản tóm tắt

Biên bản gốc ghi:

> Anh Dũng đề xuất tăng ngân sách quảng cáo lên 12 triệu. Chị Mai chưa đồng ý, đề nghị xem lại số tháng 11. Cuộc họp thống nhất quyết định vào thứ hai tới.

AI tóm tắt: "Cuộc họp thống nhất tăng ngân sách quảng cáo lên 12 triệu, quyết định có hiệu lực từ thứ hai tới."

Từng con số đều có trong bản gốc: 12 triệu, thứ hai. Vậy mà ý thì ngược. Mới là **đề xuất**, chưa ai chốt. Kiểu sai này hay lọt lưới, nên ngoài số và tên, hãy đối chiếu các động từ: đề xuất, thống nhất, từ chối, xem xét.

## Bốn câu hỏi trước khi bấm gửi

1. Mỗi con số và tên riêng, mình chỉ được ra nguồn chưa?
2. Mình có hiểu và giải thích lại được bằng lời của mình không?
3. Có câu nào quá đúng ý mình nên mình lướt qua không?
4. Nếu sai, ai chịu trách nhiệm? (Luôn là người gửi, không phải AI.)

## Bài tập

1. Tách đoạn sau thành từng khẳng định, đánh dấu câu nào phải kiểm: "Việt Nam có 63 tỉnh thành. Du lịch biển ngày càng được ưa chuộng. Nha Trang nằm ở miền Trung. Bạn nên đi vào tháng 4."
2. AI đưa em 5 tài liệu tham khảo cho tiểu luận. Nêu ba bước kiểm.
3. AI nói trung bình cộng của 7, 8, 6, 9, 5 là 7,2. Đúng không?
4. AI viết hàm tính điểm trung bình một danh sách. Chạy với `[7, 8, 9]` ra 8 đúng. Em còn nên thử gì?
5. Bản gốc: "Học sinh được mang điện thoại **trừ khi** có bài kiểm tra." Bản tóm tắt: "Học sinh được mang điện thoại, kể cả khi kiểm tra." Lỗi thuộc loại nào?

### Đáp án

1. Bốn khẳng định. Câu 1 phải kiểm và đã lỗi thời: từ 01/07/2025 Việt Nam còn 34 tỉnh, thành phố. Đây là ví dụ điển hình cho kiến thức cũ. Câu 2 cần nguồn nếu đưa vào bài. Câu 3 kiểm bằng bản đồ, đúng. Câu 4 là lời khuyên, nên xem dữ liệu thời tiết.
2. Tìm đúng tên từng tài liệu xem có thật không; đối chiếu tác giả, năm, nơi xuất bản; mở ra đọc phần liên quan để chắc nó nói điều em trích. Không mở được thì không trích.
3. Sai. Tổng 35, chia 5 được 7.
4. Danh sách rỗng `[]` (dễ bị chia cho 0), danh sách một phần tử, số lẻ như `[7, 8]`, và dữ liệu lạ như chữ hoặc điểm âm.
5. Đảo điều kiện: mất chữ "trừ khi" làm nghĩa ngược lại. Mỗi bản tóm tắt hay bản dịch nên rà riêng các từ phủ định và ngoại lệ.
