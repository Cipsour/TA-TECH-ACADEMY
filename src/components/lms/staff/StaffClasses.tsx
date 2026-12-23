import React, { useState } from 'react';
import { getTrack } from '../../../content/learn';
import type { LmsClass } from '../../../lib/lms/contract';
import { Button } from '../../ui/Button';
import { useLms, useLoad, usePlace } from '../context';
import { Badge, Empty, LoadError, Loading, PageTitle, Panel } from '../parts';
import { ClassForm } from './ClassForm';

const ClassRow: React.FC<{ item: LmsClass; onOpen: () => void }> = ({ item: c, onOpen }) => {
  const track = c.trackSlug ? getTrack(c.trackSlug) : undefined;
  return (
    <li>
      <button type="button" onClick={onOpen} className="h-full w-full cursor-pointer rounded-[20px] border border-rule bg-card p-5 text-left hover:border-accent">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-lg font-semibold break-words">{c.name}</span>
          {c.status === 'archived' && <Badge>Đã kết thúc</Badge>}
        </span>
        {track && <span className="mt-1 block text-ink-muted">Lộ trình: {track.shortName}</span>}
        <span className="mt-2 block break-words">{c.schedule || 'Chưa ghi lịch học'}</span>
        <span className="meta mt-1 block">{c.studentIds.length} học viên{c.meetUrl ? '' : ' · chưa có link Meet'}</span>
      </button>
    </li>
  );
};

export const StaffClasses: React.FC = () => {
  const { api } = useLms();
  const place = usePlace();
  const { data, error, reload } = useLoad('classes', api.classes);
  const [creating, setCreating] = useState(false);
  const open = (c: LmsClass) => place.go({ muc: 'lop', lop: c.id });

  if (creating) {
    return (
      <div className="max-w-2xl">
        <PageTitle key="new">Tạo lớp mới</PageTitle>
        <Panel className="mt-5"><ClassForm onSaved={open} onCancel={() => setCreating(false)} /></Panel>
      </div>
    );
  }
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <PageTitle>Lớp học</PageTitle>
        <Button onClick={() => setCreating(true)}>Tạo lớp mới</Button>
      </div>
      {error && <LoadError message={error} onRetry={reload} />}
      {!data && !error && <Loading />}
      {data?.length === 0 && <Empty title="Chưa có lớp nào">Tạo lớp trước, rồi tạo tài khoản học viên và thêm vào lớp.</Empty>}
      {data && data.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...data].sort((a, b) => a.status.localeCompare(b.status)).map((c) => <ClassRow key={c.id} item={c} onOpen={() => open(c)} />)}
        </ul>
      )}
    </>
  );
};
