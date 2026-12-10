import React from 'react';
import { MessageCircle, Mail, LogIn } from 'lucide-react';
import { ZaloQrCode } from '../ZaloQrCode';
import { ZALO_PHONE_DISPLAY, openZalo } from '../../lib/zalo';
import { LEARNING_MODE } from '../../data/offerings';
import { NAV_ITEMS } from './SiteHeader';
import { scrollToId } from '../../context/SiteActions';

interface SiteFooterProps {
  onStudentArea: () => void;
  onAdminArea: () => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ onStudentArea, onAdminArea }) => (
  <footer className="bg-ink text-slate-200">
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-3">
      <div className="space-y-3">
        <p className="text-lg font-extrabold text-white">TA Tech Academy</p>
        <p className="text-slate-300">
          Lớp Tin học online qua {LEARNING_MODE.platform}, tối đa {LEARNING_MODE.maxClassSize} bạn/lớp. Thầy Nguyễn Tuấn Anh dạy trực tiếp.
        </p>
      </div>

      <nav aria-label="Liên kết chân trang">
        <p className="font-bold text-white mb-3">Trang này</p>
        <ul className="space-y-2">
          {NAV_ITEMS.map((n) => (
            <li key={n.id}>
              <a href={`#${n.id}`} onClick={(e) => { e.preventDefault(); scrollToId(n.id); }} className="text-slate-300 hover:text-white underline-offset-4 hover:underline">
                {n.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="space-y-3">
        <p className="font-bold text-white">Liên hệ</p>
        <button type="button" onClick={() => openZalo('footer', { intent: 'ask' })} className="flex items-center gap-2 text-slate-200 hover:text-white cursor-pointer">
          <MessageCircle className="w-5 h-5 text-sky-400" /> Zalo / Gọi: <strong>{ZALO_PHONE_DISPLAY}</strong>
        </button>
        <a href="mailto:nguyentuananh.career@gmail.com" className="flex items-center gap-2 text-slate-200 hover:text-white break-all">
          <Mail className="w-5 h-5 text-sky-400 shrink-0" /> nguyentuananh.career@gmail.com
        </a>
        <div className="flex items-center gap-3 pt-1">
          <div className="rounded-xl bg-white p-1.5">
            <ZaloQrCode className="w-20 h-20" />
          </div>
          <p className="text-sm text-slate-300">Quét mã để nhắn Zalo cho thầy</p>
        </div>
      </div>
    </div>

    <div className="border-t border-slate-700">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 pb-24 md:pb-5 flex flex-col sm:flex-row gap-3 items-center justify-between text-sm text-slate-400">
        <span>© {new Date().getFullYear()} TA Tech Academy</span>
        <div className="flex items-center gap-4">
          <button type="button" onClick={onStudentArea} className="flex items-center gap-1 hover:text-white cursor-pointer min-h-11">
            <LogIn className="w-4 h-4" /> Khu học viên
          </button>
          <button type="button" onClick={onAdminArea} className="hover:text-white cursor-pointer min-h-11">
            Quản trị
          </button>
        </div>
      </div>
    </div>
  </footer>
);
