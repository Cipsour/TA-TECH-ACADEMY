import React, { useState } from "react";
import { Award, Check, Copy, Download, Share2 } from "lucide-react";
import {
  renderCertificateBlob,
  triggerBlobDownload,
} from "../utils/certificateCard";
import "./interactive-lesson.css";

interface ChallengeShareCardProps {
  badgeLabel: string;
  title: string;
  scoreLine: string;
  noteLine: string;
  sharePath: string;
  filenameSlug: string;
  qrCaption?: string;
}

export function ChallengeShareCard({
  badgeLabel,
  title,
  scoreLine,
  noteLine,
  sharePath,
  filenameSlug,
  qrCaption,
}: ChallengeShareCardProps) {
  const [studentName, setStudentName] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  const shareUrl = `https://tuananhtinhoc.info.vn${sharePath.startsWith("/") ? sharePath : "/" + sharePath}`;

  async function handleDownload() {
    if (busy) return;
    setBusy(true);
    setStatus("");
    try {
      const blob = await renderCertificateBlob({
        studentName,
        badgeLabel,
        title,
        scoreLine,
        noteLine,
        shareUrl,
        qrCaption,
      });
      triggerBlobDownload(blob, `chung-nhan-ta-${filenameSlug}.png`);
      setStatus("Đã tải ảnh thẻ kết quả PNG (có sẵn mã QR) để gửi cho bố mẹ hoặc chia sẻ!");
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Chưa tạo được ảnh thẻ kết quả.");
    } finally {
      setBusy(false);
    }
  }

  async function handleNativeShare() {
    if (busy) return;
    setBusy(true);
    setStatus("");
    try {
      const blob = await renderCertificateBlob({
        studentName,
        badgeLabel,
        title,
        scoreLine,
        noteLine,
        shareUrl,
        qrCaption,
      });
      const file = new File([blob], `chung-nhan-ta-${filenameSlug}.png`, {
        type: "image/png",
      });
      const nav = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean;
      };
      if (nav.share && (!nav.canShare || nav.canShare({ files: [file] }))) {
        await nav.share({
          title: `${title} · TA Tech Academy`,
          text: `${studentName ? studentName + " vừa " : "Vừa "}${scoreLine} tại TA Tech Academy! Thử sức ngay tại: ${shareUrl}`,
          files: [file],
        });
        setStatus("Đã mở bảng chia sẻ ảnh thẻ kết quả!");
      } else {
        triggerBlobDownload(blob, `chung-nhan-ta-${filenameSlug}.png`);
        setStatus("Đã tải ảnh PNG về máy để em gửi Zalo hoặc Facebook.");
      }
    } catch {
      setStatus("Em có thể bấm nút Tải ảnh thẻ kết quả để lưu về máy.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  }

  return (
    <div className="ilp-share-box" role="region" aria-label="Tải ảnh thẻ chứng nhận thử thách">
      <div className="ilp-share-head">
        <Award size={18} aria-hidden="true" />
        <strong>Tạo thẻ chứng nhận kết quả (Ảnh PNG + Mã QR) để gửi bố mẹ &amp; khoe bạn bè</strong>
      </div>
      <div className="ilp-share-controls">
        <input
          type="text"
          maxLength={48}
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          placeholder="Nhập tên của em (tùy chọn, ví dụ: Nguyễn Minh Quân)"
          aria-label="Tên học viên in trên thẻ chứng nhận"
        />
        <button
          type="button"
          className="ilp-btn-primary"
          disabled={busy}
          onClick={() => void handleDownload()}
        >
          <Download size={16} aria-hidden="true" />
          {busy ? "Đang vẽ thẻ…" : "Tải ảnh thẻ PNG + QR"}
        </button>
        <button
          type="button"
          className="ilp-btn-secondary"
          disabled={busy}
          onClick={() => void handleNativeShare()}
        >
          <Share2 size={15} aria-hidden="true" /> Chia sẻ nhanh
        </button>
        <button
          type="button"
          className="ilp-btn-secondary"
          onClick={() => void handleCopyLink()}
        >
          {copiedLink ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          {copiedLink ? "Đã chép link" : "Chép link mời bạn thử"}
        </button>
      </div>
      {status && (
        <small role="status" aria-live="polite">
          {status}
        </small>
      )}
    </div>
  );
}
