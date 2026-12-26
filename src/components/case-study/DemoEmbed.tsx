import React from 'react';
import type { Media } from '../../content/schema';
import { buttonClass } from '../ui/Button';

/** Không autoplay trong trang (nặng trên mobile): mở trang demo riêng. */
export const DemoEmbed: React.FC<{ demo: Media }> = ({ demo }) => (
  <div className="mt-3 rounded-[14px] bg-accent-soft p-4">
    <a href={demo.src} target="_blank" rel="noopener noreferrer" className={buttonClass('primary', 'md')}>
      Chơi thử
    </a>
    <p className="mt-2 text-sm text-ink-soft">Chơi bằng bàn phím máy tính. Trên điện thoại hãy xem video của mốc này.</p>
  </div>
);
