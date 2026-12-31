import React, { useId, useState } from 'react';
import { LMS_LIMITS, type Certificate, type ClassDetail, type LmsStudent } from '../../../lib/lms/contract';
import { formatBytes, formatDate, isoToVnLocal } from '../../../lib/lms/logic';
import { Button, buttonClass } from '../../ui/Button';
import { useAction, useLms } from '../context';
import { Badge, Confirm, Empty, Notice } from '../parts';

/** Kiểm tra trước khi gửi; máy chủ vẫn kiểm tra lại nội dung file. */
export function certificateFileError(file: Pick<File, 'name' | 'size'>): string {
  if (!/\.pdf$/i.test(file.name)) return 'Chỉ nhận file PDF.';
  if (file.size === 0) return 'File này trống.';
  if (file.size > LMS_LIMITS.maxCertificateBytes) return `File quá lớn, tối đa ${formatBytes(LMS_LIMITS.maxCertificateBytes)}.`;
  return '';
}

interface RowProps {
  classId: string;
  student: LmsStudent;
  certificate: Certificate | undefined;
  onSaved: (message: string) => void;
}

const Row: React.FC<RowProps> = ({ classId, student, certificate, onSaved }) => {
  const { api } = useLms();
  const { busy, error, run } = useAction();
  const inputId = useId();
  const [fileError, setFileError] = useState('');
  const [revoking, setRevoking] = useState(false);

  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // để chọn lại đúng file vừa sửa
    if (!file) return;
    const problem = certificateFileError(file);
    setFileError(problem);
    if (problem) return;
    const result = await run(() => api.issueCertificate(classId, student.id, file));
    if (result) onSaved(`${certificate ? 'Đã thay' : 'Đã cấp'} chứng nhận cho ${student.name}.`);
  };
  const revoke = async () => {
    const result = await run(() => api.revokeCertificate(classId, student.id));
    if (!result) return;
    setRevoking(false);
    onSaved(`Đã thu hồi chứng nhận của ${student.name}.`);
  };

  return (
    <li className="flex flex-col gap-3 border-b border-rule p-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-semibold break-words">{student.name}</span>
          {certificate ? <Badge tone="success">Đã cấp {formatDate(isoToVnLocal(certificate.issuedAt))}</Badge> : <Badge>Chưa cấp</Badge>}
        </p>
        {(fileError || (error && !revoking)) && <p role="alert" className="mt-1 font-medium text-danger">{fileError || error}</p>}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {certificate && <Button variant="outline" disabled={busy} aria-label={`Xem chứng nhận của ${student.name}`} onClick={() => void run(() => api.downloadFile(certificate.file))}>Tải về xem</Button>}
        <div>
          <input id={inputId} type="file" accept=".pdf,application/pdf" disabled={busy} onChange={(e) => void pick(e)} aria-label={`${certificate ? 'Thay' : 'Chọn'} file PDF cho ${student.name}`} className="peer sr-only" />
          <label htmlFor={inputId} className={`${buttonClass(certificate ? 'outline' : 'primary')} peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent peer-disabled:opacity-60`}>
            {busy ? 'Đang gửi…' : certificate ? 'Thay file' : 'Chọn PDF để cấp'}
          </label>
        </div>
        {certificate && <Button variant="outline" disabled={busy} aria-label={`Thu hồi chứng nhận của ${student.name}`} onClick={() => setRevoking(true)}>Thu hồi</Button>}
      </div>
      <Confirm open={revoking} title={`Thu hồi chứng nhận của ${student.name}?`} confirmLabel="Thu hồi" busy={busy} error={error} onConfirm={() => void revoke()} onClose={() => setRevoking(false)}>
        File PDF bị xóa khỏi máy chủ và học viên không tải được nữa. Bản đã tải về máy vẫn còn.
      </Confirm>
    </li>
  );
};

/** Cấp chứng nhận hoàn thành: mỗi học viên một file PDF do thầy làm sẵn. */
export const CertificatesTab: React.FC<{ detail: ClassDetail; onSaved: (message: string) => void }> = ({ detail, onSaved }) => {
  if (detail.students.length === 0) return <Empty title="Lớp chưa có học viên">Thêm học viên ở mục "Thông tin lớp" rồi quay lại đây.</Empty>;
  return (
    <div className="max-w-3xl space-y-4">
      <Notice tone="info">Chọn đúng file của từng học viên, tối đa {formatBytes(LMS_LIMITS.maxCertificateBytes).replace(',0', '')}. Học viên thấy nút tải ngay sau khi cấp.</Notice>
      <ul className="rounded-[20px] border border-rule bg-card">
        {detail.students.map((s) => (
          <Row key={s.id} classId={detail.class.id} student={s} certificate={detail.certificates.find((c) => c.studentId === s.id)} onSaved={onSaved} />
        ))}
      </ul>
    </div>
  );
};
