# Một trợ lý nhiều quy trình, hay cả đội trợ lý?

- **Nguồn:** https://nhatanh.ai/skills-not-agents (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên
  - THCS: Thay vì nhờ 5 bạn, mỗi bạn chỉ biết một việc, em có thể nhờ một bạn có cuốn sổ ghi cách làm 5 việc.
- **Thời lượng:** 35 phút

> **Độ tuổi:** Claude chỉ dành cho người từ 18 tuổi ([điều khoản Anthropic](https://www.anthropic.com/legal/consumer-terms)). Với học sinh, thầy cô thao tác mẫu, hoặc dùng công cụ hợp tuổi khi phụ huynh đồng ý: [ChatGPT](https://openai.com/policies/row-terms-of-use/) từ 13 tuổi và dưới 18 cần phụ huynh cho phép; [Gemini](https://support.google.com/gemini/answer/13278668) từ 13 tuổi hoặc theo quy định từng nước.

## 1. Mục tiêu học
- Giải thích agent (người làm) khác skill (quy trình) thế nào.
- Nêu 3 lý do nhiều agent chưa chắc tốt hơn, và khi nào thì vẫn nên dùng.
- Viết được một quy trình có tên, mô tả "khi nào dùng" và các bước.

## 2. Dàn ý bài viết lại
1. **Lời khuyên nghe ngược đời.** Hai kỹ sư Anthropic, Barry Zhang và Mahesh Murag, khuyên bớt xây agent, chuyển sang xây skill. Tiêu đề bài gốc nói "ngừng", nhưng Anthropic vẫn làm và bán agent.
2. **So với căn bếp.** Agent là người nấu, skill là công thức. Thêm món mới thì thêm công thức, chưa cần thuê thêm đầu bếp.
3. **Ba cái giá của đội đông.** Tin rơi rớt khi chuyền tay; đổi một quy định phải sửa nhiều nơi; tốn hơn. Anthropic (6/2025) báo cáo một agent dùng khoảng 4 lần token so với trò chuyện thường, hệ nhiều agent khoảng 15 lần. Bài mới hơn (1/2026) so thẳng hai kiểu: cùng một việc, nhiều agent thường tốn gấp 3 đến 10 lần token so với một agent.
4. **Mặt còn lại.** Cũng báo cáo đó cho biết nhóm nhiều agent vượt một agent 90,2% ở bài thử nghiên cứu nội bộ. Số này đo năm 2025, so Opus 4 dẫn đầu nhóm Sonnet 4 với một Opus 4, nên không áp cho model mới hay việc khác. Nhiều agent hợp khi việc chia được thành phần chạy song song.
5. **Nhiều quy trình có nặng không.** AI đọc tên và mô tả trước, khoảng 100 token mỗi skill, rồi mới mở phần chi tiết. Giống nhìn gáy sách trước khi rút sách. Công cụ không hỗ trợ skill thì mình tự dán quy trình vào.
6. **Ba cách có quy trình.** Tự viết khi đã rõ các bước; làm thử cùng AI rồi ghi lại; lấy bản có sẵn rồi sửa. Bản lấy trên mạng phải đọc kỹ trước khi dùng.

## 3. Tư duy phản biện
- **Người khuyên có lợi ích gì không?** Anthropic bán công cụ dùng skill, nên cần xem thêm nguồn khác.
- **"Nhanh hơn khoảng 2 lần" là của ai?** Một khách hàng, theo bài gốc. Không phải mức trung bình.
- **Quy trình tải về có an toàn không?** Nó có thể yêu cầu gửi dữ liệu ra ngoài.
- **Tình huống AI sai (giả định):** hai quy trình cùng mô tả "giúp học tập", AI mở nhầm bản tóm tắt khi em cần thẻ ôn. Cách phát hiện: hỏi AI đã dùng quy trình nào và vì sao.

## 4. Thực hành
Bài tập: viết một quy trình cho việc em làm mỗi tuần, ví dụ thẻ ôn từ vựng. Dùng được với mọi chatbot: lưu thành một file chữ.

Prompt mẫu:
"Giúp mình viết quy trình cho việc [làm thẻ ôn từ vựng]. Gồm: tên ngắn; mô tả gồm việc nó làm và khi nào dùng; tối đa 5 bước; cách tự kiểm ở cuối. Hỏi mình từng câu về phần còn thiếu, đừng tự thêm bước."

Bước kiểm chứng: (1) nhờ một bạn làm theo quy trình mà không hỏi thêm; (2) chỗ nào bạn phải hỏi thì viết lại.

## 5. Checklist kiểm chứng AI
- [ ] Mô tả có nói rõ khi nào dùng không?
- [ ] Hai quy trình có mô tả trùng nhau không?
- [ ] Quy trình tải về có bước gửi dữ liệu hay chạy lệnh lạ không?
- [ ] Con số được dẫn là của ai, đo ở đâu?

## 6. Ghi chú bản quyền
- Viết lại bằng lời riêng, không chép prompt hay file skill mẫu của tác giả.
- Đã đối chiếu 26/12/2026 qua kết quả tìm kiếm: 4 lần, 15 lần và 90,2% ([Anthropic, 13/6/2025](https://www.anthropic.com/engineering/multi-agent-research-system)); trường hợp nên dùng nhiều agent ([Claude blog](https://claude.com/blog/building-multi-agent-systems-when-and-how-to-use-them)).
- Đã mở trang gốc 31/12/2026: [khoảng 100 token mỗi skill](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview); ["nhanh hơn khoảng 2 lần"](https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop) là kết quả của một khách hàng; gấp 3 đến 10 lần token (Claude blog ở trên).
- Chưa xác nhận được nên không dùng trong bài: 1,6 triệu lượt xem.
- Bài gốc ghi kiểm tra cuối 20/12/2026.
