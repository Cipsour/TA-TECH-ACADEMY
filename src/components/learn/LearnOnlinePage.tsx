import React from 'react';
import { LogIn } from 'lucide-react';
import { LEARNING_MODE } from '../../data/offerings';
import { LMS_LIMITS } from '../../lib/lms/contract';
import { PATHS } from '../../lib/router';
import { buttonClass } from '../ui/Button';
import { Link } from '../ui/Link';
import { usePage } from './head';
import { LEARN_ONLINE_META } from './meta';
import { Breadcrumb, CheckList, Container, CtaPanel, FaqList, H2, PageTitle } from './PageParts';

const MB = Math.round(LMS_LIMITS.maxFileBytes / 1024 / 1024);

const STEPS: readonly { title: string; text: string }[] = [
  { title: 'Làm test đầu vào hoặc trao đổi với thầy', text: 'Thầy hỏi em đã học gì, đang vướng ở đâu, cần xong trước ngày nào. Có 1 buổi học thử miễn phí.' },
  { title: 'Chọn lộ trình', text: 'Xem trước từng buổi học gì, bài về nhà gì. Mất gốc thì bắt đầu từ buổi 1; đã biết một phần thì vào giữa lộ trình.' },
  { title: 'Thầy tạo tài khoản và xếp lớp', text: 'Em nhận email đăng nhập và mật khẩu tạm, đăng nhập rồi đổi mật khẩu. Trong khu học viên có lịch học và link vào lớp.' },
  { title: `Vào lớp qua ${LEARNING_MODE.platform}`, text: 'Đến giờ, bấm link vào lớp. Em chia sẻ màn hình để thầy xem và sửa bài ngay trong buổi.' },
  { title: 'Nộp bài trên khu học viên', text: 'Mỗi bài tập có đề và hạn nộp. Em dán code, gửi link hoặc tải file lên, chưa được chấm thì còn nộp lại được.' },
  { title: 'Thầy chấm, nhận xét, cho làm lại', text: 'Bài đạt có điểm và nhận xét. Bài chưa đạt được trả về kèm chỗ cần sửa để em làm lại rồi nộp tiếp.' },
  { title: 'Xem điểm và tóm tắt buổi học', text: 'Khu học viên lưu tóm tắt từng buổi, điểm danh, điểm và nhận xét. Quên bài hoặc nghỉ một buổi thì mở ra xem lại.' },
];

export const LEARN_ONLINE_FAQ: readonly { q: string; a: string }[] = [
  { q: 'Học bằng điện thoại hoặc máy tính bảng được không?', a: 'Không nên. Em cần gõ code và thực hành trên máy tính. Điện thoại chỉ tiện để xem lại nhận xét hoặc lịch học.' },
  { q: 'Nộp bài trễ hạn thì sao?', a: 'Vẫn nộp được, bài sẽ được ghi là nộp muộn để thầy biết.' },
  { q: 'Nộp nhầm có nộp lại được không?', a: 'Được, khi thầy chưa chấm hoặc khi thầy trả bài để làm lại. Bài đã chấm xong thì không đổi được.' },
  { q: 'Ai xem được bài và điểm của em?', a: 'Chỉ thầy và chính em. Bạn cùng lớp không thấy bài, điểm hay nhận xét của em.' },
  { q: 'Quên mật khẩu thì làm gì?', a: 'Bấm "Quên mật khẩu" ở hộp đăng nhập để nhận liên kết qua email. Không nhận được email thì nhắn Zalo cho thầy, thầy gửi em một mật khẩu tạm.' },
];

const EXT_GROUPS: readonly { label: string; ext: readonly string[] }[] = [
  { label: 'Code', ext: ['.py', '.ipynb', '.cpp', '.c', '.h', '.js', '.ts', '.tsx', '.html', '.css', '.ino', '.gd', '.json'] },
  { label: 'Scratch', ext: ['.sb3'] },
  { label: 'Văn bản, bảng tính, trình chiếu', ext: ['.docx', '.xlsx', '.pptx', '.pdf', '.txt', '.md', '.csv'] },
  { label: 'Ảnh chụp màn hình', ext: ['.png', '.jpg', '.jpeg', '.webp'] },
  { label: 'File nén', ext: ['.zip'] },
];
/** Nhóm cho dễ đọc nhưng danh sách thật luôn lấy từ LMS_LIMITS: đuôi mới chưa phân nhóm rơi vào "Khác". */
function fileGroups(): { label: string; ext: string[] }[] {
  const allowed: readonly string[] = LMS_LIMITS.extensions;
  const known = new Set(EXT_GROUPS.flatMap((g) => g.ext));
  return [
    ...EXT_GROUPS.map((g) => ({ label: g.label, ext: g.ext.filter((e) => allowed.includes(e)) })),
    { label: 'Khác', ext: allowed.filter((e) => !known.has(e)) },
  ].filter((g) => g.ext.length > 0);
}

export const LearnOnlinePage: React.FC = () => {
  usePage(LEARN_ONLINE_META);
  return (
    <Container className="pt-6 pb-16 sm:pb-24">
      <Breadcrumb items={[{ label: 'Học online' }]} />
      <div className="mt-6 sm:mt-10">
        <PageTitle
          title="Học online với thầy như thế nào"
          highlight="như thế nào"
          intro={`Học trực tiếp với thầy qua ${LEARNING_MODE.platform}, nộp bài và nhận nhận xét trên khu học viên của trang này.`}
        />
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <Link href={PATHS.tracks} className={buttonClass('primary', 'lg')}>Xem các lộ trình</Link>
          <Link href={PATHS.student} className={buttonClass('outline', 'lg')}><LogIn className="w-5 h-5" aria-hidden="true" /> Vào khu học viên</Link>
        </div>
      </div>

      <section className="mt-14">
        <H2>7 bước từ lúc hỏi đến lúc có điểm</H2>
        <ol className="mt-6 max-w-[820px]">
          {STEPS.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[2.75rem_1fr] gap-x-4 border-t border-rule py-5">
              <span aria-hidden="true" className="font-display text-[1.75rem] leading-none font-semibold text-accent-ink">{i + 1}</span>
              <div>
                <h3 className="text-xl font-semibold leading-snug text-ink">{s.title}</h3>
                <p className="mt-1.5 text-ink-soft">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14 grid gap-12 lg:grid-cols-2 lg:gap-14">
        <div>
          <H2>Cần chuẩn bị gì</H2>
          <div className="mt-5">
            <CheckList
              items={[
                'Máy tính bàn hoặc laptop có micro, nên có webcam',
                'Mạng đủ ổn định để gọi video và chia sẻ màn hình',
                'Tai nghe để không bị vọng tiếng',
                'Phần mềm của từng môn: thầy hướng dẫn cài trong buổi đầu',
              ]}
            />
          </div>
        </div>
        <div>
          <H2>Nộp được loại file nào</H2>
          <p className="mt-5 text-ink-soft">
            Mỗi lần nộp tối đa {LMS_LIMITS.maxFiles} file, mỗi file không quá {MB} MB. Có thể dán code hoặc gửi link thay cho file.
          </p>
          <dl className="mt-4 grid gap-3">
            {fileGroups().map((g) => (
              <div key={g.label}>
                <dt className="font-semibold text-ink">{g.label}</dt>
                <dd className="font-mono text-base text-ink-soft">{g.ext.join(' ')}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mt-14 max-w-[820px]">
        <H2>Hỏi đáp</H2>
        <div className="mt-5"><FaqList items={LEARN_ONLINE_FAQ} /></div>
      </section>

      <div className="mt-16">
        <CtaPanel source="hoc_online" title="Bắt đầu bằng một buổi học thử" text="Để lại số điện thoại hoặc nhắn Zalo, thầy hẹn giờ phù hợp. Buổi học thử miễn phí." />
      </div>
    </Container>
  );
};
