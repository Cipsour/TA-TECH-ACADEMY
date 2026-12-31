import React from 'react';
import { PRIVACY_SECTIONS, PRIVACY_SUMMARY, PRIVACY_UPDATED } from '../../content/privacy';
import { CONTACT_EMAIL } from '../../data/teacher';
import { openZalo, ZALO_PHONE_DISPLAY } from '../../lib/zalo';
import { Button, buttonClass } from '../ui/Button';
import { usePage } from './head';
import { PRIVACY_META, formatDate } from './meta';
import { Breadcrumb, Container, H2, PageTitle } from './PageParts';

export const PrivacyPage: React.FC = () => {
  usePage(PRIVACY_META);
  return (
    <Container className="pt-6 pb-16 sm:pb-24">
      <Breadcrumb items={[{ label: 'Quyền riêng tư' }]} />
      <div className="mt-6 sm:mt-10">
        <PageTitle title="Quyền riêng tư của học viên và phụ huynh" intro="Web TA Tech Academy lưu thông tin gì, dùng làm gì và anh/chị có quyền gì." />
      </div>
      <div className="mt-8 max-w-[760px] text-lg leading-relaxed text-ink-soft">
        <ul className="list-disc space-y-2 rounded-[20px] border border-rule bg-card py-5 pl-10 pr-5 text-ink">
          {PRIVACY_SUMMARY.map((t) => <li key={t}>{t}</li>)}
        </ul>
        {PRIVACY_SECTIONS.map((s) => (
          <section key={s.id} aria-labelledby={s.id} className="mt-10">
            <H2 id={s.id}>{s.title}</H2>
            {s.intro && <p className="mt-3">{s.intro}</p>}
            <ul className="mt-3 list-disc space-y-2.5 pl-6">
              {s.items.map((i) => <li key={i.text}>{i.label && <strong className="text-ink">{i.label}: </strong>}{i.text}</li>)}
            </ul>
          </section>
        ))}
        <div className="no-print mt-8 flex flex-col gap-3 sm:flex-row">
          <Button variant="zalo" onClick={() => openZalo('privacy', { intent: 'ask' })}>Nhắn Zalo {ZALO_PHONE_DISPLAY}</Button>
          <a href={`mailto:${CONTACT_EMAIL}`} className={buttonClass('outline')}>Gửi email cho thầy</a>
        </div>
        <p className="mt-8 text-base text-ink-muted">Cập nhật ngày {formatDate(PRIVACY_UPDATED)}. Khi cách lưu hoặc dùng thông tin thay đổi, trang này được sửa theo.</p>
      </div>
    </Container>
  );
};
