import React from 'react';
import { MessageCircle, Mail, LogIn } from 'lucide-react';
import { ZALO_PHONE_DISPLAY, openZalo } from '../../lib/zalo';
import { LEARNING_MODE } from '../../data/offerings';
import { CONTACT_EMAIL } from '../../data/teacher';
import { PATHS } from '../../lib/router';
import { Link } from '../ui/Link';
import { BrandMark } from './BrandMark';

const LINKS = [
  { href: PATHS.tracks, label: 'Lộ trình học' },
  { href: PATHS.docs, label: 'Tài liệu miễn phí' },
  { href: PATHS.learnOnline, label: 'Học online thế nào' },
  { href: PATHS.careers, label: 'Hướng nghiệp' },
  { href: '/#ve-thay', label: 'Về thầy' },
  { href: PATHS.aiLibrary, label: 'Học cùng AI' },
  { href: PATHS.practice, label: 'Học thử miễn phí' },
  { href: '/#hoi-dap', label: 'Hỏi đáp' },
  { href: PATHS.parent, label: 'Dành cho phụ huynh' },
  { href: PATHS.privacy, label: 'Quyền riêng tư' },
] as const;

export const SiteFooter: React.FC = () => (
  <footer className="bg-paper border-t border-rule text-ink-soft no-print">
    <div className="mx-auto max-w-[1160px] px-4 sm:px-6 py-10 grid gap-8 md:grid-cols-[1.4fr_1fr]">
      <div className="space-y-4">
        <div className="flex items-center gap-2.5">
          <BrandMark />
          <p className="font-semibold text-ink text-[17px]">TA Tech Academy</p>
        </div>
        <p className="max-w-[520px] text-ink-muted">
          Lớp Tin học online qua {LEARNING_MODE.platform}, tối đa {LEARNING_MODE.maxClassSize} bạn/lớp. Thầy Nguyễn Tuấn Anh dạy trực tiếp.
        </p>
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-x-6 gap-y-1">
          <button type="button" onClick={() => openZalo('footer', { intent: 'ask' })} className="min-h-11 inline-flex items-center gap-2 text-ink hover:text-accent-ink cursor-pointer">
            <MessageCircle className="w-5 h-5 text-zalo-500" /> Zalo / Gọi: <strong>{ZALO_PHONE_DISPLAY}</strong>
          </button>
          <a href={`mailto:${CONTACT_EMAIL}`} className="min-h-11 inline-flex items-center gap-2 text-ink hover:text-accent-ink break-all">
            <Mail className="w-5 h-5 text-accent-ink shrink-0" /> {CONTACT_EMAIL}
          </a>
        </div>
      </div>
      <nav aria-label="Liên kết cuối trang">
        <ul className="grid grid-cols-2 gap-x-6">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex min-h-11 items-center text-ink underline-offset-4 hover:underline hover:text-accent-ink">{l.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>

    <div className="border-t border-rule">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 pt-4 pb-24 md:pb-4 flex flex-col sm:flex-row gap-2 sm:items-center justify-between text-base text-ink-muted">
        <span>© {new Date().getFullYear()} TA Tech Academy</span>
        <div className="flex items-center gap-5">
          <Link href={PATHS.student} className="inline-flex items-center gap-1.5 hover:text-ink min-h-11">
            <LogIn className="w-4 h-4" /> Khu học viên
          </Link>
          <Link href={PATHS.staff} className="inline-flex items-center hover:text-ink min-h-11">
            Quản trị
          </Link>
        </div>
      </div>
    </div>
  </footer>
);
