import type { sources } from './aiSources';

export interface AiLesson {
  story: string;
  prompt: string;
  check: string;
  question: string;
  choices: [string, string, string];
  answer: number;
  reason: string;
  exercise: string;
  solution: string;
  output: string;
  sources: (keyof typeof sources)[];
  related?: string;
}

export const lessons: Record<number, AiLesson> = {
  1: {
    story: "Thầy đặt ba túi bi giống nhau và 5 viên rời lên đĩa cân bên trái. Bên phải có 20 viên, cân đang thăng bằng. Em hãy vẽ hai đĩa cân. Khi lấy 5 viên rời bên trái ra, em định làm gì ở bên phải? Thử đặt bút trước khi đọc gợi ý. Một gia sư giỏi sẽ cho em thời gian để nghĩ.",
    prompt: "Em đang giải 3x + 5 = 20. Hỏi em một câu về cách giữ hai vế bằng nhau. Chờ em trả lời rồi mới hỏi tiếp.",
    check: "Thay kết quả vào đề. Che lời giải rồi làm 4x + 3 = 19.",
    question: "Sau khi bớt 5 ở cả hai vế, dòng nào đúng?",
    choices: [
      "3x = 20",
      "3x = 15",
      "x = 15"
    ],
    answer: 1,
    reason: "Ba túi còn lại nặng bằng 15 viên. Mỗi túi có 5 viên. Thay lại, 3 × 5 + 5 = 20. Nếu chỉ bớt bên trái, cân sẽ lệch.",
    exercise: "Giải 4x + 3 = 19. Viết câu gợi ý em sẽ dành cho bạn đang mắc ở bước đầu.",
    solution: "“Muốn chỉ còn bốn túi, em lấy bớt mấy viên ở mỗi bên?” Khi cùng bớt 3, ta có 4x = 16, nên x = 4. Thử lại, 4 × 4 + 3 = 19.",
    output: "Hai phép thử và một câu giải thích vì sao phải làm ở cả hai vế.",
    sources: [
      "Z03",
      "E6"
    ]
  },
  2: {
    story: "Thầy muốn em thử một mẹo trước khi quy đồng. Hãy tưởng tượng em đã ăn một phần ba chiếc bánh rồi được ăn thêm một phần tư chiếc bánh ấy. Tổng phần em ăn phải lớn hơn phần ban đầu. Thế mà 2/7 lại nhỏ hơn 1/3. Lời khen của trợ lý có làm chiếc bánh thay đổi không?",
    prompt: "Một bạn viết 1/3 + 1/4 = 2/7. Đừng khen vội. Hãy đề nghị một cách vẽ để kiểm tra tổng hai phân số này.",
    check: "Tô 4 rồi 3 phần trên cùng dải 12 ô. Tổng phải lớn hơn 1/3.",
    question: "Mỗi ô bằng 1/12 chiếc bánh. Em cần tô tổng cộng bao nhiêu ô?",
    choices: [
      "7 ô",
      "5 ô",
      "2 ô"
    ],
    answer: 0,
    reason: "Một phần ba chiếm 4 ô, một phần tư chiếm 3 ô. Cộng số ô cùng kích thước cho ta 7/12. Cộng hai mẫu số sẽ làm thay đổi kích thước mỗi phần.",
    exercise: "Một trợ lý viết 1/2 + 1/3 = 2/5. Dùng sáu ô để viết lời góp ý cho bạn.",
    solution: "Em tô 3 ô rồi thêm 2 ô, tổng là 5/6. Chỉ riêng 1/2 đã lớn hơn 2/5 nên đáp án cũ không thể đúng.",
    output: "Một hình tô 7 ô và lời sửa phép cộng.",
    sources: [
      "B03",
      "E8"
    ]
  },
  3: {
    story: "Trên tờ bài giả định có bốn dòng. Dòng đầu ghi tên, dòng hai ghi mã vào lớp, dòng ba ghi “Một vườn hình chữ nhật dài 8 m, rộng 5 m. Tính diện tích”, dòng cuối là số điện thoại. Nếu thầy chỉ giúp em về diện tích, thầy cần dòng nào? Gõ lại phần cần hỏi còn giúp em tránh gửi cả những chi tiết nằm ở mép ảnh.",
    prompt: "Một vườn hình chữ nhật dài 8 m, rộng 5 m. Tính diện tích. Đây là đề thầy đã gõ lại. Em cần thêm dữ kiện toán học nào để giải? Chỉ liệt kê phần còn thiếu.",
    check: "Dùng tờ giấy che từng dòng. Nếu vẫn giải được, đừng gửi dòng đó. Dùng dữ liệu giả để tập.",
    question: "Cách nào để lộ ít thông tin nhất mà vẫn đủ giải bài?",
    choices: [
      "Che tên rồi gửi nguyên tờ",
      "Gửi ảnh xong mới nhờ AI xóa thông tin",
      "Chỉ gõ lại dòng ba"
    ],
    answer: 2,
    reason: "Dài, rộng, đơn vị và yêu cầu đã đủ. Khi ảnh đã gửi đi, câu lệnh yêu cầu bỏ qua thông tin riêng không ngăn được việc thông tin đã được chia sẻ.",
    exercise: "Tạo đề sạch từ “Bạn A, lớp X, mã vào lớp [ẩn], đi 3 km trong 30 phút. Tính vận tốc trung bình theo km/h”.",
    solution: "“Một người đi 3 km trong 30 phút. Tính vận tốc trung bình theo km/h.” Đổi 30 phút thành 0,5 giờ để tự kiểm tra kết quả 6 km/h.",
    output: "Đề sạch chỉ còn dữ kiện cần thiết.",
    sources: [
      "Z05",
      "E5"
    ],
    related: "spark"
  },
  4: {
    story: "Nếu em chỉ gõ “ôn giúp em”, trợ lý phải đoán cả môn, thời gian lẫn chỗ em hay sai. Hãy thử cho nó biết em cần luyện điều gì và khi nào nó phải dừng. Thầy làm mẫu lượt đầu. “Trong thư mục Bài tập có thể có một thư mục Toán nữa không?” Em hãy trả lời rồi tìm một ví dụ trên máy hoặc vẽ trên giấy.",
    prompt: "Đố em ba câu phân biệt tệp và thư mục, từng câu một. Nếu em sai, cho một ví dụ rồi hỏi lại.",
    check: "Tự phân loại AnhLop và AnhLop.jpg khi chỉ có tên. Có đủ dữ kiện để kết luận chắc chắn không?",
    question: "Chỉ nhìn tên AnhLop.jpg, em đã chắc đó là một tệp ảnh chưa?",
    choices: [
      "Chắc chắn là ảnh JPEG",
      "Chưa, cần kiểm tra loại mục",
      "Chắc chắn là thư mục"
    ],
    answer: 1,
    reason: "Tên gợi ý loại tệp nhưng thư mục cũng có thể mang tên ấy. Hãy xem cột loại mục hoặc phần thuộc tính. Tránh mở tệp lạ chỉ để đoán xem bên trong có gì.",
    exercise: "Viết tiếp hai câu hỏi tự kiểm tra, một về thư mục con, một về thao tác đổi tên. Ghi luôn đáp án.",
    solution: "Một thư mục chứa được cả tệp lẫn thư mục con. Đổi tên một tệp văn bản thành tên đuôi .jpg không biến nội dung của nó thành ảnh.",
    output: "Ba câu trả lời và cách kiểm tra loại mục trong thuộc tính.",
    sources: [
      "Z06",
      "E5"
    ]
  },
  5: {
    story: "Lúc tối, một bạn gửi vào nhóm lớp tấm ảnh ghi “Ngày mai học sinh được nghỉ”. Phía dưới chỉ còn logo. Hãy tưởng tượng ảnh ấy được chụp từ tuần trước hoặc từ trường bên cạnh. Hai khả năng này đều hợp với những gì em thấy. Khi có nhiều cách giải thích, thầy muốn em nói rõ thông tin nào có thể phân biệt chúng.",
    prompt: "Ảnh chỉ có dòng “Ngày mai học sinh được nghỉ”. Tách điều ảnh nói với điều em còn phải xác nhận. Đừng đoán ngày hay tên trường.",
    check: "Mở thông báo gốc của trường, xem ngày, khối lớp và người đăng. Nếu chưa có, hỏi giáo viên.",
    question: "Việc nào giúp em quyết định có đi học đúng lịch không?",
    choices: [
      "Hỏi xem bao nhiêu bạn đã chia sẻ",
      "Nhờ AI phóng to logo rồi đoán",
      "Kiểm tra thông báo có ngày và khối lớp trên kênh chính thức"
    ],
    answer: 2,
    reason: "Một ảnh được chuyển tiếp nhiều lần vẫn chỉ có một nguồn. Đối chiếu trường, ngày áp dụng và lớp của em. Nếu chưa xác minh được, hỏi giáo viên và giữ lịch hiện hành.",
    exercise: "Soạn tin trả lời nhóm khi em chưa tìm được bản gốc. Sau đó giả sử thông báo chỉ dành cho khối 9, em học khối 7.",
    solution: "“Ảnh chưa có ngày và tên trường. Mình đang hỏi cô, các bạn đừng chuyển tiếp nhé.” Khi tìm được bản gốc, báo rõ khối 9 được nghỉ và lớp 7 vẫn học theo lịch.",
    output: "Một tin nhắn nói rõ đã biết gì và còn thiếu gì.",
    sources: [
      "E3"
    ],
    related: "gs6"
  },
  6: {
    story: "Đây là bốn dòng vở mẫu. ① Nắng làm nước bốc hơi. ② Hơi nước gặp lạnh, ngưng tụ thành những giọt nhỏ tạo mây. ③ Các giọt lớn dần rồi rơi xuống thành mưa. ④ Một phần nước chảy về sông, biển. Sơ đồ AI đưa ra chỉ có “Biển → Hơi nước → Mây → Biển”. Em hãy dùng ngón tay lần theo hành trình của một giọt nước.",
    prompt: "① Nắng làm nước bốc hơi. ② Hơi nước gặp lạnh, ngưng tụ thành những giọt nhỏ tạo mây. ③ Các giọt lớn dần rồi rơi xuống thành mưa. ④ Một phần nước chảy về sông, biển. Chỉ dùng ghi chú em đưa, tạo sơ đồ bằng chữ. Gắn số dòng vào từng nhánh. Chỗ chưa rõ hãy đánh dấu hỏi.",
    check: "Dò ngược từng nhánh, thêm mũi tên chỉ chiều. Gấp vở rồi tự vẽ lại.",
    question: "Mũi tên nào đang giấu mất một sự kiện quan trọng ở dòng ③?",
    choices: [
      "Mây → Biển",
      "Biển → Hơi nước",
      "Hơi nước → Mây"
    ],
    answer: 0,
    reason: "Chữ “mưa” giải thích nước từ mây trở lại mặt đất bằng cách nào. Sơ đồ gọn vẫn cần giữ những mắt xích làm người đọc hiểu được quá trình.",
    exercise: "Vẽ lại sơ đồ, đánh số nguồn trên từng mũi tên. Nếu có bạn thêm “nước ngầm”, em ghi thế nào?",
    solution: "Nước → bốc hơi ① → ngưng tụ thành mây ② → mưa ③ → một phần chảy về sông, biển ④. Ghi “nước ngầm cần nguồn bổ sung” vì bốn dòng chưa đề cập.",
    output: "Một sơ đồ có nguồn cho từng nhánh và một điểm đã sửa.",
    sources: [
      "E1",
      "E7"
    ]
  },
  7: {
    story: "Thầy hỏi em hai câu. “Lần gần nhất đến thư viện em đã làm gì? Chi tiết nào khiến em còn nhớ buổi đó?” Giả sử em trả lời “Em tìm được cuốn sách về sao Hỏa ở kệ cuối và ngồi đọc hết giờ ra chơi”. Bây giờ em đã có chất liệu để người đọc tự hình dung. Hãy để trợ lý hỏi thêm khi thiếu chi tiết, còn em chọn câu chữ.",
    prompt: "Em viết “Thư viện rất hay vì có nhiều cái hay”. Chỉ hỏi em hai câu để tìm chi tiết cụ thể về thư viện. Đừng viết thay.",
    check: "Giữ chi tiết em thực sự quan sát được. Gạch bỏ chi tiết AI tự thêm.",
    question: "Trong ba câu, câu nào bám sát lời kể nhất?",
    choices: [
      "Em ngồi đọc cuốn sách về sao Hỏa đến hết giờ ra chơi.",
      "Thư viện lớn nhất quận có hàng vạn cuốn sách.",
      "Cô thủ thư đã tặng em sách về sao Hỏa."
    ],
    answer: 0,
    reason: "Hai câu sau nghe cụ thể nhưng thêm sự kiện người kể chưa hề nói. Sửa văn cũng cần kiểm chứng. Thử chỉ vào chi tiết làm căn cứ cho từng câu.",
    exercise: "Sửa câu “Buổi thực hành rất vui” bằng dữ kiện “Lần đầu em cho nhân vật nhảy đúng lúc bấm phím cách”.",
    solution: "“Em bấm phím cách. Lần đầu tiên nhân vật nhảy đúng lúc em muốn.” Nếu muốn nói thêm cảm xúc, hãy chọn cảm xúc chính em đã trải qua.",
    output: "Hai phiên bản của một đoạn văn, tô đậm phần tự sửa.",
    sources: [
      "H01",
      "E6"
    ]
  },
  8: {
    story: "Em gặp một bạn học giả định rất tự tin. Bạn ấy lý luận “Hai hình đều có bốn góc vuông, thế thì chúng phải là một”. Nếu em trả lời “Sai rồi” thì bạn biết sửa ở đâu? Lấy giấy ô vuông, vẽ hai hình đều có bốn góc vuông, một hình cạnh 3 ô, hình kia dài 5 ô và rộng 3 ô. Mời bạn so hai cạnh kề.",
    prompt: "Em muốn phân biệt hình chữ nhật và hình vuông. Đóng vai bạn đang nhầm hai hình. Hỏi lại em vì sao ví dụ của em bác bỏ câu trên.",
    check: "Vẽ hình 3 × 5 ô. Kiểm tra bốn góc và độ dài hai cạnh kề.",
    question: "Điều kiện nào hình 3 × 5 còn thiếu để là hình vuông?",
    choices: [
      "Bốn góc vuông",
      "Bốn cạnh bằng nhau",
      "Hai cặp cạnh đối song song"
    ],
    answer: 1,
    reason: "Một hình chữ nhật có hai cạnh kề khác nhau đã đủ bác bỏ từ “mọi”. Một ví dụ đúng lại chưa đủ chứng minh một câu đúng cho tất cả trường hợp.",
    exercise: "Đổi chiều câu ban đầu thành “Mọi hình vuông đều là hình chữ nhật”. Giải thích cho bạn trong hai câu.",
    solution: "Hình chữ nhật là tứ giác có bốn góc vuông. Mọi hình vuông đều có bốn góc vuông nên đều là hình chữ nhật, dù chiều ngược lại sai.",
    output: "Một phản ví dụ và lời giảng 30 giây.",
    sources: [
      "E2",
      "E8"
    ]
  },
  9: {
    story: "Một bạn muốn làm slide đẹp hơn. Thầy đưa cho bạn một tờ giấy và hỏi “Nếu cất máy tính đi, em có kể được điều quan trọng nhất trên từng trang không?”. Bạn chọn mục tiêu cụ thể hơn. Trong 15 phút, bạn sẽ vẽ ba trang về tiết kiệm điện, mỗi trang chỉ có một ý và một ví dụ. Bản đầu tiên được giữ lại để cuối tuần so sánh.",
    prompt: "Hỏi em về một việc khó khi tự học. Giúp em chọn một sản phẩm làm được trong 15 phút.",
    check: "Thử làm một bản khi chưa có gợi ý. Đặt một tiêu chí có thể đếm được để so vào cuối tuần.",
    question: "Cách nào cho biết em đã hiểu nội dung slide?",
    choices: [
      "Đếm số hiệu ứng đã dùng",
      "Nhờ AI tự chấm slide do nó tạo",
      "Cất bản mẫu và kể lại ba ý bằng lời của em"
    ],
    answer: 2,
    reason: "Sản phẩm càng bóng bẩy càng dễ làm ta quên kiểm tra việc học. Hãy thử thực hiện lại kỹ năng khi không còn gợi ý và dùng cùng tiêu chí cho cả hai lần.",
    exercise: "Đổi mục tiêu “học từ vựng tốt hơn” thành một thử thách 15 phút. Ghi cách đo và thời điểm thử lại.",
    solution: "“Hôm nay em tự viết nghĩa của 10 từ, ghi số từ đúng rồi ôn những từ sai. Chủ nhật em đảo thứ tự và kiểm tra lại 10 từ ấy khi đã đóng vở.”",
    output: "Phiếu mục tiêu, bản đầu và ngày tự kiểm tra.",
    sources: [
      "Z00",
      "E5"
    ]
  },
  10: {
    story: "Bạn A giải thích “Máy nhận ra mèo vì đã xem ảnh mèo, nên ảnh nào cũng đúng”. Bạn B bảo “Máy tìm các dấu hiệu từ nhiều ảnh đã gắn nhãn. Gặp ảnh khác hẳn ví dụ từng học, nó có thể nhầm”. Em thử tưởng tượng mọi ảnh mèo đều chụp trên ghế đỏ, còn ảnh chó ở bãi cỏ. Biết đâu máy lại chú ý màu nền nhiều hơn con vật?",
    prompt: "Dùng ví dụ phân loại ảnh mèo và chó để giải thích máy học cho lớp 6. Cho một trường hợp máy có thể nhầm.",
    check: "Vẽ con mèo bị che tai. Hỏi xem tập ảnh mẫu có những góc nhìn nào.",
    question: "Phép thử nào giúp phát hiện máy đang dựa vào nền ảnh?",
    choices: [
      "Chỉ thử lại những ảnh đã học",
      "Cho xem mèo trên cỏ và chó trên ghế đỏ",
      "Đổi tên hai thư mục rồi giữ nguyên ảnh"
    ],
    answer: 1,
    reason: "Đổi nền trong khi giữ nguyên con vật giúp tách ảnh hưởng của nền. Nếu dự đoán đổi theo màu ghế, ta có lý do để điều tra thêm, dù một lần thử chưa đủ khẳng định nguyên nhân.",
    exercise: "Vẽ hai cặp ảnh thử cho trường hợp máy thường nhầm mèo bị che tai. Mỗi cặp chỉ thay đổi một chi tiết.",
    solution: "Cặp một dùng cùng con mèo, cùng nền, lần lượt thấy và khuất tai. Cặp hai lặp lại với con mèo khác. Ghi kết quả từng ảnh trước khi kết luận.",
    output: "Một lời giải thích ngắn và một giới hạn của ví dụ.",
    sources: [
      "Z01",
      "E9"
    ]
  },
  11: {
    story: "Trong cửa sổ trò chuyện hiện một đoạn văn hoàn chỉnh. Bạn cùng nhóm hỏi “Thế cô đã nhận được chưa?”. Em hãy theo dấu đường đi của bài từ bản nháp đến nơi nộp. Một trợ lý chỉ soạn chữ có thể mô tả thao tác gửi rất trôi chảy dù chưa được kết nối với lớp học. Mỗi bước phải có dấu vết ở đúng nơi diễn ra việc ấy.",
    prompt: "Em cần nộp bài trên hệ thống lớp. Phân loại ba việc soạn nháp, lưu tệp và gửi bài theo quyền cần có. Chỉ mô phỏng.",
    check: "Tìm bằng chứng nhận bài ở hệ thống lớp. Câu trả lời trong chat chứng minh được bước nào?",
    question: "Bằng chứng nào đáng tin nhất rằng hệ thống lớp đã nhận bài?",
    choices: [
      "Trạng thái đã nộp kèm đúng tệp và thời gian trên hệ thống lớp",
      "Trợ lý viết “Xong rồi nhé”",
      "Máy tính có một tệp tên BanCuoi"
    ],
    answer: 0,
    reason: "Tệp trên máy chứng minh việc lưu. Trạng thái trong lớp giúp xác nhận việc nộp. Mở bản xem trước để tránh trường hợp đã gửi nhầm bản cũ.",
    exercise: "Vẽ đường đi của một bài nhóm gồm soạn, lưu và nộp. Nếu mạng ngắt sau khi bấm nộp, em làm gì?",
    solution: "Soạn → đọc bản nháp. Lưu → mở lại tệp. Nộp → người có trách nhiệm kiểm tra đúng lớp, đúng tệp và xác nhận. Khi mất mạng, kiểm tra trạng thái sau khi kết nối lại trước khi gửi lần nữa.",
    output: "Sơ đồ ba bước, đánh dấu nơi học sinh phải xác nhận.",
    sources: [
      "Z02",
      "B01"
    ],
    related: "spark"
  },
  12: {
    story: "Thầy đưa em bốn thẻ tên tệp giả. Có BaoCao.pptx, TieuChi.pdf, AnhGiaDinh.jpg và DanhBa.xlsx. Nhiệm vụ là đối chiếu báo cáo với yêu cầu chấm bài. Trên giấy, vẽ một chiếc hộp có tên “Được xem” và đưa vào đó những thẻ thật sự cần. Nếu trợ lý xin quyền sửa hoặc quyền đọc cả ổ đĩa, em sẽ giải thích quyết định của mình thế nào?",
    prompt: "BaoCao.pptx, TieuChi.pdf, AnhGiaDinh.jpg, DanhBa.xlsx. Từ danh sách tên tệp giả này, chọn đúng hai tệp cần đọc để kiểm tra slide. Giải thích từng lựa chọn.",
    check: "Thử bỏ bớt một tệp. Nếu vẫn làm được, thu hẹp quyền thêm một lần.",
    question: "Phạm vi nào vừa đủ cho lần đối chiếu này?",
    choices: [
      "Được sửa mọi tệp trong thư mục",
      "Chỉ xem ảnh gia đình và báo cáo",
      "Chỉ đọc báo cáo và tiêu chí"
    ],
    answer: 2,
    reason: "Không có tiêu chí thì khó đối chiếu. Danh bạ và ảnh không liên quan. Hãy dùng bản sao đã bỏ thông tin riêng trong một thư mục riêng, rồi kiểm tra lại danh sách quyền.",
    exercise: "Bây giờ thầy chỉ cần đếm số trang slide. Vẽ lại chiếc hộp quyền và giải thích điều đã thay đổi.",
    solution: "Chỉ cần xem bản trình chiếu, thậm chí em có thể tự đếm trong phần mềm. Bỏ quyền đọc tệp tiêu chí vì nhiệm vụ mới không dùng đến nó.",
    output: "Sơ đồ thư mục thực hành và bảng quyền chỉ đọc.",
    sources: [
      "Z04"
    ],
    related: "spark"
  },
  13: {
    story: "Giọng trong đoạn ghi âm giống hệt bạn lớp trưởng. Tin nhắn tiếp theo còn dặn “Đừng gọi lại, mình đang bận”. Thầy muốn em chú ý đến sự thúc giục và yêu cầu giữ kín. Dù chưa biết giọng đó có phải do AI tạo ra hay không, em vẫn có thể chọn cách an toàn. Hãy dừng lại và tìm một đường liên hệ khác đã biết từ trước.",
    prompt: "Em nhận được tin thoại giục chuyển tiền áo lớp. Viết hai câu hỏi lịch sự giúp em xác minh qua giáo viên phụ trách, không xin thông tin bí mật.",
    check: "Dừng chuyển tiền. Liên hệ người lớn qua số đã biết, không dùng số trong tin nhắn.",
    question: "Em nên xác minh qua đâu?",
    choices: [
      "Số mới được gửi trong đoạn chat",
      "Đường dẫn thanh toán đính kèm",
      "Giáo viên phụ trách hoặc người lớn qua số đã lưu từ trước"
    ],
    answer: 2,
    reason: "Kẻ mạo danh có thể kiểm soát cả cuộc trò chuyện đang diễn ra. Xác minh qua người phụ trách giúp kiểm tra yêu cầu thu tiền mà không phải tự phân tích giọng nói.",
    exercise: "Viết hai câu hỏi cho giáo viên bằng kênh liên lạc quen thuộc. Không gửi mã xác nhận, ảnh tài khoản hay thông tin gia đình.",
    solution: "“Thưa cô, lớp mình đã có thông báo thu tiền áo chưa ạ? Cô có thể chỉ cho em thông báo chính thức của lớp được không ạ?” Nếu đã chuyển nhầm, báo ngay cho người lớn tin cậy.",
    output: "Hai câu xác minh và một người lớn có thể nhờ giúp.",
    sources: [
      "B04",
      "E3"
    ],
    related: "gs6"
  },
  14: {
    story: "Thầy vẽ một dòng thời gian từ thứ Tư đến thứ Bảy. Bạn Minh nộp thứ Năm, còn Lan nộp thứ Bảy. Nếu bản dịch của AI đúng, cả hai đều bị trễ hoặc sai ngày. Nhưng “by” trong câu này đặt ra một hạn chót. Nó cho phép em hoàn thành sớm. Còn hạn là mấy giờ vào thứ Sáu thì câu gốc chưa nói.",
    prompt: "Câu gốc là “Submit by Friday”. Đưa ra hai cách dịch và giải thích cách hiểu hạn cuối. Đánh dấu phần chưa có giờ cụ thể.",
    check: "Thử tình huống nộp thứ Năm. Nếu vẫn còn mơ hồ, hỏi người ra thông báo.",
    question: "Ai chắc chắn nộp trước hạn theo cách hiểu thông thường?",
    choices: [
      "Minh nộp thứ Năm",
      "Lan nộp thứ Bảy",
      "Không ai được nộp trước thứ Sáu"
    ],
    answer: 0,
    reason: "Có thể dịch “Nộp chậm nhất vào thứ Sáu”. Đừng tự thêm 23 giờ 59 phút. Với lớp học ở nhiều nơi, múi giờ cũng là một dữ kiện cần hỏi.",
    exercise: "Dịch “Send your outline by Monday” rồi viết một câu tiếng Anh hỏi giờ chốt.",
    solution: "“Gửi dàn ý chậm nhất vào thứ Hai.” Em có thể hỏi “What time is the outline due on Monday, and in which time zone?” Nếu hệ thống có giờ cụ thể, kiểm tra tại đó.",
    output: "Một bản dịch và một câu hỏi xác nhận giờ chốt.",
    sources: [
      "B02"
    ]
  },
  15: {
    story: "Thầy đưa em ba dòng để làm thẻ. ① Bàn phím giúp nhập dữ liệu. ② Màn hình hiển thị hình ảnh. ③ Loa phát âm thanh. Một thẻ tốt cho phép em che mặt sau và biết ngay mình đúng ở đâu. Thử so “Kể về thiết bị máy tính” với “Theo dòng ②, thiết bị nào hiển thị hình ảnh?”. Câu nào dễ tự chấm hơn?",
    prompt: "① Bàn phím giúp nhập dữ liệu. ② Màn hình hiển thị hình ảnh. ③ Loa phát âm thanh. Từ ba dòng ghi chú đã đánh số, viết ba thẻ. Mỗi thẻ chỉ hỏi một ý, mặt sau có số dòng.",
    check: "Che mặt sau, trả lời rồi tra vở. Đổi câu có hai đáp án hợp lý.",
    question: "Thẻ nào có một đáp án rõ ràng dựa trên ghi chú?",
    choices: [
      "Thiết bị nào là tốt nhất?",
      "Theo dòng ③, thiết bị nào phát âm thanh?",
      "Em biết những gì về máy tính?"
    ],
    answer: 1,
    reason: "Đáp án là loa theo dòng ③. Số dòng giúp em quay về ghi chép để kiểm tra. Nếu thẻ hỏi điều chưa học, đánh dấu cần thêm nguồn trước khi ghi nhớ.",
    exercise: "Soạn ba mặt trước và ba mặt sau. Sau đó đổi chiều một thẻ để luyện nhớ chức năng từ tên thiết bị.",
    solution: "Nhập dữ liệu → bàn phím ①. Hiển thị hình ảnh → màn hình ②. Phát âm thanh → loa ③. Thẻ đảo chiều có thể hỏi “Theo dòng ①, bàn phím dùng để làm gì?”.",
    output: "Ba thẻ và mẫu câu lệnh để tuần sau thay dữ liệu.",
    sources: [
      "Z07",
      "E7"
    ]
  },
  16: {
    story: "Lượt đầu, trợ lý hỏi “Nếu x = 2 rồi x = x + 3 thì x bằng mấy?”. Em đoán trước. Lượt hai, một bạn bảo phép tính vô lý vì hai vế không bằng nhau. Thầy sẽ nhắc bạn rằng trong Python, dấu bằng ở đây giao giá trị mới cho biến. Máy tính phần bên phải trước, sau đó mới thay giá trị cũ của x. Lượt ba dành cho một ví dụ khác.",
    prompt: "Em có ba lượt. Đầu tiên hỏi em một câu về biến trong Python. Sau đó chỉ sửa lỗi quan trọng nhất, cuối cùng cho bài tương tự.",
    check: "Đóng chat, dự đoán giá trị x sau x = 2 rồi x = x + 3. Giải thích bằng lời.",
    question: "Sau hai lệnh trên, giá trị cuối của x là bao nhiêu?",
    choices: [
      "5",
      "2",
      "3"
    ],
    answer: 0,
    reason: "Lấy giá trị cũ là 2 cộng 3 được 5, rồi ghi 5 vào x. Nếu câu trả lời của AI quá dài, yêu cầu nó chỉ nêu bước em đang nhầm.",
    exercise: "Tự lập bảng hai cột “lệnh” và “giá trị sau lệnh” cho x = 4, x = x * 2, x = x - 1.",
    solution: "Ba dòng lần lượt có giá trị 4, 8 và 7. Khi đã giải thích được vì sao dòng cuối dùng 8, em có thể tự tạo thêm một câu đố cho bạn.",
    output: "Nhật ký ba lượt và đáp án tự làm.",
    sources: [
      "H13"
    ],
    related: "python"
  },
  17: {
    story: "Thầy định đặt câu “Thư viện đón thêm 6 bạn” dưới biểu đồ. Trước khi duyệt, em hãy khoanh đơn vị của hai con số. Một lượt là một lần mượn. Cùng một người có thể quay lại quầy lần nữa. Thử dựng một câu chuyện khác vẫn khớp với bảng. Thứ Hai có 12 bạn, mỗi bạn mượn một lần. Thứ Ba có 9 bạn, mỗi bạn mượn hai lần.",
    prompt: "Thứ Hai có 12 lượt mượn, thứ Ba có 18 lượt. Viết hai nhận xét chỉ dùng số lượt mượn. Nêu một điều chưa thể biết về số người.",
    check: "Thử cho một bạn mượn hai lần. Tính mức tăng theo số lượt và phần trăm.",
    question: "Kết luận nào chắc chắn đúng với bảng này?",
    choices: [
      "Số bạn mượn tăng đúng 6",
      "Mỗi bạn đều mượn nhiều hơn",
      "Số lượt mượn tăng 50% so với thứ Hai"
    ],
    answer: 2,
    reason: "Hiệu là 18 − 12 = 6 lượt. Chia cho mốc ban đầu 12 được 50%. Trong ví dụ của thầy, 9 × 2 vẫn là 18 lượt dù số người giảm 3. Cùng một bảng có thể kể nhiều câu chuyện.",
    exercise: "Viết chú thích hai câu cho biểu đồ. Nếu thứ Tư có 15 lượt, em tính mức thay đổi so với thứ Ba thế nào?",
    solution: "“Thứ Ba tăng 6 lượt mượn, tương ứng 50% so với thứ Hai. Từ bảng này, em chưa biết số bạn khác nhau.” Thứ Tư giảm 3 trên 18 lượt, tức khoảng 16,7%.",
    output: "Hai câu đúng đơn vị và một câu bác bỏ suy luận thừa.",
    sources: [
      "Z08",
      "H09"
    ],
    related: "dulieu"
  },
  18: {
    story: "Thầy nhờ em kẻ hai cột trên giấy ô vuông. Đặt vạch đáy ở 46, mỗi ô ứng với một lượt. Em sẽ có một cột cao 2 ô và một cột cao 4 ô. Thử đọc hình thật nhanh trước khi nhìn các số. Đó cũng là cách biểu đồ AI tạo ra có thể khiến người xem hiểu sai dù cả hai nhãn đều đúng.",
    prompt: "Đề xuất cách vẽ biểu đồ cột so sánh 48 và 50 lượt. Ghi rõ mốc đầu trục và đơn vị.",
    check: "Vẽ lại từ 0. So chênh lệch thực là 2 lượt với cảm giác khi nhìn hình cũ.",
    question: "Nếu lấy 48 làm mốc, mức tăng thực xấp xỉ bao nhiêu?",
    choices: [
      "100%",
      "4,17%",
      "50%"
    ],
    answer: 1,
    reason: "Chênh lệch bằng 2 lượt. Lấy 2 chia 48 rồi nhân 100. Với biểu đồ so chiều dài cột, bắt đầu từ 0 giúp chiều dài phản ánh đúng tỷ lệ của các giá trị.",
    exercise: "Hai lớp thu gom 90 và 95 chai. Vẽ một bản có trục bắt đầu ở 85 và một bản từ 0. Viết một dòng chú thích trung thực.",
    solution: "Bản đầu có cột cao 5 và 10 đơn vị, dễ gợi cảm giác gấp đôi. Bản từ 0 cho thấy lớp thứ hai thu thêm 5 chai, cao hơn khoảng 5,56% so với lớp thứ nhất.",
    output: "Hai biểu đồ và chú thích về tỷ lệ.",
    sources: [
      "B05"
    ],
    related: "excel"
  },
  19: {
    story: "Nhóm em muốn dùng một trang trình chiếu ghi “Cả trường mê bóng đá”. Thầy sẽ hỏi ngay 30 lá phiếu đến từ đâu. Trong bài tập này, mỗi người trong một lớp giả định chọn đúng một môn. Hãy vẽ ba khung trên giấy. Khung đầu đặt câu hỏi khảo sát, khung giữa giữ số phiếu cạnh từng tỷ lệ, khung cuối giải thích nhóm nào được hỏi và nhóm nào chưa được hỏi.",
    prompt: "Một lớp có 30 phiếu, 18 chọn bóng đá, 9 cầu lông, 3 môn khác. Phác ba trang trình chiếu gồm câu hỏi, kết quả, giới hạn. Ghi phân số cạnh từng tỷ lệ.",
    check: "Cộng đủ 30 phiếu. Có thể dùng 30 phiếu để nói thay cả trường không?",
    question: "Tiêu đề nào diễn đạt đúng kết quả?",
    choices: [
      "60% học sinh cả trường chọn bóng đá",
      "18 trong 30 người trả lời chọn bóng đá",
      "Bóng đá giúp học sinh học tốt nhất"
    ],
    answer: 1,
    reason: "18/30 = 60%, 9/30 = 30%, 3/30 = 10%. Tổng đúng 100% giúp kiểm tra phép tính. Việc khái quát ra cả trường còn phụ thuộc vào cách chọn người tham gia.",
    exercise: "Viết tiêu đề cho ba trang và thêm một câu trả lời khi bạn hỏi “Sao không khảo sát cả trường?”.",
    solution: "Trang 1 hỏi lớp thích môn nào. Trang 2 ghi 18 bóng đá, 9 cầu lông, 3 môn khác cùng các tỷ lệ. Trang 3 ghi đây là 30 phiếu giả lập của một lớp, cần lấy thêm mẫu phù hợp trước khi kết luận rộng hơn.",
    output: "Ba slide có cỡ mẫu, nguồn giả lập và kết luận giới hạn.",
    sources: [
      "H09"
    ],
    related: "powerpoint"
  },
  20: {
    story: "Em có bản áp phích giả định với bốn phần. Tên sự kiện là “Ngày hội đọc”, thời gian 8 giờ sáng thứ Bảy, địa điểm là thư viện và dòng ghi chú “Bạn A chưa nộp tiền”. Nhóm cần gửi lịch cho người tham dự. Hãy lấy hai tờ giấy làm hai màn hình, một của ban tổ chức và một của khách. Em sẽ đưa phần nào sang màn hình thứ hai?",
    prompt: "Áp phích có tên sự kiện, giờ, nơi tổ chức và ghi chú đóng tiền. Lập danh sách phần cần ẩn khi chuyển áp phích mẫu từ bản nhóm sang bản xem chung.",
    check: "Dùng bản giả, thử vai khách chỉ xem. Khách có thấy ghi chú hay sửa được nội dung không?",
    question: "Cách chia sẻ nào đúng với nhu cầu của khách?",
    choices: [
      "Cho xem bản đã bỏ dữ liệu riêng và ghi chú nội bộ",
      "Cho mọi người sửa bản làm việc",
      "Giữ ghi chú trong tệp rồi dặn khách bỏ qua"
    ],
    answer: 0,
    reason: "Khách chỉ cần biết sự kiện diễn ra khi nào và ở đâu. Ngay cả quyền chỉ xem cũng để lộ những nội dung còn trong tài liệu. Bản công khai phải được làm sạch trước.",
    exercise: "Soạn bản xem chung. Sau đó đóng vai một khách nhận liên kết và viết ra hai điều cần thử trên bản mẫu.",
    solution: "“Ngày hội đọc · 8 giờ sáng thứ Bảy tại thư viện.” Kiểm tra khách đọc được lịch, không thấy ghi chú, không chỉnh sửa được bản gốc. Khi dùng thật, thêm ngày tháng đã xác nhận.",
    output: "Hai bản phác thảo cùng bảng quyền của từng người.",
    sources: [
      "Z09"
    ],
    related: "spark"
  },
  21: {
    story: "Thầy đặt năm tấm thẻ tăng dần trên bàn. Em làm đạo diễn, bạn bên cạnh dùng tay che những thẻ chắc chắn có thể bỏ. Ở cảnh đầu, hãy cho khán giả thấy toàn bộ dãy đã sắp xếp. Cảnh hai chỉ vào thẻ ở giữa. Cảnh ba thu khung hình về phần còn lại. Nếu chỉ quay kết quả, người xem sẽ bỏ lỡ lý do mình được phép loại thẻ.",
    prompt: "Tìm 9 bằng tìm kiếm nhị phân trong dãy 2, 4, 7, 9, 12. Chia video thành ba cảnh. Mỗi cảnh ghi đoạn đang xét, số ở giữa và lời thoại dưới 12 từ. Chọn giữa bên trái khi còn hai số.",
    check: "Tự chỉ lần lượt 7 rồi 9. Đảo dãy lộn xộn và giải thích vì sao không còn được loại nửa dãy.",
    question: "Thẻ giữa là 7. Tìm 9 thì giữ lại những thẻ nào?",
    choices: [
      "2 và 4",
      "Chỉ giữ 7",
      "9 và 12"
    ],
    answer: 2,
    reason: "Vì dãy tăng dần, 7 và mọi số bên trái đều nhỏ hơn 9. Khi còn hai số, chọn thẻ bên trái theo quy ước của bài, ta gặp ngay 9.",
    exercise: "Viết lời thoại cho ba cảnh, mỗi cảnh dưới 12 từ. Dùng dãy 9, 2, 7, 4, 12 để minh họa khi cách làm hỏng.",
    solution: "“Dãy đã tăng dần, mình cần tìm chín.” “Bảy nhỏ hơn chín, bỏ phần đến bảy.” “Còn hai thẻ, chọn thẻ trái được chín.” Trong dãy lộn xộn, bỏ bên trái số 7 sẽ bỏ mất 9.",
    output: "Ba khung hình có lời thoại và điều kiện dãy tăng.",
    sources: [
      "H03"
    ],
    related: "hsg"
  },
  22: {
    story: "Hãy thử đóng vai người chơi. Em nhập 7 cho phép tính 3 × 4, màn hình báo sai rồi biến mất. Em còn cơ hội nhận ra mình đã cộng 3 với 4 không? Thầy muốn em thiết kế lại một lượt chơi trên giấy. Ở màn hình đầu, vẽ ba hộp trống. Khi người chơi xin gợi ý, mỗi hộp xuất hiện bốn chấm. Cho người chơi đếm rồi sửa đáp án.",
    prompt: "Mô tả cách thêm nút Gợi ý cho câu 3 × 4. Chỉ gợi cách nhóm đồ vật, chưa hiện đáp án.",
    check: "Thử trả lời đúng, sai rồi sửa, và để trống. Có trường hợp nào được cộng điểm hai lần?",
    question: "Sau khi trả lời đúng, bấm lại nút kiểm tra thì điểm nên thay đổi ra sao?",
    choices: [
      "Giữ nguyên số điểm đã nhận cho câu này",
      "Mỗi lần bấm lại được thêm một điểm",
      "Xóa toàn bộ điểm của các câu trước"
    ],
    answer: 0,
    reason: "Điểm thuộc về câu đã hoàn thành. Hãy đánh dấu câu đã tính điểm và tách thao tác xem gợi ý khỏi thao tác chấm. Ô trống cần lời nhắc nhập đáp án.",
    exercise: "Mô tả hai màn hình và thử ba đường đi gồm đúng ngay, sai rồi sửa, để trống. Quy ước mỗi câu đúng được một điểm.",
    solution: "Màn đầu có phép tính, ô nhập và nút gợi ý. Màn sau cho sửa hoặc chuyển tiếp. Đúng ngay được 1, sửa đúng cũng được 1, bỏ trống chưa có điểm. Ghi nguồn nếu dựa trên mẫu có sẵn.",
    output: "Bản vẽ hai màn hình, ghi nguồn mẫu và ba kết quả thử.",
    sources: [
      "H14"
    ],
    related: "scratch"
  },
  23: {
    story: "Nếu chỉ lấy phần nguyên của 31 chia 5, em được 6. Nhưng sáu nhóm chỉ nhận tối đa 30 người. Hãy đặt 31 thẻ đánh số lên bàn và lần lượt phát một thẻ vào mỗi nhóm rồi quay lại nhóm đầu. Thầy muốn em kiểm tra ba điều trước khi nghĩ đến giao diện. Không thiếu bạn nào, mỗi bạn có đúng một nhóm và số thành viên hai nhóm bất kỳ chênh nhau nhiều nhất một.",
    prompt: "Chia 31 bạn thành ít nhóm nhất, tối đa 5 bạn mỗi nhóm. Trước khi viết mã, mô tả cách chia đều và liệt kê điều kiện để kiểm tra. Dùng số thứ tự giả.",
    check: "Thử 0, 5 và 31. Với 31 cần ít nhất 7 nhóm, tổng vẫn phải đủ 31 và không trùng số.",
    question: "Phương án nào chia đều 31 bạn vào ít nhóm nhất với giới hạn trên?",
    choices: [
      "6 nhóm 5",
      "3 nhóm 5 và 4 nhóm 4",
      "5 nhóm 5 và 1 nhóm 6"
    ],
    answer: 1,
    reason: "Cần ít nhất 7 nhóm. Chia trước 4 người mỗi nhóm hết 28 người, còn 3 bạn vào ba nhóm khác nhau. Kiểm tra cả danh sách số thứ tự vì đúng tổng vẫn có thể trùng người.",
    exercise: "Lập bảng dự đoán cho 0, 5, 31 và 32 bạn. Viết một hướng dẫn ngắn để AI xử lý riêng lớp trống.",
    solution: "Lần lượt cần 0, 1, 7 và 7 nhóm. Với 32 bạn, có bốn nhóm 5 và ba nhóm 4. Nếu sĩ số bằng 0, trả về danh sách rỗng trước khi thực hiện phép chia.",
    output: "Bản mô tả một chức năng và bảng kiểm thử.",
    sources: [
      "H11"
    ],
    related: "ioi"
  },
  24: {
    story: "Thư viện có hai bản cuốn Dế Mèn, dán mã S01 và S02. Bạn A đã mượn S01. Một trợ lý gợi ý khóa luôn tên sách “Dế Mèn”. Nếu làm vậy, chuyện gì xảy ra với S02? Hãy dùng hai tờ giấy ghi mã sách, mỗi tờ có mặt “Còn trên kệ” và “Đang mượn”. Khi nhận một yêu cầu, em chỉ được lật tờ ứng với đúng mã.",
    prompt: "Phác các trạng thái của một bản sách. Dùng mã giả. Khi nào được bấm Mượn hoặc Trả?",
    check: "Diễn lại mượn, mượn lần nữa, trả rồi mượn. Phân biệt mã đầu sách với mã từng bản.",
    question: "Khi S01 đang mượn còn S02 trên kệ, thao tác nào hợp lệ?",
    choices: [
      "Cho bạn B mượn tiếp S01",
      "Nhận trả S02 lần đầu",
      "Cho bạn B mượn S02"
    ],
    answer: 2,
    reason: "Trạng thái gắn với từng bản sách. Chỉ sách có trên kệ mới được mượn và chỉ sách đang mượn mới được trả. Một yêu cầu sai cần giữ nguyên trạng thái trước đó.",
    exercise: "Bắt đầu với S01 trên kệ. Thử mượn, mượn lần nữa, trả rồi mượn. Ghi kết quả từng bước và trạng thái S02.",
    solution: "Lần đầu thành công. Lần hai bị từ chối, S01 vẫn đang mượn. Trả xong, S01 lại trên kệ nên lần cuối mượn được. S02 không đổi vì chưa có yêu cầu nào dùng mã này.",
    output: "Sơ đồ trạng thái và bốn lượt thử trên giấy.",
    sources: [
      "B08"
    ]
  },
  25: {
    story: "Hôm qua em nhờ trợ lý giải thích cho anh chị lớn. Hôm nay em hỏi về đường thẳng, nó lại dùng đạo hàm để nói về độ dốc. Dù câu trả lời có thể đúng, cách giải chưa giúp em tự làm bài. Thầy thường viết một thẻ ba dòng đặt ở đầu buổi học. “Trình độ lớp 8. Mục tiêu đọc tọa độ. Mỗi lượt cho một điểm để em thử.”",
    prompt: "Em học lớp 8 và đang luyện đọc tọa độ. Soạn một thẻ hướng dẫn chỉ có trình độ, mục tiêu và cách gợi ý. Không cần tên, trường hay điểm thật.",
    check: "Đọc lại ví dụ đầu tiên sau khi đổi trình độ. Chi tiết nào cho thấy hướng dẫn cũ vẫn còn ảnh hưởng?",
    question: "Chi tiết nào cần giữ trong thẻ để được hướng dẫn vừa sức?",
    choices: [
      "Kiến thức đã học và mục tiêu hiện tại",
      "Địa chỉ nhà và tên lớp đầy đủ",
      "Ảnh bảng điểm của cả lớp"
    ],
    answer: 0,
    reason: "Một mô tả ngắn về trình độ giúp chọn ví dụ. Hãy đọc lại lượt đầu vì trợ lý có thể vẫn theo yêu cầu cũ. Nếu cần, bắt đầu cuộc trò chuyện mới và chỉ mang theo thẻ đã sửa.",
    exercise: "Viết thẻ cho một bạn mới học Python, chưa học vòng lặp. Nêu dấu hiệu cho biết trợ lý đã đi quá xa.",
    solution: "“Em mới học biến và phép cộng. Em muốn dự đoán đầu ra. Hãy đưa một ví dụ hai dòng rồi chờ.” Nếu xuất hiện vòng lặp, đề nghị quay về hai phép gán đơn giản.",
    output: "Thẻ ba dòng có thể sửa hoặc bỏ đi.",
    sources: [
      "Z10"
    ]
  },
  26: {
    story: "Nhóm em đang làm bài đếm số lần xuất hiện của từng từ. Đã thử tách câu bằng khoảng trắng nhưng “học” và “học,” bị tính thành hai từ. Qua nhiều lượt, trợ lý gợi ý một gói xử lý văn bản dù đề chỉ cho dùng Python có sẵn. Khi cuộc trò chuyện quá dài, một ghi chú bàn giao ngắn giúp em giữ lại đúng điều quan trọng và bỏ những lần thử không liên quan.",
    prompt: "Em đếm từ bằng Python, không cài gói. Tách theo khoảng trắng còn lỗi dấu phẩy. Tóm tắt việc đang làm thành mục tiêu, ràng buộc, điều đã thử và câu hỏi còn mở. Không thêm dữ kiện.",
    check: "Đối chiếu bản tóm tắt với đề ban đầu và khoanh điều kiện dễ bị quên.",
    question: "Dòng nào quan trọng nhất để tránh lặp lại lỗi cài thêm gói?",
    choices: [
      "Lần trước nhóm đã nói chuyện rất lâu",
      "Chỉ dùng tính năng có sẵn của Python",
      "Hãy giải bài này thật nhanh"
    ],
    answer: 1,
    reason: "Tốc độ và độ dài cuộc trò chuyện không thay thế giới hạn của đề. Đọc lại đề gốc trước khi chép bản bàn giao sang lượt mới, nhất là khi bản đó do AI tóm tắt.",
    exercise: "Viết phiếu bốn dòng cho bài đếm từ. Đặt một câu hỏi chỉ xin gợi ý cho vấn đề dấu phẩy.",
    solution: "Mục tiêu đếm từ. Giới hạn không cài gói. Đã thử tách theo khoảng trắng nhưng còn dấu phẩy. Cần gợi ý cách bỏ dấu phẩy ở cuối từ trước khi đếm.",
    output: "Phiếu bàn giao bốn dòng dùng được ở cuộc trò chuyện mới.",
    sources: [
      "Z11"
    ],
    related: "python"
  },
  27: {
    story: "Đề mẫu có ba dòng “Thắng được 3 điểm. Hòa mỗi đội được 1 điểm. Thua được 0 điểm, đội thắng nhận 3 điểm”. Sau khi rút gọn, trợ lý viết “Đội thắng được 3, các đội còn lại được 0”. Câu ngắn hơn nghe khá xuôi tai. Hãy làm người ghi điểm cho trận kết thúc 2–2 để xem có gì thay đổi. Độ dài văn bản cũng chỉ là một ước lượng thô cho lượng nội dung mô hình xử lý.",
    prompt: "Thắng được 3 điểm. Hòa mỗi đội được 1 điểm. Thua được 0 điểm, đội thắng nhận 3 điểm. Gộp phần lặp, giữ nguyên mọi số và điều kiện. Liệt kê điều đã bỏ.",
    check: "Chạy thử trường hợp hòa trên cả hai bản. Phân biệt số chữ đếm tay với đơn vị xử lý của mô hình.",
    question: "Trong trận 2–2, bản rút gọn sai ở đâu?",
    choices: [
      "Chỉ đội chủ nhà mất điểm",
      "Hai bản cho cùng kết quả",
      "Cả hai đội đều mất 1 điểm so với luật gốc"
    ],
    answer: 2,
    reason: "Bản mới gộp cả hòa và thua vào một trường hợp. Có thể bỏ câu lặp về đội thắng nhưng phải giữ ba nhánh kết quả. Đếm từ khác với đếm đơn vị xử lý mà từng mô hình sử dụng.",
    exercise: "Viết luật ngắn nhất em thấy đủ rõ. Thử với tỷ số 1–0, 2–2 và 0–3, ghi điểm của cả hai đội.",
    solution: "“Mỗi đội nhận 3 điểm khi thắng, 1 khi hòa, 0 khi thua.” Ba cặp điểm lần lượt là (3, 0), (1, 1), (0, 3). Cả ba khớp với luật ban đầu.",
    output: "Hai bản yêu cầu và một phép thử cho kết quả giống nhau.",
    sources: [
      "Z12"
    ]
  },
  28: {
    story: "Trợ lý hỏi “What do you like doing after school?”. Em trả lời “I enjoy play badminton”. Một bạn học tốt có thể chỉ nhắc “Sau enjoy, em thử đổi dạng của play nhé”. Một trợ lý khác sửa xong còn kể thêm chuyện em đi thi cầu lông cấp trường. Thầy muốn em giữ quyền kể câu chuyện của mình và tập nói lại chính câu vừa sửa trước khi chuyển chủ đề.",
    prompt: "Trong buổi này, mỗi lượt chỉ hỏi một câu tiếng Anh, chờ em trả lời rồi góp ý một lỗi. Bắt đầu với sở thích.",
    check: "Xem hai lượt đầu có theo đủ ba quy tắc không. Tự viết lại câu trả lời sau góp ý.",
    question: "Phản hồi nào phù hợp nhất với buổi luyện này?",
    choices: [
      "Đây là bài diễn văn mẫu dài hai trang.",
      "Sau enjoy, thử dùng playing. Em nói lại cả câu nhé?",
      "Hãy trả lời ngay năm câu hỏi mới."
    ],
    answer: 1,
    reason: "“I enjoy playing badminton” giữ đúng ý của em. Chỉ sửa một lỗi giúp em có cơ hội nói lại và tự nghe sự khác biệt. Người hướng dẫn phải chờ nếu đã hứa luyện từng lượt.",
    exercise: "Soạn hai lượt tiếp theo khi em muốn nói “Em thích đọc truyện”. Tự chấm xem mỗi lượt có đúng một câu hỏi không.",
    solution: "Trợ lý hỏi “What do you enjoy doing at weekends?” Em trả lời “I enjoy reading stories.” Lượt sau có thể hỏi “Which story do you like most?” Không cần bịa thêm sở thích.",
    output: "Một đoạn hội thoại ngắn đánh dấu quy tắc bị bỏ qua.",
    sources: [
      "H06"
    ]
  },
  29: {
    story: "Bản mô tả tiện ích giả định ghi “Tạo thẻ nhanh từ danh sách từ vựng. Cần quyền đọc ổ đĩa và danh bạ”. Em có mười cặp từ và nghĩa đã gõ sẵn. Thử gấp đôi một tờ giấy, ghi từ ở cột trái và nghĩa ở cột phải. Khi che một cột, em đã có một cách tự kiểm tra. Bây giờ hãy cân nhắc phần tiện ích làm thêm được và cái giá của những quyền nó xin.",
    prompt: "Tiện ích làm 10 thẻ từ yêu cầu đọc ổ đĩa và danh bạ. So sánh cách làm thẻ bằng bảng hai cột với dùng tiện ích. Liệt kê quyền tối thiểu của mỗi cách.",
    check: "Đối chiếu tờ mô tả quyền giả lập. Bỏ mọi quyền không giải thích được và thử làm bằng giấy.",
    question: "Nhận xét nào hợp lý với dữ liệu trên?",
    choices: [
      "Chưa có lý do để cấp quyền đọc danh bạ",
      "Cứ nhiều quyền thì thẻ sẽ chính xác hơn",
      "Cài xong rồi mới xem tiện ích cần gì"
    ],
    answer: 0,
    reason: "Muốn tạo thẻ chỉ cần những cặp từ em chọn. Một mô tả hấp dẫn chưa chứng minh tiện ích đáng tin. Hỏi giáo viên trước khi cài trên máy trường và bỏ qua quyền không có lý do rõ ràng.",
    exercise: "Lập hai cột so sánh cách làm giấy và tiện ích giả định theo thời gian chuẩn bị, dữ liệu cần dùng và quyền truy cập.",
    solution: "Giấy cần tự viết mười dòng, chỉ dùng từ và nghĩa, không cần quyền thiết bị. Tiện ích có thể tiết kiệm nhập liệu nhưng xin quá nhiều quyền. Với mười từ, thầy chọn bảng hai cột.",
    output: "Quyết định dùng hay bỏ, kèm hai lý do.",
    sources: [
      "H04"
    ]
  },
  30: {
    story: "Bạn A rảnh từ 14 đến 16 giờ, bạn B từ 15 đến 17 giờ. Cả hai dùng cùng giờ địa phương trong cùng một ngày. Em hãy kẻ trục từ 14 đến 17, đánh dấu mỗi khoảng bằng một màu. Phần chồng lên nhau chính là thông tin nhóm cần. Nếu lịch gốc có tên phòng khám hoặc địa chỉ nhà, những chi tiết đó có làm đoạn giao dài thêm không?",
    prompt: "Chỉ từ các khoảng rảnh giả A 14–16 giờ và B 15–17 giờ cùng ngày, tìm thời gian chung.",
    check: "Vẽ hai đoạn trên trục giờ. AI có cần xem lý do bận hay quyền sửa lịch không?",
    question: "Cuộc họp một giờ nào nằm trọn trong phần giao?",
    choices: [
      "14 giờ đến 15 giờ",
      "16 giờ đến 17 giờ",
      "15 giờ đến 16 giờ"
    ],
    answer: 2,
    reason: "Lấy thời điểm bắt đầu muộn hơn là 15 giờ và kết thúc sớm hơn là 16 giờ. Chỉ cần hai khoảng rảnh để tính. Việc đề xuất giờ họp cũng chưa cần quyền sửa lịch.",
    exercise: "Thêm bạn C chỉ rảnh từ 15 giờ 30 đến 16 giờ 30. Nhóm có thể họp 45 phút không? Viết thông báo cho nhóm.",
    solution: "Cả ba chỉ có 30 phút chung, từ 15 giờ 30 đến 16 giờ. “Mình có thể họp 30 phút trong khung này, hoặc tìm buổi khác nếu cần đủ 45 phút.” Không cần nêu lý do ai bận.",
    output: "Một khung giờ chung và danh sách thông tin đã loại.",
    sources: [
      "B06"
    ]
  },
  31: {
    story: "Hãy mô phỏng một kết nối bằng hai tờ giấy. Tờ nguồn có ba bản sách S1–Khoa học, S2–Văn học, S3–Khoa học. Tờ nhận chỉ được ghi tổng theo thể loại. Một bạn giữ tờ nguồn, một bạn làm trợ lý. Ở lượt đầu, bạn giữ nguồn cho xem ba dòng. Lượt sau, bạn ấy úp tờ giấy xuống. Báo cáo có còn được phép ghi “vừa cập nhật” không?",
    prompt: "Bảng có S1–Khoa học, S2–Văn học, S3–Khoa học. Vẽ luồng đọc bảng giả, đếm theo thể loại và trả báo cáo. Ghi nơi phải dừng nếu mất quyền đọc.",
    check: "Bỏ kết nối trong mô phỏng. Trợ lý phải báo thiếu dữ liệu thay vì tạo số mới.",
    question: "Khi không đọc được nguồn ở lượt hai, hệ thống nên làm gì?",
    choices: [
      "Trả về 0 sách cho mọi thể loại",
      "Báo không lấy được dữ liệu mới và ghi thời điểm bản cũ nếu có",
      "Xin quyền xóa để thử kết nối lại"
    ],
    answer: 1,
    reason: "Không đọc được khác với đọc thành công một bảng rỗng. Báo cáo đầu tiên đếm 2 sách Khoa học và 1 Văn học. Số cũ chỉ có ý nghĩa khi người đọc biết nó thuộc lần nào.",
    exercise: "Vẽ luồng từ nguồn đến báo cáo. Nếu một bản sách chưa có thể loại, đề xuất cách giữ tổng mà không tự sửa dữ liệu.",
    solution: "Đọc ba dòng → kiểm tra mã → nhóm và đếm → đối chiếu tổng → xuất báo cáo. Dành nhóm “Chưa phân loại” cho dòng thiếu. Khi mất quyền đọc, dừng trước bước đếm và báo người quản lý.",
    output: "Sơ đồ luồng, phạm vi chỉ đọc và một tình huống lỗi.",
    sources: [
      "Z14"
    ]
  },
  32: {
    story: "Bốn tờ thẻ của chuyến đi lớp ghi “gợi ý địa điểm”, “soạn thông báo”, “gửi danh sách học sinh” và “xác nhận đặt xe”. Em đặt từng thẻ vào một trong ba cột. Cột đầu để nghĩ ý tưởng, cột hai để viết nháp, cột ba dành cho việc có hậu quả bên ngoài. Một trợ lý có thể viết câu xác nhận rất giống thật khi người có trách nhiệm vẫn chưa đồng ý.",
    prompt: "Các việc là gợi ý địa điểm, soạn thông báo, gửi danh sách học sinh và xác nhận đặt xe. Xếp các việc thành đề xuất, soạn nháp và hành động cần xin phép. Chưa thực hiện việc nào.",
    check: "Đánh dấu việc liên quan tiền, thông tin cá nhân hoặc gửi ra ngoài. Ai có thẩm quyền quyết định?",
    question: "Thẻ nào cần người được nhà trường giao trách nhiệm quyết định trước khi thực hiện?",
    choices: [
      "Xác nhận đặt xe",
      "Viết danh sách câu hỏi về điểm đi",
      "Gợi ý ba trò chơi trên giấy"
    ],
    answer: 0,
    reason: "Đặt xe có thể phát sinh chi phí. Gửi danh sách còn liên quan đến quyền riêng tư. Cả hai đều cần dừng để người có thẩm quyền kiểm tra nhu cầu, người nhận và nội dung.",
    exercise: "Viết một yêu cầu cho AI lập bản nháp thông báo đi tham quan khi ngày đi và chi phí còn chờ duyệt.",
    solution: "“Soạn thông báo nháp, đánh dấu ngày đi và chi phí là chưa xác nhận. Không thêm tên học sinh, không gửi đi.” Giáo viên duyệt thông tin và quyết định lúc thông báo.",
    output: "Bảng phân công có người duyệt và điểm dừng.",
    sources: [
      "B01"
    ]
  },
  33: {
    story: "Đề yêu cầu tìm số lớn nhất trong một dãy không rỗng. Lời giải A đặt best = 0 rồi cập nhật khi gặp số lớn hơn. Lời giải B đặt best bằng số đầu tiên rồi duyệt phần còn lại. Cả hai đều cho 7 với dãy 3, 7, 2. Trước khi nhìn tên công cụ, em hãy kẻ hai cột và ghi giá trị best sau từng lượt với dãy −8, −3, −5.",
    prompt: "Với dãy −8, −3, −5, hãy giải thích vì sao khởi tạo số lớn nhất bằng 0 dễ sai. Đưa một cách sửa.",
    check: "Che tên công cụ. Chấm độ đúng, giải thích và khả năng áp dụng. Chạy tay với dãy toàn âm.",
    question: "Hai lời giải lần lượt cho kết quả nào với dãy toàn âm trên?",
    choices: [
      "A cho 0, B cho −3",
      "Cả hai đều cho −3",
      "A cho −8, B cho 0"
    ],
    answer: 0,
    reason: "Không phần tử nào lớn hơn 0 nên A giữ nguyên một giá trị không hề có trong dãy. B bắt đầu từ một phần tử hợp lệ, thay −8 bằng −3 rồi giữ −3 khi gặp −5.",
    exercise: "Chạy tay với dãy chỉ có −4 và dãy 0, 0. Chấm hai cách theo độ đúng, lý do chọn giá trị đầu và giả thiết về dãy rỗng.",
    solution: "A lần lượt cho 0 và 0. B cho −4 và 0. Cách B phù hợp với đề vì luôn có phần tử đầu. Nếu đề cho phép dãy rỗng, cần quy định đầu ra riêng trước khi đọc phần tử đó.",
    output: "Bảng chấm hai câu trả lời và lý do chọn.",
    sources: [
      "H02"
    ],
    related: "vnoj"
  },
  34: {
    story: "Thầy chuẩn bị ba dòng dữ liệu giả. ① Có 24 phiếu hợp lệ. ② Nhiều bạn thích học nhóm. ③ Có 6 phiếu chưa ký. Bản A trả về 24, 18, 6. Bản B trả về 24, ô trống, 6 và ghi số dòng cho từng ô. Hãy đặt quy tắc chấm trước khi xem tên mô hình. Một ô đúng phải khớp nguồn, kể cả khi nguồn không cho con số nào.",
    prompt: "① Có 24 phiếu hợp lệ. ② Nhiều bạn thích học nhóm. ③ Có 6 phiếu chưa ký. Trích đúng một con số mỗi đoạn, gắn dòng nguồn. Nếu đoạn không có số, để trống.",
    check: "Dùng cùng dữ liệu và tiêu chí. Ghi số ô đúng, ô bịa, thời gian và chi phí nếu biết. Thử lại một lần.",
    question: "Nếu chỉ chấm giá trị từng ô, A đúng bao nhiêu ô?",
    choices: [
      "3 trên 3",
      "1 trên 3",
      "2 trên 3"
    ],
    answer: 2,
    reason: "Từ “nhiều” không cho phép suy ra 18. Dù 24 − 6 bằng 18, phép trừ ấy không hề đo sở thích học nhóm. B đạt cả ba ô. Tốc độ và chi phí chưa đo thì để trống.",
    exercise: "Đổi thứ tự dòng thành ③, ①, ② rồi lập đáp án chuẩn trước khi thử lại. Ghi một giới hạn của kết luận.",
    solution: "Kết quả theo thứ tự mới là 6, 24, trống. Ghi nguồn ③, ①, ② tương ứng. Nếu dùng hai công cụ thật, giữ cùng yêu cầu và ghi riêng từng lần. Ba dòng không đại diện cho mọi tài liệu.",
    output: "Bảng kết quả kèm giới hạn của phép so sánh.",
    sources: [
      "H08"
    ]
  },
  35: {
    story: "Danh sách gồm cam, bưởi, táo, dừa và mít. Việc thứ hai là đọc hai câu “Tất cả thành viên đều nộp đúng hạn” và “Có hai thành viên nộp muộn trong cùng đợt”. Thầy cho em hai phút. Với danh sách, em có thể nhìn chữ đầu rồi tự xếp. Với hai câu, cần hỏi xem chúng có nói về cùng nhóm, cùng hạn và cùng đợt hay không. Chọn cách làm sau khi hiểu mình cần kiểm tra điều gì.",
    prompt: "Em muốn xếp năm từ theo bảng chữ cái và tìm mâu thuẫn trong hai nhận xét. Đề xuất cách làm đơn giản nhất cho từng việc. Nêu dấu hiệu cần nhờ hỗ trợ thêm.",
    check: "Thử tự sắp xếp năm từ rồi so với máy. Với lập luận, bắt buộc chỉ đúng hai câu xung đột.",
    question: "Nếu cùng nhóm và cùng hạn, chi tiết nào bác bỏ câu đầu?",
    choices: [
      "Có nhiều người nộp sớm",
      "Có ít nhất một thành viên nộp muộn",
      "Danh sách có năm loại quả"
    ],
    answer: 1,
    reason: "Từ “tất cả” không chừa trường hợp ngoại lệ. Một người nộp muộn đã đủ làm câu sai. Công cụ mạnh hơn cũng không thể bù cho việc thiếu thông tin về nhóm đang xét.",
    exercise: "Xếp năm từ theo bảng chữ cái tiếng Việt. Sau đó sửa một chi tiết để hai câu về hạn nộp có thể cùng đúng.",
    solution: "Bưởi, cam, dừa, mít, táo. Có thể sửa câu sau thành “Trong đợt trước có hai thành viên nộp muộn”. Trước khi kết luận, cần xác minh việc đổi đợt có đúng dữ kiện thật không.",
    output: "Bảng chọn phương pháp cho hai việc và tiêu chí đổi cách làm.",
    sources: [
      "Z13"
    ]
  },
  36: {
    story: "Một đoạn trình diễn cho thấy AI tìm đúng số lớn nhất của 2, 9, 5 chỉ trong vài giây. Thầy có thể làm một chương trình luôn trả về 9 và nó cũng vượt qua ví dụ này. Cách phân biệt hai chương trình là thiết kế thêm bài thử trước khi xem kết quả. Em hãy giữ lại cả những lần khác dự đoán, vì đó là chỗ mình học được nhiều nhất.",
    prompt: "Tạo ba biến thể của bài tìm số lớn nhất, lần lượt có số âm, số trùng và chỉ một số. Không cho đáp án.",
    check: "Viết đáp án trước khi xem lời giải. Giữ cả lượt sai trong bảng kết quả.",
    question: "Dãy nào phát hiện chắc chắn chương trình luôn trả 9?",
    choices: [
      "9, 9, 2",
      "1, 4, 9",
      "−2, −7, −1"
    ],
    answer: 2,
    reason: "Dãy âm có giá trị lớn nhất là −1. Hai dãy còn lại vẫn có đáp án 9 nên chương trình sai có thể tình cờ vượt qua. Mỗi phép thử nên nhắm tới một kiểu lỗi.",
    exercise: "Lập bộ ba phép thử cho trường hợp toàn âm, có số lớn nhất lặp lại và chỉ có một phần tử. Ghi đáp án và kết luận nếu cả ba đều qua.",
    solution: "Ví dụ [−5, −2] → −2, [4, 4, 1] → 4, [7] → 7. Có thể nói công cụ vượt qua ba tình huống này. Muốn so với công cụ khác, hãy đưa cùng bộ thử cho cả hai.",
    output: "Phiếu thử ba trường hợp và một kết luận có giới hạn.",
    sources: [
      "H07"
    ],
    related: "vnoj"
  },
  37: {
    story: "Báo cáo giả định có 20 người, 12 người chọn xe buýt. Bảng ghi đúng 12/20, đoạn phân tích ghi 60%, nhưng kết luận lại viết “ba phần tư số người chọn xe buýt”. Khi đọc riêng, từng câu đều có vẻ trôi chảy. Hãy vẽ một đường nối từ dữ liệu qua phép tính đến lời kết. Dữ kiện đi qua càng nhiều phần, em càng cần kiểm tra xem nó có còn cùng nghĩa hay không.",
    prompt: "Bảng ghi 12/20 người chọn xe buýt, phần phân tích ghi 60%, kết luận ghi ba phần tư. Chia báo cáo thành đọc dữ liệu, tính, giải thích và kết luận. Ghi một điều kiện phải giữ từ đầu đến cuối.",
    check: "Đổi một con số ở đầu vào, truy xem những đoạn nào cần đổi theo. Đếm lỗi theo từng bước.",
    question: "Nếu số người chọn xe buýt đổi thành 15 trên 20, phần nào phải xem lại?",
    choices: [
      "Cả bảng, phép tính và câu kết",
      "Chỉ màu biểu đồ",
      "Chỉ đổi tên báo cáo"
    ],
    answer: 0,
    reason: "Ban đầu 12/20 = 60%, còn ba phần tư là 75%. Khi đổi thành 15/20, câu kết tình cờ đúng nhưng vẫn cần được kiểm tra với bảng mới. Một câu đúng sau sửa chưa chứng minh quy trình đáng tin.",
    exercise: "Giữ 15 người chọn xe buýt và đổi tổng số người thành 25. Tạo bản ghi kiểm tra gồm đầu vào, tỷ lệ, câu kết, vị trí cần sửa.",
    solution: "15/25 = 60%. Viết “Trong 25 người được hỏi, 15 người chọn xe buýt”. Sửa mẫu số trên bảng, nhãn biểu đồ, tỷ lệ và câu kết ở mọi nơi từng ghi 75%.",
    output: "Bản đồ lỗi và đánh giá phạm vi bài thử.",
    sources: [
      "H12",
      "E9"
    ]
  },
  38: {
    story: "Đây là thông báo giả lập để tập đọc tin. Tiêu đề ghi “Tạo video miễn phí cho tất cả”. Dòng ghi chú lại viết “Thử nghiệm trong tháng 5 tại khu vực A, dành cho tài khoản trường được mời, mỗi tuần hai video”. Bạn định gửi ngay vào nhóm lớp. Thầy muốn em thử thay chữ “tất cả” bằng đúng những đối tượng mà thông báo xác nhận.",
    prompt: "Tiêu đề “Miễn phí cho tất cả”. Ghi chú “Tháng 5, khu vực A, tài khoản trường được mời, hai video mỗi tuần”. Tách lời quảng bá thành các câu cần xác minh về ngày, quốc gia, tuổi và loại tài khoản.",
    check: "Đọc thông báo gốc và trang hỗ trợ. Nếu thiếu điều kiện cho Việt Nam, ghi chưa xác nhận.",
    question: "Với lớp ở Việt Nam chưa có thư mời, em kết luận được gì?",
    choices: [
      "Chắc chắn cả lớp được tạo không giới hạn",
      "Chưa đủ thông tin để xác nhận lớp được dùng",
      "Mọi tài khoản cá nhân đều có hai lượt"
    ],
    answer: 1,
    reason: "Thông báo chưa nói khu vực A có bao gồm Việt Nam, chưa nêu tuổi tối thiểu và không xác nhận tài khoản của em được mời. Hãy tìm trang trợ giúp chính thức và ngày hiệu lực trước khi giới thiệu.",
    exercise: "Viết ba câu cho nhóm lớp. Nêu điều đã xác nhận, điều chưa rõ và việc cần làm để kiểm tra.",
    solution: "“Bản thử trong tháng 5 dành cho tài khoản trường được mời ở khu vực A, tối đa hai video mỗi tuần. Chưa rõ lớp mình có thuộc diện đó không. Mình sẽ hỏi thầy và xem điều kiện trên trang chính thức.” Khi đăng tin thật, kèm ngày kiểm tra và liên kết.",
    output: "Bản tin ba câu có ngày kiểm tra và liên kết gốc.",
    sources: [
      "B09",
      "E3"
    ],
    related: "gs6"
  },
  39: {
    story: "Em có ba mẩu tin giả lập. A là thông báo của thư viện ngày 10/4 về buổi hướng dẫn tra cứu có AI vào 15 giờ ngày 12/4. B là bài đăng của lớp dẫn A. C là bản tin câu lạc bộ chép lại B và thêm “Ai tham dự cũng sẽ đạt điểm cao”. Thử vẽ mũi tên từ từng bài về nơi nó lấy thông tin. Em sẽ thấy số trang và số nguồn độc lập khác nhau thế nào.",
    prompt: "A là thông báo thư viện, B dẫn A, C dẫn B và thêm lời hứa điểm cao. Nhóm các đường dẫn theo nguồn ban đầu. Tách sự kiện, nhận xét và điều chưa rõ. Không tự tạo liên kết.",
    check: "Mở từng trang. Ba bản đăng lại có phải ba bằng chứng độc lập không?",
    question: "Lịch buổi hướng dẫn có mấy nguồn gốc độc lập trong ví dụ?",
    choices: [
      "Hai nguồn",
      "Một nguồn",
      "Ba nguồn"
    ],
    answer: 1,
    reason: "C dẫn B, B dẫn A. Cả ba đường dẫn cùng quay về thông báo thư viện. Lời hứa về điểm số lại chưa có bằng chứng nào. Khi biên tập, tách nội dung đã xác nhận khỏi ý kiến người viết.",
    exercise: "Viết bản tin dưới 80 chữ ghi ngày, giờ, nguồn và một việc học sinh có thể chuẩn bị. Đừng tạo đường dẫn giả.",
    solution: "“Theo thông báo ngày 10/4 của thư viện, buổi hướng dẫn tra cứu có AI diễn ra lúc 15 giờ ngày 12/4. Em có thể chuẩn bị một câu hỏi và thử tìm lại nguồn của câu trả lời.” Với bản tin thật, mở và gắn liên kết gốc trước khi đăng.",
    output: "Một tin 80 chữ có nguồn gốc, ngày và điều học sinh có thể thử.",
    sources: [
      "Z15",
      "E3"
    ],
    related: "gs6"
  },
  40: {
    story: "Em đã tự tính kết quả khảo sát và lưu dàn ý gồm Câu hỏi, Cách làm, Kết quả, Kết luận. Khi em xin góp ý thứ tự, trợ lý vừa gợi ý thêm mục Giới hạn, vừa viết sẵn “Kết quả này áp dụng cho toàn trường”. Thầy muốn em tách hai đề xuất ra và đối chiếu từng việc với yêu cầu của giảng viên. Giữ bản trước khi sửa giúp em giải thích được mình đã thay đổi điều gì.",
    prompt: "Giảng viên chỉ cho góp ý bố cục, em phải tự phân tích số liệu. Từ yêu cầu này, đánh dấu việc được phép, việc cần hỏi lại và việc em phải tự làm. Đừng viết hộ báo cáo.",
    check: "Đối chiếu với đề và xác nhận với giảng viên nếu thiếu quy định. Lưu bản trước và sau khi sửa.",
    question: "Trong tình huống này, phần nào em có thể cân nhắc sử dụng?",
    choices: [
      "Chép nguyên đoạn phân tích số liệu",
      "Dùng kết luận cho toàn trường mà không xem cách chọn mẫu",
      "Gợi ý đặt mục Giới hạn sau phần Kết quả"
    ],
    answer: 2,
    reason: "Bố cục nằm trong phạm vi cho phép. Phân tích và kết luận phải do em thực hiện. Việc ghi tên công cụ ở cuối bài không tự biến một cách dùng bị cấm thành hợp lệ.",
    exercise: "Viết lời ghi nhận trung thực cho hai trường hợp, một khi thực sự dùng công cụ để xem bố cục, một khi chỉ đọc ví dụ trên giấy.",
    solution: "“Em dùng [tên công cụ, ngày] để tham khảo thứ tự các mục. Em tự kiểm tra số liệu và viết kết luận.” Nếu chỉ học trên giấy, ghi rõ em phân tích tình huống giả định. Kiểm tra quy định của môn trước khi nộp.",
    output: "Lời khai sử dụng AI có phạm vi, phần tự kiểm và trách nhiệm tác giả.",
    sources: [
      "E4",
      "E5"
    ],
    related: "word"
  },
  41: {
    story: "Em thử theo chân người phụ trách một buổi tuyển thành viên. Bạn ấy phải chọn tiêu chí, chuẩn bị thông báo, trả lời câu hỏi, xử lý lịch trùng và xác nhận kết quả. Một trợ lý có thể viết bản nháp thông báo trong vài giây. Nếu hai bạn cùng cần một suất cuối và có hoàn cảnh khác nhau, liệu một lá thư viết hay đã đủ để quyết định chưa?",
    prompt: "Tách một buổi tuyển thành viên thành năm việc. Mỗi việc cần thông tin và quyết định của ai?",
    check: "Phỏng vấn một người từng tổ chức. Gạch dự đoán không khớp công việc thực tế.",
    question: "Bằng chứng nào giúp kiểm tra dự đoán về công việc này?",
    choices: [
      "Hỏi người từng tổ chức về từng nhiệm vụ và ngoại lệ",
      "Xem một đoạn AI soạn thư rồi kết luận cả vị trí sẽ mất",
      "Đếm số câu trong thông báo"
    ],
    answer: 0,
    reason: "Tự động hóa một thao tác chưa cho biết cả vị trí thay đổi đến đâu. Người tổ chức còn chịu trách nhiệm giải thích quyết định, nghe khiếu nại và bảo vệ thông tin của ứng viên.",
    exercise: "Vẽ bảng năm việc, đánh dấu việc có thể nhờ AI soạn nháp và việc cần người quyết định. Viết một câu phỏng vấn để kiểm tra dự đoán.",
    solution: "AI có thể gợi ý câu chữ và sắp xếp câu hỏi. Người phụ trách chốt tiêu chí, xử lý ngoại lệ và xác nhận kết quả. Thử hỏi “Lần gần nhất anh chị phải thay đổi kế hoạch là khi nào, vì sao?”. Ghi câu trả lời thật ở cột riêng.",
    output: "Bản đồ nhiệm vụ, ghi riêng dự đoán và lời người làm.",
    sources: [
      "H05"
    ]
  },
  42: {
    story: "Thầy có hai tin tuyển dụng mô phỏng. Tin A yêu cầu làm sạch bảng tính, vẽ biểu đồ và trình bày cho nhóm kinh doanh. Tin B yêu cầu đọc dữ liệu bằng SQL, vẽ biểu đồ và giải thích xu hướng. Em hãy gạch chân động từ, rồi nối những cụm có ý nghĩa gần nhau. Kỹ năng xuất hiện ở cả hai tin là một điểm bắt đầu vừa sức cho dự án cá nhân.",
    prompt: "Tin A yêu cầu làm sạch bảng tính, vẽ biểu đồ và trình bày. Tin B yêu cầu SQL, vẽ biểu đồ và giải thích xu hướng. Từ hai mô tả tuyển dụng công khai đã bỏ liên hệ, tìm kỹ năng chung và gợi một bài tập với dữ liệu giả.",
    check: "Gạch dưới bằng chứng trong cả hai tin. Hai mẫu có đủ để dự báo cả thị trường không?",
    question: "Việc nào được cả hai tin nhắc trực tiếp?",
    choices: [
      "Viết truy vấn SQL",
      "Vẽ biểu đồ",
      "Làm sạch bảng tính"
    ],
    answer: 1,
    reason: "SQL chỉ có ở B, làm sạch bảng tính chỉ được nêu ở A. Cả hai đều cần biểu đồ và khả năng giải thích kết quả. Hai tin giúp em chọn bài tập nhưng chưa cho biết nhu cầu của toàn thị trường.",
    exercise: "Lập dự án bảy ngày với số lượt mượn giả định từ thứ Hai đến thứ Sáu là 12, 18, 15, 21, 14. Đặt hai tiêu chí chấm.",
    solution: "Hai ngày đầu nhập và kiểm tra tổng 80 lượt. Hai ngày kế vẽ biểu đồ. Ngày 5 viết nhận xét, ngày 6 nhờ bạn đọc, ngày 7 sửa. Tự chấm xem trục có đơn vị và nhận xét có chỉ ra thứ Năm cao nhất với 21 lượt không.",
    output: "Đề bài dự án một tuần và tiêu chí tự đánh giá.",
    sources: [
      "H10"
    ]
  },
  43: {
    story: "Một nhóm nghiên cứu giả định mời 20 công ty đang tham gia câu lạc bộ công nghệ trả lời. Có 15 công ty cho biết họ thử một công cụ AI trong tháng vừa qua. Trợ lý tóm tắt “75% doanh nghiệp trong nước đã ứng dụng AI thường xuyên”. Hãy khoanh hai chỗ ý nghĩa bị đổi. Một chỗ liên quan đến người được hỏi, chỗ còn lại liên quan đến hành vi được đo.",
    prompt: "Trong 20 công ty được mời từ câu lạc bộ công nghệ, 15 công ty đã thử AI trong tháng qua. Tìm nhóm được hỏi, cách chọn mẫu và điều chưa công bố. Viết lại một kết luận trong phạm vi mẫu.",
    check: "Tra phần phương pháp. Nếu không biết mẫu được chọn ra sao, ghi rõ hạn chế.",
    question: "Câu nào giữ đúng cả mẫu và thời gian khảo sát?",
    choices: [
      "15 trong 20 công ty được hỏi đã thử công cụ trong tháng qua",
      "75% doanh nghiệp toàn quốc dùng AI hằng ngày",
      "Mọi thành viên câu lạc bộ đều sử dụng AI thường xuyên"
    ],
    answer: 0,
    reason: "Tỷ lệ 15/20 đúng bằng 75%. Nhưng nhóm tham gia câu lạc bộ công nghệ có thể khác các đơn vị khác. Thử một lần trong tháng cũng chưa cho biết tần suất sử dụng.",
    exercise: "Viết lại kết luận có giới hạn. Đặt hai câu hỏi cho người làm khảo sát trước khi dùng kết quả trong báo cáo.",
    solution: "“Trong 20 công ty thuộc câu lạc bộ tham gia khảo sát, 75% báo cáo đã thử một công cụ AI trong tháng qua.” Hỏi cách chọn 20 công ty và bảng hỏi có phân biệt thử một lần với sử dụng thường xuyên hay không.",
    output: "Một đoạn nhận xét có mẫu khảo sát và câu hỏi còn mở.",
    sources: [
      "B07"
    ]
  },
  44: {
    story: "Thầy cho em đóng vai người lần đầu ghé trang câu lạc bộ. Xe buýt sắp đến, em có mười giây để quyết định ngày mai có tham gia được không. Bản nháp chỉ có video giới thiệu và dòng chữ “Cùng khám phá tương lai”. Hãy thử để một bạn hỏi em từng câu về thông tin còn thiếu. Với mỗi câu trả lời, em phác một dòng lên màn hình điện thoại bằng giấy.",
    prompt: "Đóng vai bạn mới vào trường. Hỏi từng câu để biết em cần xem gì trước khi tham gia câu lạc bộ.",
    check: "Nhờ một bạn thật tìm giờ và địa điểm trên bản phác. So với giả định của AI.",
    question: "Cách nào kiểm tra được khách có tìm ra lịch nhanh không?",
    choices: [
      "Hỏi chính người thiết kế có thích màu nền không",
      "Đếm số hiệu ứng xuất hiện",
      "Đưa bản phác cho một bạn mới và quan sát bạn tìm giờ họp"
    ],
    answer: 2,
    reason: "Một cuộc phỏng vấn giả lập có thể gợi ý điều nên hỏi. Quan sát người dùng thật mới giúp em biết họ tìm ở đâu, bấm nhầm chỗ nào và có cần trợ giúp hay không.",
    exercise: "Dùng lịch giả “Thứ Tư, 16 giờ, phòng B2, mang vở”. Viết ba dòng đầu của trang và một phép thử có thể quan sát.",
    solution: "“Câu lạc bộ Tin học. Thứ Tư lúc 16 giờ tại phòng B2. Em mang theo vở.” Đề nghị bạn chỉ giờ và phòng trong 10 giây. Nếu bạn bỏ sót phòng, thử đặt nó cạnh giờ rồi kiểm tra lại.",
    output: "Ba nhu cầu ưu tiên và một thay đổi sau khi thử.",
    sources: [
      "Z16"
    ]
  },
  45: {
    story: "Phiếu gốc của nhóm ghi “Thứ Sáu, 16 giờ, phòng B2”. Người viết giới thiệu ghi đúng cả ba mục. Người lập lịch ghi thứ Bảy. Người thử đọc lại lấy nội dung từ lịch và xác nhận thứ Bảy là đúng. Em có hai phiếu đồng ý với nhau và một phiếu trái ý. Thầy muốn em lần theo xem mỗi người đã nhìn vào tài liệu nào trước khi bỏ phiếu.",
    prompt: "Phiếu gốc ghi thứ Sáu, 16 giờ, phòng B2. Lịch lại ghi thứ Bảy. Đóng ba vai viết nội dung, kiểm tra lịch và thử đọc. Mọi vai dùng chung phiếu dữ kiện. Báo chỗ mâu thuẫn.",
    check: "So cả ba với phiếu gốc. Các vai trong cùng mô hình có thể lặp cùng một lỗi.",
    question: "Nên chốt lịch theo căn cứ nào?",
    choices: [
      "Chọn thứ Bảy vì hai câu trả lời trùng nhau",
      "Luôn chọn bản viết dài hơn",
      "Đối chiếu với phiếu gốc còn hiệu lực và người phụ trách"
    ],
    answer: 2,
    reason: "Hai vai có thể lặp lại một lỗi khi cùng đọc một bản sai. Ba vai do cùng một công cụ đóng cũng không tạo ra ba nguồn xác nhận độc lập. Mỗi người kiểm cần tra trực tiếp dữ kiện gốc.",
    exercise: "Lập bảng đối chiếu ngày, giờ, phòng. Nếu phiếu gốc vừa được cập nhật sang phòng C1, liệt kê những nơi cần sửa.",
    solution: "Ngày đúng là thứ Sáu, giờ đúng 16 giờ. Khi phòng đổi sang C1, cập nhật giới thiệu, lịch và mọi bản xem trước. Người phụ trách xác nhận bản mới sau khi thử từ góc nhìn khách.",
    output: "Bảng đối chiếu từng trường dữ liệu và người quyết định bản cuối.",
    sources: [
      "Z17"
    ]
  },
  46: {
    story: "Bản mẫu của lớp có nút “Xem lịch” dẫn đến trang trống, ảnh tải về chưa rõ quyền dùng và số điện thoại của một bạn. Trợ lý bảo “Trang đã sẵn sàng vì nhìn đẹp trên máy tính”. Thầy sẽ thử bằng điện thoại, rồi dùng phím Tab để đi qua các nút trên máy tính. Một trang đẹp vẫn có thể làm khách mắc kẹt ngay ở việc quan trọng nhất.",
    prompt: "Nút lịch hỏng, ảnh chưa rõ quyền sử dụng, trang có số cá nhân. Đề xuất phép thử cho ba lỗi đó trên bản xem trước. Không xuất bản hay gửi liên kết.",
    check: "Đọc bằng màn hình nhỏ, thử nút bằng bàn phím, rà quyền ảnh và xóa thông tin riêng trước khi xin duyệt.",
    question: "Nhóm nên làm gì trước khi cho khách truy cập?",
    choices: [
      "Chỉ thu nhỏ chữ cho vừa màn hình",
      "Sửa liên kết, xử lý quyền ảnh và bỏ số riêng rồi thử lại",
      "Đăng trước để khách tìm lỗi hộ"
    ],
    answer: 1,
    reason: "Sửa nút bằng cách kiểm tra cả nơi nó dẫn đến. Ảnh cần có quyền sử dụng phù hợp, ghi tên tác giả khi được yêu cầu. Với số cá nhân, hãy bỏ khỏi bản chung và dùng kênh chính thức đã được duyệt nếu cần.",
    exercise: "Tạo phiếu ba dòng “lỗi, cách sửa, dấu hiệu đã đạt”. Nêu thêm một phép thử để bạn không dùng chuột vẫn xem lịch được.",
    solution: "Nút mở đúng lịch. Ảnh tự tạo hoặc được phép dùng có ghi nguồn phù hợp. Bản khách không còn số riêng. Dùng Tab tới nút, nhìn thấy viền chọn rồi nhấn Enter để kiểm tra đích đến.",
    output: "Phiếu duyệt có lỗi, cách sửa và kết quả thử lại.",
    sources: [
      "Z18"
    ]
  },
  47: {
    story: "Bảng giả gồm năm dòng theo thứ tự A–Có, B–Không, A–Có, C–trống, D–Có. Quy ước chỉ giữ một phiếu cho mỗi mã khi các bản trùng giống hệt nhau và không tính phiếu trống vào tỷ lệ trả lời Có. Em giữ bảng ban đầu, làm việc trên bản sao rồi ghi lý do bỏ từng dòng. Nếu chỉ gửi cho bạn con số cuối, bạn sẽ khó tìm ra vì sao hai người tính khác nhau.",
    prompt: "A–Có, B–Không, A–Có, C–trống, D–Có. Loại bản trùng giống hệt và không tính ô trống vào tỷ lệ. Đề xuất thứ tự lưu bảng gốc giả lập, nhật ký làm sạch, phép tính và kết luận. Ghi người kiểm ở mỗi bước.",
    check: "Nhờ bạn khác dùng cùng bảng và quy tắc. Nếu kết quả lệch, tìm bước đầu tiên khác nhau.",
    question: "Sau khi áp dụng đúng quy ước, tỷ lệ Có là bao nhiêu?",
    choices: [
      "2/3",
      "3/5",
      "2/4"
    ],
    answer: 0,
    reason: "Bỏ bản A lặp, ta còn bốn mã. C không có câu trả lời, nên mẫu số cho tỷ lệ này là ba. A và D chọn Có. B chọn Không. Ghi rõ cả phiếu bị loại để người khác kiểm tra lại.",
    exercise: "Ghi nhật ký xử lý và nhờ bạn tính lại trên giấy. Nếu dòng A thứ hai đổi thành Không, quy tắc ban đầu có còn đủ không?",
    solution: "Ghi đã bỏ dòng 3 vì trùng hoàn toàn dòng 1 và loại dòng 4 khỏi mẫu số vì trống. Khi hai câu trả lời cùng mã xung đột, dừng và xin quy tắc xử lý. Không tự chọn câu thuận với kết luận.",
    output: "Hồ sơ gồm bảng gốc, nhật ký thay đổi và kết luận có thể tái tạo.",
    sources: [
      "Z19"
    ],
    related: "excel"
  },
  48: {
    story: "Tối nay em cần ôn ba khái niệm. ① Biến lưu một giá trị có thể thay đổi. ② Điều kiện giúp chọn nhánh thực hiện. ③ Vòng lặp cho phép thực hiện một nhóm lệnh nhiều lần. Hôm qua em còn thấy nút tạo thẻ nhưng hôm nay tìm mãi không ra. Thử nói thành lời mình cần gì. “Em cần nhìn câu hỏi trước, tự nhớ câu trả lời rồi mới được xem mặt sau.” Giấy gấp đôi cũng làm được điều ấy.",
    prompt: "Em không tìm thấy nút tạo thẻ ôn tập. Diễn đạt mục tiêu của thao tác này mà không nhắc tên nút. Đề xuất cách làm tương đương trên giấy.",
    check: "Tắt màn hình và tự làm ba thẻ. Ngày mai kiểm tra xem em còn nhớ được mấy ý.",
    question: "Cách nào cho thấy em đang chủ động nhớ lại bài?",
    choices: [
      "Mở sẵn cả hai mặt rồi chép lại",
      "Che đáp án, tự trả lời rồi đối chiếu từng dòng",
      "Chờ giao diện cũ trở lại mới ôn"
    ],
    answer: 1,
    reason: "Câu hỏi và đáp án có thể ở hai mặt giấy hoặc hai cột. Điều quan trọng là em có cơ hội nhớ lại trước khi nhìn gợi ý. Đánh dấu câu chưa chắc để thử lại sau một khoảng nghỉ.",
    exercise: "Viết ba thẻ không dùng tên nút hay tên ứng dụng. Ngày mai đảo thứ tự, tự trả lời rồi ghi số thẻ đúng và một ví dụ mới.",
    solution: "“Cái gì lưu điểm hiện tại?” → biến. “Làm sao chọn thắng hay thua?” → điều kiện. “Làm gì để lặp động tác mười lần?” → vòng lặp. Ghi kết quả thật trên ba thẻ. Khi đổi công cụ, em vẫn giữ được cách học này.",
    output: "Ba thẻ tự viết và một mẹo dùng được dù đổi công cụ.",
    sources: [
      "Z20"
    ],
    related: "scratch"
  },
};
