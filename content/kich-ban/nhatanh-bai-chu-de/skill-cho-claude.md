# Skill và công cụ cho Claude: đọc trước, cài sau

- **Nguồn:** https://nhatanh.ai/skill-cho-claude (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên (bản chính); THCS (bản đơn giản, 3–4 dòng)
- **Thời lượng:** khoảng 60 phút

> **Bản THCS (đơn giản):**
> - Skill là bộ hướng dẫn dạy Claude làm một việc; công cụ là chương trình chạy trên máy.
> - Đừng cài thứ gì từ mạng khi chưa hiểu nó làm gì và có gửi dữ liệu đi đâu không.
> - Nhờ Claude đọc và tóm tắt trước, rồi mới quyết định cài.

## 1. Mục tiêu học

- Phân biệt skill, connector và công cụ.
- Biết cách kiểm tra một skill trước khi cài.
- Nhận ra những việc AI không nên làm thay con người (đánh giá giả, thu thập dữ liệu cá nhân).

## 2. Dàn ý bài viết lại

1. **Ba loại thứ.** Skill là bộ hướng dẫn, connector nối Claude với một dịch vụ bên ngoài, công cụ là chương trình chạy trên máy. Có thứ dùng được ngay trong app Claude, có thứ cần Claude Code.
2. **Cài an toàn.** Trước khi cài, nhờ Claude đọc README và file SKILL.md, rồi cho biết nó làm gì, cần cài thêm gì, và có gửi dữ liệu ra ngoài không. Tác giả khuyên tập thói quen này với mọi skill tìm thấy trên mạng.
3. **Làm trang giới thiệu và quảng cáo.** Ví dụ: một kịch bản quảng cáo 30 giây với 4 cảnh quay, theo báo giá của nền tảng fal ngày 1/11/2026, khoảng 1,95 USD với model Wan 3.0 và 4,65 USD với Kling v3 Pro. *Số liệu:* cần kiểm chứng ở bảng giá hiện hành.
4. **Lấy dữ liệu công khai.** Ví dụ: danh sách phòng khám trên Google Maps kèm đánh giá. Gói Free của Apify có 5 USD mỗi tháng. Tác giả khuyên đặt trần chi phí mỗi lần chạy, ví dụ không quá 1 USD.
5. **Tìm ý kiến cộng đồng.** Skill last30days tổng hợp ý kiến trong 30 ngày gần nhất trên nhiều nền tảng, kèm link nguồn. Bài nói rõ skill này không đọc được Facebook và Zalo.

## 3. Tư duy phản biện

- **Số sao trên GitHub có chứng minh là an toàn?** Không. Số sao cho biết mức độ quan tâm, không cho biết mã có an toàn hay không.
- **Dữ liệu này có được phép thu thập và dùng không?** Tên người viết đánh giá là dữ liệu cá nhân. Bài nhắc việc gọi điện, nhắn tin quảng cáo khi chưa được đồng ý có thể vi phạm quy định, và cần kiểm chứng văn bản pháp luật hiện hành.
- **Ý kiến cộng đồng có đúng không?** Skill cho biết người ta nói gì, không cho biết điều đó đúng hay không. Hãy bấm vào link nguồn để kiểm tra con số quan trọng.
- **Tình huống AI thiên lệch:** Bản tóm tắt ý kiến cộng đồng chủ yếu dựa trên nguồn quốc tế, nên có thể không phản ánh người Việt đang nói gì. *Cách phát hiện:* hỏi AI nguồn nào được dùng và nguồn nào bị thiếu, rồi tự tìm thêm ở các nền tảng người Việt dùng.

## 4. Thực hành

**Bài tập:** Chọn một công cụ bạn tò mò (ví dụ find-skills hoặc grill-me). Chưa cài. Nhờ AI đọc và tóm tắt, rồi tự quyết định có cài hay không.

**Prompt mẫu:**

> Tôi đang cân nhắc cài công cụ [tên] theo hướng dẫn ở [link GitHub]. Hãy đọc README và file SKILL.md, rồi trả lời bằng tiếng Việt: (1) nó làm gì; (2) cần cài thêm những gì; (3) có gửi dữ liệu ra ngoài không, gửi gì; (4) cách tắt phần đó. Chưa cài, chỉ tóm tắt.

**Bước kiểm chứng:**
1. Tự mở README gốc, so 2 điểm: việc công cụ làm và dữ liệu gửi đi.
2. Nếu tóm tắt nhắc tới thứ không có trong trang gốc, coi như AI sai và đừng cài.
3. Chỉ cài sau khi bạn hiểu và đồng ý.

## 5. Checklist kiểm chứng AI

- Đã đọc trang gốc, không chỉ đọc bản tóm tắt của AI chưa?
- Đã biết công cụ có gửi dữ liệu ra ngoài không chưa?
- Dữ liệu thu thập có thông tin cá nhân không? Nếu có, đã bỏ chưa?
- Giá và giới hạn miễn phí đã kiểm tra trong ngày dùng chưa?

## 6. Ghi chú bản quyền

- Nội dung là diễn giải từ bài "7 skill và công cụ cho Claude dành cho người đi làm" của Nhật Anh AI. Không chép nguyên văn, không sao chép các lời nhắc dài của tác giả.
- Các công cụ có giấy phép riêng (ví dụ MIT, Apache-2.0). Khi dạy, ghi nguồn và kiểm tra giấy phép từng công cụ.
- Số liệu cần đối chiếu: giá theo lần chạy, số sao, giới hạn gói miễn phí, và quy định pháp luật được nhắc đến.
- **Cảnh báo lỗi thời:** các công cụ và giá có thể đổi sau ngày kiểm tra trong bài (cuối tháng 10 đến đầu tháng 11/2026). Kiểm tra lại trước khi dạy.
