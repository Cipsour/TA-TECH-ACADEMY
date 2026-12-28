import React from 'react';
import { BRIDGE } from '../../content/game-course';
import { Section } from '../ui/Section';

export const BridgeTable: React.FC = () => (
  <Section
    id="code-that"
    eyebrow="Code thật"
    title="Con viết code thật, không phải kéo thả"
    highlight="code thật"
    intro="Phụ huynh không cần hiểu code. Bảng này cho thấy con đọc mỗi dòng như một câu tiếng Việt rồi mới gõ."
    tone="sunken"
  >
    <div className="grid gap-3 max-w-[820px]">
      {BRIDGE.map((b) => (
        <div key={b.code} className="grid grid-cols-1 gap-1 rounded-[14px] border border-rule bg-card p-4 sm:grid-cols-2 sm:gap-4">
          <p className="text-ink">{b.step}</p>
          <code className="min-w-0 break-all rounded-lg bg-paper-sunken px-3 py-2 font-mono text-sm text-ink">{b.code}</code>
        </div>
      ))}
    </div>
  </Section>
);
