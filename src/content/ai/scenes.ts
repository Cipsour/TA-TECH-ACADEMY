// Animation minh họa và phần "Ngoài lớp học" cho từng bài Học cùng AI.
// Đủ 48/48 bài. Bài mới thêm vào thư viện cần có mục ở đây; thiếu thì trang đọc tự ẩn hai khối này.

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
  // ── Chủ đề 3: Làm sản phẩm từ dữ liệu ─────────────────────────────────────
  17: {
    title: 'Đếm lượt hay đếm người?',
    frames: [
      { icon: '📊', text: 'Thứ Hai có 12 lượt mượn sách. Thứ Ba có 18 lượt mượn.' },
      { icon: '🤖', who: 'ai', tone: 'warn', text: '“Thứ Ba thư viện đón thêm 6 bạn.”' },
      { icon: '🔁', who: 'em', text: 'Một lượt là một lần mượn. Cùng một bạn có thể quay lại quầy lần nữa.' },
      { icon: '👥', text: 'Thứ Ba có thể chỉ 9 bạn, mỗi bạn mượn 2 lần: vẫn đúng 18 lượt.' },
      { icon: '✅', tone: 'ok', text: '“Lượt mượn tăng 6, tức tăng 50%.” Chưa đủ dữ liệu để nói số người tăng.' },
    ],
    realWorld: {
      situation: 'Một video có 10.000 lượt xem có thể chỉ do 4.000 người xem, vì nhiều người mở lại nhiều lần. Báo cáo nhầm đơn vị khiến người đọc đánh giá sai.',
      people: 'Chuyên viên phân tích dữ liệu, nhà báo dữ liệu và người làm marketing luôn ghi rõ đơn vị: lượt, người hay đơn hàng.',
      challenge: 'Tìm một con số thống kê trên báo hoặc mạng xã hội. Khoanh đơn vị của nó và viết một điều con số đó chưa cho em biết.',
    },
  },
  18: {
    title: 'Trục bắt đầu ở đâu?',
    frames: [
      { icon: '📊', text: 'Hai cột 48 và 50 lượt, trục đứng bắt đầu ở 46.' },
      { icon: '👀', tone: 'warn', text: 'Nhìn nhanh: cột thứ hai cao gấp đôi cột thứ nhất.' },
      { icon: '🧮', who: 'em', text: 'Đọc số: 50 − 48 chỉ chênh 2 lượt, khoảng 4%.' },
      { icon: '📏', who: 'em', text: 'Vẽ lại với trục bắt đầu từ 0: hai cột gần như cao bằng nhau.' },
      { icon: '✅', tone: 'ok', text: 'Ghi rõ mốc đầu trục và đơn vị, để hình không nói khác với số.' },
    ],
    realWorld: {
      situation: 'Quảng cáo khoe “pin dùng lâu hơn hẳn” bằng hai cột 10 giờ và 11 giờ, trục bắt đầu ở 9 giờ. Thực tế chỉ hơn 1 giờ, tức 10%.',
      people: 'Nhà báo dữ liệu, chuyên viên phân tích tài chính và người làm báo cáo cho lãnh đạo đều kiểm tra trục trước khi đọc biểu đồ.',
      challenge: 'Tìm một biểu đồ cột trên mạng hoặc trong sách. Xem trục bắt đầu ở đâu, rồi viết một câu chú thích trung thực.',
    },
  },
  19: {
    title: 'Từ 30 phiếu đến một kết luận vừa sức',
    frames: [
      { icon: '📋', text: '30 phiếu của một lớp: 18 bóng đá, 9 cầu lông, 3 môn khác.' },
      { icon: '🤖', who: 'ai', tone: 'warn', text: 'Tiêu đề slide được gợi ý: “Cả trường mê bóng đá”.' },
      { icon: '❓', who: 'em', text: '“30 phiếu này mới hỏi một lớp thôi mà.”' },
      { icon: '🖼️', who: 'em', text: 'Slide 2: Bóng đá 60% (18/30). Cầu lông 30% (9/30). Khác 10% (3/30).' },
      { icon: '✅', tone: 'ok', text: 'Slide 3 ghi giới hạn: “Kết quả của một lớp, chưa đại diện cho cả trường.”' },
    ],
    realWorld: {
      situation: 'Một cửa hàng hỏi 20 khách quen rồi quảng cáo “90% khách hàng hài lòng”. Người đọc cần biết 90% của bao nhiêu người và ai đã được hỏi.',
      people: 'Nhà nghiên cứu thị trường, cán bộ thống kê và nhà khoa học xã hội luôn ghi cỡ mẫu cạnh tỷ lệ phần trăm.',
      challenge: 'Khảo sát ít nhất 10 bạn về một câu hỏi. Trình bày kết quả có số phiếu cạnh phần trăm và một câu nêu giới hạn.',
    },
  },
  20: {
    title: 'Hai màn hình, hai quyền xem',
    frames: [
      { icon: '📰', text: 'Áp phích “Ngày hội đọc”: 8 giờ sáng thứ Bảy, tại thư viện, ghi chú “Bạn A chưa nộp tiền”.' },
      { icon: '🔒', tone: 'warn', text: 'Chỉ khóa quyền sửa là chưa đủ: khách có quyền xem vẫn đọc được ghi chú nội bộ.' },
      { icon: '🖥️', who: 'em', text: 'Màn hình ban tổ chức: giữ đủ bốn phần.' },
      { icon: '📱', who: 'em', text: 'Màn hình của khách: chỉ còn tên sự kiện, giờ và địa điểm.' },
      { icon: '✅', tone: 'ok', text: 'Em tạo một bản sạch riêng để chia sẻ. Ghi chú tiền nong ở lại trong nhóm.' },
    ],
    realWorld: {
      situation: 'Gửi bảng danh sách lớp để mời họp phụ huynh, chỉ cần tên và giờ họp. Cột số điện thoại và ghi chú học phí nên xóa khỏi bản gửi đi.',
      people: 'Thư ký, nhân viên nhân sự và người tổ chức sự kiện thường giữ một bản nội bộ và một bản công khai riêng.',
      challenge: 'Trước khi chia sẻ một tài liệu nhóm, mở chế độ xem của người nhận và đọc lại từ đầu đến cuối như một người ngoài.',
    },
  },
  21: {
    title: 'Ba cảnh tìm số 9',
    frames: [
      { icon: '🃏', text: 'Cảnh 1: năm thẻ đã sắp tăng dần: 2, 4, 7, 9, 12.' },
      { icon: '👉', who: 'em', text: 'Cảnh 2: chỉ vào thẻ giữa là 7. Số 9 lớn hơn 7, bỏ nửa bên trái.' },
      { icon: '✋', who: 'em', text: 'Cảnh 3: còn 9 và 12, chọn số giữa bên trái là 9. Tìm thấy!' },
      { icon: '⚠️', tone: 'warn', text: 'Nếu dãy chưa sắp xếp, ví dụ 9, 2, 7, 4, 12, thì không được bỏ nửa nào cả.' },
      { icon: '✅', tone: 'ok', text: 'Mỗi bước bỏ được một nửa, nhưng chỉ khi dãy đã sắp tăng dần.' },
    ],
    realWorld: {
      situation: 'Tra từ điển giấy, em mở khoảng giữa, thấy vần “M” thì biết từ “sách” nằm phía sau. Mỗi lần lật bỏ được khoảng nửa số trang còn lại.',
      people: 'Lập trình viên, kỹ sư cơ sở dữ liệu và người dò lỗi trong mã (thử từng nửa đoạn mã) đều dùng ý tưởng chia đôi.',
      challenge: 'Chơi “đoán số từ 1 đến 100” với bạn. Đoán theo kiểu chia đôi và đếm xem em cần nhiều nhất bao nhiêu lượt.',
    },
  },
  22: {
    title: 'Một câu sai thành một bài học',
    frames: [
      { icon: '🎮', who: 'em', text: 'Em nhập 7 cho phép tính 3 × 4.' },
      { icon: '❌', tone: 'warn', text: 'Ứng dụng báo “Sai” rồi chuyển câu. Em không biết mình đã cộng 3 với 4.' },
      { icon: '💡', who: 'em', text: 'Em bấm “Gợi ý”: hiện ba hộp, mỗi hộp bốn chấm.' },
      { icon: '🔢', who: 'em', text: 'Em đếm 4, 8, 12 rồi sửa đáp án thành 12.' },
      { icon: '✅', tone: 'ok', text: 'Gợi ý cách nhóm đồ vật mà chưa lộ đáp án. Mỗi câu đúng chỉ được cộng 1 điểm.' },
    ],
    realWorld: {
      situation: 'Một ứng dụng học ngoại ngữ tốt không chỉ báo “Sai” mà còn gạch chân chữ viết nhầm, để em biết sửa ở đâu trước khi làm câu tiếp.',
      people: 'Nhà thiết kế trò chơi giáo dục, nhà thiết kế trải nghiệm người dùng (UX) và giáo viên đều thiết kế phản hồi giúp người học tự sửa.',
      challenge: 'Chọn một ứng dụng học em đang dùng. Cố tình trả lời sai một câu và ghi lại: ứng dụng có cho em biết sai ở đâu không?',
    },
  },
  23: {
    title: '31 bạn, không ai bị bỏ quên',
    frames: [
      { icon: '🧮', text: '31 chia 5, lấy phần nguyên được 6 nhóm.' },
      { icon: '⚠️', tone: 'warn', text: '6 nhóm × 5 bạn chỉ có 30 chỗ. Một bạn bị bỏ quên.' },
      { icon: '🃏', who: 'em', text: 'Em phát lần lượt 31 thẻ vào 7 nhóm, hết vòng lại quay về nhóm đầu.' },
      { icon: '👥', who: 'em', text: 'Kết quả: 3 nhóm 5 bạn và 4 nhóm 4 bạn.' },
      { icon: '✅', tone: 'ok', text: 'Đủ 31 bạn, mỗi bạn một nhóm, hai nhóm bất kỳ chênh nhau nhiều nhất 1 bạn.' },
    ],
    realWorld: {
      situation: 'Chuyến tham quan có 45 học sinh, mỗi xe 16 chỗ. Lấy phần nguyên 45 : 16 được 2 xe, chỉ chở 32 người. Phải thuê 3 xe.',
      people: 'Người điều phối sự kiện, nhân viên xếp lịch và lập trình viên viết phần mềm chia ca đều làm tròn lên và thử các trường hợp biên.',
      challenge: 'Tính số bàn cho một bữa tiệc: có bao nhiêu khách, mỗi bàn mấy người? Thử với số khách vừa chia hết và số khách dư 1 người.',
    },
  },
  24: {
    title: 'Khóa đúng bản sách, không khóa cả tên sách',
    frames: [
      { icon: '📚', text: 'Thư viện có 2 cuốn Dế Mèn, dán mã S01 và S02.' },
      { icon: '🙋', text: 'Bạn A mượn S01. Thẻ S01 lật sang “Đang mượn”.' },
      { icon: '🤖', who: 'ai', tone: 'warn', text: '“Hãy khóa luôn tên sách Dế Mèn.” Như vậy S02 trên kệ cũng không ai mượn được.' },
      { icon: '🔄', who: 'em', text: 'Em chỉ lật thẻ đúng mã: S01 “Đang mượn”, S02 vẫn “Còn trên kệ”.' },
      { icon: '✅', tone: 'ok', text: 'Nút Mượn chỉ bấm được khi bản sách còn trên kệ, nút Trả chỉ khi bản đó đang được mượn.' },
    ],
    realWorld: {
      situation: 'Rạp chiếu phim khóa từng ghế, không khóa cả suất chiếu. Ghế G5 đã bán thì ghế G6 bên cạnh vẫn đặt được.',
      people: 'Lập trình viên hệ thống đặt vé, quản lý kho hàng và thủ thư đều theo dõi trạng thái từng món đồ theo mã riêng.',
      challenge: 'Liệt kê các trạng thái của một món đồ em hay cho bạn mượn, như “ở nhà”, “bạn đang mượn”, “cần sửa”. Vẽ mũi tên giữa các trạng thái.',
    },
  },
  // ── Chủ đề 4: Giao việc và giới hạn quyền ─────────────────────────────────
  25: {
    title: 'Thẻ ba dòng đầu buổi học',
    frames: [
      { icon: '💬', who: 'em', text: '“Độ dốc của đường thẳng là gì ạ?”' },
      { icon: '🤖', who: 'ai', tone: 'warn', text: '“Ta tính đạo hàm của hàm số…” Kiến thức lớp 11, trong khi em học lớp 8.' },
      { icon: '🗂️', who: 'em', text: 'Em dán thẻ: “Trình độ lớp 8. Mục tiêu đọc tọa độ. Mỗi lượt cho một điểm để em thử.”' },
      { icon: '🤖', who: 'ai', text: '“Điểm A(2; 3): từ gốc, em đi sang phải mấy ô, lên trên mấy ô?”' },
      { icon: '✅', tone: 'ok', text: 'Thẻ không có tên, trường hay điểm thật. Hết buổi có thể sửa hoặc bỏ đi.' },
    ],
    realWorld: {
      situation: 'Nhờ một anh sinh viên kèm Toán, em nói trước “em học lớp 8, chưa học hàm số bậc hai”. Anh ấy sẽ không giảng theo cách quá xa chương trình của em.',
      people: 'Gia sư, bác sĩ nhi khoa và người viết sách thiếu nhi đều điều chỉnh cách giải thích theo độ tuổi người nghe.',
      challenge: 'Viết thẻ ba dòng cho môn em thấy khó nhất: trình độ, mục tiêu buổi này, cách em muốn được gợi ý. Dùng thử ở đầu buổi tự học.',
    },
  },
  26: {
    title: 'Phiếu bàn giao bốn dòng',
    frames: [
      { icon: '🐍', text: 'Nhóm đếm số lần xuất hiện của từng từ bằng Python. Đề chỉ cho dùng Python có sẵn.' },
      { icon: '🐞', tone: 'warn', text: 'Tách theo khoảng trắng thì “học” và “học,” bị đếm thành hai từ.' },
      { icon: '🤖', who: 'ai', tone: 'warn', text: 'Qua nhiều lượt, trợ lý gợi ý cài thêm một gói xử lý văn bản, quên mất điều kiện của đề.' },
      { icon: '📝', who: 'em', text: 'Phiếu: Mục tiêu đếm từ · Không cài gói · Đã thử tách khoảng trắng · Còn mở: dấu phẩy.' },
      { icon: '✅', tone: 'ok', text: 'Mở cuộc trò chuyện mới bằng phiếu này: giữ điều quan trọng, bỏ các lần thử lan man.' },
    ],
    realWorld: {
      situation: 'Ở bệnh viện, y tá ca đêm bàn giao cho ca sáng bằng vài dòng: tình trạng bệnh nhân, thuốc đã dùng, việc cần theo dõi. Không ai kể lại cả đêm.',
      people: 'Y tá, kỹ sư phần mềm chuyển giao dự án và kiểm soát viên không lưu đều dùng phiếu bàn giao ngắn, theo mẫu cố định.',
      challenge: 'Cuối buổi làm bài nhóm, viết phiếu bốn dòng: mục tiêu, ràng buộc, đã thử, còn mở. Gửi cho bạn sẽ làm tiếp phần sau.',
    },
  },
  27: {
    title: 'Rút gọn nhưng đừng đánh rơi trận hòa',
    frames: [
      { icon: '📜', text: 'Luật gốc: Thắng 3 điểm. Hòa mỗi đội 1 điểm. Thua 0 điểm.' },
      { icon: '✂️', who: 'ai', tone: 'warn', text: '“Rút gọn: Đội thắng được 3, các đội còn lại được 0.”' },
      { icon: '⚽', who: 'em', text: 'Thử trận 2–2: theo bản rút gọn, cả hai đội đều được 0 điểm.' },
      { icon: '❌', tone: 'warn', text: 'Luật gốc cho mỗi đội 1 điểm. Bản rút gọn đã đánh rơi điều kiện hòa.' },
      { icon: '✅', tone: 'ok', text: 'Bản ngắn mà đủ: “Thắng 3, hòa 1, thua 0.” Thử 1–0, 2–2, 0–3 đều ra đúng.' },
    ],
    realWorld: {
      situation: 'Tóm tắt nội quy ký túc xá còn 5 dòng nhưng bỏ mất câu “sau 22 giờ phải báo bảo vệ” có thể khiến nhiều người vi phạm mà không biết.',
      people: 'Biên tập viên, luật sư soạn hợp đồng và người viết hướng dẫn sử dụng đều kiểm tra bản rút gọn bằng các tình huống cụ thể.',
      challenge: 'Rút gọn luật một trò chơi em hay chơi xuống 3 dòng. Thử với 3 tình huống và ghi xem bản ngắn có cho kết quả giống luật gốc không.',
    },
  },
  28: {
    title: 'Mỗi lượt một câu, một lỗi',
    frames: [
      { icon: '🤖', who: 'ai', text: '“What do you like doing after school?”' },
      { icon: '🗣️', who: 'em', text: '“I enjoy play badminton.”' },
      { icon: '📝', who: 'ai', tone: 'warn', text: 'Trợ lý sửa xong còn kể thêm: “Em đã vô địch cầu lông cấp trường.” Em chưa hề nói vậy.' },
      { icon: '📏', who: 'em', text: 'Quy tắc: mỗi lượt một câu hỏi, góp ý một lỗi, không bịa thêm chuyện của em.' },
      { icon: '✅', tone: 'ok', text: '“Sau enjoy, em đổi dạng của play nhé.” Em nói lại: “I enjoy playing badminton.”' },
    ],
    realWorld: {
      situation: 'Luyện phỏng vấn xin học bổng, em cần người hỏi từng câu và để em tự trả lời, không phải người đọc sẵn câu trả lời mẫu cho em học thuộc.',
      people: 'Giáo viên ngoại ngữ, huấn luyện viên kỹ năng nói và người luyện phỏng vấn đều đặt luật chơi rõ ràng trước buổi tập.',
      challenge: 'Mở một buổi luyện nói 10 phút với AI. Viết sẵn 3 quy tắc ở câu đầu tiên và ghi lại lần nào trợ lý quên quy tắc.',
    },
  },
  29: {
    title: 'Mười từ mới có cần quyền đọc danh bạ?',
    frames: [
      { icon: '🧩', text: 'Tiện ích “Tạo thẻ nhanh” xin quyền đọc ổ đĩa và danh bạ.' },
      { icon: '📃', text: 'Em chỉ có 10 cặp từ và nghĩa đã gõ sẵn.' },
      { icon: '📄', who: 'em', text: 'Gấp đôi tờ giấy: từ ở cột trái, nghĩa ở cột phải. Che một cột là tự kiểm tra được.' },
      { icon: '⚖️', who: 'em', tone: 'warn', text: 'Tiện ích nhanh hơn vài phút, nhưng đổi lại phải mở danh bạ của cả gia đình.' },
      { icon: '✅', tone: 'ok', text: 'Em chọn bảng hai cột: chỉ cần từ và nghĩa, không cấp quyền thừa.' },
    ],
    realWorld: {
      situation: 'Một ứng dụng chỉnh ảnh miễn phí xin quyền đọc tin nhắn. Em có thể dùng trình chỉnh ảnh có sẵn trong máy mà không cần cấp quyền đó.',
      people: 'Chuyên viên an ninh mạng, người quản lý thiết bị ở trường học và người duyệt ứng dụng đều so lợi ích với quyền bị xin.',
      challenge: 'Trước khi cài ứng dụng hoặc tiện ích tiếp theo, đọc danh sách quyền nó xin. Gạch những quyền không liên quan đến việc em cần.',
    },
  },
  30: {
    title: 'Chỉ cần khoảng rảnh, không cần cả cuốn lịch',
    frames: [
      { icon: '📅', tone: 'warn', text: 'Lịch cá nhân có địa chỉ nhà, tên phòng khám và ghi chú riêng.' },
      { icon: '✂️', who: 'em', text: 'Em chỉ chia sẻ khoảng rảnh: A rảnh 14–16 giờ, B rảnh 15–17 giờ.' },
      { icon: '🎨', text: 'Kẻ trục từ 14 đến 17 giờ, tô hai khoảng bằng hai màu.' },
      { icon: '🔍', text: 'Phần chồng lên nhau là 15–16 giờ, tức 60 phút.' },
      { icon: '✅', tone: 'ok', text: 'Thông tin riêng không làm đoạn giao dài thêm, nên không cần đưa cho AI.' },
    ],
    realWorld: {
      situation: 'Hẹn lịch khám răng, em chỉ cần báo “rảnh chiều thứ Tư sau 15 giờ”, không cần gửi ảnh chụp cả thời khóa biểu và lịch học thêm.',
      people: 'Thư ký, điều phối viên lịch họp và nhân viên lễ tân phòng khám chỉ hỏi đúng khung giờ cần để xếp lịch.',
      challenge: 'Lần tới hẹn học nhóm, mỗi bạn chỉ gửi khoảng rảnh của mình. Em tìm phần giao rồi gửi một thông báo chốt giờ.',
    },
  },
  31: {
    title: 'Úp tờ nguồn thì báo cáo nói gì?',
    frames: [
      { icon: '📑', text: 'Tờ nguồn: S1–Khoa học, S2–Văn học, S3–Khoa học. Quyền được cấp: chỉ đọc.' },
      { icon: '🤖', who: 'ai', text: '“Báo cáo: Khoa học 2, Văn học 1.”' },
      { icon: '🛠️', tone: 'warn', text: 'Công cụ đề nghị “để tôi sửa luôn danh mục cho gọn”, việc vượt ngoài quyền chỉ đọc.' },
      { icon: '🙈', tone: 'warn', text: 'Lượt sau, tờ nguồn bị úp xuống: không còn quyền đọc.' },
      { icon: '✅', tone: 'ok', text: 'Báo cáo ghi “dữ liệu lúc 9 giờ, chưa cập nhật được”, không tự viết “vừa cập nhật”.' },
    ],
    realWorld: {
      situation: 'Bảng theo dõi bán hàng của một cửa hàng mất kết nối với kho dữ liệu nhưng vẫn hiện số cũ. Nếu không ghi giờ cập nhật, chủ cửa hàng sẽ nhập hàng theo số liệu sai.',
      people: 'Kỹ sư dữ liệu, chuyên viên báo cáo tài chính và quản trị hệ thống luôn ghi nguồn, phạm vi quyền và thời điểm cập nhật.',
      challenge: 'Tìm một ứng dụng có dòng “cập nhật lúc…” như thời tiết hay tỷ giá. Thử tắt mạng rồi mở lại và xem ứng dụng báo gì.',
    },
  },
  32: {
    title: 'Ba cột cho chuyến đi lớp',
    frames: [
      { icon: '🗂️', text: 'Bốn thẻ: gợi ý địa điểm, soạn thông báo, gửi danh sách học sinh, xác nhận đặt xe.' },
      { icon: '💡', who: 'em', text: 'Cột 1, ý tưởng: gợi ý địa điểm.' },
      { icon: '📝', who: 'em', text: 'Cột 2, bản nháp: soạn thông báo.' },
      { icon: '🛑', tone: 'warn', text: 'Cột 3, có hậu quả bên ngoài: gửi danh sách học sinh, xác nhận đặt xe. Cần người phụ trách duyệt.' },
      { icon: '✅', tone: 'ok', text: 'Trợ lý soạn nháp, giáo viên duyệt rồi mới gửi. Câu xác nhận nghe như thật chưa có nghĩa là đã đặt.' },
    ],
    realWorld: {
      situation: 'Một lớp nhờ AI viết email đặt xe 45 chỗ. Email rất chuyên nghiệp nhưng chưa ai gọi nhà xe xác nhận, sáng hôm đi tham quan thì không có xe.',
      people: 'Trưởng phòng hành chính, quản lý dự án và giáo viên chủ nhiệm đều tách việc soạn nháp với việc ký duyệt và gửi đi.',
      challenge: 'Liệt kê các việc cho một sự kiện nhỏ như sinh nhật hay buổi học nhóm. Đánh dấu việc nào AI soạn nháp được, việc nào cần người lớn duyệt.',
    },
  },
  // ── Chủ đề 5: So sánh, kiểm chứng và ghi nguồn ────────────────────────────
  33: {
    title: 'Chấm lời giải, không chấm tên công cụ',
    frames: [
      { icon: '🅰️', text: 'Lời giải A: đặt best = 0, gặp số lớn hơn thì cập nhật.' },
      { icon: '🅱️', text: 'Lời giải B: đặt best bằng số đầu tiên, rồi duyệt phần còn lại.' },
      { icon: '✔️', text: 'Với dãy 3, 7, 2, cả hai đều trả về 7.' },
      { icon: '🧪', who: 'em', tone: 'warn', text: 'Thử dãy −8, −3, −5: A trả về 0, một số không hề có trong dãy.' },
      { icon: '✅', tone: 'ok', text: 'B trả về −3. Chấm bằng phép thử khó trước, rồi mới nhìn tên công cụ.' },
    ],
    realWorld: {
      situation: 'Khi chọn tai nghe, em nhờ bạn che logo rồi nghe thử cùng một bài hát. Em chấm theo âm thanh và độ êm tai, không theo thương hiệu.',
      people: 'Giám khảo cuộc thi lập trình, người chấm bài thi rọc phách và nhà khoa học làm thí nghiệm “mù” đều giấu tên để chấm công bằng.',
      challenge: 'Hỏi hai trợ lý AI cùng một câu. Chép hai câu trả lời ra giấy, che tên, chấm theo tiêu chí đặt trước rồi mới xem tên.',
    },
  },
  34: {
    title: 'Ô trống trung thực hơn con số bịa',
    frames: [
      { icon: '📄', text: 'Ba dòng: ① Có 24 phiếu hợp lệ. ② Nhiều bạn thích học nhóm. ③ Có 6 phiếu chưa ký.' },
      { icon: '🅰️', tone: 'warn', text: 'Bản A trả về 24, 18, 6. Dòng ② không có số 18 nào cả.' },
      { icon: '🅱️', text: 'Bản B trả về 24 (①), ô trống (②), 6 (③).' },
      { icon: '📏', who: 'em', text: 'Quy tắc chấm đặt trước: ô đúng phải khớp nguồn, kể cả khi nguồn không có số.' },
      { icon: '✅', tone: 'ok', text: 'Bản B đúng 3/3, bản A đúng 2/3. Chọn mô hình theo kết quả thử, không theo tên.' },
    ],
    realWorld: {
      situation: 'Một nhân viên nhờ AI trích số tiền từ 50 hóa đơn scan. Hóa đơn bị mờ thì AI nên để trống cho người kiểm tra lại, thay vì đoán ra một con số trông hợp lý.',
      people: 'Kế toán, chuyên viên nhập liệu hồ sơ bảo hiểm và nhà nghiên cứu tổng hợp tài liệu đều cần dữ liệu trích có gắn nguồn.',
      challenge: 'Chọn một đoạn văn có 3 con số. Nhờ AI trích số và ghi câu nguồn. Đối chiếu từng ô với đoạn gốc và đếm số ô đúng.',
    },
  },
  35: {
    title: 'Việc nào chỉ cần hai phút?',
    frames: [
      { icon: '🍊', text: 'Việc 1: xếp cam, bưởi, táo, dừa, mít theo bảng chữ cái.' },
      { icon: '🔤', who: 'em', text: 'Nhìn chữ đầu: bưởi, cam, dừa, mít, táo. Tự làm trong 30 giây.' },
      { icon: '📢', text: 'Việc 2: “Tất cả đều nộp đúng hạn” và “Có hai bạn nộp muộn trong cùng đợt”.' },
      { icon: '🤔', who: 'em', tone: 'warn', text: 'Cần hỏi: cùng nhóm không? Cùng hạn không? Cùng đợt không? Việc này cần suy luận kỹ hơn.' },
      { icon: '✅', tone: 'ok', text: 'Chọn cách làm theo điều cần kiểm tra: việc dễ tự làm, việc khó mới cần hỗ trợ thêm.' },
    ],
    realWorld: {
      situation: 'Cộng hóa đơn 3 món, em bấm máy tính trên điện thoại là đủ. So hai hợp đồng thuê nhà dài 10 trang để tìm điểm khác nhau mới là việc đáng nhờ công cụ mạnh.',
      people: 'Kỹ sư, bác sĩ và quản lý văn phòng đều chọn công cụ vừa với việc: thước kẻ cho đường thẳng, phần mềm cho bản vẽ phức tạp.',
      challenge: 'Ghi 5 việc em định nhờ AI trong tuần. Đánh dấu việc nào em tự làm nhanh hơn, việc nào thật sự cần hỗ trợ.',
    },
  },
  36: {
    title: 'Chương trình luôn trả về 9',
    frames: [
      { icon: '🎬', text: 'Đoạn trình diễn: AI tìm đúng số lớn nhất của 2, 9, 5 trong vài giây.' },
      { icon: '🤖', tone: 'warn', text: 'Một chương trình chỉ biết “luôn trả về 9” cũng vượt qua đúng ví dụ này.' },
      { icon: '🧪', who: 'em', text: 'Em thêm 3 phép thử: toàn số âm, số lớn nhất lặp lại, dãy chỉ có một số.' },
      { icon: '📋', who: 'em', text: 'Ghi đáp án trước khi chạy: −1 cho (−4, −1, −7), 5 cho (5, 5, 2), 8 cho (8).' },
      { icon: '✅', tone: 'ok', text: 'Qua cả ba vẫn chỉ là “đúng với các phép thử này”, chưa phải “giỏi nhất”.' },
    ],
    realWorld: {
      situation: 'Quảng cáo kem chống nắng chỉ chiếu một người không bị cháy da sau một ngày nắng. Muốn tin, người mua cần kết quả thử trên nhiều người, nhiều điều kiện.',
      people: 'Kiểm thử viên phần mềm, nhà khoa học kiểm chứng thuốc và kỹ sư kiểm định chất lượng đều thiết kế ca thử khó trước khi xem kết quả.',
      challenge: 'Tìm một quảng cáo ứng dụng hoặc công cụ AI. Ghi ví dụ họ đưa ra, rồi nghĩ thêm hai ca thử khó hơn mà họ chưa chiếu.',
    },
  },
  37: {
    title: '12/20 đi đâu trong bản báo cáo?',
    frames: [
      { icon: '📊', text: 'Bảng: 12 trong 20 người chọn xe buýt.' },
      { icon: '🧮', text: 'Đoạn phân tích: 12/20 = 60%. Vẫn đúng.' },
      { icon: '🤖', who: 'ai', tone: 'warn', text: 'Kết luận: “Ba phần tư số người chọn xe buýt.” Ba phần tư là 75%.' },
      { icon: '🧵', who: 'em', text: 'Em nối dây: dữ liệu → phép tính → lời kết. Dây đứt ở bước cuối cùng.' },
      { icon: '✅', tone: 'ok', text: 'Sửa kết luận thành “60%, tức 3/5 số người”. Qua càng nhiều đoạn, càng phải kiểm lại.' },
    ],
    realWorld: {
      situation: 'Một bài báo dài ghi “doanh thu tăng 20%” ở đầu bài nhưng phần kết lại viết “tăng gấp đôi”. Người chỉ đọc đoạn kết sẽ hiểu sai hoàn toàn.',
      people: 'Kiểm toán viên, biên tập viên báo chí và kỹ sư viết tài liệu kỹ thuật đều dò theo một con số từ bảng gốc đến câu kết.',
      challenge: 'Khi nhờ AI viết một báo cáo dài, chọn một con số quan trọng và dò theo nó qua mọi đoạn. Đánh dấu chỗ con số bị đổi nghĩa.',
    },
  },
  38: {
    title: 'Thay “tất cả” bằng đúng đối tượng',
    frames: [
      { icon: '📣', text: 'Tiêu đề: “Tạo video miễn phí cho tất cả”.' },
      { icon: '🔎', tone: 'warn', text: 'Chú thích nhỏ: tháng 5, khu vực A, tài khoản trường được mời, 2 video mỗi tuần.' },
      { icon: '📲', who: 'em', tone: 'warn', text: 'Bạn định gửi ngay vào nhóm lớp: “Ai cũng dùng được rồi nhé!”' },
      { icon: '✏️', who: 'em', text: 'Viết lại: “Thử nghiệm tháng 5, khu vực A, chỉ cho tài khoản trường được mời.”' },
      { icon: '✅', tone: 'ok', text: 'Bản tin ghi điều đã xác nhận, điều chưa rõ, ngày kiểm tra và liên kết gốc.' },
    ],
    realWorld: {
      situation: 'Quảng cáo “miễn phí vận chuyển toàn quốc” thường kèm dòng nhỏ “cho đơn từ 300.000 đồng”. Đọc thiếu dòng này, em vẫn phải trả phí giao hàng cho đơn 150.000 đồng.',
      people: 'Luật sư bảo vệ người tiêu dùng, phóng viên công nghệ và người viết bài đánh giá sản phẩm đều đọc kỹ phần điều kiện.',
      challenge: 'Tìm một quảng cáo có chữ “miễn phí” hoặc “tất cả”. Đọc phần điều kiện đi kèm và viết lại tiêu đề cho đúng.',
    },
  },
  39: {
    title: 'Ba trang, một nguồn',
    frames: [
      { icon: '🏛️', text: 'A: thư viện thông báo ngày 10/4 về buổi hướng dẫn tra cứu có AI, 15 giờ ngày 12/4.' },
      { icon: '🔗', text: 'B là bài đăng của lớp, dẫn lại A.' },
      { icon: '➕', tone: 'warn', text: 'C chép lại B và thêm: “Ai tham dự cũng sẽ đạt điểm cao.”' },
      { icon: '🧭', who: 'em', text: 'Vẽ mũi tên về nguồn: cả ba trang chỉ có một nguồn độc lập là A.' },
      { icon: '✅', tone: 'ok', text: 'Bản tin lấy ngày giờ từ A, bỏ lời hứa điểm cao vì nguồn gốc không hề nói vậy.' },
    ],
    realWorld: {
      situation: 'Một tin “sắp đổi lịch thi” xuất hiện trên 5 trang mạng. Nếu cả 5 trang đều chép từ một bài đăng không rõ tác giả, tin đó vẫn chỉ có một nguồn chưa kiểm chứng.',
      people: 'Biên tập viên tin tức, người kiểm chứng thông tin (fact-checker) và thủ thư nghiên cứu đều lần ngược về nguồn gốc ban đầu.',
      challenge: 'Chọn một tin đang được chia sẻ nhiều. Lần ngược ít nhất 2 bước để tìm nơi đăng đầu tiên và ghi lại ngày đăng.',
    },
  },
  40: {
    title: 'Tách góp ý bố cục khỏi viết hộ',
    frames: [
      { icon: '📑', who: 'em', text: 'Em tự tính kết quả khảo sát và lập dàn ý: Câu hỏi, Cách làm, Kết quả, Kết luận.' },
      { icon: '🤖', who: 'ai', text: 'Đề xuất 1: “Thêm mục Giới hạn.” Đây là góp ý bố cục, được phép.' },
      { icon: '🤖', who: 'ai', tone: 'warn', text: 'Đề xuất 2: “Kết quả này áp dụng cho toàn trường.” Đây là phân tích, em phải tự làm.' },
      { icon: '🗂️', who: 'em', text: 'Em giữ bản trước khi sửa, nhận đề xuất 1 và bỏ đề xuất 2.' },
      { icon: '✅', tone: 'ok', text: 'Ghi nhận: “AI góp ý thêm mục Giới hạn. Số liệu và kết luận do em tự phân tích.”' },
    ],
    realWorld: {
      situation: 'Nhiều trường đại học và tạp chí khoa học yêu cầu tác giả ghi rõ đã dùng AI vào việc gì, như sửa chính tả hay gợi ý bố cục, và phần nào tự làm.',
      people: 'Sinh viên, nhà nghiên cứu, nhà báo và người viết báo cáo cho công ty đều chịu trách nhiệm với nội dung đứng tên mình.',
      challenge: 'Với bài tập tiếp theo có dùng AI, viết hai dòng ghi nhận: AI hỗ trợ việc gì, phần nào em tự làm và tự kiểm tra.',
    },
  },
  // ── Chủ đề 6: Hướng nghiệp và dự án cuối kỳ ───────────────────────────────
  41: {
    title: 'Một nghề gồm nhiều việc',
    frames: [
      { icon: '🏷️', text: 'Tuyển thành viên câu lạc bộ gồm 5 việc: chọn tiêu chí, soạn thông báo, trả lời câu hỏi, xử lý lịch trùng, xác nhận kết quả.' },
      { icon: '🤖', who: 'ai', text: 'Trợ lý soạn bản nháp thông báo trong vài giây.' },
      { icon: '⚖️', tone: 'warn', text: 'Hai bạn cùng cần suất cuối, hoàn cảnh khác nhau. Một lá thư viết hay chưa đủ để quyết định.' },
      { icon: '🗺️', who: 'em', text: 'AI soạn nháp thông báo và câu trả lời. Người phụ trách giữ tiêu chí, lịch trùng và kết quả.' },
      { icon: '✅', tone: 'ok', text: 'AI làm thay một việc, chưa làm thay cả nghề. Hỏi người làm thật để kiểm tra dự đoán.' },
    ],
    realWorld: {
      situation: 'Máy ATM đã làm thay việc rút tiền ở quầy, nhưng nhân viên ngân hàng vẫn tư vấn khoản vay, xử lý khiếu nại và kiểm tra hồ sơ bất thường.',
      people: 'Người tư vấn hướng nghiệp, chuyên viên nhân sự và nhà nghiên cứu thị trường lao động đều phân tích nghề theo từng nhiệm vụ cụ thể.',
      challenge: 'Phỏng vấn một người thân 10 phút: một ngày làm việc của họ gồm những việc gì? Đánh dấu việc AI hỗ trợ được và việc cần con người.',
    },
  },
  42: {
    title: 'Gạch chân động từ trong tin tuyển dụng',
    frames: [
      { icon: '📰', text: 'Tin A: làm sạch bảng tính, vẽ biểu đồ, trình bày cho nhóm kinh doanh.' },
      { icon: '🗞️', text: 'Tin B: đọc dữ liệu bằng SQL, vẽ biểu đồ, giải thích xu hướng.' },
      { icon: '🖍️', who: 'em', text: 'Gạch chân động từ: “vẽ biểu đồ” có ở cả hai tin, “trình bày” gần nghĩa với “giải thích”.' },
      { icon: '📅', who: 'em', text: 'Dự án 7 ngày: lượt mượn sách từ thứ Hai đến thứ Sáu là 12, 18, 15, 21, 14.' },
      { icon: '✅', tone: 'ok', text: 'Vẽ biểu đồ và viết 3 câu giải thích xu hướng. Tự chấm: đúng số liệu, đúng đơn vị.' },
    ],
    realWorld: {
      situation: 'Một bạn lớp 11 muốn làm thiết kế đồ họa đọc 5 tin tuyển dụng, thấy tin nào cũng cần thiết kế theo yêu cầu khách hàng, nên tự làm thử 3 poster cho câu lạc bộ trường.',
      people: 'Chuyên viên tuyển dụng, người tư vấn hướng nghiệp và sinh viên sắp ra trường đều đọc tin tuyển dụng để tìm kỹ năng cốt lõi.',
      challenge: 'Tìm 2 tin tuyển dụng của nghề em quan tâm. Gạch chân động từ, tìm một kỹ năng chung và đặt một dự án nhỏ 7 ngày.',
    },
  },
  43: {
    title: '15 trên 20 không phải là cả nước',
    frames: [
      { icon: '🏢', text: 'Khảo sát mời 20 công ty trong một câu lạc bộ công nghệ.' },
      { icon: '📈', text: '15 công ty cho biết đã thử một công cụ AI trong tháng vừa qua.' },
      { icon: '🤖', who: 'ai', tone: 'warn', text: 'Tóm tắt: “75% doanh nghiệp trong nước đã ứng dụng AI thường xuyên.”' },
      { icon: '⭕', who: 'em', text: 'Hai chỗ đổi nghĩa: 20 công ty trong câu lạc bộ thành “doanh nghiệp trong nước”, “đã thử” thành “thường xuyên”.' },
      { icon: '✅', tone: 'ok', text: '“15/20 công ty được mời từ câu lạc bộ công nghệ đã thử AI trong tháng qua.”' },
    ],
    realWorld: {
      situation: 'Một trang tin viết “học sinh dành 5 giờ mỗi ngày cho mạng xã hội” nhưng chỉ hỏi người theo dõi trang. Người hay lên mạng lại dễ trả lời khảo sát trực tuyến hơn.',
      people: 'Nhà thống kê, nhà nghiên cứu xã hội học và chuyên viên phân tích chính sách đều hỏi “ai được hỏi, chọn thế nào” trước khi đọc kết quả.',
      challenge: 'Tìm một bài báo có cụm “khảo sát cho thấy”. Ghi lại ai được hỏi, bao nhiêu người, và một câu em muốn hỏi người làm khảo sát.',
    },
  },
  44: {
    title: 'Mười giây trước khi xe buýt đến',
    frames: [
      { icon: '🚌', text: 'Em là bạn mới, xe buýt sắp đến, chỉ có 10 giây để xem trang câu lạc bộ.' },
      { icon: '🎞️', tone: 'warn', text: 'Bản nháp chỉ có video giới thiệu và dòng chữ “Cùng khám phá tương lai”.' },
      { icon: '🤖', who: 'ai', text: '“Em cần biết gì trước tiên để quyết định ngày mai có tham gia được không?”' },
      { icon: '📱', who: 'em', text: 'Ba dòng đầu trang: Thứ Tư, 16 giờ · Phòng B2 · Mang theo vở.' },
      { icon: '✅', tone: 'ok', text: 'Thử lại: một bạn đọc trong 10 giây và trả lời đúng khi nào, ở đâu, mang gì.' },
    ],
    realWorld: {
      situation: 'Trang của một quán ăn có ảnh rất đẹp nhưng phải bấm 4 lần mới thấy giờ mở cửa. Khách đang đói sẽ chuyển sang quán khác ngay.',
      people: 'Nhà thiết kế trải nghiệm người dùng (UX), người viết nội dung website và chủ cửa hàng trực tuyến đều hỏi khách cần gì trước khi thiết kế.',
      challenge: 'Mở trang web của trường hoặc một câu lạc bộ. Hẹn giờ 10 giây và ghi lại em tìm được thông tin nào, còn thiếu thông tin nào.',
    },
  },
  45: {
    title: 'Hai phiếu đồng ý vẫn có thể cùng sai',
    frames: [
      { icon: '📋', text: 'Phiếu gốc: Thứ Sáu, 16 giờ, phòng B2.' },
      { icon: '✍️', text: 'Người viết giới thiệu ghi đúng cả ba mục: Thứ Sáu, 16 giờ, phòng B2.' },
      { icon: '📅', tone: 'warn', text: 'Người lập lịch ghi nhầm thành thứ Bảy.' },
      { icon: '🔁', tone: 'warn', text: 'Người thử đọc lấy nội dung từ lịch và xác nhận thứ Bảy. Hai phiếu “đồng ý” cùng sai.' },
      { icon: '✅', tone: 'ok', text: 'Mọi vai đối chiếu với phiếu gốc. Bảng ngày, giờ, phòng chỉ ra đúng chỗ cần sửa.' },
    ],
    realWorld: {
      situation: 'Thiệp cưới in ngày 12, nhưng trang sự kiện trên mạng ghi ngày 13 vì người đăng chép từ bản nháp cũ. Khách đến theo hai ngày khác nhau.',
      people: 'Quản lý dự án, biên tập viên sách và kỹ sư phần mềm làm việc nhóm đều giữ một nguồn dữ liệu chung để mọi người đối chiếu.',
      challenge: 'Với một sự kiện của lớp, lập một phiếu gốc chung. Trước khi đăng ở bất kỳ đâu, đối chiếu ngày, giờ, địa điểm với phiếu gốc.',
    },
  },
  46: {
    title: 'Thử trang như một vị khách',
    frames: [
      { icon: '🖥️', who: 'ai', tone: 'warn', text: '“Trang đã sẵn sàng vì nhìn đẹp trên máy tính.”' },
      { icon: '📱', who: 'em', text: 'Thử trên điện thoại: nút “Xem lịch” dẫn đến một trang trống.' },
      { icon: '⌨️', who: 'em', text: 'Dùng phím Tab đi qua các nút, kiểm tra xem không dùng chuột có mở được lịch không.' },
      { icon: '🖼️', tone: 'warn', text: 'Ảnh tải về chưa rõ quyền dùng, trang còn số điện thoại của một bạn.' },
      { icon: '✅', tone: 'ok', text: 'Phiếu duyệt ghi lỗi, cách sửa, dấu hiệu đã đạt. Thử lại xong mới công khai.' },
    ],
    realWorld: {
      situation: 'Trước khi mở bán, một cửa hàng trực tuyến nhờ 3 người quen đặt thử đơn trên điện thoại. Họ phát hiện nút “Thanh toán” bị che mất trên màn hình nhỏ.',
      people: 'Kiểm thử viên phần mềm, chuyên viên hỗ trợ tiếp cận (accessibility) và quản lý sản phẩm đều thử như người dùng thật trước khi phát hành.',
      challenge: 'Nhờ hai người thân dùng thử một sản phẩm em làm. Chỉ quan sát, không hướng dẫn, và ghi lại chỗ họ bị kẹt.',
    },
  },
  47: {
    title: 'Nhật ký làm sạch dữ liệu',
    frames: [
      { icon: '🗃️', text: 'Bảng gốc 5 dòng: A–Có, B–Không, A–Có, C–trống, D–Có.' },
      { icon: '📝', who: 'em', text: 'Giữ bảng gốc, làm trên bản sao. Bỏ dòng A thứ hai vì trùng giống hệt, ghi lý do.' },
      { icon: '🔢', who: 'em', text: 'Không tính ô trống của C. Còn 3 phiếu: A–Có, B–Không, D–Có.' },
      { icon: '🧮', text: 'Tỷ lệ trả lời Có: 2/3, khoảng 67%.' },
      { icon: '✅', tone: 'ok', text: 'Gửi cả bảng gốc, nhật ký và phép tính. Một tuần sau, bạn vẫn tính lại đúng 2/3.' },
    ],
    realWorld: {
      situation: 'Một nhóm công bố kết quả khảo sát nhưng không lưu đã loại những phiếu nào. Khi có người hỏi lại, chính nhóm cũng không tính ra được con số cũ.',
      people: 'Nhà khoa học dữ liệu, kiểm toán viên và nhà nghiên cứu y học đều lưu nhật ký xử lý để người khác làm lại được kết quả.',
      challenge: 'Lần tới làm bảng điểm hay bảng khảo sát, thêm một trang “Nhật ký” ghi mỗi thay đổi: ngày, dòng nào, lý do.',
    },
  },
  48: {
    title: 'Nút biến mất, cách học vẫn còn',
    frames: [
      { icon: '🔍', tone: 'warn', text: 'Tối trước ngày kiểm tra, nút tạo thẻ ôn tập biến mất sau khi ứng dụng đổi giao diện.' },
      { icon: '💬', who: 'em', text: '“Em cần nhìn câu hỏi trước, tự nhớ câu trả lời rồi mới xem mặt sau.”' },
      { icon: '📄', who: 'em', text: 'Gấp đôi tờ giấy: câu hỏi bên trái, đáp án bên phải.' },
      { icon: '🃏', who: 'em', text: '① Biến lưu giá trị có thể thay đổi. ② Điều kiện chọn nhánh. ③ Vòng lặp lặp lại nhóm lệnh.' },
      { icon: '✅', tone: 'ok', text: 'Hiểu mục tiêu của thao tác thì đổi sang công cụ nào em cũng tự làm được.' },
    ],
    realWorld: {
      situation: 'Ứng dụng ghi chú quen thuộc ngừng hoạt động. Người hiểu mình cần “ghi nhanh và tìm lại được” sẽ chuyển sang công cụ khác trong vài phút.',
      people: 'Kỹ sư phần mềm, giáo viên và nhân viên văn phòng thường xuyên phải học công cụ mới khi phần mềm đổi giao diện.',
      challenge: 'Chọn một thao tác em hay làm trên máy như tạo thẻ hay chia sẻ tệp. Viết mục tiêu của nó trong một câu, không nhắc tên nút hay ứng dụng.',
    },
  },
};

/** Danh sách id bài đã có đủ animation và phần ứng dụng thực tế. */
export const sceneIds = () =>
  Object.keys(scenes).map(Number).filter(id => scenes[id]).sort((a, b) => a - b);
