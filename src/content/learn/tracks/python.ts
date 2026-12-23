import type { Track } from '../types';

const PYTHON_DAI_HOC: Track = {
  slug: 'python-dai-hoc',
  title: 'Python nhập môn cho sinh viên năm nhất, học lại từ gốc',
  shortName: 'Python đại học',
  group: 'lap-trinh',
  tagline: 'Từ mất gốc tới tự viết được hàm, lớp, đọc ghi tệp và làm trọn đề thi thử 90 phút',
  description:
    'Lộ trình Python 16 buổi cho sinh viên năm nhất mất gốc, bám đề cương nhập môn phổ biến ở đại học: có buổi chẩn đoán, thi thử giữa kỳ và cuối kỳ.',
  forWhom:
    'Sinh viên đang học hoặc học lại môn nhập môn lập trình Python: nghe giảng thấy hiểu nhưng ngồi trước trang trắng thì không viết được. Học 1-1 hoặc nhóm nhỏ, online qua Google Meet.',
  prerequisites:
    'Không cần biết lập trình trước. Cần máy tính cài được Python, đề cương môn học ở trường, các bài tập và đề cũ nếu có, và khoảng 3–5 giờ tự làm bài mỗi tuần.',
  status: 'on-demand',
  sessionMinutes: 90,
  totalSessions: 16,
  tools: ['Python 3.12 trở lên', 'Visual Studio Code', 'Google Meet (chia sẻ màn hình)', 'Giấy và bút để chạy tay code'],
  outcomes: [
    'Đọc một đoạn code ngắn và viết đúng kết quả in ra mà không cần chạy máy',
    'Tự viết chương trình có điều kiện, vòng lặp, hàm từ trang trắng',
    'Viết đặc tả và ca kiểm thử cho hàm, biết chọn giá trị biên',
    'Dùng list, tuple, dict, set đúng chỗ; tự cài đặt tìm kiếm và sắp xếp cơ bản',
    'Viết lớp, lớp con, hàm đệ quy, xử lý ngoại lệ và đọc ghi tệp',
    'Đọc traceback, tự khoanh vùng và sửa lỗi',
    'Dùng AI để hỏi gợi ý và kiểm tra lại câu trả lời của nó',
  ],
  phases: [
    {
      title: 'Chặng 1. Tìm lỗ hổng và xây lại nền',
      goal: 'Biết chính xác mình hổng ở đâu, chạy được code, đọc được lỗi và viết được chương trình có rẽ nhánh, có lặp.',
      sessions: [
        {
          n: 1,
          title: 'Chẩn đoán lỗ hổng, cài đặt và tập đọc lỗi',
          objectives: [
            'Làm bài chẩn đoán 25 phút để biết phần nào vững, phần nào phải học lại',
            'Cài Python, VS Code và chạy file .py bằng cả nút bấm lẫn terminal',
            'Đọc dòng cuối của thông báo lỗi và nói được đó là loại lỗi gì',
          ],
          practice:
            'Làm 10 câu chẩn đoán trên giấy (gán biến, if, for, hàm, list), thầy và trò cùng chữa và khoanh vùng lỗ hổng. Sau đó viết chương trình in hóa đơn, cố ý tạo 4 lỗi khác nhau rồi sửa từng lỗi.',
          homework:
            '1) Viết file hoa_don.py in hóa đơn 3 món, có số lượng, đơn giá, thành tiền và tổng cộng, có chú thích. 2) Tạo 3 lỗi khác nhau trong file, chép lại dòng cuối của mỗi thông báo và ghi một câu cách sửa. 3) Gửi thầy đề cương môn học, lịch thi, hình thức thi (giấy hay máy) và một đề cũ nếu có.',
          docSlugs: ['python-cai-dat-chay-chuong-trinh-dau-tien', 'python-doc-loi-go-loi'],
        },
        {
          n: 2,
          title: 'Biến, kiểu dữ liệu, toán tử và nhập xuất',
          objectives: [
            'Giải thích phép gán và kẻ bảng chạy tay giá trị của biến',
            'Chọn đúng int, float, str và đổi kiểu sau input',
            'Dùng /, //, % đúng việc và in kết quả bằng f-string',
          ],
          practice:
            'Chạy tay 5 đoạn gán biến trên giấy rồi đối chiếu với máy. Viết chương trình nhập số giây, in ra giờ, phút, giây.',
          homework:
            '1) Nhập điểm chuyên cần, giữa kỳ, cuối kỳ với trọng số 10%, 30%, 60%, in điểm tổng kết 1 chữ số thập phân. 2) Nhập một số có 3 chữ số, in tổng các chữ số. 3) Nhập số tiền là bội của 1000, tính số tờ 50, 20, 10 nghìn và phần còn dư. 4) Chạy tay trên giấy: a = 5; b = a; a = a + b; b = a // 3; print(a, b), nộp ảnh bảng chạy tay.',
          docSlugs: ['python-bien-kieu-du-lieu', 'python-toan-tu-nhap-xuat'],
        },
        {
          n: 3,
          title: 'Câu lệnh điều kiện',
          objectives: [
            'Viết if, elif, else đúng thụt lề và đúng thứ tự điều kiện',
            'Phân biệt chuỗi if rời với if – elif',
            'Chọn giá trị biên để thử chương trình',
          ],
          practice:
            'Viết chương trình xếp loại A–F có kiểm tra điểm không hợp lệ, thử với đủ các giá trị biên. Sửa 3 đoạn code sai thứ tự điều kiện.',
          homework:
            '1) Nhập ba số, in số lớn nhất, không dùng max. 2) Nhập ba cạnh, báo không phải tam giác, hoặc in đều, cân, vuông, thường (ba cạnh là số nguyên; vừa vuông vừa cân thì không thể xảy ra). 3) Nhập một năm, cho biết có phải năm nhuận không, thử với 1900, 2000, 2024, 2026. 4) Với bài 2, ghi ra 6 bộ dữ liệu thử và kết quả mong đợi trước khi chạy.',
          docSlugs: ['python-cau-lenh-dieu-kien'],
        },
        {
          n: 4,
          title: 'Vòng lặp for và ba khuôn mẫu',
          objectives: [
            'Dùng range với đầu, cuối, bước mà không bị lệch một lượt',
            'Viết thành thạo ba khuôn: cộng dồn, đếm, tìm lớn nhất',
            'Kẻ bảng chạy tay một vòng lặp',
          ],
          practice:
            'Chạy tay 4 vòng lặp trên giấy. Viết chương trình nhập điểm của n bạn, in trung bình, cao nhất và số bạn dưới 5.',
          homework:
            '1) Nhập n, tính S = 1 + 1/2 + ... + 1/n, in 4 chữ số thập phân. 2) Nhập n, in các ước của n và số lượng ước. 3) Nhập một câu không dấu, đếm số nguyên âm, tính cả chữ hoa. 4) Nhập n, kiểm tra n có phải số nguyên tố không, thử với 1, 2, 9, 91, 97. 5) Kẻ bảng chạy tay bài 2 với n = 6, nộp ảnh.',
          docSlugs: ['python-vong-lap-for'],
        },
      ],
      milestone:
        'Bài kiểm tra ngắn 20 phút trên giấy: 4 câu đọc code và 1 câu viết chương trình có for kết hợp if. Chưa ổn thì buổi 5 dành nửa đầu để vá.',
    },
    {
      title: 'Chặng 2. Lặp, hàm, kiểm thử và giữa kỳ',
      goal: 'Chia được bài toán thành hàm, tự kiểm tra hàm của mình và làm trọn một đề giữa kỳ có bấm giờ.',
      sessions: [
        {
          n: 5,
          title: 'Vòng lặp while và vòng lặp lồng nhau',
          objectives: [
            'Viết while đủ ba phần: khởi tạo, điều kiện, cập nhật',
            'Chuyển qua lại giữa for và while',
            'Chạy tay vòng lặp lồng nhau, dùng break và continue đúng chỗ',
          ],
          practice:
            'Viết trò đoán số có gợi ý lớn hơn, nhỏ hơn và đếm số lần đoán. In bảng cửu chương và tam giác sao bằng vòng lặp lồng.',
          homework:
            '1) Nhập điểm liên tục, nhập -1 để dừng, in số lượng và trung bình, xử lý cả khi nhập -1 ngay từ đầu. 2) Nhập số nguyên dương, in số viết ngược và cho biết có phải số đối xứng không, không dùng chuỗi. 3) Viết lại bằng while: for i in range(20, 0, -3): print(i). 4) In hình chữ nhật rỗng cao h, rộng w bằng dấu *. 5) Tìm ƯCLN của hai số theo Euclid.',
          docSlugs: ['python-vong-lap-while', 'python-vong-lap-for'],
        },
        {
          n: 6,
          title: 'Hàm: tham số, return và phạm vi biến',
          objectives: [
            'Viết hàm có tham số và return, gọi lại nhiều lần',
            'Giải thích vì sao return khác print và None từ đâu ra',
            'Chỉ ra biến nào cục bộ, biến nào ở ngoài',
          ],
          practice:
            'Lấy lại 3 bài đã làm (số nguyên tố, ƯCLN, xếp loại) và đóng thành hàm. Đọc 4 đoạn code về phạm vi biến và đoán kết quả.',
          homework:
            '1) Viết tong_uoc(n) trả về tổng các ước của n nhỏ hơn n. 2) Dùng hàm đó viết la_hoan_hao(n) và in các số hoàn hảo tới 500. 3) Viết tien_taxi(km) với km nguyên dương: km đầu 14000, từ km 2 đến 20 là 12000/km, sau km 20 là 10000/km. 4) Viết dem_nguyen_to(a, b) dùng một hàm phụ la_nguyen_to. Tất cả hàm phải return, không print bên trong.',
          docSlugs: ['python-ham-dac-ta-kiem-thu'],
        },
        {
          n: 7,
          title: 'Đặc tả, kiểm thử, gỡ lỗi và dùng AI đúng cách',
          objectives: [
            'Viết docstring nêu đầu vào, đầu ra, điều kiện',
            'Viết assert cho trường hợp thường, biên và đặc biệt',
            'Tìm lỗi logic bằng print và điểm dừng trong VS Code',
            'Hỏi AI xin gợi ý và kiểm thử lại code nó đưa',
          ],
          practice:
            'Nhận 4 hàm có lỗi ẩn, viết assert làm lộ lỗi rồi sửa. Đọc một hàm do AI viết, tìm trường hợp làm nó sai.',
          homework:
            '1) Viết đặc tả và ít nhất 5 assert cho hàm mat_khau_manh(s): từ 8 ký tự, có chữ hoa, chữ thường, chữ số. Viết assert trước, code sau. 2) Làm bài tập 3, 4, 5 trong tài liệu đọc lỗi và gỡ lỗi. 3) Chọn một bài cũ, hỏi AI bằng mẫu xin gợi ý, nộp lại câu hỏi, câu trả lời và nhận xét của bạn: đúng ở đâu, sai hoặc thừa ở đâu.',
          docSlugs: ['python-ham-dac-ta-kiem-thu', 'python-doc-loi-go-loi', 'python-hoc-voi-ai'],
        },
        {
          n: 8,
          title: 'Ôn tập và thi thử giữa kỳ',
          objectives: [
            'Làm trọn một đề 60 phút có bấm giờ, đúng hình thức thi ở trường',
            'Phân loại lỗi của mình: sai cú pháp, sai chạy tay hay sai thuật toán',
            'Lập danh sách phần cần ôn lại trước chặng 3',
          ],
          practice:
            'Thi thử 60 phút (đọc code, sửa lỗi, viết 2 hàm), chữa ngay 30 phút còn lại và cập nhật bảng lỗ hổng từ buổi 1.',
          homework:
            '1) Viết lại từ trang trắng mọi câu bị sai, không nhìn bài chữa. 2) Làm bài 8 đến bài 15 trong bộ 30 bài tập, viết ra giấy ít nhất 3 bài. 3) Viết một trang tóm tắt cú pháp bằng tay từ biến tới hàm, rồi đối chiếu với cheat-sheet.',
          docSlugs: ['python-30-bai-tap', 'python-cheat-sheet'],
        },
      ],
      milestone: 'Đề thi thử giữa kỳ 60 phút, chấm theo thang điểm rõ ràng, kèm nhận xét từng phần và kế hoạch vá lỗ hổng.',
    },
    {
      title: 'Chặng 3. Cấu trúc dữ liệu, thuật toán và dữ liệu thật',
      goal: 'Lưu, tra, tìm, sắp xếp được dữ liệu nhiều phần tử và giữ dữ liệu lại sau khi tắt chương trình.',
      sessions: [
        {
          n: 9,
          title: 'List và tuple',
          objectives: [
            'Truy cập, cắt lát, thêm, sửa, xóa phần tử mà không vượt chỉ số',
            'Giải thích vì sao hai biến có thể cùng trỏ một list',
            'Chọn tuple cho bộ giá trị cố định và tách gói',
          ],
          practice:
            'Viết chương trình quản lý điểm lớp bằng list: nhập, thống kê, lọc bạn dưới trung bình. Chạy tay 3 đoạn code về bản sao list.',
          homework:
            '1) Viết bo_trung(ds) bỏ phần tử lặp, giữ thứ tự xuất hiện đầu, không dùng set. 2) Viết xoay_phai(ds, k), k có thể lớn hơn độ dài, list rỗng trả về list rỗng. 3) Viết day_tang_dai_nhat(ds) trả về độ dài đoạn liên tiếp tăng dài nhất. 4) Cho list tuple (tên, điểm), in tên tất cả bạn đạt điểm cao nhất. Mỗi hàm có ít nhất 3 assert.',
          docSlugs: ['python-list-tuple'],
        },
        {
          n: 10,
          title: 'Dictionary, set và iterable',
          objectives: [
            'Dùng dict để tra cứu, đếm tần số và gom nhóm',
            'Dùng set để loại trùng và tìm phần chung, phần thiếu',
            'Giải thích iterable là gì, dùng enumerate và zip',
          ],
          practice:
            'Đếm số lần xuất hiện của từng từ trong một đoạn văn. Tìm danh sách bạn chưa nộp bài bằng phép trừ tập hợp.',
          homework:
            '1) Viết la_dao_chu(s, t) kiểm tra hai từ có phải đảo chữ của nhau, không dùng sorted. 2) Cho list tuple (tên, quê), tạo dict quê và danh sách tên. 3) Cho giỏ hàng và bảng giá là hai dict, tính tổng tiền, món không có giá thì báo tên món. 4) Cho ba set đăng ký câu lạc bộ, in tên bạn tham gia ít nhất hai câu lạc bộ theo ABC.',
          docSlugs: ['python-dictionary', 'python-set-iterable'],
        },
        {
          n: 11,
          title: 'Tìm kiếm và sắp xếp',
          objectives: [
            'Tự viết tìm tuyến tính và tìm nhị phân, nêu điều kiện của nhị phân',
            'Chạy tay sắp xếp chọn và nổi bọt, ghi trạng thái sau mỗi lượt',
            'Dùng sorted với key để sắp theo tiêu chí riêng',
          ],
          practice:
            'Chạy tay 2 thuật toán sắp xếp trên giấy với dãy 5 số, rồi cài đặt và in từng lượt để đối chiếu.',
          homework:
            '1) Chạy tay sắp xếp chọn và nổi bọt với dãy [8, 3, 5, 1, 9], ghi dãy sau mỗi lượt, nộp ảnh. 2) Chạy tay tìm nhị phân số 14 và số 6 trong [2, 5, 8, 11, 14, 20], ghi trai, phai, giua mỗi bước. 3) Viết sắp xếp nổi bọt giảm dần, trả về list mới. 4) Viết tron(a, b) trộn hai list đã sắp tăng thành một, không dùng sort. 5) Sắp list tuple (tên, điểm) giảm dần theo điểm, bằng nhau thì theo tên.',
          docSlugs: ['python-tim-kiem-sap-xep'],
        },
        {
          n: 12,
          title: 'Ngoại lệ và đọc ghi tệp',
          objectives: [
            'Bắt đúng loại ngoại lệ và nêu thứ tự chạy của try, except, else, finally',
            'Đọc tệp từng dòng, tách cột và ghi kết quả ra tệp mới',
            'Bỏ qua dòng hỏng và xử lý khi tệp chưa tồn tại',
          ],
          practice:
            'Viết hàm nhap_so_nguyen hỏi lại tới khi đúng. Bắt đầu sản phẩm Sổ điểm: đọc lop.csv vào list các dict, ghi danh sách đậu ra dau.csv.',
          homework:
            '1) Viết doc_diem(duong_dan) đọc tệp dạng tên,điểm, bỏ qua dòng hỏng và in số thứ tự dòng đó, tệp không có thì trả về dict rỗng. 2) Viết hàm ghi thống kê (số bạn, trung bình, cao nhất, số bạn đậu) ra thong_ke.txt. 3) Trên giấy: đoán kết quả bài tập 4 trong tài liệu ngoại lệ rồi mới chạy. 4) Ghép vào Sổ điểm: thêm sinh viên mới và lưu lại tệp.',
          docSlugs: ['python-ngoai-le', 'python-doc-ghi-tep'],
        },
      ],
      milestone: 'Sổ điểm phiên bản 1 chạy được: đọc tệp, tìm theo tên, sắp xếp, thống kê, ghi lại tệp và không sập khi nhập sai.',
    },
    {
      title: 'Chặng 4. Lớp, đệ quy, thư viện và cuối kỳ',
      goal: 'Hoàn tất phần khó của đề cương, hoàn thiện sản phẩm và tập làm đề trong thời gian thật.',
      sessions: [
        {
          n: 13,
          title: 'Lớp, phương thức và lớp con',
          objectives: [
            'Viết lớp có __init__, thuộc tính, phương thức và __str__',
            'Giải thích self là ai trong mỗi lời gọi',
            'Viết lớp con dùng super() và ghi đè phương thức',
          ],
          practice:
            'Chuyển Sổ điểm từ list các dict sang lớp SinhVien và LopHoc. Đọc 3 đoạn code kế thừa, đoán phương thức nào được gọi.',
          homework:
            '1) Viết lớp TaiKhoan có nap, rut, __str__, rút quá số dư thì ném ValueError. 2) Viết lớp con TaiKhoanTietKiem có lãi suất và phương thức cong_lai(). 3) Viết lớp PhanSo tự rút gọn, có cong(khac) và __str__. 4) Trên giấy: vẽ sơ đồ lớp cha, lớp con của bài 2, ghi phương thức nào kế thừa, phương thức nào mới. Mỗi lớp có ít nhất 3 assert.',
          docSlugs: ['python-lop-ke-thua'],
        },
        {
          n: 14,
          title: 'Đệ quy',
          objectives: [
            'Nêu trường hợp cơ sở và bước nhỏ hơn trước khi viết code',
            'Vẽ sơ đồ gọi hàm khi đi xuống và khi trả về',
            'So sánh lời giải đệ quy với lời giải vòng lặp',
          ],
          practice:
            'Viết giai thừa, tổng list, đảo chuỗi bằng đệ quy. Dùng F11 trong trình gỡ lỗi để nhìn từng tầng gọi hàm.',
          homework:
            '1) Viết đệ quy tong_chu_so(n), luy_thua(a, n), doi_xung(s). 2) Viết đệ quy nhi_phan(n) trả về chuỗi nhị phân. 3) Vẽ sơ đồ gọi hàm của fib(4), đếm số lời gọi. 4) Viết lại tìm kiếm nhị phân bằng đệ quy, trả về True hoặc False. 5) Chọn một bài, viết thêm bản dùng vòng lặp và ghi hai câu so sánh.',
          docSlugs: ['python-de-quy'],
        },
        {
          n: 15,
          title: 'Thư viện phổ biến, hoàn thiện sản phẩm và ôn tổng hợp',
          objectives: [
            'Dùng math, random, datetime, Counter và cài thư viện bằng pip',
            'Lọc bảng bằng pandas và vẽ một biểu đồ cột bằng Matplotlib',
            'Ôn lại các phần còn yếu theo bảng lỗ hổng cá nhân',
          ],
          practice:
            'Thêm vào Sổ điểm biểu đồ số bạn theo từng mức xếp loại. Nửa sau buổi làm nhanh 8 câu đọc code trộn mọi chủ đề.',
          homework:
            '1) Hoàn thiện Sổ điểm: menu chọn việc, đọc và lưu tệp, tìm kiếm, sắp xếp, biểu đồ, nhập sai không sập, có hướng dẫn chạy trong README ngắn. 2) Dùng NumPy tính trung bình từng môn của bảng điểm 4 bạn x 3 môn. 3) Làm bài 24 đến bài 30 trong bộ bài tập. 4) Ghi 5 câu hỏi bạn còn lăn tăn để đem tới buổi 16.',
          docSlugs: ['python-thu-vien-pho-bien', 'python-30-bai-tap'],
        },
        {
          n: 16,
          title: 'Thi thử cuối kỳ và chữa đề',
          objectives: [
            'Làm phần trọng tâm của đề cuối kỳ dưới áp lực thời gian',
            'Tự chấm theo thang điểm và biết mình mất điểm ở đâu',
            'Có kế hoạch ôn từng ngày cho tới hôm thi',
          ],
          practice:
            'Làm phần A, B và C1, C2 của đề thi thử trong 55 phút, chữa 25 phút, 10 phút cuối trình bày nhanh Sổ điểm và chốt kế hoạch ôn.',
          homework:
            '1) Tự làm C3 và phần D trong 30 phút có bấm giờ, chấm theo thang điểm, nộp kèm ảnh bài làm. 2) Viết lại từ trang trắng các câu bị sai. 3) Một tuần sau làm lại cả đề trong đúng 90 phút, so điểm từng phần giữa hai lần. 4) Mỗi ngày tới hôm thi: 3 câu đọc code và 1 hàm viết tay.',
          docSlugs: ['python-de-thi-thu-cuoi-ky', 'python-cheat-sheet'],
        },
      ],
      milestone: 'Đề thi thử cuối kỳ được chấm theo thang điểm, bảng lỗ hổng cập nhật lần cuối và Sổ điểm bản hoàn chỉnh.',
    },
  ],
  finalProduct:
    'Chương trình Sổ điểm lớp học do bạn tự viết: có lớp SinhVien và LopHoc, đọc ghi tệp CSV, tìm kiếm, sắp xếp, thống kê, biểu đồ và xử lý nhập sai. Kèm bộ đề thi thử đã làm và đã chữa.',
  assessment: [
    'Buổi 1: bài chẩn đoán 10 câu, dùng để điều chỉnh lộ trình, không tính điểm',
    'Mỗi buổi: bài tập về nhà được chấm và nhận xét từng lỗi, bài sai phải viết lại',
    'Cuối chặng 1: kiểm tra ngắn 20 phút trên giấy',
    'Buổi 8: thi thử giữa kỳ 60 phút; buổi 16: thi thử cuối kỳ',
    'Sản phẩm Sổ điểm: chạy đúng, có kiểm thử, và bạn giải thích được từng phần khi được hỏi',
  ],
  pacing: [
    {
      label: 'Chuẩn: 16 buổi, 2 buổi/tuần (8 tuần)',
      detail: 'Hợp nhất với người mất gốc, vì giữa hai buổi có đủ ngày để làm bài và quên rồi nhớ lại. Nên chọn nhịp này nếu còn từ hai tháng tới ngày thi.',
    },
    {
      label: 'Cấp tốc: 16 buổi, 3 buổi/tuần (khoảng 5–6 tuần)',
      detail: 'Đủ nội dung như bản chuẩn. Đổi lại, bạn cần khoảng 6–8 giờ tự làm bài mỗi tuần. Tuần nào không làm được bài về nhà thì nên giãn lịch, học dồn mà không luyện sẽ không đọng lại.',
    },
    {
      label: 'Rút gọn: 12 buổi, khi sát ngày thi',
      detail:
        'Gộp buổi 4 với 5 (for và while), buổi 6 với 7 (hàm và kiểm thử), buổi 14 với 15 (đệ quy và thư viện); buổi 8 bỏ khỏi lịch, đề giữa kỳ tự làm ở nhà. Đánh đổi: ít thời gian luyện trên lớp, Sổ điểm chỉ dừng ở phiên bản 1, NumPy, pandas và Matplotlib chỉ đọc tài liệu. Chỉ nên chọn khi bạn đã nắm được biến và câu lệnh if.',
    },
  ],
  faq: [
    {
      q: 'Mất gốc hoàn toàn thì có theo kịp không?',
      a: 'Lộ trình bắt đầu từ cài đặt và phép gán, nên không cần nền trước. Điều quyết định là bạn có tự làm bài giữa các buổi không. Chỉ ngồi nghe trong buổi học thì chưa đủ. Thầy không hứa điểm số, nhưng sau mỗi chặng bạn biết rõ mình đã làm được gì và còn hổng gì.',
    },
    {
      q: 'Bao lâu thì tự viết được code?',
      a: 'Mỗi người mỗi khác. Mục tiêu của lộ trình: hết chặng 1 bạn tự viết được chương trình ngắn có if và for, hết chặng 2 viết được hàm có kiểm thử. Nếu buổi 4 mà ba khuôn vòng lặp còn chập chững, thầy sẽ dừng lại vá trước khi đi tiếp.',
    },
    {
      q: 'Trường mình dạy thứ tự khác thì sao?',
      a: 'Được. Lộ trình bám đề cương nhập môn Python phổ biến ở đại học và có đổi thứ tự cho dễ hiểu, ví dụ học while ngay sau for, đọc lỗi từ buổi đầu. Bạn gửi đề cương ở buổi 1, thầy đối chiếu và đẩy phần sắp kiểm tra lên trước khi cần.',
    },
    {
      q: 'Thi trên giấy hay trên máy thì ôn có khác không?',
      a: 'Có. Thi giấy thì phải luyện chạy tay và viết code không có gợi ý, nên bài về nhà luôn có phần viết tay. Thi máy thì luyện thêm gỡ lỗi, đọc đề chấm tự động và gõ nhanh. Bạn cho biết hình thức thi từ buổi 1 để thầy chia tỉ lệ.',
    },
    {
      q: 'Còn vài tuần nữa là thi, bắt đầu bây giờ có kịp không?',
      a: 'Tùy lỗ hổng và số giờ bạn dành ra được. Sau buổi chẩn đoán, thầy sẽ nói thẳng nên học bản cấp tốc, bản rút gọn hay chỉ tập trung vài chủ đề chiếm nhiều điểm. Không đủ thời gian cho cả đề cương thì thầy cũng nói rõ phần nào phải bỏ lại.',
    },
    {
      q: 'Thầy có làm bài tập lớn giúp không?',
      a: 'Không. Thầy hướng dẫn chia nhỏ đề, gợi ý và chỉ ra lỗi trong bài của bạn, còn code là bạn viết. Làm hộ thì tới lúc thi hoặc vấn đáp bạn vẫn không trả lời được.',
    },
    {
      q: 'Có được dùng ChatGPT khi học không?',
      a: 'Được, từ buổi 7 và có quy tắc: hỏi gợi ý, không xin lời giải, và phải kiểm thử lại. Bài tập nộp ở trường thì theo quy định của môn học bên đó.',
    },
  ],
};

const PYTHON_CO_BAN: Track = {
  slug: 'python-co-ban',
  title: 'Python cơ bản cho học sinh THPT và người mới bắt đầu',
  shortName: 'Python cơ bản',
  group: 'lap-trinh',
  tagline: 'Từ dòng print đầu tiên tới một chương trình Sổ chi tiêu lưu được dữ liệu',
  description:
    'Lộ trình Python 12 buổi cho học sinh THPT và người mới: biến, điều kiện, vòng lặp, list, hàm, dict, tệp và tự làm một chương trình Sổ chi tiêu cá nhân.',
  forWhom:
    'Học sinh THPT, sinh viên trái ngành hoặc người đi làm chưa từng lập trình, muốn học chắc phần nền và có một sản phẩm nhỏ của riêng mình. Học online qua Google Meet.',
  prerequisites: 'Biết dùng máy tính: tạo thư mục, lưu tệp, cài phần mềm. Toán ở mức lớp 9. Mỗi tuần dành được 2–4 giờ làm bài.',
  status: 'on-demand',
  sessionMinutes: 90,
  totalSessions: 12,
  tools: ['Python 3.12 trở lên', 'Visual Studio Code', 'Google Meet (chia sẻ màn hình)'],
  outcomes: [
    'Tự cài đặt, viết, chạy và sửa một chương trình Python',
    'Dùng điều kiện và vòng lặp để giải các bài toán nhỏ hằng ngày',
    'Chia chương trình thành các hàm dễ đọc, có kiểm tra bằng assert',
    'Lưu dữ liệu bằng list, dict và ghi ra tệp để lần sau mở lại',
    'Đọc được thông báo lỗi và tự sửa phần lớn lỗi thường gặp',
  ],
  phases: [
    {
      title: 'Chặng 1. Nói chuyện với máy tính',
      goal: 'Viết được chương trình hỏi, tính, rẽ nhánh và trả lời.',
      sessions: [
        {
          n: 1,
          title: 'Cài đặt và chương trình đầu tiên',
          objectives: ['Cài Python, VS Code và chạy file .py', 'Dùng print với chữ và số, biết khi nào cần dấu nháy', 'Sửa được lỗi thiếu nháy, sai chữ hoa'],
          practice: 'Viết chương trình in thẻ giới thiệu bản thân và một hóa đơn trà sữa có dòng tổng cộng.',
          homework:
            '1) Viết the_hoc_sinh.py in khung thẻ học sinh bằng dấu * và -, có tên, lớp, sở thích. 2) In số giờ và số phút của một năm 365 ngày, để Python tính. 3) Cố ý xóa một dấu nháy, chép lại thông báo lỗi và ghi một câu giải thích.',
          docSlugs: ['python-cai-dat-chay-chuong-trinh-dau-tien'],
        },
        {
          n: 2,
          title: 'Biến và kiểu dữ liệu',
          objectives: ['Đặt tên biến rõ nghĩa và cập nhật giá trị', 'Phân biệt số nguyên, số thực, chuỗi, đúng/sai', 'Kẻ bảng theo dõi biến qua từng dòng'],
          practice: 'Viết lại hóa đơn buổi 1 bằng biến, đổi giá một chỗ mà cả hóa đơn đổi theo.',
          homework:
            '1) Dùng biến tính điểm trung bình 3 môn có hệ số 2, 2, 1, làm tròn 1 chữ số. 2) Viết code đổi giá trị hai biến cho nhau bằng biến thứ ba. 3) Không chạy máy, cho biết kiểu của: 12, "12", 12.0, "True", False. 4) Kẻ bảng theo dõi: x = 4; y = x * 2; x = y - 3; print(x, y).',
          docSlugs: ['python-bien-kieu-du-lieu'],
        },
        {
          n: 3,
          title: 'Phép tính, input và f-string',
          objectives: ['Nhập số từ bàn phím và đổi kiểu đúng', 'Dùng chia nguyên và chia dư', 'In kết quả gọn gàng bằng f-string'],
          practice: 'Viết chương trình chia tiền ăn nhóm: nhập tổng tiền, số người, phần trăm giảm giá, in số tiền mỗi người.',
          homework:
            '1) Nhập số phút xem phim, in ra dạng giờ và phút. 2) Nhập bán kính, in chu vi và diện tích hình tròn, 2 chữ số thập phân. 3) Nhập chiều cao (mét) và cân nặng (kg), in chỉ số BMI = cân nặng / (chiều cao x chiều cao), 1 chữ số thập phân.',
          docSlugs: ['python-toan-tu-nhap-xuat'],
        },
        {
          n: 4,
          title: 'Rẽ nhánh với if, elif, else',
          objectives: ['Viết điều kiện với so sánh, and, or', 'Sắp thứ tự các nhánh đúng', 'Thử chương trình bằng giá trị biên'],
          practice: 'Làm máy tính bỏ túi: nhập hai số và phép tính, in kết quả, báo khi chia cho 0.',
          homework:
            '1) Nhập điểm, in xếp loại Giỏi (từ 8), Khá (từ 6.5), Trung bình (từ 5), Yếu, báo nếu điểm ngoài 0–10. 2) Tính vé xem phim: dưới 6 tuổi miễn phí, học sinh 45000, còn lại 75000. 3) Viết trò oẹt tù tì: hai người nhập kéo, búa, bao, in ai thắng hoặc hòa. 4) Với bài 1, liệt kê 6 giá trị bạn đã thử.',
          docSlugs: ['python-cau-lenh-dieu-kien'],
        },
      ],
      milestone: 'Mini-quiz 5 câu hỏi có tính điểm, viết chỉ bằng input và if, tự chọn chủ đề.',
    },
    {
      title: 'Chặng 2. Lặp lại và lưu nhiều dữ liệu',
      goal: 'Xử lý được nhiều dữ liệu mà không phải gõ lại code.',
      sessions: [
        {
          n: 5,
          title: 'Vòng lặp for',
          objectives: ['Dùng range không bị lệch một lượt', 'Viết khuôn cộng dồn, đếm, tìm lớn nhất', 'Vẽ hình bằng vòng lặp'],
          practice: 'In bảng cửu chương tự chọn, tính tổng tiền tiết kiệm nếu mỗi ngày bỏ ống nhiều hơn hôm trước 1000 đồng.',
          homework:
            '1) Tính tổng các số lẻ từ 1 đến 99. 2) Nhập 5 điểm, in điểm cao nhất và số điểm từ 8 trở lên. 3) Nhập h, in tam giác cân bằng dấu * cao h dòng. 4) Nhập một từ, in từ đó viết ngược bằng vòng lặp, không dùng [::-1].',
          docSlugs: ['python-vong-lap-for'],
        },
        {
          n: 6,
          title: 'Vòng lặp while và trò đoán số',
          objectives: ['Viết while có điều kiện dừng rõ ràng', 'Hỏi lại tới khi nhập đúng', 'Thoát vòng lặp bằng break'],
          practice: 'Làm trò đoán số từ 1 đến 100 với random, có gợi ý và đếm số lần đoán.',
          homework:
            '1) Thêm vào trò đoán số: giới hạn 7 lần và câu hỏi chơi lại (c/k). 2) Gửi tiết kiệm 5 triệu, lãi 6% một năm, lãi nhập gốc: bao nhiêu năm thì có từ 8 triệu? 3) Nhập mật khẩu tới khi đúng, sai 3 lần thì dừng.',
          docSlugs: ['python-vong-lap-while'],
        },
        {
          n: 7,
          title: 'List: danh sách nhiều phần tử',
          objectives: ['Tạo, truy cập, thêm, xóa phần tử', 'Duyệt list và lọc theo điều kiện', 'Hiểu lỗi vượt chỉ số'],
          practice: 'Viết danh sách việc cần làm có menu: xem, thêm, xóa theo số thứ tự, thoát.',
          homework:
            '1) Nhập các số trên một dòng, in tổng, lớn nhất, nhỏ nhất. 2) Từ list điểm, tạo list mới gồm các điểm từ 5 trở lên. 3) Tạo list 10 tên, dùng random chọn ngẫu nhiên 2 bạn trực nhật không trùng nhau. 4) Thêm vào danh sách việc: báo khi số thứ tự không tồn tại.',
          docSlugs: ['python-list-tuple'],
        },
        {
          n: 8,
          title: 'Hàm: chia nhỏ chương trình',
          objectives: ['Viết hàm có tham số và return', 'Phân biệt return với print', 'Kiểm tra hàm bằng assert'],
          practice: 'Tách chương trình việc cần làm thành các hàm riêng: hiện menu, thêm, xóa, in danh sách.',
          homework:
            '1) Viết la_nguyen_to(n) và in các số nguyên tố dưới 50. 2) Viết xep_loai(diem) trả về chuỗi, kèm 5 assert ở các giá trị biên. 3) Viết dem_nguyen_am(s) trả về số nguyên âm a, e, i, o, u, tính cả chữ hoa. Không print bên trong hàm.',
          docSlugs: ['python-ham-dac-ta-kiem-thu'],
        },
      ],
      milestone: 'Chương trình Việc cần làm có menu, chia thành hàm, không sập khi chọn số thứ tự không tồn tại.',
    },
    {
      title: 'Chặng 3. Làm sản phẩm Sổ chi tiêu',
      goal: 'Ghép mọi thứ đã học thành một chương trình dùng được mỗi ngày.',
      sessions: [
        {
          n: 9,
          title: 'Dictionary: tra cứu và cộng theo loại',
          objectives: ['Lưu dữ liệu theo khóa và giá trị', 'Dùng khuôn đếm và cộng theo nhóm', 'Lưu mỗi khoản chi bằng một dict'],
          practice: 'Khởi động Sổ chi tiêu: mỗi khoản gồm ngày, loại, số tiền; tính tổng theo từng loại.',
          homework:
            '1) Nhập một câu, đếm số lần mỗi từ xuất hiện, không phân biệt hoa thường. 2) Tạo từ điển Anh – Việt 10 từ, cho nhập từ để tra, không có thì hỏi nghĩa và thêm vào. 3) Sổ chi tiêu: viết hàm loai_nhieu_nhat(ds) trả về loại tốn tiền nhất, danh sách rỗng trả về None.',
          docSlugs: ['python-dictionary'],
        },
        {
          n: 10,
          title: 'Đọc lỗi, bắt lỗi và hỏi AI đúng cách',
          objectives: ['Đọc traceback từ dưới lên và tìm đúng dòng', 'Dùng try – except để nhập số an toàn', 'Hỏi AI xin gợi ý và kiểm tra lại câu trả lời'],
          practice: 'Sửa 5 đoạn code hỏng do thầy chuẩn bị. Thêm hàm nhập số tiền an toàn vào Sổ chi tiêu.',
          homework:
            '1) Viết nhap_so_nguyen(loi_nhac, nho_nhat, lon_nhat), hỏi lại khi nhập chữ hoặc ngoài khoảng. 2) Làm bài tập 1 đến 4 trong tài liệu đọc lỗi và gỡ lỗi. 3) Hỏi AI một câu theo mẫu xin gợi ý, nộp câu hỏi, câu trả lời và điều bạn kiểm chứng được.',
          docSlugs: ['python-doc-loi-go-loi', 'python-ngoai-le', 'python-hoc-voi-ai'],
        },
        {
          n: 11,
          title: 'Lưu dữ liệu vào tệp',
          objectives: ['Ghi và đọc tệp với tiếng Việt không vỡ chữ', 'Tách cột từ mỗi dòng dữ liệu', 'Xử lý lần chạy đầu khi tệp chưa có'],
          practice: 'Cho Sổ chi tiêu lưu vào chi_tieu.csv khi thoát và đọc lại khi mở.',
          homework:
            '1) Hoàn thiện Sổ chi tiêu: menu xem, thêm, xóa, tổng theo loại, thoát và lưu. 2) Thêm chức năng xem các khoản chi trên một mức tiền nhập vào. 3) Nhập 10 khoản chi thật trong tuần (bỏ thông tin riêng tư), ghi lại mọi chỗ khó dùng. 4) Nhờ một người khác dùng thử 5 phút, ghi lỗi họ gặp.',
          docSlugs: ['python-doc-ghi-tep'],
        },
        {
          n: 12,
          title: 'Hoàn thiện và trình bày sản phẩm',
          objectives: ['Sửa lỗi theo góp ý của người dùng thử', 'Dùng thêm một thư viện để vẽ biểu đồ hoặc xử lý ngày', 'Trình bày code của mình và trả lời câu hỏi'],
          practice: 'Sửa các lỗi đã ghi, thêm ngày tự động bằng datetime, rồi trình bày 5 phút: sản phẩm làm gì, phần khó nhất, sẽ thêm gì.',
          homework:
            '1) Viết README nửa trang: chương trình làm gì, cách chạy, các chức năng. 2) Quay màn hình 1–2 phút dùng thử sản phẩm. 3) Chọn làm 5 bài trong bộ 30 bài tập ở phần bạn thấy yếu nhất. 4) Viết 3 ý bạn muốn làm tiếp với Python.',
          docSlugs: ['python-thu-vien-pho-bien', 'python-30-bai-tap', 'python-cheat-sheet'],
        },
      ],
      milestone: 'Sổ chi tiêu chạy được từ đầu tới cuối, có người khác dùng thử, và bạn giải thích được từng hàm.',
    },
  ],
  finalProduct:
    'Chương trình Sổ chi tiêu cá nhân chạy trong terminal: thêm, xóa, xem, tính tổng theo loại, lưu vào tệp CSV và không sập khi nhập sai. Bạn được đổi đề tài nếu có ý tưởng cùng độ khó.',
  assessment: [
    'Bài tập về nhà sau mỗi buổi, có nhận xét cụ thể từng lỗi',
    'Cuối chặng 1: Mini-quiz; cuối chặng 2: Việc cần làm',
    'Buổi 12: trình bày Sổ chi tiêu và trả lời câu hỏi về code của mình',
  ],
  pacing: [
    { label: 'Chuẩn: 12 buổi, 2 buổi/tuần (6 tuần)', detail: 'Đủ thời gian làm bài giữa hai buổi, hợp với học sinh đang học chính khóa.' },
    { label: 'Nhẹ: 12 buổi, 1 buổi/tuần (12 tuần)', detail: 'Hợp với người đi làm hoặc năm cuối cấp. Nên tự ôn 15 phút giữa tuần, nếu không sẽ quên nhiều.' },
  ],
  faq: [
    {
      q: 'Chưa biết gì về lập trình có học được không?',
      a: 'Được. Buổi 1 bắt đầu từ việc cài phần mềm. Bạn chỉ cần dùng máy tính ở mức lưu tệp, tạo thư mục.',
    },
    {
      q: 'Học kém Toán thì có học được Python không?',
      a: 'Phần này chỉ cần cộng, trừ, nhân, chia, phần trăm và đọc kỹ đề. Cái khó nằm ở chỗ chia việc thành các bước rõ ràng, và phần đó luyện được.',
    },
    {
      q: 'Học xong đi thi học sinh giỏi Tin được chưa?',
      a: 'Chưa. Đây là phần nền. Thi học sinh giỏi cần học thêm thuật toán và luyện đề nhiều, có lộ trình riêng cho việc đó.',
    },
    {
      q: 'Khác gì với lộ trình Python đại học?',
      a: 'Bản này đi chậm hơn, làm sản phẩm nhiều hơn, chưa có lớp, đệ quy và tự cài đặt thuật toán sắp xếp. Bạn đang học môn nhập môn ở đại học và cần ôn thi thì chọn lộ trình Python đại học.',
    },
    {
      q: 'Máy yếu hoặc chỉ có điện thoại thì sao?',
      a: 'Máy tính văn phòng bình thường là đủ, Python khá nhẹ. Chỉ có điện thoại thì không nên học, vì gõ code và chia sẻ màn hình rất bất tiện.',
    },
  ],
};

export const PYTHON_TRACKS: Track[] = [PYTHON_DAI_HOC, PYTHON_CO_BAN];
