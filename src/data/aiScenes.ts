// Animation minh họa và phần "Ngoài lớp học" cho từng bài Học cùng AI.
// Bổ sung theo đợt (mỗi đợt một chủ đề 8 bài). Bài chưa có dữ liệu thì trang đọc tự ẩn hai khối này.

/** Ai đang nói trong khung: em (học sinh), trợ lý AI, hoặc lời dẫn (bỏ trống). */
export type SceneSpeaker = 'em' | 'ai';
/** Sắc thái của khung: cảnh báo một lỗi hoặc xác nhận cách làm đúng. */
export type SceneTone = 'warn' | 'ok';

export interface SceneFrame {
  /** Một emoji minh họa, chỉ để trang trí (đọc màn hình bỏ qua). */
  icon: string;
  text: string;
  who?: SceneSpeaker;
  tone?: SceneTone;
}

export interface RealWorld {
  /** Tình huống đời thật ngoài lớp học, có số liệu hoặc chi tiết cụ thể. */
  situation: string;
  /** Những ai, nghề nào dùng kỹ năng này. */
  people: string;
  /** Thử thách nhỏ em làm được trong tuần. */
  challenge: string;
}

export interface AiScene {
  /** Tên ngắn của đoạn animation. */
  title: string;
  /** 3–5 khung, phát lần lượt. */
  frames: SceneFrame[];
  realWorld: RealWorld;
}

export const SCENE_FRAME_MIN = 3;
export const SCENE_FRAME_MAX = 5;

export const scenes: Partial<Record<number, AiScene>> = {
  // ── Chủ đề 1: Hỏi để tự hiểu bài ──────────────────────────────────────────
  1: {
    title: 'Giữ cân thăng bằng',
    frames: [
      { icon: '⚖️', text: 'Đĩa trái: 3 túi bi và 5 viên rời. Đĩa phải: 20 viên. Cân đang thăng bằng.' },
      { icon: '✋', who: 'em', text: 'Em lấy 5 viên rời ở đĩa trái ra.' },
      { icon: '⚠️', tone: 'warn', text: 'Đĩa phải vẫn còn 20 viên, cân lệch hẳn về bên phải.' },
      { icon: '🤖', who: 'ai', text: 'Gợi ý một bước: muốn cân thăng bằng trở lại, em làm gì với đĩa phải?' },
      { icon: '✅', tone: 'ok', text: 'Bớt 5 ở cả hai bên: 3x = 15, mỗi túi có x = 5 viên. Thử lại: 3 × 5 + 5 = 20.' },
    ],
    realWorld: {
      situation: 'Mẹ mua 3 bó rau cùng giá và một túi hành 5.000 đồng, hết 20.000 đồng. Viết 3x + 5 = 20 rồi bớt 5 ở cả hai vế, em biết mỗi bó rau 5.000 đồng.',
      people: 'Kế toán cửa hàng, kỹ sư tính tải trọng cầu, lập trình viên game cân chỉ số nhân vật đều dùng phương trình để giữ hai bên bằng nhau.',
      challenge: 'Tìm một hóa đơn ở nhà có nhiều món cùng giá. Viết phương trình, nhờ AI chỉ gợi ý một bước, rồi tự giải và thử lại.',
    },
  },
  2: {
    title: 'Chiếc bánh không biết nói dối',
    frames: [
      { icon: '🍰', text: 'Em ăn 1/3 chiếc bánh, rồi ăn thêm 1/4 chiếc bánh ấy.' },
      { icon: '🤖', who: 'ai', tone: 'warn', text: '“1/3 + 1/4 = 2/7. Em làm đúng rồi!”' },
      { icon: '📏', tone: 'warn', text: 'Ước lượng: 2/7 ≈ 0,29 còn 1/3 ≈ 0,33. Ăn thêm mà phần đã ăn lại ít đi?' },
      { icon: '🔪', who: 'em', text: 'Em cắt bánh thành 12 phần bằng nhau: 1/3 là 4 phần, 1/4 là 3 phần.' },
      { icon: '✅', tone: 'ok', text: '4 + 3 = 7 phần, tức 7/12. Lời khen không làm chiếc bánh thay đổi.' },
    ],
    realWorld: {
      situation: 'Công thức bánh cần 1/2 cốc sữa và 1/4 cốc nước. Cộng nhầm thành 2/6 thì em chỉ đong 1/3 cốc, chưa bằng một nửa lượng 3/4 cốc cần dùng.',
      people: 'Thợ làm bánh, dược sĩ pha thuốc, thợ mộc đo theo inch đều cộng phân số hằng ngày và luôn ước lượng trước để bắt lỗi.',
      challenge: 'Mỗi lần AI khen một đáp án trong tuần này, em ước lượng nhanh xem kết quả có hợp lý không. Ghi lại một lần em bắt được lỗi.',
    },
  },
  3: {
    title: 'Mép ảnh biết nhiều hơn em nghĩ',
    frames: [
      { icon: '📸', text: 'Em chụp cả tờ bài: tên, mã vào lớp, đề toán và số điện thoại phụ huynh.' },
      { icon: '🔍', tone: 'warn', text: 'Phóng to mép ảnh: ai nhận được ảnh cũng đọc được đủ bốn dòng.' },
      { icon: '✂️', text: 'Muốn tính diện tích, cần dòng nào? Chỉ dòng thứ ba.' },
      { icon: '⌨️', who: 'em', text: '“Vườn hình chữ nhật dài 8 m, rộng 5 m. Tính diện tích.”' },
      { icon: '✅', tone: 'ok', text: 'Đủ dữ kiện để giải, không lộ thông tin của em và gia đình.' },
    ],
    realWorld: {
      situation: 'Khi đăng ảnh giấy khen lên mạng, nhiều bạn để lộ ngày sinh, tên trường và mã học sinh. Kẻ xấu có thể ghép các chi tiết đó để giả danh em.',
      people: 'Nhân viên ngân hàng, y tá, chuyên viên bảo mật thông tin phải che dữ liệu cá nhân trước khi gửi tài liệu ra ngoài.',
      challenge: 'Chọn một ảnh em định gửi trong tuần. Liệt kê mọi thông tin cá nhân trong ảnh, rồi cắt hoặc gõ lại chỉ phần cần thiết.',
    },
  },
  4: {
    title: 'Từ “ôn giúp em” đến câu hỏi trúng đích',
    frames: [
      { icon: '💬', who: 'em', text: '“Ôn giúp em.”' },
      { icon: '❓', tone: 'warn', text: 'Môn nào? Còn bao lâu? Em hay sai ở đâu? Trợ lý phải tự đoán cả ba.' },
      { icon: '🎯', who: 'em', text: '“Mai kiểm tra Tin, còn 10 phút. Đố em 3 câu về tệp và thư mục, từng câu một.”' },
      { icon: '📁', who: 'ai', text: '“Câu 1: Trong thư mục Bài tập có thể chứa thêm thư mục Toán không?”' },
      { icon: '✅', tone: 'ok', text: 'Đúng chỗ yếu, vừa thời gian, có điểm dừng rõ ràng sau câu thứ ba.' },
    ],
    realWorld: {
      situation: 'Nhờ anh chị dạy nấu cơm, nói “nồi cơm điện, 2 bát gạo, cho 4 người ăn” sẽ nhận hướng dẫn đúng hơn hẳn “chỉ em nấu cơm”.',
      people: 'Bác sĩ khi hỏi bệnh, kỹ sư khi viết yêu cầu phần mềm, nhân viên chăm sóc khách hàng đều phải làm rõ mục tiêu, bối cảnh và giới hạn.',
      challenge: 'Trước bài kiểm tra tới, viết một câu nhờ ôn có đủ ba ý: chủ đề, thời gian còn lại và lỗi em hay mắc.',
    },
  },
  5: {
    title: 'Một tấm ảnh, hai khả năng',
    frames: [
      { icon: '📱', text: '21 giờ, nhóm lớp nhận ảnh ghi: “Ngày mai học sinh được nghỉ”.' },
      { icon: '🔎', tone: 'warn', text: 'Ảnh không có tên trường, không có ngày đăng, chỉ còn một logo.' },
      { icon: '🔀', text: 'Có thể là tin tuần trước, cũng có thể là tin của trường bên cạnh.' },
      { icon: '🌐', who: 'em', text: 'Em mở trang của trường và nhóm của cô chủ nhiệm để tìm bản gốc.' },
      { icon: '✅', tone: 'ok', text: 'Chưa thấy bản gốc thì nhắn: “Mình chưa xác nhận được, đang chờ cô chủ nhiệm.”' },
    ],
    realWorld: {
      situation: 'Mùa mưa bão, tin “nghỉ học” giả lan rất nhanh. Có phụ huynh đã cho con ở nhà rồi mới biết trường vẫn học bình thường.',
      people: 'Phóng viên, biên tập viên tin tức và người phụ trách truyền thông của trường luôn tìm nguồn gốc trước khi đăng tin.',
      challenge: 'Lần tới gặp tin gấp trong nhóm, em ghi ba ý: ai đăng, đăng ngày nào, bản gốc ở đâu. Thiếu một ý thì chưa chia sẻ.',
    },
  },
  6: {
    title: 'Hành trình của một giọt nước',
    frames: [
      { icon: '📓', text: 'Vở có bốn dòng: ① bốc hơi, ② ngưng tụ thành mây, ③ mưa, ④ nước về sông, biển.' },
      { icon: '🤖', who: 'ai', text: 'Sơ đồ AI đưa ra: Biển → Hơi nước → Mây → Biển.' },
      { icon: '💧', tone: 'warn', text: 'Lần theo một giọt nước: từ mây về biển bằng cách nào? Sơ đồ đã bỏ mất bước ③.' },
      { icon: '🧩', who: 'em', text: 'Em thêm nhánh “Mưa” và ghi số ③ lên mũi tên.' },
      { icon: '✅', tone: 'ok', text: 'Mỗi nhánh đều có số dòng nguồn. Nhánh nào thiếu số là chỗ cần hỏi lại.' },
    ],
    realWorld: {
      situation: 'Trước kỳ thi, em gom ghi chép 3 tuần môn Khoa học tự nhiên thành sơ đồ một trang, mỗi nhánh ghi số trang vở để tra lại khi quên.',
      people: 'Luật sư ghi chú điều luật, nhà nghiên cứu tóm tắt tài liệu, quản lý dự án vẽ sơ đồ công việc đều gắn nguồn cho từng ý.',
      challenge: 'Chọn một bài vừa học, vẽ sơ đồ tối đa 6 nhánh. Ghi số dòng hoặc số trang nguồn lên mỗi nhánh.',
    },
  },
  7: {
    title: 'Hai câu hỏi đổi cả đoạn văn',
    frames: [
      { icon: '✏️', who: 'em', text: '“Thư viện rất hay vì có nhiều cái hay.”' },
      { icon: '🤖', who: 'ai', text: '“Lần gần nhất đến thư viện, em đã làm gì?”' },
      { icon: '💭', who: 'em', text: '“Em tìm được cuốn sách về sao Hỏa ở kệ cuối.”' },
      { icon: '🤖', who: 'ai', text: '“Chi tiết nào khiến em còn nhớ buổi đó?”' },
      { icon: '✅', tone: 'ok', text: 'Em tự viết: “Ở kệ cuối thư viện, em đọc cuốn sách về sao Hỏa đến hết giờ ra chơi.”' },
    ],
    realWorld: {
      situation: 'Viết lời giới thiệu vào câu lạc bộ, “Em rất thích lập trình” kém thuyết phục hơn “Em đã làm game bắt bóng bằng Scratch với 3 màn chơi”.',
      people: 'Nhà báo, người viết quảng cáo, người viết hồ sơ xin học bổng đều thay lời khen chung chung bằng chi tiết cụ thể.',
      challenge: 'Tìm một câu chung chung trong bài văn gần nhất. Nhờ AI chỉ hỏi em hai câu, rồi tự viết lại bằng một chi tiết thật.',
    },
  },
  8: {
    title: 'Phản ví dụ trên giấy ô vuông',
    frames: [
      { icon: '🤖', who: 'ai', tone: 'warn', text: '“Hai hình đều có bốn góc vuông, nên hình chữ nhật nào cũng là hình vuông.”' },
      { icon: '❌', who: 'em', text: '“Sai rồi.” Bạn ấy vẫn không biết mình sai ở đâu.' },
      { icon: '📐', who: 'em', text: 'Em vẽ hai hình: một hình 3 × 3 ô, một hình 5 × 3 ô.' },
      { icon: '📏', who: 'em', text: '“So hai cạnh kề nhé: hình thứ hai có cạnh 5 ô và 3 ô.”' },
      { icon: '✅', tone: 'ok', text: 'Một phản ví dụ rõ ràng giúp bạn tự sửa: hình vuông cần thêm bốn cạnh bằng nhau.' },
    ],
    realWorld: {
      situation: 'Em trai tin “cá voi là cá vì sống dưới nước”. Em đưa phản ví dụ: cá voi thở bằng phổi và nuôi con bằng sữa, giống chó mèo hơn giống cá.',
      people: 'Giáo viên, kiểm thử viên phần mềm (tester) và nhà khoa học đều tìm phản ví dụ để kiểm tra một khẳng định.',
      challenge: 'Nhờ AI đóng vai bạn đang hiểu sai một khái niệm em vừa học. Giảng lại bằng một phản ví dụ trong không quá 30 giây.',
    },
  },

  // ── Chủ đề 2: Giữ quyền quyết định và bảo vệ dữ liệu ──────────────────────
  9: {
    title: 'Từ “giỏi AI” đến một việc 15 phút',
    frames: [
      { icon: '💬', who: 'em', text: '“Em muốn giỏi AI.”' },
      { icon: '❓', tone: 'warn', text: 'Giỏi đến đâu? Đo bằng gì? Mục tiêu này chưa có điểm bắt đầu lẫn điểm kết thúc.' },
      { icon: '🤖', who: 'ai', text: '“Khi tự học, việc nào khiến em thấy khó nhất?”' },
      { icon: '📝', who: 'em', text: '“Làm slide. Trong 15 phút, em vẽ 3 trang về tiết kiệm điện, mỗi trang một ý.”' },
      { icon: '✅', tone: 'ok', text: 'Giữ bản đầu. Cuối tuần cất máy, kể lại từng trang để biết mình tiến bộ ở đâu.' },
    ],
    realWorld: {
      situation: 'Bạn Huy muốn “chơi đàn giỏi”. Bạn đổi thành “tập trơn 8 nhịp đầu bài Happy Birthday trong 15 phút”, ghi âm bản đầu rồi so lại sau 5 ngày.',
      people: 'Huấn luyện viên thể thao, giáo viên dạy kèm và quản lý dự án đều chia mục tiêu lớn thành việc nhỏ đo được.',
      challenge: 'Chọn một kỹ năng em muốn giỏi hơn. Viết một thử thách 15 phút, ghi cách đo và ngày thử lại vào lịch.',
    },
  },
  10: {
    title: 'Máy nhìn con mèo hay nhìn cái ghế?',
    frames: [
      { icon: '🐱', text: 'Ảnh mèo dùng để dạy máy đều chụp trên ghế đỏ. Ảnh chó đều chụp ở bãi cỏ.' },
      { icon: '🤖', who: 'ai', text: '“Tôi đã học xong và đoán đúng mọi ảnh cũ.”' },
      { icon: '🐶', tone: 'warn', text: 'Đưa ảnh một chú chó nằm trên ghế đỏ, máy trả lời “mèo”.' },
      { icon: '🔍', who: 'em', text: '“Có khi máy chú ý màu nền nhiều hơn con vật.”' },
      { icon: '✅', tone: 'ok', text: 'Lời giải thích tốt nói cả giới hạn: gặp ảnh khác hẳn ví dụ đã học, máy có thể nhầm.' },
    ],
    realWorld: {
      situation: 'Ứng dụng nhận diện cây trên điện thoại có thể gọi sai tên một loài cây ít gặp, vì trong dữ liệu học có rất ít ảnh của loài đó.',
      people: 'Kỹ sư dữ liệu, bác sĩ đọc phim X-quang có AI hỗ trợ và người kiểm định sản phẩm đều thử máy với ảnh “lạ” trước khi tin kết quả.',
      challenge: 'Dùng một ứng dụng nhận diện ảnh. Thử 3 ảnh dễ và 3 ảnh khó, ghi lại lần nào máy nhầm và vì sao em nghĩ vậy.',
    },
  },
  11: {
    title: 'Soạn xong chưa phải là đã nộp',
    frames: [
      { icon: '🤖', who: 'ai', text: '“Tôi đã soạn xong bài của nhóm em.”' },
      { icon: '🙋', who: 'em', text: 'Bạn cùng nhóm hỏi: “Thế cô đã nhận được chưa?”' },
      { icon: '🧭', text: 'Đường đi của bài: soạn nháp → lưu tệp → nộp trên hệ thống lớp.' },
      { icon: '⚠️', tone: 'warn', text: 'Trợ lý chỉ soạn chữ, chưa kết nối với lớp học. Nó không thể bấm “Nộp” thay em.' },
      { icon: '✅', tone: 'ok', text: 'Em mở trang nộp bài, kiểm tra trạng thái “Đã nộp” và giờ nộp ghi trên hệ thống.' },
    ],
    realWorld: {
      situation: 'Chuyển khoản học phí, ứng dụng báo “Đang xử lý” chưa có nghĩa tiền đã đến. Phụ huynh vẫn cần biên nhận hoặc xác nhận của nhà trường.',
      people: 'Kế toán, thủ kho và quản trị hệ thống đều đối chiếu dấu vết ở nơi việc thật sự diễn ra thay vì tin lời báo.',
      challenge: 'Lần nộp bài trực tuyến tới, chụp màn hình trạng thái “Đã nộp” kèm giờ nộp. Không thấy trạng thái đó thì hỏi giáo viên trước hạn.',
    },
  },
  12: {
    title: 'Chiếc hộp “Được xem”',
    frames: [
      { icon: '📂', text: 'Thư mục chung có 4 tệp: BaoCao.pptx, TieuChi.pdf, AnhGiaDinh.jpg, DanhBa.xlsx.' },
      { icon: '🤖', who: 'ai', tone: 'warn', text: '“Hãy cho tôi quyền sửa toàn bộ ổ đĩa để kiểm tra slide.”' },
      { icon: '🤔', who: 'em', text: 'Đối chiếu báo cáo với tiêu chí chấm thì thật sự cần những tệp nào?' },
      { icon: '📦', who: 'em', text: 'Em chỉ bỏ BaoCao.pptx và TieuChi.pdf vào hộp “Được xem”.' },
      { icon: '✅', tone: 'ok', text: 'Chỉ đọc, đúng hai tệp. Ảnh gia đình và danh bạ nằm ngoài hộp.' },
    ],
    realWorld: {
      situation: 'Một ứng dụng đèn pin xin quyền đọc danh bạ và vị trí. Đèn pin không cần những quyền đó để bật sáng, nên em có thể từ chối.',
      people: 'Quản trị mạng, chuyên viên an ninh mạng và người quản lý hồ sơ bệnh viện đều cấp quyền tối thiểu cho từng việc.',
      challenge: 'Mở phần cài đặt quyền trên điện thoại cùng bố mẹ. Tìm một ứng dụng đang có quyền thừa và tắt quyền đó.',
    },
  },
  13: {
    title: 'Giọng quen, yêu cầu lạ',
    frames: [
      { icon: '🎧', text: 'Tin thoại giọng y hệt lớp trưởng: “Chuyển 150.000 đồng tiền áo lớp trong 5 phút nhé.”' },
      { icon: '🤫', tone: 'warn', text: 'Tin tiếp theo: “Đừng gọi lại, mình đang bận.”' },
      { icon: '🚩', tone: 'warn', text: 'Hai dấu hiệu đáng ngờ: thúc giục gấp và yêu cầu giữ kín.' },
      { icon: '📞', who: 'em', text: 'Em dừng lại, hỏi cô chủ nhiệm qua số điện thoại đã lưu từ trước.' },
      { icon: '✅', tone: 'ok', text: 'Không chuyển tiền, không gửi mã xác nhận cho đến khi xác minh qua kênh quen thuộc.' },
    ],
    realWorld: {
      situation: 'Nhiều gia đình nhận cuộc gọi giả giọng người thân báo “đang gặp nạn, cần tiền gấp”. Kẻ gian dùng sự hoảng hốt để người nghe không kịp kiểm tra.',
      people: 'Nhân viên ngân hàng, lực lượng phòng chống lừa đảo và nhân viên tổng đài đều được dạy dừng lại và xác minh qua kênh thứ hai.',
      challenge: 'Cùng gia đình đặt một câu hỏi bí mật chỉ người nhà biết, dùng khi có cuộc gọi hay tin nhắn đòi tiền gấp.',
    },
  },
  14: {
    title: 'Hạn chót không phải ngày duy nhất',
    frames: [
      { icon: '📅', text: 'Thông báo ghi “Submit by Friday”. Bản dịch AI: “Chỉ nộp vào thứ Sáu”.' },
      { icon: '⚠️', tone: 'warn', text: 'Theo bản dịch này, Minh nộp thứ Năm cũng bị coi là sai ngày.' },
      { icon: '📖', who: 'em', text: '“by” nghĩa là “chậm nhất vào”. Nộp thứ Năm vẫn trước hạn.' },
      { icon: '⏰', tone: 'warn', text: 'Câu gốc chưa nói giờ chốt: 7 giờ sáng hay 23 giờ 59 thứ Sáu?' },
      { icon: '✅', tone: 'ok', text: 'Dịch “Nộp chậm nhất vào thứ Sáu”, rồi hỏi lại: “What time on Friday is the deadline?”' },
    ],
    realWorld: {
      situation: 'Hồ sơ du học ghi “Apply by March 15”. Nộp từ tháng Hai vẫn hợp lệ, nhưng phải xem múi giờ: 23 giờ 59 ở bờ Đông nước Mỹ đã là gần trưa ngày 16 ở Việt Nam.',
      people: 'Biên dịch viên, nhân viên xuất nhập khẩu và luật sư hợp đồng đều đọc kỹ từng giới từ chỉ thời hạn.',
      challenge: 'Tìm một thông báo tiếng Anh có hạn chót. Dịch bằng AI, rồi tự kiểm tra lại từ chỉ thời gian và ghi giờ chốt.',
    },
  },
  15: {
    title: 'Thẻ hỏi một ý, tự chấm ngay',
    frames: [
      { icon: '🗂️', tone: 'warn', text: 'Thẻ cũ: “Kể mọi điều em biết về máy tính.” Che mặt sau vẫn không biết mình đúng chưa.' },
      { icon: '📝', text: 'Ghi chú: ① Bàn phím nhập dữ liệu. ② Màn hình hiển thị hình ảnh. ③ Loa phát âm thanh.' },
      { icon: '🔄', who: 'em', text: 'Thẻ mới: “Theo dòng ②, thiết bị nào hiển thị hình ảnh?” Mặt sau: “Màn hình (②)”.' },
      { icon: '🔁', who: 'em', text: 'Đổi chiều một thẻ: “Loa dùng để làm gì?” để luyện nhớ chức năng.' },
      { icon: '✅', tone: 'ok', text: 'Mỗi thẻ một ý và có số dòng nguồn. Tuần sau chỉ cần thay dữ liệu, giữ nguyên câu lệnh mẫu.' },
    ],
    realWorld: {
      situation: 'Ôn 20 từ vựng tiếng Anh mỗi tuần bằng thẻ hai mặt, em chỉ học lại những thẻ trả lời sai, nhanh hơn nhiều so với đọc lại cả trang sách.',
      people: 'Sinh viên y khoa ôn thuật ngữ, phi công ôn quy trình kiểm tra và người học ngoại ngữ đều dùng thẻ hỏi một ý để tự chấm.',
      challenge: 'Làm 6 thẻ cho bài em sắp kiểm tra. Mỗi ngày trong tuần, tự kiểm tra 3 phút và đánh dấu thẻ trả lời sai.',
    },
  },
  16: {
    title: 'Ba lượt hỏi, một khái niệm',
    frames: [
      { icon: '🤖', who: 'ai', text: '“Lượt 1: x = 2 rồi x = x + 3. Vậy x bằng mấy?”' },
      { icon: '💭', who: 'em', tone: 'warn', text: '“Vô lý, hai vế đâu có bằng nhau!”' },
      { icon: '🤖', who: 'ai', text: '“Lượt 2: dấu = trong Python là phép gán. Máy tính 2 + 3 trước, rồi lưu 5 vào x.”' },
      { icon: '🧮', who: 'em', text: '“Lượt 3: x = 4, x = x * 2, x = x - 1. Vậy x lần lượt là 4, 8, 7.”' },
      { icon: '✅', tone: 'ok', text: 'Ba lượt đủ cho một ý: hỏi trước, sửa đúng lỗi chính, rồi tự làm ví dụ mới.' },
    ],
    realWorld: {
      situation: 'Biến giống ô điểm trong game: diem = diem + 10 nghĩa là lấy điểm hiện tại cộng 10 rồi ghi đè lên. Mỗi lần nhặt đồng xu, ô điểm lại được cập nhật.',
      people: 'Lập trình viên game, kỹ sư phần mềm ngân hàng khi cập nhật số dư và người làm bảng tính đều dùng phép gán mỗi ngày.',
      challenge: 'Tuần này, đặt giới hạn 3 lượt khi hỏi AI về một bài khó. Ghi lại lượt nào giúp em hiểu nhất.',
    },
  },
};

/** Danh sách id bài đã có đủ animation và phần ứng dụng thực tế. */
export const sceneIds = () =>
  Object.keys(scenes).map(Number).filter(id => scenes[id]).sort((a, b) => a - b);
