export type MarksData = [filled:number, total:number, columns:number, unit:string];
type Path = [action: string, result: string, explanation: string, marks?: MarksData];
export const trials: Partial<Record<number, { task: string; paths: [Path, Path] }>> = {
  5: {
    task: 'Ảnh “Ngày mai nghỉ” được chuyển tiếp tối nay. Em xem gì?',
    paths: [
      ['Phóng to logo', 'Logo trường → chưa rõ ngày', 'Logo vẫn còn trên ảnh cũ. Em chưa biết ngày mai là ngày nào.'],
      ['Mở bản gốc giả lập', 'Đăng 03/10 → nghỉ 04/10', 'Em ghi ngày cụ thể rồi đối chiếu lịch lớp trước khi báo bạn.'],
    ],
  },
  6: {
    task: 'Em nối mây với biển bằng cách nào?',
    paths: [
      ['Thêm hai chặng', 'Mây → mưa → sông → biển', 'Em vẽ lại và đánh số ③, ④ dưới hai chặng vừa thêm để đối chiếu với vở.'],
      ['Nối thẳng', 'Mây → biển', 'Em thử tìm xem dòng ③ đã được thể hiện ở đâu.'],
    ],
  },
  7: {
    task: 'Em thay câu “Em thích đọc sách” bằng chi tiết nào?',
    paths: [
      ['Thêm lời khen', 'Cuốn sách hay nhất thế giới!', 'Bạn chưa hề xếp hạng sách. Em gạch chân từ không có trong lời kể.'],
      ['Dùng ký ức', 'Kệ cuối → sách sao Hỏa → hết giờ ra chơi', 'Em viết một câu từ ba chi tiết rồi nhờ người kể xác nhận.'],
    ],
  },
  8: {
    task: 'Hai hình có bốn góc vuông. Em thử đổi chiều dài một hình.',
    paths: [
      ['Kéo dài thêm 2', '5 × 3 → chu vi 16', 'Bốn góc vẫn vuông nhưng hai cạnh kề khác nhau. Em vẽ hai hình trên giấy ô ly để bác bỏ nhận xét.', [15, 15, 5, 'ô vuông']],
      ['Giữ cạnh 3', '3 × 3 → chu vi 12', 'Một ví dụ đúng chưa chứng minh mọi hình đều là hình vuông.', [9, 9, 3, 'ô vuông']],
    ],
  },
  9: {
    task: 'Em có 15 phút phác ba trang về tiết kiệm điện.',
    paths: [
      ['Trang trí 12 phút', '12 phút → còn 1 phút/trang', 'Em thử bấm giờ xem một phút có đủ vẽ ví dụ và ghi ý chính không.'],
      ['Chia đều thời gian', '5 phút → 5 phút → 5 phút', 'Em vẽ cảnh lớp trống, thao tác tắt đèn và cách kiểm tra cuối buổi. Che chữ rồi kể lại.'],
    ],
  },
  10: {
    task: 'Máy giả lập gọi mọi ảnh nền xanh là mèo. Em thử bằng ảnh nào?',
    paths: [
      ['Đổi nền sang đỏ', 'Nhãn thật “mèo” → máy đoán “khác”', 'Em giữ nguyên con mèo, chỉ đổi nền. Lập bảng dự đoán cho một ảnh chó nền xanh để thử quy tắc.'],
      ['Mèo nền xanh', 'Nhãn thật “mèo” → máy đoán “mèo”', 'Đoán trúng lần này vẫn có thể do màu nền.'],
    ],
  },
  11: {
    task: 'Em theo dấu bài tập trong cổng lớp giả lập.',
    paths: [
      ['Lưu bản nháp', 'Máy em → đã lưu', 'Em mở lại được bài nhưng chưa thấy biên nhận.'],
      ['Nộp thử trên mô hình', 'Cổng lớp → đã nộp lúc 19 giờ', 'Em vẽ sơ đồ các bước và kiểm tra tên tệp trên biên nhận. Đã nộp chưa có nghĩa cô đã chấm.'],
    ],
  },
  12: {
    task: 'Em chọn phạm vi đọc để so bài với tiêu chí.',
    paths: [
      ['Cả thư mục', '4 tệp → lộ cả ảnh và danh bạ', 'Em khoanh hai tệp không giúp chấm bài rồi loại ra.'],
      ['Chỉ hai tệp', 'BaoCao.pptx ↔ TieuChi.pdf', 'Em viết danh sách quyền tối thiểu. Thử đối chiếu hai bản giấy để thấy không cần quyền sửa.'],
    ],
  },
  13: {
    task: 'Một tin thoại nhờ chuyển tiền gấp. Em dừng giao dịch và kiểm tra bằng cách nào?',
    paths: [
      ['Nhờ người lớn xác minh', 'Người lớn → số giáo viên đã biết', 'Em viết một câu nhờ xác minh và đối chiếu số trong sổ liên lạc. Không dùng số gửi kèm tin.'],
      ['Hỏi chính tài khoản đó', 'Tin nhắn → cùng người gửi', 'Người gửi có thể tự xác nhận lời mình. Em vẫn chưa có nguồn độc lập.'],
    ],
  },
  14: {
    task: 'Em đặt bài nộp lên lịch có hạn “by Friday”.',
    paths: [
      ['Nộp thứ Bảy', 'Thứ Sáu → thứ Bảy', 'Đã qua hạn. Em gạch chân từ chỉ mốc trong bản gốc.'],
      ['Nộp thứ Năm', 'Thứ Năm → thứ Sáu', 'Nộp sớm vẫn hợp lệ. Em vẽ lịch rồi hỏi giáo viên giờ chốt nếu định nộp thứ Sáu.'],
    ],
  },
  16: {
    task: 'x bắt đầu bằng 2. Em chạy lệnh x = x + 3 bao nhiêu lần?',
    paths: [
      ['Một lần', '2 → 5', 'Vế phải dùng giá trị cũ. Em ghi 5 vào ô x trên giấy.'],
      ['Hai lần', '2 → 5 → 8', 'Lần hai dùng 5 thay cho 2. Em lập bảng từng lượt rồi dự đoán lượt ba.'],
    ],
  },
  19: {
    task: 'Có 18 trong 30 phiếu của lớp chọn bóng đá. Em đặt tiêu đề cho biểu đồ.',
    paths: [
      ['Nhóm trả lời', '18/30 → 60% số phiếu của lớp', 'Em tô 18 ô trong 30 ô và ghi rõ phạm vi dưới hình.', [18, 30, 10, 'phiếu bóng đá']],
      ['Cả trường', '60% toàn trường?', 'Chưa có phiếu các lớp khác. Em đánh dấu nhóm chưa được hỏi.', [18, 30, 10, 'phiếu bóng đá']],
    ],
  },
  20: {
    task: 'Em xem thử áp phích dưới vai khách.',
    paths: [
      ['Cho xem bản nội bộ', 'Ngày hội đọc → 8 giờ → ghi chú riêng', 'Khóa sửa vẫn để khách đọc ghi chú. Em đánh dấu phần cần bỏ.'],
      ['Tạo bản công khai', 'Ngày hội đọc → 8 giờ thứ Bảy → thư viện', 'Em so ngày và nơi tổ chức với phiếu, rồi mở bản xuất như khách để kiểm tra.'],
    ],
  },
  21: {
    task: 'Tìm 9 trong dãy 2, 4, 7, 9, 12. Sau khi nhìn 7, em giữ bên nào?',
    paths: [
      ['Bên phải', '9 · 12', 'Vì 9 lớn hơn 7 và dãy tăng dần, em có thể bỏ ba thẻ đầu. Vẽ lại từng lần che.'],
      ['Bên trái', '2 · 4', 'Cả hai đều nhỏ hơn 7. Em đã che mất 9.'],
    ],
  },
  22: {
    task: 'Người chơi nhập 7 cho phép tính 3 × 4. Em thiết kế phản hồi.',
    paths: [
      ['Đóng màn hình', '7 → kết thúc', 'Bạn chưa có cơ hội tìm lỗi. Em thử viết một gợi ý thay chữ sai.'],
      ['Cho thử lại', '7 → 4 + 4 + 4 → lượt mới', 'Em vẽ màn hình tiếp theo. Nhờ bạn đếm ba hàng bốn chấm rồi thử lại.'],
    ],
  },
  24: {
    task: 'Bạn A mượn bản S01 của Dế Mèn. Em khóa theo gì?',
    paths: [
      ['Tên sách', 'S01 bận · S02 bận', 'S02 vẫn trên kệ. Em kiểm tra nhãn ở gáy từng cuốn.'],
      ['Mã bản sách', 'S01 bận · S02 còn', 'Em lập hai thẻ riêng rồi thử cho bạn B mượn S02. Đối chiếu với số bản còn trên kệ.'],
    ],
  },
  25: {
    task: 'Đường thẳng đi qua (0,0) và (2,4). Em muốn học bằng giấy ô ly.',
    paths: [
      ['Giữ yêu cầu cũ', 'Đạo hàm → 2', 'Nếu chưa học đạo hàm, em khó tự kiểm tra bước này.'],
      ['Xin cách vẽ', 'Sang phải 2 ô → lên 4 ô', 'Em vẽ lại rồi tính 4 chia 2. Ghi yêu cầu mới có nêu kiến thức em đã học.'],
    ],
  },
  26: {
    task: 'Em đếm từ trong “học, học” bằng cách nào?',
    paths: [
      ['Bỏ dấu phẩy rồi tách', '“học” × 2', 'Em đếm tay để đối chiếu và ghi lại quy tắc trong bản bàn giao. Thử thêm dấu chấm xem còn lỗi nào.'],
      ['Chỉ tách ở dấu cách', '“học,” × 1 · “học” × 1', 'Dấu phẩy còn dính vào từ. Em khoanh phần khác nhau.'],
    ],
  },
  27: {
    task: 'Hai đội hòa. Em thử chấm theo hai bản luật.',
    paths: [
      ['Bản rút gọn', 'A 0 · B 0', 'Không đội nào thắng nên cả hai bị tính như thua. Em tìm dòng bị mất.'],
      ['Bản gốc', 'A 1 · B 1', 'Em viết lại bảng thắng, hòa, thua. Dùng một trận mỗi loại để thử bản mới.'],
    ],
  },
  28: {
    task: 'Bạn nói “I enjoy play badminton”. Em chọn cách góp ý.',
    paths: [
      ['Sửa đúng một chỗ', 'play → playing', 'Sau enjoy, động từ ở dạng -ing. Em tự nói lại cả câu rồi tra ví dụ trong từ điển học sinh.'],
      ['Viết hộ ý khác', 'I love swimming.', 'Câu mới đã đổi môn thể thao. Em so với điều bạn muốn kể.'],
    ],
  },
  29: {
    task: 'Em cần tạo thẻ từ vựng. Tiện ích giả lập đòi xem danh bạ.',
    paths: [
      ['Xem trước quyền yêu cầu', 'Từ vựng + ổ đĩa + danh bạ', 'Hai quyền sau vượt nhu cầu. Em ghi lý do từ chối từng quyền.'],
      ['Dùng giấy', 'Một từ → mặt trước · nghĩa → mặt sau', 'Em làm ba thẻ rồi kiểm tra nghĩa bằng sách. Không cần chia sẻ dữ liệu.'],
    ],
  },
  31: {
    task: 'Nguồn có S1, S3 là Khoa học và S2 là Văn học. Em chuyển gì sang bảng nhận?',
    paths: [
      ['Chép nguyên nguồn', 'S1 · S2 · S3', 'Bảng nhận chỉ cần tổng. Em gạch bỏ mã từng bản.'],
      ['Gộp theo thể loại', 'Khoa học 2 · Văn học 1', 'Em vẽ hai cột và kiểm tra tổng 2 + 1 bằng ba thẻ nguồn.'],
    ],
  },
  32: {
    task: 'Trợ lý đã soạn thông báo đi chơi. Em đặt điểm dừng ở đâu?',
    paths: [
      ['Trước khi gửi', 'Soạn → dừng → giáo viên duyệt', 'Em vẽ đường đi của bản nháp rồi nhờ thầy cô kiểm tra ai có quyền gửi.'],
      ['Sau bước gửi danh sách', 'Soạn → gửi → duyệt', 'Duyệt lúc này quá muộn. Em đánh dấu bước có thể làm lộ thông tin.'],
    ],
  },
  33: {
    task: 'Dãy chỉ có −8, −3, −5. Em khởi tạo số lớn nhất thế nào?',
    paths: [
      ['Bắt đầu từ 0', '0 → 0 → 0 → 0', 'Không phần tử nào lớn hơn 0. Kết quả thậm chí không nằm trong dãy.'],
      ['Lấy phần tử đầu', '−8 → −3 → −3', 'Em lập bảng sau mỗi lượt và khoanh số nằm xa nhất về bên phải trên trục số.'],
    ],
  },
  34: {
    task: 'Dòng ② ghi “Nhiều bạn thích học nhóm”. Em nhập gì vào bảng số?',
    paths: [
      ['Để trống có chú thích', '24 · chưa rõ · 6', 'Em ghi số dòng nguồn dưới từng ô. Nhờ bạn tìm lại từng con số trong ba dòng.'],
      ['Điền 18', '24 · 18 · 6', 'Phép trừ 24 − 6 không đo sở thích. Em tìm dòng nào thực sự ghi 18.'],
    ],
  },
  35: {
    task: 'Có hai bạn nộp muộn cùng đợt. Em thử kiểm tra câu “Tất cả đều đúng hạn”.',
    paths: [
      ['Đếm số câu', '2 câu → chưa kết luận', 'Đếm không phát hiện mâu thuẫn. Em thử tìm một người nộp muộn.'],
      ['Tìm phản ví dụ', '1 bạn muộn → bác bỏ “tất cả”', 'Em viết lại kết luận và đối chiếu thời điểm nộp với hạn của chính đợt đó.'],
    ],
  },
  36: {
    task: 'Chương trình tìm số lớn nhất luôn bắt đầu từ 0. Em chọn dữ liệu thử.',
    paths: [
      ['Một số âm', '−4 → máy báo 0', 'Dãy chỉ có −4 nên đáp án phải là −4. Em lập bảng dự đoán và kết quả cho cả hai lượt.'],
      ['Dãy trình diễn', '2, 9, 5 → 9', 'Kết quả đúng vì có số dương. Em thử tìm dãy khiến 0 không bị thay thế.'],
    ],
  },
  37: {
    task: '12 trong 20 người chọn xe buýt. Em thử hai chú thích.',
    paths: [
      ['Ba phần tư', '20 × ¾ → 15', 'Thừa 3 người so với bảng gốc. Em đánh dấu câu cần sửa.', [15, 20, 5, 'người theo chú thích']],
      ['Sáu mươi phần trăm', '20 × 60% → 12', 'Em tô 12 trong 20 ô rồi viết kết luận chỉ cho nhóm trả lời.', [12, 20, 5, 'người theo chú thích']],
    ],
  },
  38: {
    task: 'Em biên tập tin thử nghiệm tạo video giả lập.',
    paths: [
      ['Chỉ đọc tiêu đề', 'Miễn phí → mọi người?', 'Em chưa kiểm tra thời gian, khu vực và điều kiện tài khoản.'],
      ['Mở ghi chú', 'Tháng 5 → vùng A → trường được mời → 2 video/tuần', 'Em viết lại tiêu đề và nhờ bạn đánh dấu đủ bốn giới hạn theo thông báo.'],
    ],
  },
  39: {
    task: 'Ba mẩu tin cùng kể về một buổi hướng dẫn. Em đếm nguồn thế nào?',
    paths: [
      ['Lần theo trích dẫn', 'C → B → A', 'Em vẽ cây nguồn. Đối chiếu A để loại lời hứa đạt điểm cao do C thêm vào.'],
      ['Đếm bài đăng', 'A + B + C → 3 bài', 'Ba bài chưa chắc là ba nguồn độc lập. Em tìm liên kết trong từng bài.'],
    ],
  },
  40: {
    task: 'Em xin góp ý cho dàn ý khảo sát lớp. Em giữ phần nào?',
    paths: [
      ['Kết luận viết sẵn', 'Một lớp → toàn trường', 'Phạm vi đã rộng hơn dữ liệu. Em đối chiếu danh sách nhóm được hỏi.'],
      ['Thêm mục giới hạn', 'Kết quả → giới hạn → kết luận', 'Em tự viết một câu về người chưa được hỏi rồi so với phiếu khảo sát.'],
    ],
  },
  41: {
    task: 'Hai nhóm muốn cùng một phòng cùng giờ. Em giao việc gì cho AI?',
    paths: [
      ['Lập bảng trùng lịch', 'A ↔ B → người phụ trách chọn', 'Em lập hai phương án đổi giờ và kiểm tra lại với lịch phòng trước khi xác nhận.'],
      ['Tự quyết định', 'Nhóm A được phòng → nhóm B mất chỗ', 'Chưa có tiêu chí ưu tiên. Em tìm người chịu trách nhiệm phê duyệt.'],
    ],
  },
  42: {
    task: 'Em chọn sản phẩm minh chứng kỹ năng chung của hai tin tuyển dụng.',
    paths: [
      ['Câu lệnh SQL', 'Tin B ✓ · Tin A chưa nêu', 'SQL chỉ xuất hiện ở B. Em gạch chân yêu cầu trùng nhau.'],
      ['Biểu đồ', 'Tin A ✓ · Tin B ✓', 'Em vẽ biểu đồ từ bảng nhỏ, thêm lời giải thích rồi so từng cột với số gốc.'],
    ],
  },
  43: {
    task: '15 trong 20 công ty thuộc câu lạc bộ đã thử AI. Em chú thích tỷ lệ thế nào?',
    paths: [
      ['Nhóm khảo sát', '15/20 → 75% nhóm được hỏi', 'Em vẽ 20 ô, tô 15 ô và ghi rõ đây là dùng thử trong tháng qua.', [15, 20, 5, 'công ty đã thử']],
      ['Mọi doanh nghiệp', '75% cả nước?', 'Mẫu chỉ gồm thành viên câu lạc bộ. Em đánh dấu nhóm bị bỏ sót.', [15, 20, 5, 'công ty đã thử']],
    ],
  },
  44: {
    task: 'Khách có mười giây để xem lịch câu lạc bộ. Em đặt gì lên đầu?',
    paths: [
      ['Video', 'Mở trang → xem phim → tìm lịch', 'Khách chưa thấy giờ và nơi gặp. Em thử tắt âm thanh và tìm lại.'],
      ['Thẻ lịch mẫu', 'Thứ Bảy · 8 giờ · phòng A', 'Em vẽ thẻ bằng lịch thật rồi nhờ bạn đọc lại sau mười giây để đối chiếu.'],
    ],
  },
  45: {
    task: 'Hai bản cùng ghi thứ Bảy. Em chọn tài liệu đối chiếu.',
    paths: [
      ['Phiếu gốc', 'Thứ Sáu → 16 giờ → B2', 'Em sửa lịch rồi nhờ bạn so từng trường với phiếu gốc.'],
      ['Bản chép từ lịch', 'Thứ Bảy → thứ Bảy', 'Hai bản lặp cùng một lỗi. Em lần lại nơi người thử lấy dữ liệu.'],
    ],
  },
  46: {
    task: 'Em kiểm tra nút Xem lịch trước khi giới thiệu trang lớp.',
    paths: [
      ['Chỉ nhìn nút', 'Có nút → chưa rõ đích', 'Nút đẹp vẫn có thể trỏ sai. Em ghi kết quả mong muốn trước khi thử.'],
      ['Mở thử như khách', 'Xem lịch → trang trống', 'Em lập phiếu lỗi kèm bước tái hiện. Sau khi sửa, mở lại như khách và rà cả quyền dùng ảnh.'],
    ],
  },
  47: {
    task: 'A Có, B Không, A Có, C trống, D Có. Em tính tỷ lệ Có thế nào?',
    paths: [
      ['Loại trùng và bỏ trống', 'A, B, D → 2/3 ≈ 66,7%', 'Em lập bảng trước và sau, giữ nguyên bản gốc rồi đếm tay hai phiếu Có trong ba phiếu hợp lệ.', [2, 3, 5, 'dòng Có']],
      ['Tính mọi dòng', '3/5 → 60%', 'A bị tính hai lần và C chưa trả lời. Em khoanh hai dòng cần loại trên bản sao.', [3, 5, 5, 'dòng Có']],
    ],
  },
};
