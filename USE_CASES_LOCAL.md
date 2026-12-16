# Kiểm thử TA Tech Academy trên máy local

Mở [Điều hành lớp học](http://127.0.0.1:3010/admin) bằng phiên quản trị hiện tại. Dùng một cửa sổ riêng tư cho học sinh để giữ phiên giáo viên. Bộ dữ liệu tự động chạy riêng; để thử giao diện, tạo một lớp có tên dễ nhận ra như **TEST – HSG cuối tuần**.

## Kịch bản chính: từ giữ chỗ đến buổi học đầu tiên

| Bước | Người thực hiện và thao tác | Kết quả cần thấy |
|---|---|---|
| 1 | Quản trị vào **Lớp học → Mở lớp mới**. Chọn chương trình HSG, đặt tên lớp thử, điền giáo viên, buổi sáng thứ Bảy trong tương lai, địa điểm, học phí thử 120.000 đồng, sức chứa 1. Bật mở đăng ký. | [Lớp đang mở](http://127.0.0.1:3010/lop-dang-mo) và [trang luyện thi](http://127.0.0.1:3010/luyen-thi) cùng hiện đúng ca và một chỗ. Giờ trên giao diện là giờ Việt Nam. |
| 2 | Phụ huynh chọn **Giữ chỗ lớp này**, nhập tên liên hệ và số điện thoại thử. | Có xác nhận giữ chỗ. Trong **Xếp lớp**, hồ sơ thuộc đúng lớp và có trạng thái **Đang giữ chỗ**. |
| 3 | Một gia đình khác mở cùng lớp và chọn **Vào danh sách chờ**. | Form ghi nhận đang chờ; số chỗ không âm. Nếu hai gia đình đang mở form lúc lớp còn một chỗ, người đến sau phải chủ động đồng ý vào danh sách chờ. |
| 4 | Quản trị mở hồ sơ đầu tiên, chọn **Xác nhận xếp lớp**, điền tên học sinh và email thử riêng như `hocsinh01@example.test`. | Hồ sơ chuyển sang **Đã xếp lớp**. Tài khoản mới hiện email và mật khẩu để giáo viên bàn giao. Sao chép trước khi đóng thông báo. Nếu dùng tài khoản học sinh đã có, em đăng nhập bằng mật khẩu hiện tại. |
| 5 | Giáo viên vào **Buổi học và bài nộp**, chọn lớp, giao một bài theo chuyên đề. Mở tên học sinh, đánh dấu tham dự và ghi nhận xét buổi đầu. | Trang điều hành tăng số đã tham dự. [Cổng học viên](http://127.0.0.1:3010/lms) hiển thị đúng lớp, buổi học, bài tập và nhận xét cho tài khoản vừa ghi danh. |
| 6 | Học sinh nhập lời giải, bấm **Nộp bài**. Giáo viên mở bài trong lớp, nhập nhận xét, bấm **Gửi nhận xét**. Học sinh tải lại trang. | Bài đã nộp được tính vào tiến độ. Nhận xét và nội dung bài còn sau khi đăng xuất rồi đăng nhập lại. Khi học sinh sửa lời giải, giáo viên chữa phiên bản mới. |

**Biến thể danh sách chờ:** Tạo một ca khác có một chỗ. Giữ chỗ cho A, cho B vào danh sách chờ. Nhả chỗ của A rồi xếp B. B được ghi danh; A vẫn còn hồ sơ tư vấn. Giáo viên chủ động chọn người trong danh sách chờ.

## Các use case độc lập

| Ca | Thao tác | Kết quả cần thấy |
|---|---|---|
| Đổi lịch hoặc đóng lớp | Trong **Lớp học**, sửa buổi đầu hoặc học phí. Mở lại trang công khai, chatbot và LMS. Sau đó tắt công bố. | Dữ liệu mới hiện khi tải lại; danh sách lớp đang mở và LMS cũng tự làm mới khi quay lại cửa sổ hoặc sau khoảng 20 giây. Sau khi đóng, lớp biến mất khỏi tuyển sinh; người đã ghi danh vẫn xem được lớp. |
| Chatbot và nhu cầu chưa có ca | Tạo ca HSG thứ Bảy. Trong [trợ lý lớp học](http://127.0.0.1:3010/ai-center) hỏi “Lớp HSG cuối tuần còn chỗ không?”, tiếp tục “Thế học phí bao nhiêu?”. Đóng các ca HSG cuối tuần rồi hỏi lại. | Bot tra đúng lịch và giá. Khi hết chỗ có thể đăng ký chờ. Khi chưa có ca công bố, **Báo tôi khi có lớp** tạo hồ sơ có ghi nhu cầu cuối tuần trong CRM. Giáo viên liên hệ từ hồ sơ. |
| Hướng nghiệp | Vào [Hướng nghiệp](http://127.0.0.1:3010/huong-nghiep), chọn THCS, **Tìm quy luật trong số liệu**, thử **Tháng 7**, sau đó dùng **Trao đổi với giáo viên** trong thẻ kết quả và gửi form. | Học sinh thấy giải thích tháng 7 có 180 mm. CRM nhận được cấp học, hướng ngành, hoạt động và đáp án cùng số liên hệ. |
| Bài mẫu công khai | Trong [Luyện thi](http://127.0.0.1:3010/luyen-thi), lần lượt nhập 9 và 7 cho bài tìm đường đi ngắn nhất. | Có phản hồi và lời giải cho từng lần thử ngay khi chưa đăng nhập. |
| Tiến độ giáo trình | Tạo thêm lớp thuộc chương trình IC3, ghi danh một học sinh, đăng nhập tài khoản đó và đánh dấu hoàn thành một bài trong học phần. | Tải lại vẫn thấy số bài hoàn thành. Học sinh có thể đánh dấu chưa học nếu muốn ôn lại. |
| Chứng nhận và dự án | Xem LMS trước khi cấp chứng nhận. Giáo viên tải một PDF thật dưới 1 MB cho đúng học sinh. Đăng nhập lại và tải chứng nhận. Mở trang sản phẩm học viên. | Chỉ học sinh được cấp mới thấy và tải được tệp. Dự án có liên kết demo thì mở liên kết đã khai báo; dự án thiếu liên kết không hiện nút demo. |
| Phân quyền giáo viên | Admin cấp một tài khoản giáo viên, điền email đó vào **Email tài khoản giáo viên phụ trách** khi tạo hoặc sửa lớp. Đăng nhập bằng tài khoản giáo viên. | Giáo viên thấy lớp được phân công hoặc tự mở cùng hồ sơ/bài nộp của các lớp đó. Quản trị viên xem được toàn bộ. |
| Phân quyền học sinh | Dùng tài khoản học sinh chưa ghi danh và một tài khoản thuộc lớp khác. | Cổng học viên chỉ hiển thị lớp được ghi danh. API kiểm tra quyền khi nộp bài, đánh dấu tiến độ và tải PDF. |
| Khôi phục sau khởi động lại | Lưu nhận xét, khởi động lại máy chủ cùng thư mục dự án, đăng nhập lại. | Lớp, chỗ giữ, tài khoản mới, bài nộp, nhận xét và PDF đã cấp còn nguyên. |

## Thử AI và cập nhật lịch ngay trên trang chủ

Trên Windows, chạy `./scripts/start-local-ai.ps1` trong PowerShell để khởi động Ollama sau khi khởi động lại máy. Lần đầu script tải mô hình Qwen và gói Ollama portable vào thư mục .local-ai của dự án. Các lần sau dùng lại tệp đã xác minh. Dịch vụ chỉ lắng nghe tại 127.0.0.1:8317.

1. Tại trang chủ hoặc trang luyện thi, bấm **Nhắn tin tư vấn** ở góc phải. Hỏi “Em lớp 8 biết Scratch, muốn luyện thi HSG thì bắt đầu từ đâu?”. Thu gọn và mở lại trên cùng trang để xem tiếp hội thoại. Hỏi “Thế lớp này có ca cuối tuần không?” rồi bấm giữ chỗ hoặc nhận tin mở lớp. Kiểm tra chương trình và ca trên biểu mẫu.
2. Mở trang chủ và trang quản trị trong hai tab. Công bố một ca có ngày bắt đầu trong tương lai. Mục **Lớp đang mở** ở trang chủ nhận thông báo thay đổi và tải ca mới. Thử bộ lọc **Cuối tuần** và giữ chỗ bằng form hai ô.
3. Khi AI không sẵn sàng, website ghi rõ **Tra cứu dự phòng** và tiếp tục cho xem lịch thật. Chỉ tài khoản giáo viên mới công bố được lịch.

Để dùng Groq Free, tạo khóa tại [Groq Console](https://console.groq.com/keys). Thêm `GROQ_API_KEY=khóa_của_bạn` vào tệp `.env` ở gốc dự án rồi khởi động lại máy chủ. Dùng khóa của tổ chức đang ở gói Free. Server gửi câu hỏi và tối đa bốn tin nhắn trước tới `openai/gpt-oss-120b`. Biểu mẫu đăng ký được xử lý riêng. Khi Groq trả lời thành công, tin nhắn mang nhãn **Trợ lý AI · GPT-OSS 120B**. Nếu thiếu khóa, hết hạn mức hoặc Groq không phản hồi, máy chủ thử Qwen và ghi **Trợ lý AI · Qwen** khi thành công.

## Lệnh kiểm thử

Dùng Node.js 24 và các thư viện trong dự án. Từ thư mục gốc, build trước khi chạy bài kiểm thử vì bộ test khởi động server đã build.

Khi thử giao diện quản trị trên máy local, tạo một tài khoản riêng bằng `node dist/server.cjs --create-admin <email> "<tên>"` và nhập mật khẩu từ stdin qua terminal. Bộ kiểm thử tự tạo tài khoản trong thư mục tạm.

```powershell
node node_modules/typescript/bin/tsc --noEmit
node node_modules/vite/bin/vite.js build
node node_modules/esbuild/bin/esbuild server.ts --bundle --platform=node --format=cjs --packages=external --outfile=dist/server.cjs
node --test tests/school-flow.test.mjs
node --import tsx --test tests/local-advisor.test.mjs
```

Bộ kiểm thử khởi động server ở cổng loopback riêng, dùng thư mục tạm và không mang cấu hình Telegram, Gmail hoặc cơ sở dữ liệu thật vào tiến trình test. Nó kiểm tra cả tranh chỗ đồng thời, gửi lại yêu cầu, quyền truy cập, chữa nhầm phiên bản và khởi động lại.

Bản local lưu nghiệp vụ lớp học tại `data/academy.sqlite`. Hồ sơ tuyển sinh cũ được nhập theo mã khi khởi động; lịch hẹn trước đây vẫn xem được trong phần CRM cũ. Danh sách lớp công khai bắt đầu trống cho đến khi giáo viên công bố ca đầu tiên. Các ca giữ chỗ được giải phóng khi giáo viên nhả chỗ. Khi thử qua giao diện, thông báo đăng ký dùng cấu hình thông báo hiện tại của máy chủ nếu đã bật.

