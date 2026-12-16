import React from 'react';
import { MessageCircle, Mail, LogIn } from 'lucide-react';
import { ZALO_PHONE_DISPLAY, openZalo } from '../../lib/zalo';
import { LEARNING_MODE } from '../../data/offerings';
import { COURSE_PATH } from '../../content/game-course';
import { Link } from '../ui/Link';
import { BrandMark } from './BrandMark';

interface SiteFooterProps {
  onStudentArea: () => void;
  onAdminArea: () => void;
}

const CONTACT_EMAIL = 'nguyentuananh.career@gmail.com';

export const SiteFooter: React.FC<SiteFooterProps> = ({ onStudentArea, onAdminArea }) => (
  <footer className="bg-paper border-t border-rule text-ink-soft">
    <div className="mx-auto max-w-[1160px] px-4 sm:px-6 py-10 grid gap-8">
      <div className="space-y-4">
        <div className="flex items-center gap-2.5">
          <BrandMark />
          <p className="font-semibold text-ink text-[17px]">TA Tech Academy</p>
        </div>
        <p className="max-w-[520px] text-ink-muted">
          Lớp Tin học online qua {LEARNING_MODE.platform}, tối đa {LEARNING_MODE.maxClassSize} bạn/lớp. Thầy Nguyễn Tuấn Anh dạy trực tiếp.
        </p>
        <p>
          <Link to={COURSE_PATH} className="inline-flex min-h-11 items-center font-semibold text-accent-ink underline-offset-4 hover:underline">
            Khóa học lập trình game 2D →
          </Link>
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
    </div>

    <div className="border-t border-rule">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 pt-4 pb-24 md:pb-4 flex flex-col sm:flex-row gap-2 sm:items-center justify-between text-sm text-ink-muted">
        <span>© {new Date().getFullYear()} TA Tech Academy</span>
        <div className="flex items-center gap-5">
          <button type="button" onClick={onStudentArea} className="inline-flex items-center gap-1.5 hover:text-ink cursor-pointer min-h-11">
            <LogIn className="w-4 h-4" /> Khu học viên
          </button>
          <button type="button" onClick={onAdminArea} className="hover:text-ink cursor-pointer min-h-11">
            Quản trị
          </button>
        </div>
      </div>
    </div>
  </footer>
);
