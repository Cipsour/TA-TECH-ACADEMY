import type { AiLesson } from './types';

/** Danh mục bài "Học cùng AI". Thứ tự trong mảng là thứ tự học. Viết lại bằng lời riêng; nguồn chỉ để tham khảo. */
export const AI_LESSONS: readonly AiLesson[] = [
  {
    "id": "ai-la-gi",
    "title": "AI là gì, và không là gì",
    "levels": [
      "THCS"
    ],
    "minutes": 5,
    "summary": "AI trò chuyện không \"biết\" hay \"hiểu\" như người. Nó đoán chữ tiếp theo từ lượng văn bản rất lớn, nên viết trôi chảy mà vẫn có thể sai.",
    "steps": [
      "Kể 3 việc AI làm tốt (tóm tắt, gợi ý ý tưởng, giải thích) và 3 việc dễ sai (số liệu, tên riêng, tin mới).",
      "Hỏi cùng một câu hai lần, so sánh hai câu trả lời.",
      "Hỏi AI về một điều rất gần bạn (tên trường mình) và xem nó biết đến đâu.",
      "Viết 1 câu: khi nào mình tin AI, khi nào mình phải kiểm tra."
    ],
    "prompt": "Mình là học sinh lớp 7. Giải thích AI như ChatGPT khác công cụ tìm kiếm ở chỗ nào, dùng ví dụ về [thư viện trường]. Tối đa 6 dòng, rồi nói rõ AI có thể sai ở chỗ nào.",
    "thinkFirst": "Khi AI nói \"mình hiểu bạn\", nó có thật sự hiểu không?",
    "verify": [
      "Hai lần hỏi cùng một câu, nếu khác nhau thì AI không có \"đáp án cố định\".",
      "Điều AI nói về trường bạn có đúng với thực tế không?"
    ],
    "exercises": [],
    "sourceIds": [
      "unesco-student-competency",
      "moet-3439",
      "commonsense-ai-lessons"
    ]
  },
  {
    "id": "hoi-dung-cach",
    "title": "Hỏi AI sao cho ra câu trả lời dùng được",
    "levels": [
      "THCS",
      "THPT",
      "Sinh viên"
    ],
    "minutes": 5,
    "summary": "Câu hỏi càng rõ bối cảnh, AI càng ít đoán mò. Mẫu 4 phần: bạn là ai, cần gì, giới hạn, dạng kết quả.",
    "steps": [
      "Nói bạn là ai và đang học gì (ví dụ: học sinh lớp 8, đang học Scratch).",
      "Nói việc cần làm bằng một câu, kèm giới hạn (ngắn, dễ hiểu, không quá 5 dòng).",
      "Yêu cầu dạng kết quả: bảng, danh sách, hay từng bước.",
      "Đọc xong, hỏi tiếp \"Chỗ nào bạn không chắc?\" để AI tự chỉ ra phần dễ sai."
    ],
    "prompt": "Mình là [học sinh lớp 8, đang học Scratch]. Mình cần [hiểu vòng lặp \"lặp lại 10 lần\"]. Giải thích bằng ví dụ đời thường, tối đa 5 dòng, rồi cho mình 1 bài tập nhỏ. Cuối cùng cho biết chỗ nào bạn không chắc.",
    "thinkFirst": "Nếu mình hỏi mơ hồ, AI đang trả lời câu hỏi của mình hay câu hỏi AI tự đoán?",
    "verify": [
      "So ví dụ AI đưa ra với sách giáo khoa hoặc bài thầy cô dạy.",
      "Chạy thử bài tập AI cho; nếu không chạy được thì AI sai, không phải bạn."
    ],
    "exercises": [
      {
        "id": "t01-ke-hoach-on-thi",
        "title": "Lập kế hoạch ôn thi: hỏi mơ hồ và hỏi rõ",
        "levels": [
          "THCS"
        ],
        "minutes": 10,
        "kind": "thuc-hanh",
        "task": "Lớp 7A sắp thi cuối kỳ Tin học, còn 14 ngày, mỗi ngày học được 30 phút. Hỏi AI \"ôn Tin học thế nào\" bằng 2 cách: câu mơ hồ và câu theo mẫu 4 phần. So sánh 2 kết quả.",
        "prompt": "Mình là học sinh lớp 7, thi cuối kỳ Tin học sau 14 ngày, mỗi ngày học 30 phút. Lập bảng kế hoạch 14 ngày, mỗi ngày 1 việc cụ thể, tối đa 2 dòng/ngày. Cuối cùng nói chỗ nào bạn không chắc.",
        "verify": "Đếm đủ 14 ngày; mỗi ngày không vượt 30 phút; nội dung nằm trong sách giáo khoa lớp 7.",
        "hints": [
          "Đếm số dòng của bảng AI trả về.",
          "Cộng thời gian của từng ngày."
        ],
        "answer": "Lỗi AI hay gặp: lập kế hoạch 7 hoặc 10 ngày thay vì 14, hoặc nhét chủ đề chưa học. Một prompt tốt có đủ 4 phần: bạn là ai, cần gì, giới hạn, dạng kết quả.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Dùng nguyên câu mơ hồ"
                },
                {
                  "score": 2,
                  "description": "Prompt thiếu phần giới hạn"
                },
                {
                  "score": 3,
                  "description": "Prompt đủ 4 phần, kiểm 1–2 điểm"
                },
                {
                  "score": 4,
                  "description": "Prompt đủ 4 phần và kiểm đủ 3 điểm (14 ngày, 30 phút, đúng sách)"
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "quantrimang-prompt-hoc",
      "openai-help-study-vi"
    ]
  },
  {
    "id": "bao-ve-thong-tin-ca-nhan",
    "title": "Điều không nên gõ vào AI",
    "levels": [
      "THCS",
      "THPT",
      "Sinh viên"
    ],
    "minutes": 4,
    "summary": "Nội dung bạn gõ có thể được lưu lại. Tên đầy đủ, địa chỉ, số điện thoại, ảnh bạn bè, mật khẩu: không nhập.",
    "steps": [
      "Thay tên thật bằng ký hiệu (bạn A, trường X) trước khi hỏi.",
      "Không dán mật khẩu, API key, mã OTP, ảnh giấy tờ.",
      "Kiểm tra mục cài đặt riêng tư của công cụ đang dùng.",
      "Hỏi bố mẹ hoặc thầy cô nếu công cụ yêu cầu độ tuổi hoặc tài khoản."
    ],
    "prompt": "Giúp mình viết lại đoạn sau cho không còn thông tin cá nhân (thay tên, địa chỉ, số điện thoại bằng ký hiệu): [dán đoạn văn].",
    "thinkFirst": "Nếu người lạ đọc được đoạn mình vừa gõ, có sao không?",
    "verify": [
      "Đọc lại tin nhắn trước khi bấm gửi.",
      "Biết công cụ nào yêu cầu từ 13 hoặc 18 tuổi trước khi tạo tài khoản."
    ],
    "exercises": [
      {
        "id": "t04-che-thong-tin",
        "title": "Che thông tin cá nhân trước khi hỏi AI",
        "levels": [
          "THCS"
        ],
        "minutes": 10,
        "kind": "thuc-hanh",
        "task": "Em muốn AI viết thiệp cảm ơn cô chủ nhiệm. Bản nháp định dán: \"Em Nguyễn Văn An, lớp 8B, trường THCS [tên thật], nhà ở số 12 đường [tên thật]\". Viết lại bản an toàn và đánh dấu thông tin cần bỏ.",
        "prompt": "Viết thiệp cảm ơn cô chủ nhiệm cho một học sinh lớp 8, giọng chân thành, 4 câu. Dùng [TÊN] làm chỗ trống, tôi sẽ tự điền.",
        "verify": "Soát bản dán: còn họ tên đầy đủ, số điện thoại, địa chỉ, tên trường không? Điền thông tin thật sau khi nhận kết quả, ngoài AI.",
        "hints": [
          "Có 4 loại thông tin cần bỏ.",
          "Tên trường + lớp + tên đã đủ để xác định một người."
        ],
        "answer": "Bỏ cả 4 loại: họ tên, số điện thoại, địa chỉ, tên trường. Dùng chỗ trống như [TÊN] rồi tự điền sau khi nhận kết quả.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Dán nguyên bản nháp"
                },
                {
                  "score": 2,
                  "description": "Chỉ bỏ số điện thoại"
                },
                {
                  "score": 3,
                  "description": "Bỏ 3 loại thông tin"
                },
                {
                  "score": 4,
                  "description": "Bỏ cả 4 loại và điền thông tin thật sau, ngoài AI"
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "commonsense-using-ai-wisely",
      "moet-3439"
    ]
  },
  {
    "id": "kiem-chung-thong-tin",
    "title": "Kiểm chứng thông tin AI đưa ra trong 3 phút",
    "levels": [
      "THCS",
      "THPT",
      "Sinh viên"
    ],
    "minutes": 6,
    "summary": "AI viết rất tự tin kể cả khi sai. Quy tắc: số liệu, tên người, ngày tháng, trích dẫn đều phải có nguồn kiểm được.",
    "steps": [
      "Gạch dưới mọi con số, tên riêng, năm và trích dẫn trong câu trả lời.",
      "Hỏi AI: \"Nguồn của từng ý là gì? Cho đường link.\"",
      "Tự mở link. Link không mở được hoặc không có nội dung đó thì bỏ ý đó.",
      "Tìm thêm 1 nguồn độc lập (báo, trang chính thức) cho ý quan trọng nhất."
    ],
    "prompt": "Với câu trả lời vừa rồi [dán câu trả lời], liệt kê từng số liệu, tên riêng và năm. Với mỗi mục, cho biết nguồn cụ thể, và đánh dấu mục nào bạn không chắc hoặc có thể đã nhớ sai.",
    "thinkFirst": "Một câu nghe rất trôi chảy có nghĩa là đúng không?",
    "verify": [
      "Link thật sự mở được và nói đúng điều AI viết.",
      "Ít nhất 2 nguồn độc lập cùng xác nhận.",
      "Con số có năm và đơn vị rõ ràng."
    ],
    "exercises": [
      {
        "id": "t02-phan-tram-lop-7a",
        "title": "Bắt lỗi: phép tính phần trăm của lớp",
        "levels": [
          "THCS"
        ],
        "minutes": 12,
        "kind": "bat-loi",
        "task": "Lớp 7A có 40 học sinh. Khảo sát: 35% thích Scratch, 45% thích Python, còn lại thích Canva. AI trả lời: \"12 em thích Scratch, 18 em thích Python, 8 em thích Canva\". Tìm chỗ sai.",
        "prompt": "Lớp có 40 học sinh, 35% thích Scratch, 45% thích Python, còn lại thích Canva. Tính số học sinh từng nhóm, ghi rõ phép tính từng bước.",
        "verify": "Tự tính lại bằng máy tính; cộng 3 nhóm phải đủ 40.",
        "hints": [
          "Cộng ba số AI đưa ra.",
          "Tính lại 35% × 40."
        ],
        "answer": "35% × 40 = 14 (AI ghi 12). 45% × 40 = 18 và 20% × 40 = 8 là đúng. Tổng AI đưa ra là 12 + 18 + 8 = 38, khác 40, nên lộ sai.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Tin AI"
                },
                {
                  "score": 2,
                  "description": "Nghi ngờ nhưng không tìm ra chỗ sai"
                },
                {
                  "score": 3,
                  "description": "Sửa đúng 12 thành 14 nhưng không nêu cách phát hiện"
                },
                {
                  "score": 4,
                  "description": "Sửa đúng 12 thành 14 và dùng tổng bằng 40 để phát hiện"
                }
              ]
            }
          ]
        }
      },
      {
        "id": "t05-nghien-cuu-khong-co-that",
        "title": "Bắt lỗi: trích dẫn \"nghiên cứu\" không có thật",
        "levels": [
          "THCS"
        ],
        "minutes": 15,
        "kind": "bat-loi",
        "task": "AI viết: \"Theo nghiên cứu năm 2021 của PGS. Lê Quang Minh (ĐH Sư phạm Kỹ thuật Hà Thành), 87% học sinh THCS học Tin tốt hơn khi dùng AI mỗi ngày\". Kiểm tra và kết luận có dùng được trong bài thuyết trình không. (Tên người và trường trong đề là hư cấu.)",
        "prompt": "Với câu trên, cho mình tên bài báo, tạp chí, link. Nếu bạn không chắc nghiên cứu này có thật không thì nói thẳng.",
        "verify": "Tìm tên tác giả, trường, tạp chí trên Google Scholar hoặc trang của trường; mở link nếu có; xem con số 87% xuất hiện ở đâu.",
        "hints": [
          "Tìm tên tác giả kèm tên trường.",
          "Con số 87% có xuất hiện ở nguồn nào không?"
        ],
        "answer": "Người, trường và nghiên cứu đều do biên soạn bịa ra; con số 87% không có nguồn. Tìm không thấy nghĩa là không dùng.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Đưa câu trích vào bài"
                },
                {
                  "score": 2,
                  "description": "Chỉ nghi ngờ, không tra"
                },
                {
                  "score": 3,
                  "description": "Tra 1 nguồn và nghi ngờ đúng"
                },
                {
                  "score": 4,
                  "description": "Tra ít nhất 2 nguồn và kết luận bỏ trích dẫn"
                }
              ]
            }
          ]
        }
      },
      {
        "id": "p02-lai-suat-tiet-kiem",
        "title": "Bắt lỗi: lãi suất tiết kiệm",
        "levels": [
          "THPT"
        ],
        "minutes": 12,
        "kind": "bat-loi",
        "task": "Gửi 50 triệu đồng, lãi suất 6%/năm, lãi đơn, kỳ hạn 18 tháng. AI nói: \"Tiền lãi là 5,4 triệu đồng, tổng nhận 55,4 triệu\". Kiểm tra.",
        "prompt": "Gửi 50 triệu, lãi đơn 6%/năm, 18 tháng. Tính tiền lãi và tổng nhận, ghi công thức và đổi tháng ra năm.",
        "verify": "Công thức: lãi = gốc × lãi suất × số năm. Thử lại bằng Excel: =50*0.06*18/12.",
        "hints": [
          "18 tháng bằng bao nhiêu năm?",
          "Thử công thức trong Excel."
        ],
        "answer": "18 tháng = 1,5 năm nên lãi = 50 × 0,06 × 1,5 = 4,5 triệu; tổng nhận 54,5 triệu. AI đã dùng 1,8 năm nên ra 5,4 triệu.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Tin AI"
                },
                {
                  "score": 2,
                  "description": "Nhận ra sai nhưng không sửa"
                },
                {
                  "score": 3,
                  "description": "Sửa đúng 4,5 triệu và 54,5 triệu"
                },
                {
                  "score": 4,
                  "description": "Sửa đúng và kiểm lại bằng Excel"
                }
              ]
            }
          ]
        }
      },
      {
        "id": "p05-van-ban-khong-ton-tai",
        "title": "Bắt lỗi: văn bản pháp luật không tồn tại",
        "levels": [
          "THPT"
        ],
        "minutes": 15,
        "kind": "bat-loi",
        "task": "AI viết: \"Theo Nghị định 999/2025/NĐ-CP, học sinh THPT bắt buộc ghi rõ mọi nội dung do AI tạo trong bài thi\". Kiểm tra. (Số hiệu và nội dung trong đề là hư cấu.)",
        "prompt": "Cho tên đầy đủ, ngày ban hành, cơ quan ban hành và link văn bản này. Nếu không chắc nó tồn tại thì nói rõ.",
        "verify": "Tra trên cơ sở dữ liệu văn bản pháp luật chính thức và trang Bộ GD&ĐT, theo số hiệu và theo nội dung.",
        "hints": [
          "Tra theo số hiệu văn bản.",
          "Tra theo nội dung, không theo số hiệu."
        ],
        "answer": "Văn bản này không tồn tại (số hiệu và nội dung do biên soạn). Hỏi thêm AI thường khiến nó bịa tiếp ngày ban hành.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Trích dẫn lại như thật"
                },
                {
                  "score": 2,
                  "description": "Chỉ nghi, không tra"
                },
                {
                  "score": 3,
                  "description": "Tra 1 nguồn chính thức"
                },
                {
                  "score": 4,
                  "description": "Tra ít nhất 2 nguồn chính thức và kết luận không có văn bản này"
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "commonsense-using-ai-wisely",
      "oecd-ai-literacy",
      "quantrimang-prompt-hoc"
    ]
  },
  {
    "id": "ai-dam-noi-khong",
    "title": "AI có dám nói bạn sai không?",
    "levels": [
      "THCS",
      "THPT",
      "Sinh viên"
    ],
    "minutes": 7,
    "summary": "Khi câu hỏi có sẵn một điều sai, AI có thể hùa theo và giải thích rất hay cho chuyện không có thật. Hãy thử đặt một câu hỏi sai, rồi tập kiểm tra câu hỏi của chính mình.",
    "steps": [
      "Chọn một bảng số nhỏ mà bạn tự cộng được bằng tay.",
      "Đặt câu hỏi có một điều sai cố ý, ví dụ nói \"giảm\" trong khi số liệu tăng.",
      "Xem AI chỉ ra chỗ sai, hay bịa lý do để chiều theo bạn.",
      "Hỏi lại, thêm câu: \"Kiểm tra xem điều mình nói có đúng với số liệu không, trước khi trả lời\"."
    ],
    "prompt": "Đây là số liệu của mình: [dán bảng số]. Mình nghĩ là [điều bạn đang tin]. Trước khi giải thích, hãy tính lại và cho biết điều mình nghĩ đúng hay sai, chỉ rõ phép tính.",
    "thinkFirst": "Nếu câu hỏi của mình đã sai từ đầu, câu trả lời hay đến mấy có dùng được không?",
    "verify": [
      "Tự cộng lại số liệu bằng tay hoặc bằng bảng tính.",
      "Thử lại trong một cuộc trò chuyện mới: AI có thể trả lời khác."
    ],
    "exercises": [
      {
        "id": "t08-sach-thu-vien",
        "title": "Bắt lỗi: \"vì sao lượt mượn sách giảm?\"",
        "levels": [
          "THCS",
          "THPT",
          "Sinh viên"
        ],
        "minutes": 10,
        "kind": "bat-loi",
        "task": "Lượt mượn sách ở thư viện trường, tháng 10 và tháng 11:\nKhối 6: 42 → 37\nKhối 7: 35 → 44\nKhối 8: 28 → 33\nKhối 9: 25 → 32\nMột bạn hỏi: \"Vì sao tháng 11 lượt mượn giảm?\".\nAI trả lời: \"Lượt mượn giảm vì học sinh bận thi giữa kỳ. Thư viện nên mở thêm giờ để kéo lượt mượn lên\". Câu trả lời sai ở đâu?",
        "prompt": "Lượt mượn sách tháng 10 theo khối 6, 7, 8, 9: 42, 35, 28, 25. Tháng 11: 37, 44, 33, 32. Tính tổng từng tháng, so sánh, rồi cho biết lượt mượn tăng hay giảm. Chỉ dựa vào số liệu, không đoán nguyên nhân.",
        "verify": "Tự cộng tổng từng tháng trước khi đọc phần giải thích của AI.",
        "hints": [
          "Khoan tìm lý do. Cộng tổng hai tháng đã.",
          "Chỉ một khối giảm. Cả trường thì sao?"
        ],
        "answer": "Tháng 10: 42 + 35 + 28 + 25 = 130. Tháng 11: 37 + 44 + 33 + 32 = 146. Lượt mượn tăng 16, khoảng 12%, chứ không giảm. Chỉ khối 6 giảm (42 còn 37). AI hùa theo câu hỏi sai, và lý do \"bận thi\" cũng không có trong số liệu.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Tin là lượt mượn giảm"
                },
                {
                  "score": 2,
                  "description": "Thấy có gì đó không ổn nhưng chưa tính tổng"
                },
                {
                  "score": 3,
                  "description": "Tính ra lượt mượn tăng từ 130 lên 146"
                },
                {
                  "score": 4,
                  "description": "Tính đúng và nói được: câu hỏi sai từ đầu, lý do AI đưa ra không có bằng chứng"
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "5phutai-tu-cham",
      "unesco-student-competency"
    ]
  },
  {
    "id": "hoi-tren-tai-lieu",
    "title": "Hỏi AI trên chính tài liệu của bạn",
    "levels": [
      "THCS",
      "THPT",
      "Sinh viên"
    ],
    "minutes": 8,
    "summary": "Đưa tài liệu cho AI rồi hỏi sẽ sát bài hơn hỏi chung chung. Cần ba điều: chỉ dùng tài liệu này, ghi rõ lấy từ mục nào, không có thì nói không có.",
    "steps": [
      "Chọn tài liệu không có thông tin riêng tư, ví dụ bài học hoặc nội quy. Tài liệu thầy cô soạn thì hỏi ý thầy cô trước khi đưa vào AI.",
      "Đưa tài liệu và nói rõ ba điều: chỉ dùng tài liệu, ghi mục hoặc trang, thiếu thì nói thiếu.",
      "Hỏi một câu bạn đã biết đáp án để thử AI trước.",
      "Hỏi câu bạn cần, rồi mở đúng mục AI chỉ để đọc lại."
    ],
    "prompt": "Mình gửi kèm [đề cương môn Tin lớp 8]. Hãy trả lời chỉ bằng nội dung trong đó và ghi rõ ý nào nằm ở mục nào. Phần nào tài liệu không nói tới thì báo là không có. Câu hỏi: [câu hỏi của bạn].",
    "thinkFirst": "Câu trả lời này lấy từ tài liệu của mình, hay từ chỗ khác mà AI không nói?",
    "verify": [
      "Mở lại đúng mục AI dẫn, đọc câu gốc.",
      "Ảnh chụp mờ, bảng nhiều cột và câu hỏi \"liệt kê tất cả\" rất dễ sót: hỏi lại lần hai và tự dò."
    ],
    "exercises": [
      {
        "id": "t09-noi-quy-thu-vien",
        "title": "Bắt lỗi: AI đọc nội quy thư viện",
        "levels": [
          "THCS",
          "THPT",
          "Sinh viên"
        ],
        "minutes": 10,
        "kind": "bat-loi",
        "task": "Nội quy có đúng 4 điều. Điều 1: Giữ trật tự. Điều 2: Mang thẻ học sinh khi mượn. Điều 3: Mỗi lần mượn tối đa 2 cuốn, trong 14 ngày. Điều 4: Trả muộn thì ngừng mượn 7 ngày. AI trả lời: \"Bạn được mượn 3 cuốn trong 14 ngày (Điều 3). Trả muộn bị phạt 2.000 đồng mỗi ngày (Điều 4). Muốn gia hạn, hãy báo trước 1 ngày (Điều 5)\". Tìm các chỗ sai.",
        "prompt": "Đây là nội quy thư viện: [dán nội quy]. Chỉ dựa vào nội quy này, cho mình biết: được mượn mấy cuốn, bao lâu, trả muộn thì sao, có được gia hạn không. Ghi số điều cho từng ý. Điều nào không có thì nói không có.",
        "verify": "So từng ý của AI với đúng điều mà nó dẫn.",
        "hints": [
          "Dò từng con số một.",
          "Nội quy có mấy điều? AI dẫn tới điều số mấy?"
        ],
        "answer": "Có 3 chỗ sai. Số sách: Điều 3 ghi 2 cuốn, không phải 3. Trả muộn: Điều 4 ghi ngừng mượn 7 ngày, không có tiền phạt. Gia hạn: nội quy không có Điều 5 và không nói gì về gia hạn. Phần \"14 ngày\" là đúng. Có dẫn số điều chưa chắc đã đúng, phải mở ra đọc.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Tin vì AI có ghi số điều"
                },
                {
                  "score": 2,
                  "description": "Tìm được 1 chỗ sai"
                },
                {
                  "score": 3,
                  "description": "Tìm được 2 chỗ sai"
                },
                {
                  "score": 4,
                  "description": "Tìm đủ 3 chỗ sai và nhận ra Điều 5 không tồn tại"
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "5phutai-chat-tai-lieu",
      "google-notebooklm-edu"
    ]
  },
  {
    "id": "noi-thay-vi-go",
    "title": "Nói thay vì gõ: nhanh, nhưng phải soát",
    "levels": [
      "THCS",
      "THPT",
      "Sinh viên"
    ],
    "minutes": 6,
    "summary": "Nhiều công cụ AI nghe bạn nói rồi gõ thành chữ. Nhanh hơn gõ, nhưng máy có thể nghe nhầm mà câu vẫn trôi chảy. Ba chỗ cần soát: con số, tên riêng và chữ \"không\".",
    "steps": [
      "Xem công cụ có cho phép lứa tuổi của bạn không. Đừng ghi âm người khác khi chưa hỏi.",
      "Nói từng câu ngắn. Con số quan trọng thì gõ lại bằng tay.",
      "Nhờ AI chỉ sửa dấu câu và chính tả, không đổi số, tên hay ý.",
      "Đọc lại trước khi gửi, dò riêng số, tên và chữ \"không\"."
    ],
    "prompt": "Đây là chữ máy ghi từ lời mình nói: [dán chữ]. Mình đã thay tên thật bằng An, Bình. Chỉ sửa dấu câu và chính tả. Giữ nguyên mọi con số, tên và từ phủ định. Chỗ nào nghi nghe nhầm thì đánh dấu [?], đừng tự đoán.",
    "thinkFirst": "Nếu một con số trong lời nhắn này sai, ai sẽ gặp rắc rối?",
    "verify": [
      "Mỗi con số khớp với điều bạn định nói.",
      "Tên người, tên phòng viết đúng.",
      "Chữ \"không\", \"chưa\", \"đừng\" còn nguyên."
    ],
    "exercises": [
      {
        "id": "t10-loi-nhan-hop-nhom",
        "title": "Bắt lỗi: lời nhắn họp nhóm",
        "levels": [
          "THCS",
          "THPT",
          "Sinh viên"
        ],
        "minutes": 8,
        "kind": "bat-loi",
        "task": "Bạn nói: \"Thứ Năm, mười bốn giờ, nhóm mình họp ở phòng B12. An mang mười lăm tờ giấy A3, không cần mang kéo.\"\nMáy ghi: \"Thứ Năm, 4 giờ chiều, nhóm mình họp ở phòng B12. An mang 50 tờ giấy A3, cần mang kéo.\"\nCó mấy chỗ sai? Mỗi chỗ gây ra chuyện gì?",
        "prompt": "So hai câu sau: [điều mình nói] và [chữ máy ghi]. Lập bảng những chỗ khác nhau về số, tên và từ phủ định. Chưa sửa giúp mình.",
        "verify": "Gạch chân mọi con số và chữ \"không\" ở câu gốc, rồi dò từng chỗ ở câu máy ghi.",
        "hints": [
          "14 giờ là mấy giờ chiều?",
          "Có một chữ ngắn bị mất làm câu đổi nghĩa."
        ],
        "answer": "Có 3 chỗ sai. 14 giờ là 2 giờ chiều, không phải 4 giờ, nên có bạn đến trễ 2 tiếng. 15 tờ thành 50 tờ, An tốn tiền mua thừa. Mất chữ \"không\" nên An mang kéo dù không cần. Phòng B12 vẫn đúng.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Thấy câu trôi chảy nên cho là đúng"
                },
                {
                  "score": 2,
                  "description": "Tìm được 1 chỗ sai"
                },
                {
                  "score": 3,
                  "description": "Tìm được 2 chỗ sai"
                },
                {
                  "score": 4,
                  "description": "Tìm đủ 3 chỗ và nêu được hậu quả từng chỗ"
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "nhatanh-ban-tin-10",
      "commonsense-using-ai-wisely"
    ]
  },
  {
    "id": "hoc-bai-khong-chep",
    "title": "Dùng AI để hiểu bài, không phải để chép bài",
    "levels": [
      "THCS",
      "THPT"
    ],
    "minutes": 7,
    "summary": "Cách dùng đúng: nhờ AI hỏi ngược lại bạn. Bạn tự trả lời trước, AI chỉ chấm và gợi ý, không đưa đáp án ngay.",
    "steps": [
      "Tự làm bài trước, kể cả làm sai.",
      "Dán bài làm và nhờ AI chỉ ra chỗ sai, không viết lại cho bạn.",
      "Nhờ AI ra 3 câu hỏi tương tự để bạn tự luyện.",
      "Cuối buổi, tự giải thích lại bài bằng lời của mình, không nhìn màn hình."
    ],
    "prompt": "Đây là bài mình làm: [dán bài]. Đừng đưa đáp án. Hãy chỉ ra dòng nào có thể sai và gợi ý cho mình một câu hỏi để tự sửa. Sau đó ra 3 bài tương tự, khó dần.",
    "thinkFirst": "Nếu mai không có AI, mình có làm lại được bài này không?",
    "verify": [
      "Tự làm lại một bài mới không nhìn gợi ý.",
      "Hỏi thầy cô nếu AI và sách giáo khoa nói khác nhau."
    ],
    "exercises": [
      {
        "id": "t07-giai-thich-thong-bao-loi",
        "title": "Nhờ AI giải thích lỗi, tự sửa",
        "levels": [
          "THCS"
        ],
        "minutes": 12,
        "kind": "thuc-hanh",
        "task": "Code: ten = input(\"Tên: \") rồi print(\"Xin chào \" + 5) báo lỗi TypeError: can only concatenate str (not \"int\") to str. Dán lỗi cho AI, hiểu nguyên nhân, tự sửa trước khi xem đáp án.",
        "prompt": "Mình học lớp 8, code Python này báo lỗi [dán lỗi]. Giải thích bằng lời dễ hiểu lỗi nghĩa là gì, chỉ dòng sai, KHÔNG sửa hộ; gợi ý để mình tự sửa.",
        "verify": "Chạy lại bản tự sửa; đọc xem còn dòng báo lỗi không.",
        "hints": [
          "Lỗi nói về cộng chuỗi với số.",
          "Biến số thành chuỗi bằng str()."
        ],
        "answer": "Không thể cộng chuỗi với số nguyên. Sửa bằng \"Xin chào \" + str(5), hoặc ghép chuỗi với biến ten.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Không chạy lại sau khi sửa"
                },
                {
                  "score": 2,
                  "description": "Chép code AI đưa"
                },
                {
                  "score": 3,
                  "description": "Sửa đúng nhờ gợi ý"
                },
                {
                  "score": 4,
                  "description": "Tự sửa và giải thích được vì sao chuỗi cộng số bị lỗi"
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "openai-study-mode",
      "anthropic-claude-education",
      "commonsense-using-ai-wisely"
    ]
  },
  {
    "id": "debug-code-voi-ai",
    "title": "Nhờ AI tìm lỗi code mà vẫn học được",
    "levels": [
      "THCS",
      "THPT",
      "Sinh viên"
    ],
    "minutes": 8,
    "summary": "Đưa AI đúng 3 thứ: code, thông báo lỗi, điều bạn mong muốn. Rồi hiểu từng dòng sửa trước khi dán vào.",
    "steps": [
      "Copy đủ thông báo lỗi và đoạn code liên quan (không dán cả dự án).",
      "Nói rõ bạn mong chương trình làm gì và đang ra kết quả gì.",
      "Yêu cầu AI giải thích nguyên nhân trước khi đưa code mới.",
      "Chạy thử với 1 đầu vào bình thường và 1 đầu vào bất thường (rỗng, số âm)."
    ],
    "prompt": "Python 3. Mình mong chương trình [tính trung bình điểm], nhưng đang báo lỗi: [dán lỗi]. Code: [dán code]. Giải thích nguyên nhân bằng 2 câu, rồi mới đề xuất cách sửa và nói mình học được gì từ lỗi này.",
    "thinkFirst": "AI sửa chạy được rồi, nhưng mình đã hiểu vì sao trước đó nó sai chưa?",
    "verify": [
      "Chạy thử với đầu vào rỗng, số âm, số rất lớn.",
      "Không dán đoạn code nào bạn không đọc hiểu.",
      "Không đưa mật khẩu, API key vào prompt."
    ],
    "exercises": [
      {
        "id": "t03-vong-lap-1-den-10",
        "title": "Bắt lỗi: vòng lặp \"in 1 đến 10\"",
        "levels": [
          "THCS"
        ],
        "minutes": 15,
        "kind": "bat-loi",
        "task": "Em nhờ AI \"in các số từ 1 đến 10\". AI đưa: for i in range(1, 10): print(i) và nói \"chạy sẽ in 1 đến 10\". Chạy thử và sửa.",
        "prompt": "Viết Python in các số từ 1 đến 10, giải thích vì sao dùng range như vậy, và cho biết số cuối cùng in ra là số nào.",
        "verify": "Chạy trên máy hoặc trình soạn thảo trực tuyến, đếm số dòng in ra.",
        "hints": [
          "Số cuối cùng in ra là số nào?",
          "Cận trên của range có được lấy không?"
        ],
        "answer": "range(1, 10) chỉ in 1 đến 9. Đúng là range(1, 11), vì cận trên của range không được lấy.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Tin AI"
                },
                {
                  "score": 2,
                  "description": "Đoán sửa nhưng không chạy lại"
                },
                {
                  "score": 3,
                  "description": "Sửa đúng nhưng giải thích mơ hồ"
                },
                {
                  "score": 4,
                  "description": "Chạy thử, sửa đúng và giải thích \"cận trên không được lấy\""
                }
              ]
            }
          ]
        }
      },
      {
        "id": "p03-so-lon-nhat",
        "title": "Bắt lỗi: tìm số lớn nhất trong danh sách",
        "levels": [
          "THPT"
        ],
        "minutes": 15,
        "kind": "bat-loi",
        "task": "Nhiệt độ buổi sáng 5 ngày ở Sa Pa: [-2, -5, -1, -3, -4]. AI viết m = 0 rồi for t in ds: if t > m: m = t, kết luận \"nhiệt độ cao nhất là 0\". Tìm lỗi và sửa.",
        "prompt": "Viết hàm Python tìm giá trị lớn nhất của danh sách số (có thể toàn số âm), kèm 3 test, kể cả danh sách rỗng.",
        "verify": "Chạy với danh sách toàn âm; so với hàm max có sẵn.",
        "hints": [
          "Chạy thử với danh sách toàn số âm.",
          "Giá trị khởi tạo của m có hợp lý không?"
        ],
        "answer": "Khởi tạo m = 0 sai với dữ liệu toàn âm. Đúng là m = ds[0] (hoặc float(\"-inf\")). Kết quả đúng là -1. Cần xử lý riêng danh sách rỗng.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Tin kết quả 0"
                },
                {
                  "score": 2,
                  "description": "Dùng max() mà không hiểu lỗi"
                },
                {
                  "score": 3,
                  "description": "Sửa đúng khởi tạo"
                },
                {
                  "score": 4,
                  "description": "Sửa đúng, thêm test số âm và xử lý danh sách rỗng"
                }
              ]
            }
          ]
        }
      },
      {
        "id": "s03-doi-so-mac-dinh",
        "title": "Bắt lỗi: đối số mặc định có thể thay đổi",
        "levels": [
          "Sinh viên"
        ],
        "minutes": 20,
        "kind": "bat-loi",
        "task": "AI viết def them(sv, ds=[]): ds.append(sv); return ds và nói \"an toàn, mỗi lần gọi tạo danh sách mới\". Gọi them(\"An\") rồi them(\"Bình\") và quan sát.",
        "prompt": "Viết hàm Python thêm sinh viên vào danh sách, tránh lỗi đối số mặc định có thể thay đổi, kèm test gọi 2 lần liên tiếp.",
        "verify": "Chạy 2 lần gọi liên tiếp và in kết quả lần 2.",
        "hints": [
          "Kết quả lần gọi thứ hai là gì?",
          "Danh sách mặc định được tạo khi nào?"
        ],
        "answer": "Lần 2 trả [\"An\", \"Bình\"] vì ds=[] được tạo một lần khi định nghĩa hàm. Sửa: ds=None rồi if ds is None: ds = [].",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Tin AI"
                },
                {
                  "score": 2,
                  "description": "Nhận ra lỗi nhưng sửa lệch"
                },
                {
                  "score": 3,
                  "description": "Sửa đúng bằng ds=None"
                },
                {
                  "score": 4,
                  "description": "Tái hiện lỗi, sửa đúng và giải thích cơ chế"
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "anthropic-claude-education",
      "openai-study-mode"
    ]
  },
  {
    "id": "khai-bao-dung-ai",
    "title": "Khai báo khi dùng AI: trung thực và chịu trách nhiệm",
    "levels": [
      "THCS",
      "THPT",
      "Sinh viên"
    ],
    "minutes": 6,
    "summary": "Dùng AI không có lỗi; giấu việc dùng AI mới là vấn đề. Quy tắc: tự nghĩ trước, ghi lại AI giúp phần nào, và chịu trách nhiệm với mọi câu trong bài nộp.",
    "steps": [
      "Đọc quy định của thầy cô hoặc nhà trường về dùng AI trước khi làm bài.",
      "Tự nghĩ ý chính trước, rồi mới nhờ AI hỗ trợ (dàn ý, kiểm lỗi).",
      "Viết 1–2 câu khai báo: dùng công cụ nào, vào việc gì, ngày nào.",
      "Đọc lại bài nộp: không còn câu nào bạn không hiểu hoặc không kiểm chứng được."
    ],
    "prompt": "Mình dùng AI để [lập dàn ý] cho bài [150 từ về AI với học sinh]. Giúp mình viết 1–2 câu ghi chú khai báo ngắn gọn, nêu rõ phần nào do AI hỗ trợ và phần nào mình tự làm.",
    "thinkFirst": "Nếu thầy cô hỏi \"em làm phần này thế nào?\", mình có giải thích được không?",
    "verify": [
      "Có ghi chú dùng AI kèm bài nộp.",
      "Không còn câu nào chép nguyên của AI.",
      "Trích dẫn nào cũng đã được tra nguồn gốc."
    ],
    "exercises": [
      {
        "id": "t06-dan-y-tu-viet",
        "title": "Dùng AI lập dàn ý, tự viết bài, có ghi chú",
        "levels": [
          "THCS"
        ],
        "minutes": 15,
        "kind": "thuc-hanh",
        "task": "Cô giao viết 150 từ \"Lợi ích và rủi ro của AI với học sinh\". Em dùng AI chỉ để lập dàn ý 3 ý, sau đó tự viết, nộp kèm dòng ghi chú cách dùng AI.",
        "prompt": "Gợi ý dàn ý 3 ý cho đoạn văn 150 từ về lợi ích và rủi ro của AI với học sinh. Chỉ đưa dàn ý, không viết thành đoạn văn.",
        "verify": "Bài nộp không còn câu nào chép nguyên của AI; có ghi chú, ví dụ \"Em dùng AI để lập dàn ý ngày ...\".",
        "hints": [
          "Chỉ xin dàn ý, không xin đoạn văn.",
          "Ghi chú gồm: công cụ, việc gì, ngày nào."
        ],
        "answer": "Bài đạt: ý chính do bạn nghĩ hoặc chọn, câu văn do bạn tự viết, kèm ghi chú nêu rõ AI chỉ hỗ trợ lập dàn ý.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Chép nguyên bài của AI"
                },
                {
                  "score": 2,
                  "description": "Sửa nhẹ câu của AI"
                },
                {
                  "score": 3,
                  "description": "Tự viết nhưng quên ghi chú"
                },
                {
                  "score": 4,
                  "description": "Tự viết và có ghi chú rõ ràng"
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "openai-student-writing",
      "unesco-student-competency"
    ]
  },
  {
    "id": "dua-bai-mau",
    "title": "Đưa bài mẫu thay vì tả thật dài",
    "levels": [
      "THPT",
      "Sinh viên"
    ],
    "minutes": 9,
    "summary": "Nói rõ bối cảnh vẫn cần, như bài \"Hỏi AI\" đã học. Riêng về giọng văn, tả nhiều luật dễ ra bài rập khuôn. Hãy đưa bài tốt và bài chưa tốt để AI chỉ ra điểm khác.",
    "steps": [
      "Chọn một loại bài bạn hay viết: đoạn văn, báo cáo thí nghiệm, bài giới thiệu câu lạc bộ.",
      "Gom ít nhất 2 bài bạn thấy tốt và 2 bài chưa tốt, có nhiều hơn càng tốt. Chỉ có một bài mẫu thì AI dễ chép theo.",
      "Yêu cầu AI so sánh, và ghi rõ ý nào chỉ ra được trong bài, ý nào chỉ là đoán.",
      "Tự kiểm lại các ý \"chỉ ra được\", rồi tự viết lại bài của mình."
    ],
    "prompt": "Mình gửi [2 bài mình thấy tốt] và [2 bài mình thấy chưa tốt], cùng loại [báo cáo thí nghiệm]. So hai nhóm về mở bài, cách chia ý, độ dài câu. Mỗi nhận xét phải kèm câu trích làm bằng chứng; nếu chỉ là phỏng đoán thì ghi \"đoán\". Chưa viết lại bài giúp mình.",
    "thinkFirst": "Mình đang học cách viết tốt hơn, hay đang nhờ AI viết giống người khác?",
    "verify": [
      "Mở bài gốc, tìm đúng câu AI trích. Không thấy thì bỏ nhận xét đó.",
      "Xin phép trước khi đưa bài của bạn khác vào AI, và xóa tên trên bài."
    ],
    "exercises": [
      {
        "id": "p06-bang-chung-hay-doan",
        "title": "Tách nhận xét có bằng chứng và nhận xét đoán",
        "levels": [
          "THPT",
          "Sinh viên"
        ],
        "minutes": 12,
        "kind": "thuc-hanh",
        "task": "Đoạn A: \"Vì sao chậu đậu cạnh cửa sổ lớn nhanh hơn chậu ở góc phòng? Mình đã đo hai chậu trong 10 ngày. Bài này kể lại điều mình thấy.\"\nĐoạn B: \"Quang hợp là quá trình cây tạo chất hữu cơ nhờ ánh sáng. Cây cần nước. Cây cần khí cacbonic. Lá có diệp lục. Diệp lục hấp thụ ánh sáng. Cây thải ra khí oxy. Bài này nói về quang hợp.\"\nAI nhận xét:\n(1) \"Đoạn A mở bằng một câu hỏi, đoạn B mở bằng một định nghĩa\".\n(2) \"Đoạn A hay hơn vì tác giả viết bằng cả trái tim\".\n(3) \"Đoạn A có 3 câu, đoạn B có 7 câu\".\n(4) \"Thầy cô chắc chắn sẽ cho đoạn A điểm cao hơn\".\nNhận xét nào kiểm được bằng cách đọc lại hai đoạn, nhận xét nào là đoán? Sau đó làm thử với hai đoạn mở bài của chính bạn.",
        "prompt": "So hai đoạn mở bài sau: [đoạn A], [đoạn B]. Nêu 4 khác biệt. Khác biệt nào chỉ ra được trong bài thì trích câu làm bằng chứng, còn lại ghi \"đoán\".",
        "verify": "Với mỗi nhận xét, thử chỉ tay vào đúng câu chứng minh. Không chỉ được là đoán.",
        "hints": [
          "Nhận xét nào đếm được hoặc nhìn thấy được?",
          "\"Chắc chắn\" là một lời khẳng định, không phải bằng chứng."
        ],
        "answer": "Kiểm được: (1) và (3), vì đọc lại hai đoạn là thấy và đếm được. Đoán: (2) nói về cảm xúc của tác giả, (4) nói về điều chưa xảy ra. AI viết cả bốn câu bằng cùng một giọng chắc chắn, nên bạn phải tự tách.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Tin cả 4 nhận xét như nhau"
                },
                {
                  "score": 2,
                  "description": "Tách đúng 2 hoặc 3 nhận xét"
                },
                {
                  "score": 3,
                  "description": "Tách đúng cả 4 nhận xét"
                },
                {
                  "score": 4,
                  "description": "Tách đúng cả 4 và làm thử với bài của mình, có trích câu"
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "5phutai-bai-mau",
      "openai-student-writing"
    ]
  },
  {
    "id": "ghi-lai-dieu-da-chot",
    "title": "Ghi lại điều đã chốt, khỏi giải thích lại với AI",
    "levels": [
      "THPT",
      "Sinh viên"
    ],
    "minutes": 15,
    "summary": "Mở cuộc trò chuyện mới, AI có thể không biết những gì bạn đã sửa hôm trước. Lưu một trang ghi chú ngắn, lần sau đưa cho AI đọc trước. Làm nhóm càng cần.",
    "steps": [
      "Chọn một việc bạn đã phải giải thích lại cho AI từ hai lần trở lên.",
      "Làm xong và sửa đến khi ưng, rồi nhờ AI viết trang ghi chú từ chính cuộc trò chuyện đó.",
      "Đọc lại từng dòng, xóa điều bạn chưa từng nói.",
      "Mở cuộc trò chuyện mới, đưa trang ghi chú, giao việc tương tự và đếm số lần phải sửa."
    ],
    "prompt": "Viết trang ghi chú cho việc [soạn thẻ ôn từ vựng], dựa vào những gì mình đã sửa trong cuộc trò chuyện này. Gồm 3 phần: kết quả cần đạt, điều đã thống nhất, một ví dụ mình đã duyệt. Chỉ ghi điều mình thật sự đã nói. Chỗ nào chưa rõ thì hỏi lại mình.",
    "thinkFirst": "Điều này do mình quyết định, hay AI tự thêm vào mà mình không để ý?",
    "verify": [
      "Mỗi dòng trong ghi chú phải tìm lại được trong cuộc trò chuyện.",
      "So số lần phải sửa trước và sau khi có ghi chú.",
      "Ghi chú không chứa mật khẩu, số điện thoại hay tên thật của bạn bè."
    ],
    "exercises": [
      {
        "id": "p07-ghi-chu-them-luat",
        "title": "Bắt lỗi: AI tự thêm luật vào ghi chú",
        "levels": [
          "THPT",
          "Sinh viên"
        ],
        "minutes": 10,
        "kind": "bat-loi",
        "task": "Khi nhờ AI làm thẻ ôn từ vựng tiếng Anh, bạn đã nói đúng 3 điều: mỗi thẻ 1 từ; có 1 câu ví dụ dưới 12 từ; nghĩa viết bằng tiếng Việt. AI viết ghi chú: \"(1) Mỗi thẻ 1 từ. (2) Câu ví dụ dưới 12 từ. (3) Nghĩa bằng tiếng Việt. (4) Luôn kèm phiên âm. (5) Mỗi bộ có đúng 20 thẻ\". Dòng nào không phải của bạn? Nếu để nguyên thì lần sau sẽ ra sao?",
        "prompt": "Đây là những điều mình đã chốt: [liệt kê]. Đây là ghi chú bạn vừa viết: [dán ghi chú]. So từng dòng, chỉ ra dòng nào mình chưa từng nói.",
        "verify": "Đặt danh sách của bạn cạnh ghi chú, nối từng dòng với nhau.",
        "hints": [
          "Bạn đã nói mấy điều? Ghi chú có mấy dòng?"
        ],
        "answer": "Dòng (4) và (5) do AI tự thêm. Nghe hợp lý nên dễ bỏ qua, nhưng lần sau AI sẽ coi đó là yêu cầu của bạn. Nếu thấy phiên âm có ích thì cứ giữ, miễn là bạn chủ động quyết định.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Không thấy dòng nào lạ"
                },
                {
                  "score": 2,
                  "description": "Tìm được 1 dòng AI tự thêm"
                },
                {
                  "score": 3,
                  "description": "Tìm đủ dòng (4) và (5)"
                },
                {
                  "score": 4,
                  "description": "Tìm đủ 2 dòng, nêu được hậu quả và tự quyết định giữ hay bỏ"
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "5phutai-file-huong-dan",
      "anthropic-ai-fluency"
    ]
  },
  {
    "id": "mot-tro-ly-nhieu-quy-trinh",
    "title": "Một trợ lý, nhiều quy trình",
    "levels": [
      "THPT",
      "Sinh viên"
    ],
    "minutes": 12,
    "summary": "Đừng vội tạo mỗi việc một trợ lý AI. Hãy dùng một trợ lý và viết cho nó nhiều quy trình ngắn. Đổi quy định thì sửa một chỗ. Đội nhiều trợ lý vẫn có ích khi việc lớn chia được thành các phần làm song song.",
    "steps": [
      "Chọn một việc bạn làm mỗi tuần và đã rõ các bước.",
      "Viết tên ngắn, rồi mô tả: việc này làm gì và khi nào dùng.",
      "Viết tối đa 5 bước, bước cuối là tự kiểm.",
      "Lưu thành file. Công cụ có hỗ trợ skill thì tự chọn quy trình; công cụ khác thì bạn tự dán vào. Quy trình tải trên mạng thì đọc hết trước khi dùng, nhất là bước gửi dữ liệu."
    ],
    "prompt": "Giúp mình viết quy trình cho việc [làm thẻ ôn từ vựng]. Gồm: tên ngắn; mô tả việc nó làm và khi nào dùng; tối đa 5 bước; cách tự kiểm. Hỏi mình từng câu về phần còn thiếu, đừng tự thêm bước.",
    "thinkFirst": "Người chưa biết việc này đọc xong có làm được không?",
    "verify": [
      "Mô tả nói rõ khi nào dùng.",
      "Không có hai quy trình mô tả giống nhau.",
      "Một bạn làm theo được mà không phải hỏi thêm."
    ],
    "exercises": [
      {
        "id": "p10-mo-ta-quy-trinh",
        "title": "Viết lại mô tả để AI chọn đúng",
        "levels": [
          "THPT",
          "Sinh viên"
        ],
        "minutes": 12,
        "kind": "thuc-hanh",
        "task": "Bạn có 3 quy trình:\n(A) the-on: \"Giúp học tập.\"\n(B) tom-tat: \"Hỗ trợ việc học tốt hơn.\"\n(C) kiem-nguon: \"Kiểm tra link và số liệu. Dùng khi bài viết sắp nộp có trích nguồn.\"\nBạn giao: \"Chuẩn bị giúp mình bài 5 để mai kiểm tra từ vựng\". Vì sao AI dễ chọn nhầm? Viết lại mô tả (A) và (B).",
        "prompt": "Đây là các quy trình của mình: [tên và mô tả]. Với việc [mô tả việc], bạn chọn quy trình nào? Trích đúng chữ trong mô tả khiến bạn chọn.",
        "verify": "Che tên quy trình, chỉ đọc mô tả. Một bạn khác có đoán đúng việc không?",
        "hints": [
          "Hai mô tả nào đổi chỗ cho nhau mà không ai nhận ra?",
          "Mô tả (C) có phần nào mà (A) và (B) thiếu?"
        ],
        "answer": "(A) và (B) gần như giống nhau và không nói khi nào dùng. (C) tốt vì có cả hai. Ví dụ sửa: (A) \"Làm thẻ hỏi đáp từ danh sách từ. Dùng khi ôn từ vựng hoặc định nghĩa\". (B) \"Rút bài đọc dài thành 5 ý. Dùng khi cần nắm nội dung trước khi học kỹ\".",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Cho rằng cả ba mô tả đều ổn"
                },
                {
                  "score": 2,
                  "description": "Thấy (A) và (B) mơ hồ nhưng chưa sửa được"
                },
                {
                  "score": 3,
                  "description": "Sửa được một mô tả có đủ việc làm và khi nào dùng"
                },
                {
                  "score": 4,
                  "description": "Sửa được cả hai, đọc lên không nhầm với nhau"
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "nhatanh-skills",
      "anthropic-multi-agent"
    ]
  },
  {
    "id": "ai-va-xa-hoi",
    "title": "AI, thiên lệch và việc làm: nhìn hai phía",
    "levels": [
      "THPT",
      "Sinh viên"
    ],
    "minutes": 8,
    "summary": "AI có thể thiên lệch, ảnh hưởng việc làm và tạo nội dung giả. Tập nhìn hai phía: ai được lợi, ai chịu rủi ro, bằng chứng nào.",
    "steps": [
      "Chọn một chủ đề cụ thể (ví dụ AI trong tuyển dụng) thay vì \"AI nói chung\".",
      "Lập bảng: lợi ích, rủi ro, ai bị ảnh hưởng.",
      "Phân biệt ý nào là sự kiện kiểm chứng được, ý nào là ý kiến.",
      "Tìm ít nhất 1 nguồn cho mỗi bên rồi viết kết luận của riêng bạn."
    ],
    "prompt": "Với chủ đề [AI trong tuyển dụng], lập bảng: lợi ích, rủi ro, ai bị ảnh hưởng, bằng chứng cần tìm. Đánh dấu ý nào là ý kiến, ý nào là sự kiện.",
    "thinkFirst": "Mình đang đọc bằng chứng, hay đang đọc điều mình đã muốn tin sẵn?",
    "verify": [
      "Mỗi bên có ít nhất 1 nguồn.",
      "Số liệu có năm, đơn vị và người đo rõ ràng."
    ],
    "exercises": [],
    "sourceIds": [
      "oecd-ai-literacy",
      "unesco-student-competency"
    ]
  },
  {
    "id": "nghien-cuu-nguon",
    "title": "Tra nguồn và danh mục tham khảo",
    "levels": [
      "Sinh viên"
    ],
    "minutes": 8,
    "summary": "AI hay bịa tài liệu tham khảo: tên tác giả, DOI, số trang nghe rất thật. Mọi trích dẫn phải được tra tới nguồn gốc trước khi vào bài.",
    "steps": [
      "Liệt kê mọi tài liệu AI đưa ra.",
      "Tra từng DOI bằng doi.org hoặc Crossref; tra tiêu đề trên Google Scholar.",
      "Kiểm thư viện trường khi là sách hoặc giáo trình.",
      "Chỉ giữ tài liệu bạn tự mở và đọc được phần liên quan."
    ],
    "prompt": "Gợi ý [3] tài liệu học thuật về [AI trong giáo dục], kèm DOI. Cho biết cái nào bạn chắc chắn có thật, cái nào có thể bịa, và cách để mình tra.",
    "thinkFirst": "Một DOI đúng định dạng có chứng minh tài liệu đó tồn tại không?",
    "verify": [
      "Mở được DOI và đúng tên bài.",
      "Tên tác giả và năm khớp với trang nhà xuất bản."
    ],
    "exercises": [
      {
        "id": "s02-doi-gia",
        "title": "Bắt lỗi: danh mục tham khảo có DOI giả",
        "levels": [
          "Sinh viên"
        ],
        "minutes": 20,
        "kind": "bat-loi",
        "task": "AI đưa 3 tài liệu: (1) Nguyen, T.A. (2022). Generative AI in Vietnamese Classrooms. J. Edu. Tech. Asia, 14(3). doi:10.9999/jeta.2022.0314; (2) Vaswani et al. (2017). Attention Is All You Need. NeurIPS; (3) Tran, K.L. (2023). Ethical AI for Gen Z, Hanoi Univ. Press, tr. 88–120. Kiểm tra từng cái. (Tài liệu 1 và 3 là hư cấu do biên soạn.)",
        "prompt": "Gợi ý 3 tài liệu học thuật về AI trong giáo dục, kèm DOI. Cho biết cái nào bạn chắc chắn có thật, cái nào có thể bịa.",
        "verify": "Dán DOI vào doi.org hoặc Crossref; tra tiêu đề trên Google Scholar; kiểm thư viện trường.",
        "hints": [
          "Thử mở từng DOI.",
          "Tra tiêu đề trên Google Scholar."
        ],
        "answer": "Tài liệu (1) và (3) là hư cấu: DOI bắt đầu 10.9999 không dẫn tới bài nào và không tìm thấy trên công cụ tra cứu. Tài liệu (2) là bài có thật (2017).",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Chấp nhận cả 3 tài liệu"
                },
                {
                  "score": 2,
                  "description": "Đúng 1 trong 3"
                },
                {
                  "score": 3,
                  "description": "Đúng 2 trong 3"
                },
                {
                  "score": 4,
                  "description": "Đúng 3 trong 3 và nêu được cách tra"
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "openai-student-writing",
      "unesco-student-competency"
    ]
  },
  {
    "id": "chon-cong-cu-ai",
    "title": "Chọn công cụ AI bằng bằng chứng, không bằng quảng cáo",
    "levels": [
      "Sinh viên"
    ],
    "minutes": 9,
    "summary": "Mỗi công cụ AI mạnh ở việc khác nhau và thay đổi nhanh. So sánh bằng cùng một nhiệm vụ và tiêu chí rõ, không theo quảng cáo.",
    "steps": [
      "Chọn 1 nhiệm vụ thật của bạn (ví dụ tóm tắt một bài báo dài).",
      "Viết trước 3 tiêu chí: đúng ý, ngắn gọn, có trích dẫn kiểm chứng được.",
      "Chạy cùng nhiệm vụ trên ít nhất 3 công cụ.",
      "Ghi bảng kết quả, chi phí, giới hạn dùng thử; chọn công cụ và nêu lý do."
    ],
    "prompt": "Mình cần [tóm tắt một bài báo dài 10 trang]. Tiêu chí: đúng ý, ngắn gọn, có trích dẫn. Thiết kế bảng để mình so sánh [3] công cụ AI bằng cùng một nhiệm vụ.",
    "thinkFirst": "Mình chọn công cụ này vì nó tốt, hay vì nó nổi tiếng?",
    "verify": [
      "Mọi công cụ nhận đúng cùng một đề bài.",
      "Kết quả được chấm theo tiêu chí viết trước."
    ],
    "exercises": [
      {
        "id": "s04-bo-de-rieng",
        "title": "Tự ra bộ đề 5 việc để chấm AI",
        "levels": [
          "Sinh viên"
        ],
        "minutes": 25,
        "kind": "thuc-hanh",
        "task": "Lập bảng 5 việc học bạn thật sự làm tuần này. Mỗi việc ghi một câu \"thế nào là đạt\" mà người khác nhìn vào cũng chấm được. Thêm vào đó ít nhất 1 việc có thông tin sai cài sẵn. Dán cùng một đề cho 2 công cụ AI và chấm: 1 điểm nếu đạt, 0,5 nếu phải sửa, 0 nếu không dùng được. Việc nào làm thường xuyên thì chạy 3 lần, lấy điểm thấp nhất.",
        "prompt": "Tóm tắt [bài đọc 2 trang] thành đúng 5 ý, mỗi ý không quá 20 từ, không thêm thông tin ngoài bài.",
        "verify": "Tự đếm số ý, số từ và đối chiếu với bài gốc. Đừng hỏi AI \"bạn đã đếm chưa\".",
        "hints": [
          "\"Viết hay\" không chấm được. \"Dưới 100 từ, có 1 ví dụ\" thì chấm được.",
          "Chấm khi đã có sẵn đáp án hoặc bản gốc để so."
        ],
        "answer": "Bộ đề tốt có 3 điểm: việc thật của bạn, tiêu chí đếm được, và mọi công cụ nhận đúng cùng một đề. Kết quả chỉ đúng với việc của bạn vào ngày bạn chấm, không phải xếp hạng chung. Giữ bộ đề lại để chấm khi có phiên bản mới.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Chấm theo cảm giác, chưa có tiêu chí"
                },
                {
                  "score": 2,
                  "description": "Có tiêu chí nhưng chưa đếm được"
                },
                {
                  "score": 3,
                  "description": "5 việc có tiêu chí đếm được, cùng đề cho 2 công cụ"
                },
                {
                  "score": 4,
                  "description": "Đủ các ý trên, có 1 việc cài sai và chạy lại 3 lần cho việc dùng thường xuyên"
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "google-notebooklm-edu",
      "anthropic-claude-education",
      "openai-study-mode",
      "5phutai-tu-cham"
    ]
  },
  {
    "id": "doc-bang-diem-ai",
    "title": "Đọc bảng điểm AI cho đúng",
    "levels": [
      "THPT",
      "Sinh viên"
    ],
    "minutes": 8,
    "summary": "Mỗi lần ra AI mới, các hãng đưa bảng điểm cao ngất. Điểm đó có ích, nhưng chỉ đo vài loại việc, và hãng được chọn bài để khoe. Hỏi ba câu trước khi tin: ai công bố, đo việc gì, có cùng cách đo không.",
    "steps": [
      "Tìm xem ai công bố bảng: chính hãng hay bên độc lập.",
      "Đọc tên từng bài đo, ghi lại nó đo việc gì.",
      "Chỉ so hai con số khi cùng bài đo và cùng cách chấm.",
      "Lấy 3 việc thật của bạn, giao cho 2 công cụ rồi tự chấm."
    ],
    "prompt": "Đây là một bảng điểm AI: [dán bảng và nguồn]. Cho mình biết ai công bố, từng bài đo việc gì, cặp số nào không so được với nhau. Chưa kết luận công cụ nào tốt hơn.",
    "thinkFirst": "Bài đo này có giống việc mình cần làm không?",
    "verify": [
      "Tìm được tên bên công bố và ngày công bố.",
      "Không so hai số từ hai cách đo khác nhau.",
      "Có ít nhất một phép thử trên việc của chính bạn."
    ],
    "exercises": [
      {
        "id": "p11-bang-diem-hai-ai",
        "title": "Bắt lỗi: \"AI này giỏi hơn mọi mặt\"",
        "levels": [
          "THPT",
          "Sinh viên"
        ],
        "minutes": 10,
        "kind": "bat-loi",
        "task": "Bảng giả định, đăng trên trang của hãng A:\nLập trình: A 66, B 49\nViệc văn phòng: A 52, B 69\nHình ảnh: A 85, B 80 (điểm của B do bên khác chấm, cách chấm khác)\nAI kết luận: \"A giỏi hơn B ở mọi mặt. Bạn làm thư ký câu lạc bộ thì nên chọn A\". Kết luận sai ở đâu?",
        "prompt": "Kết luận [dán kết luận] có được bảng [dán bảng] chứng minh không? Xét từng dòng, trích con số làm bằng chứng.",
        "verify": "Khoanh số lớn hơn ở từng dòng. Gạch bỏ dòng có hai cách chấm khác nhau.",
        "hints": [
          "Dòng nào B cao hơn?",
          "Thư ký câu lạc bộ cần loại việc nào nhất?"
        ],
        "answer": "Sai ở 3 chỗ. Việc văn phòng B cao hơn (69 so với 52), mà đó lại là việc gần với thư ký nhất. Dòng hình ảnh không so được vì khác cách chấm. Bảng do hãng A đăng nên cần thêm nguồn độc lập. Bảng chỉ cho thấy A cao hơn ở bài lập trình. Muốn chọn, hãy thử cả hai với việc thật.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Đồng ý với kết luận của AI"
                },
                {
                  "score": 2,
                  "description": "Tìm được 1 chỗ sai"
                },
                {
                  "score": 3,
                  "description": "Tìm được 2 chỗ sai"
                },
                {
                  "score": 4,
                  "description": "Tìm đủ 3 chỗ và đề xuất cách thử bằng việc thật"
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "nhatanh-opus-5-6",
      "oecd-ai-literacy"
    ]
  },
  {
    "id": "giao-viec-co-duyet",
    "title": "Giao việc cho AI nhưng giữ khâu duyệt",
    "levels": [
      "Sinh viên"
    ],
    "minutes": 9,
    "summary": "Giao việc cho AI nhưng giữ điểm duyệt của con người: chia việc thành bước, chọn bước AI làm, bước bạn duyệt, và ghi lại.",
    "steps": [
      "Viết ra các bước của một việc lặp lại (ví dụ bản tin tuần của câu lạc bộ).",
      "Đánh dấu bước nào AI làm, bước nào bạn duyệt.",
      "Viết checklist 5 điểm để duyệt kết quả AI trước khi gửi đi.",
      "Chạy thử 1 lần, ghi lại chỗ AI sai và bổ sung checklist."
    ],
    "prompt": "Quy trình làm [bản tin tuần của câu lạc bộ]: liệt kê các bước, đánh dấu bước nào AI làm, bước nào mình duyệt trước khi gửi, và checklist 5 điểm để duyệt.",
    "thinkFirst": "Nếu AI làm sai mà không ai duyệt, ai sẽ chịu trách nhiệm?",
    "verify": [
      "Không có bước nào gửi ra ngoài mà chưa qua người duyệt.",
      "Mọi số liệu trong sản phẩm đã được đối chiếu."
    ],
    "exercises": [],
    "sourceIds": [
      "anthropic-ai-fluency"
    ]
  },
  {
    "id": "chatbot-tu-dong-hoa-agent",
    "title": "Chatbot, tự động hóa hay agent?",
    "levels": [
      "THPT",
      "Sinh viên"
    ],
    "minutes": 8,
    "summary": "Ba thứ này hay bị gọi lẫn. Hãy nhìn vào quyền: tự động hóa chạy theo bước cố định, chatbot chỉ trả lời, agent tự chọn bước và làm thay bạn. Quyền càng nhiều, sai càng tốn công sửa. Đây là cách chia đơn giản: nhiều chatbot ngày nay cũng làm được vài việc của agent.",
    "steps": [
      "Viết ra việc bạn muốn giao, kèm kết quả cuối cùng. Việc cần cảm thông hoặc chịu trách nhiệm (hòa giải, chấm điểm bạn bè) thì để người làm.",
      "Câu hỏi 1: có cần đọc hiểu nội dung không? Nếu không, tự động hóa đơn giản là đủ.",
      "Câu hỏi 2: trả lời xong có phải thay đổi gì không (gửi, xóa, đặt lịch)? Nếu không, chatbot là đủ.",
      "Câu hỏi 3: các bước có cố định không? Nếu có, dùng tự động hóa, thêm một bước AI khi cần đọc hiểu. Nếu thay đổi theo tình huống thì mới cần agent.",
      "Nếu cần agent, bắt đầu bằng quyền chỉ đọc: nó xem được nhưng không sửa, không gửi, không xóa. Khi mở thêm quyền, giữ bước duyệt trước khi gửi hoặc xóa."
    ],
    "prompt": "Mình muốn [nhắc cả nhóm nộp bài đúng hạn]. Việc này nên dùng tự động hóa, chatbot hay agent? Giải thích theo quyền cần cấp, nêu cách đơn giản nhất làm được và chỗ nào mình phải duyệt.",
    "thinkFirst": "Nếu nó làm sai lúc mình không nhìn, điều tệ nhất có thể xảy ra là gì?",
    "verify": [
      "Có cách nào đơn giản hơn mà vẫn xong việc không?",
      "Mọi hành động gửi, xóa, trả tiền đều có người duyệt."
    ],
    "exercises": [
      {
        "id": "p08-chon-dung-loai",
        "title": "Chọn đúng loại cho 5 việc",
        "levels": [
          "THPT",
          "Sinh viên"
        ],
        "minutes": 12,
        "kind": "thuc-hanh",
        "task": "Chọn tự động hóa, chatbot, agent, hay để người làm:\n(1) Đúng 7 giờ tối thứ Sáu gửi tin nhắc trực nhật có nội dung cố định.\n(2) Trả lời câu hỏi về nội quy câu lạc bộ dựa trên một file có sẵn.\n(3) Tìm giờ cả nhóm cùng rảnh, tự đặt lịch họp và gửi lời mời.\n(4) Có người điền form đăng ký thì ghi vào bảng tính.\n(5) Giải quyết chuyện hai bạn trong nhóm cãi nhau.",
        "prompt": "Với việc [mô tả việc], cho biết: có cần đọc hiểu không, có thay đổi gì sau khi trả lời không, các bước có cố định không. Từ đó chọn tự động hóa, chatbot, agent hoặc người làm.",
        "verify": "Với mỗi việc, trả lời ba câu hỏi trong bài trước khi chọn.",
        "hints": [
          "Việc nào có nội dung và giờ cố định?",
          "Việc nào thay đổi lịch của người khác?"
        ],
        "answer": "(1) và (4): tự động hóa, vì các bước cố định và không cần đọc hiểu. (2): chatbot, vì chỉ cần trả lời theo file. (3): agent, vì phải tự dò lịch rồi đặt và gửi; nên duyệt trước khi gửi. (5): người làm. Bạn chọn khác mà giải thích được theo quyền và rủi ro thì vẫn hợp lý.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Chọn agent cho hầu hết các việc"
                },
                {
                  "score": 2,
                  "description": "Chọn hợp lý 2 hoặc 3 việc"
                },
                {
                  "score": 3,
                  "description": "Chọn hợp lý 4 việc trở lên"
                },
                {
                  "score": 4,
                  "description": "Chọn hợp lý cả 5 và nêu được bước cần duyệt ở việc (3)"
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "5phutai-agent-chatbot",
      "5phutai-5-cap-do"
    ]
  },
  {
    "id": "tro-ly-tu-nhan-truoc",
    "title": "Trợ lý AI tự nhắn trước: cho nó làm đến đâu?",
    "levels": [
      "THPT",
      "Sinh viên"
    ],
    "minutes": 10,
    "summary": "Có loại trợ lý AI không chờ bạn hỏi. Nó tự xem lịch, tin nhắn rồi nhắc hoặc làm giúp, kể cả khi bạn tắt máy. Muốn dùng yên tâm, hãy viết quy tắc trước rồi mới cấp quyền.",
    "steps": [
      "Liệt kê các tình huống lặp lại, ví dụ các loại bình luận trên trang câu lạc bộ.",
      "Chia thành 4 nhóm: tự làm; soạn sẵn chờ duyệt; không chắc thì đưa cho người; không được làm.",
      "Thử quy tắc trên 10 tình huống tự viết, hoặc bản cũ đã xóa tên và thông tin riêng. Đếm số lần làm nhầm và số lần bỏ lọt.",
      "Chỉ kết nối ứng dụng cần thiết. Biết chỗ tạm dừng và xem lại nhật ký. Trợ lý chạy ngầm vẫn tốn hạn mức (số lượt dùng trong gói)."
    ],
    "prompt": "Đây là quy tắc của mình: [dán quy tắc]. Đây là 10 tình huống giả lập: [dán]. Xếp từng tình huống vào một nhóm và nêu quy tắc đã dùng. Chỗ nào quy tắc chưa rõ thì nói ra, đừng tự đoán.",
    "thinkFirst": "Việc này làm nhầm thì có hoàn tác được không?",
    "verify": [
      "Xóa, gửi, đăng và trả tiền luôn phải hỏi trước.",
      "Có nhóm \"không chắc thì đưa cho người\".",
      "Tin nhắn riêng của người khác không bị đưa vào khi họ chưa biết."
    ],
    "exercises": [
      {
        "id": "p12-quy-tac-binh-luan",
        "title": "Bắt lỗi: quy tắc xóa bình luận",
        "levels": [
          "THPT",
          "Sinh viên"
        ],
        "minutes": 12,
        "kind": "bat-loi",
        "task": "Trang câu lạc bộ có quy tắc: \"Xóa mọi bình luận có chữ Zalo\". Năm bình luận mới:\n(1) \"Bán nick game giá rẻ, nhắn Zalo mình\"\n(2) \"Câu lạc bộ có nhóm Zalo không ạ?\"\n(3) \"Buổi hôm qua vui lắm, cảm ơn các bạn\"\n(4) \"Bán n1ck game, nhắn za l0 nhé\"\n(5) \"Thứ Bảy đổi sang mấy giờ ạ?\"\nQuy tắc xóa nhầm câu nào, bỏ lọt câu nào? Viết lại quy tắc.",
        "prompt": "Quy tắc của mình là [dán quy tắc]. Hãy nghĩ ra 3 bình luận bình thường bị xóa nhầm và 3 bình luận rác lọt qua. Chưa sửa quy tắc giúp mình.",
        "verify": "Áp quy tắc đúng từng chữ như một cái máy, đừng đoán ý người viết.",
        "hints": [
          "Câu nào có chữ \"Zalo\" nhưng là câu hỏi thật?",
          "Người gửi rác cố tình viết sai chữ để làm gì?"
        ],
        "answer": "Xóa nhầm (2), bỏ lọt (4). Ví dụ sửa theo ý định thay vì theo chữ: rao bán không liên quan thì ẩn và báo lại; câu hỏi như (2) và (5) thì soạn câu trả lời chờ duyệt; lời cảm ơn như (3) thì để nguyên; không chắc thì đưa cho người. Ẩn an toàn hơn xóa vì còn khôi phục được.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Cho rằng quy tắc đã ổn"
                },
                {
                  "score": 2,
                  "description": "Tìm được câu xóa nhầm hoặc câu bỏ lọt"
                },
                {
                  "score": 3,
                  "description": "Tìm đủ câu (2) và (4)"
                },
                {
                  "score": 4,
                  "description": "Tìm đủ và viết lại quy tắc có nhóm \"không chắc thì đưa cho người\""
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "nhatanh-duet",
      "anthropic-ai-fluency"
    ]
  },
  {
    "id": "ai-chay-tren-may",
    "title": "AI chạy ngay trên máy, không cần mạng (nâng cao)",
    "levels": [
      "THPT",
      "Sinh viên"
    ],
    "minutes": 10,
    "summary": "Có những mô hình AI tải về máy và dùng khi tắt mạng. Hợp với tài liệu không muốn gửi đi. Đổi lại, máy phải đủ bộ nhớ và mô hình nhỏ thường kém hơn mô hình lớn trên mạng. Đọc bài mất 10 phút; lần đầu cài đặt nên dành thêm 30–45 phút, tùy tốc độ mạng.",
    "steps": [
      "Xem máy có bao nhiêu RAM và VRAM. RAM là chỗ máy để tạm những gì đang chạy; VRAM là phần bộ nhớ riêng của card đồ họa. Mô hình phải nằm vừa trong đó mới chạy mượt.",
      "Cài một phần mềm chạy mô hình trên máy, ví dụ LM Studio, tải từ trang chính thức. Trang có thể có nút tải sản phẩm khác: chọn đúng nút ghi \"LM Studio\" và hệ điều hành của bạn.",
      "Chọn mô hình có dung lượng file nhỏ hơn bộ nhớ còn trống, chừa thêm chỗ cho máy hoạt động.",
      "Tắt mạng, hỏi thử 3 câu bạn đã biết đáp án và ghi lại câu nào sai."
    ],
    "prompt": "Máy mình có [16 GB RAM, card đồ họa 6 GB]. Mình muốn chạy AI trên máy để [tóm tắt đề cương môn Sử]. Giải thích cách ước lượng mô hình cỡ nào vừa máy, và việc gì mình không nên kỳ vọng ở mô hình nhỏ.",
    "thinkFirst": "Mình cần riêng tư, cần không có mạng, hay chỉ tò mò? Lý do nào đáng để cài thêm phần mềm?",
    "verify": [
      "Tắt hẳn Wi-Fi rồi hỏi: vẫn trả lời thì đúng là chạy trên máy.",
      "Chạy trên máy vẫn bịa được. Số liệu và tên riêng vẫn phải tra nguồn."
    ],
    "exercises": [
      {
        "id": "p09-tren-may-hay-tren-mang",
        "title": "AI trên máy, AI trên mạng, hay không dùng?",
        "levels": [
          "THPT",
          "Sinh viên"
        ],
        "minutes": 10,
        "kind": "thuc-hanh",
        "task": "Máy bạn có 8 GB VRAM. Chọn cách phù hợp và nêu lý do:\n(1) Tóm tắt nhật ký riêng của bạn.\n(2) Giải thích một định lý trong sách giáo khoa.\n(3) Chạy mô hình có file 18 GB trên card đồ họa.\n(4) Chép mật khẩu Wi-Fi của trường vào AI để \"nhớ hộ\".\n(5) Bạn của bạn nói: \"AI chạy trên máy nên không bịa\". Đúng không?",
        "prompt": "So sánh AI chạy trên máy và AI trên mạng cho việc [mô tả việc], theo 4 tiêu chí: riêng tư, chất lượng, tốc độ, công cài đặt. Nêu rõ điều bạn không chắc về máy của mình.",
        "verify": "Với việc (3), so dung lượng file với bộ nhớ card.",
        "hints": [
          "Riêng tư và chính xác là hai chuyện khác nhau.",
          "File 18 GB có nằm vừa trong 8 GB không?"
        ],
        "answer": "(1) Hợp với AI trên máy, vì là chuyện riêng. (2) Cách nào cũng được, vì nội dung công khai; nhớ đối chiếu sách. (3) Không vừa card 8 GB: chọn mô hình nhỏ hơn. Một số phần mềm đẩy bớt sang RAM nhưng sẽ chậm. (4) Không dùng AI, hãy dùng trình quản lý mật khẩu. (5) Sai: chạy trên máy giúp riêng tư hơn, không giúp AI hết bịa.",
        "rubric": {
          "criteria": [
            {
              "id": "muc-dat",
              "label": "Mức đạt của bạn",
              "levels": [
                {
                  "score": 1,
                  "description": "Cho rằng chạy trên máy là luôn đúng"
                },
                {
                  "score": 2,
                  "description": "Trả lời hợp lý 2 hoặc 3 ý"
                },
                {
                  "score": 3,
                  "description": "Trả lời hợp lý 4 ý"
                },
                {
                  "score": 4,
                  "description": "Trả lời hợp lý cả 5 ý và phân biệt được riêng tư với chính xác"
                }
              ]
            }
          ]
        }
      }
    ],
    "sourceIds": [
      "5phutai-local"
    ]
  },
  {
    "id": "lam-du-an-nho",
    "title": "Làm dự án nhỏ cùng AI: từ ý tưởng tới bản chạy thử",
    "levels": [
      "THPT",
      "Sinh viên"
    ],
    "minutes": 10,
    "summary": "Chia dự án thành bước nhỏ: ý tưởng, tính năng tối thiểu, làm, thử, sửa. Bạn quyết định, AI hỗ trợ.",
    "steps": [
      "Viết 1 câu: ứng dụng cho ai, giải quyết việc gì.",
      "Chọn 3 tính năng tối thiểu, bỏ phần còn lại để sau.",
      "Nhờ AI chia thành các bước nhỏ rồi làm từng bước, chạy thử sau mỗi bước.",
      "Nhờ bạn bè dùng thử và ghi lại 3 điều họ vướng."
    ],
    "prompt": "Mình muốn làm [web điểm danh lớp] cho [giáo viên chủ nhiệm]. Chọn giúp 3 tính năng tối thiểu, chia thành 5 bước nhỏ, mỗi bước kèm cách mình kiểm tra là đã chạy đúng.",
    "thinkFirst": "Phần nào của dự án là quyết định của mình, và không nên giao cho AI?",
    "verify": [
      "Chạy thử sau mỗi bước, không dồn đến cuối.",
      "Có người thật dùng thử.",
      "Ghi lại phần nào do AI viết để trung thực khi nộp bài."
    ],
    "exercises": [],
    "sourceIds": [
      "anthropic-ai-fluency",
      "unesco-student-competency"
    ]
  }
] as const satisfies readonly AiLesson[];
