import React, { useState } from 'react';
import type { Track, TrackSession } from '../../../content/learn/types';
import { allTrackSessions } from '../../../lib/lms/logic';
import { SelectField } from '../parts';

/** Chọn một buổi trong lộ trình để điền sẵn form. */
export const TrackPicker: React.FC<{ track: Track; onPick: (s: TrackSession) => void }> = ({ track, onPick }) => {
  const [value, setValue] = useState('');
  return (
    <SelectField
      label="Điền sẵn từ lộ trình"
      hint="Chọn buổi để điền tiêu đề và nội dung. Phần thầy đã tự gõ được giữ nguyên."
      value={value}
      onValue={(v) => {
        setValue(v);
        const session = allTrackSessions(track).find((s) => String(s.n) === v);
        if (session) onPick(session);
      }}
    >
      <option value="">Chọn buổi…</option>
      {track.phases.map((p) => (
        <optgroup key={p.title} label={p.title}>
          {p.sessions.map((s) => <option key={s.n} value={s.n}>Buổi {s.n}: {s.title}</option>)}
        </optgroup>
      ))}
    </SelectField>
  );
};
