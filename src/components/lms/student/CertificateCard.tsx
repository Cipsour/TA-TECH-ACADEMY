import React from 'react';
import { Award } from 'lucide-react';
import type { Certificate } from '../../../lib/lms/contract';
import { formatDate, isoToVnLocal } from '../../../lib/lms/logic';
import { Button } from '../../ui/Button';
import { useAction, useLms } from '../context';

/** Hiện trong lớp khi thầy đã cấp chứng nhận. */
export const CertificateCard: React.FC<{ certificate: Certificate }> = ({ certificate }) => {
  const { api } = useLms();
  const { busy, error, run } = useAction();
  return (
    <section aria-label="Chứng nhận hoàn thành" className="mb-6 flex flex-col gap-4 rounded-[20px] border-2 border-accent bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 gap-3">
        <Award aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0 text-accent-ink" />
        <div className="min-w-0">
          <p className="text-lg font-semibold">Bạn có chứng nhận hoàn thành lớp này</p>
          <p className="text-ink-muted">Thầy cấp ngày {formatDate(isoToVnLocal(certificate.issuedAt))}</p>
          {error && <p role="alert" className="mt-1 font-medium text-danger">{error}</p>}
        </div>
      </div>
      <Button className="shrink-0" disabled={busy} onClick={() => void run(() => api.downloadFile(certificate.file))}>{busy ? 'Đang tải…' : 'Tải chứng nhận (PDF)'}</Button>
    </section>
  );
};
