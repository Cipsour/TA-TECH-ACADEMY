import React, { useState } from 'react';
import { ChevronDown, HelpCircle, MessageCircle, PhoneCall, QrCode } from 'lucide-react';
import { CUSTOM_FAQS } from '../data/projectsData';
import { ZaloQrCode } from './ZaloQrCode';

interface FaqSectionProps {
  onOpenRegisterModal: () => void;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ onOpenRegisterModal }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="academy">
      <div className="academy-inner">
        <span className="placement-pill">
          <HelpCircle size={16} /> Trợ giúp &amp; Hỗ trợ Phụ huynh
        </span>
        <h1>Câu hỏi thường gặp (FAQ)</h1>
        <p>
          Giải đáp các thắc mắc phổ biến về lộ trình học, chứng chỉ quốc tế MOS/IC3 và cách đăng ký lớp tại TA Tech Academy.
        </p>

        <div className="faq-list">
          {CUSTOM_FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <article key={idx} className="faq-item">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="faq-question-btn"
                >
                  <span>{faq.q}</span>
                  <ChevronDown size={18} className={isOpen ? 'faq-chevron is-open' : 'faq-chevron'} />
                </button>
                {isOpen && <div className="faq-answer">{faq.a}</div>}
              </article>
            );
          })}
        </div>

        <section className="about-hybrid-box" style={{ marginTop: '28px' }}>
          <div className="about-qr-tile" style={{ border: 'none', padding: 0, background: 'transparent' }}>
            <ZaloQrCode className="w-24 h-24 shrink-0" />
            <div style={{ flex: 1 }}>
              <strong>
                <QrCode size={16} /> Cần tư vấn thêm cho trường hợp riêng của con?
              </strong>
              <p>
                Liên hệ trực tiếp với Thầy Nguyễn Tuấn Anh qua Zalo <strong>0901 315 275</strong> để được đánh giá năng lực và gợi ý lớp phù hợp nhất.
              </p>
              <div className="academy-actions" style={{ marginTop: '12px' }}>
                <a
                  href="https://zalo.me/0901315275"
                  target="_blank"
                  rel="noreferrer"
                  className="primary"
                >
                  <MessageCircle size={17} /> Chat Zalo Thầy Tuấn Anh
                </a>
                <button type="button" className="secondary-hero-btn" onClick={onOpenRegisterModal}>
                  <PhoneCall size={16} /> Yêu cầu gọi lại tư vấn
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
