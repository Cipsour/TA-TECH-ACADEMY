import React, { useEffect, useRef, useState } from "react";
import type { RequestContext } from "../data/programs";
import { CheckCircle2, ExternalLink, MessageCircle, Sparkles, X } from "lucide-react";
import { ZaloQrCode } from "./ZaloQrCode";
import { getLastTrialLesson, trackTrialEvent } from "../utils/trialAnalytics";

export function RegistrationModal({
  onClose,
  goal,
  context,
}: {
  context: RequestContext;
  onClose: () => void;
  goal: string;
}) {
  const [key] = useState(() => crypto.randomUUID());
  const [seat, setSeat] = useState("");
  const [parentCode, setParentCode] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);
  const [wait, setWait] = useState(context.wait || false);
  const [offerWait, setOfferWait] = useState(false);
  const [zaloUrl, setZaloUrl] = useState("");
  const [submittedName, setSubmittedName] = useState("");
  const [submittedPhone, setSubmittedPhone] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<"ready" | "sending" | "sent">("ready");
  const [error, setError] = useState("");
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== "ready") return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    const phone = String(data.get("phone")).replace(/[\s().-]/g, "");
    const grade = String(data.get("grade") || context.grade || "").trim();
    const notes = String(data.get("notes") || context.notes || "").trim();
    if (!name || !/^(?:0\d{9,10}|\+?84\d{9,10})$/.test(phone)) {
      setError(
        !name
          ? "Vui lòng điền tên người liên hệ."
          : "Vui lòng kiểm tra số điện thoại, ví dụ 0901 234 567.",
      );
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...context,
          grade: grade || context.grade,
          notes: notes || context.notes,
          wait,
          requestKey: key,
          name,
          phone,
          desiredCourse: goal,
          source: "FORM",
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        if (response.status === 409 && result.error?.includes("hết chỗ"))
          setOfferWait(true);
        throw Error(result.error || "Chưa gửi được đăng ký.");
      }
      setSeat(result.lead?.seat || "");
      setParentCode(result.lead?.parentCode || "");
      setSubmittedName(name);
      setSubmittedPhone(phone);
      const fallbackZalo = `https://zalo.me/0901315275?text=${encodeURIComponent(
        `Xin chào Thầy Tuấn Anh, tôi vừa đăng ký "${goal}" cho học viên ${name} (SĐT: ${phone})${grade ? ` - Khối: ${grade}` : ""}.`,
      )}`;
      setZaloUrl(result.zaloRedirectUrl || fallbackZalo);
      setStatus("sent");
      const lastTrialLesson = getLastTrialLesson();
      if (lastTrialLesson) {
        trackTrialEvent(lastTrialLesson, "register");
      }
      window.dispatchEvent(new Event("academy:registration"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chưa gửi được đăng ký.");
      setStatus("ready");
    }
  }
  const busy = status === "sending";
  return (
    <dialog
      ref={dialog}
      className="enroll"
      aria-labelledby="enroll-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
    >
      <button
        disabled={busy}
        className="close-dialog"
        aria-label="Đóng"
        onClick={onClose}
      >
        <X />
      </button>
      <h2 id="enroll-title">
        {status === "sent"
          ? "Đã nhận đăng ký"
          : context.classId
            ? wait
              ? "Đăng ký danh sách chờ"
              : "Giữ chỗ lớp học"
            : "Đăng ký tư vấn & xếp lớp"}
      </h2>
      {status === "sent" ? (
        <div className="enroll-success">
          <div className="enroll-badge">
            <CheckCircle2 size={20} />
            <span>
              {seat === "WAIT"
                ? "Đã lưu vào danh sách chờ ưu tiên"
                : seat === "HELD"
                  ? "Đã giữ chỗ thành công trên hệ thống"
                  : "Đã gửi hồ sơ tới Thầy Tuấn Anh"}
            </span>
          </div>
          <p role="status">
            {seat === "WAIT"
              ? "Đã thêm vào danh sách chờ. "
              : seat === "HELD"
                ? "Đã giữ chỗ. "
                : ""}
            TA Tech Academy sẽ liên hệ qua số <strong>{submittedPhone}</strong> của{" "}
            <strong>{submittedName}</strong>. Để được xếp lịch học thử hoặc nhận tài liệu ngay lập tức, bạn hãy kết nối Zalo bên dưới:
          </p>
          {parentCode && (
            <div className="enroll-context-note" role="region" aria-label="Mã tra cứu phụ huynh">
              <strong>Mã tra cứu tiến độ dành cho phụ huynh:</strong>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", marginTop: "6px" }}>
                <code style={{ fontSize: "1.05rem", fontWeight: 700, letterSpacing: "0.06em" }}>{parentCode}</code>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(parentCode);
                      setCopiedCode(true);
                      setTimeout(() => setCopiedCode(false), 2000);
                    } catch {
                      setCopiedCode(false);
                    }
                  }}
                >
                  {copiedCode ? "Đã sao chép" : "Sao chép mã"}
                </button>
              </div>
              <small style={{ display: "block", marginTop: "6px" }}>
                Lưu lại mã này cùng số điện thoại để tra cứu tiến độ học tập tại mục Cổng học viên.
              </small>
            </div>
          )}
          <div className="enroll-instant-actions">
            <a
              href={zaloUrl || "https://zalo.me/0901315275"}
              target="_blank"
              rel="noopener noreferrer"
              className="primary zalo-cta"
            >
              <MessageCircle size={18} />
              <span>Nhắn Zalo xác nhận lịch với Thầy ngay</span>
              <ExternalLink size={15} />
            </a>
            {!context.notes?.includes("Test đầu vào") && (
              <a
                href="/huong-nghiep"
                className="secondary-cta"
                onClick={onClose}
              >
                <Sparkles size={16} />
                <span>Làm bài đánh giá năng lực 3 phút để xếp đúng lớp →</span>
              </a>
            )}
          </div>
          <div className="enroll-qr-box">
            <ZaloQrCode className="w-28 h-28" />
            <div>
              <strong>Quét QR Zalo Thầy Tuấn Anh</strong>
              <p>Hotline / Zalo trực tiếp: <b>0901 315 275</b></p>
              <small>Tin nhắn thông báo đã được gửi tự động tới điện thoại của Thầy.</small>
            </div>
          </div>
          <button className="enroll-done-btn" onClick={onClose}>
            Hoàn tất & Quay lại trang
          </button>
        </div>
      ) : (
        <form onSubmit={submit}>
          <p className="enroll-goal">{goal}</p>
          {context.notes && (
            <div className="enroll-context-note">
              <strong>Kết quả chẩn đoán đính kèm:</strong>
              <span>{context.notes}</span>
            </div>
          )}
          <label>
            Tên học viên hoặc Phụ huynh
            <input
              autoFocus
              autoComplete="name"
              name="name"
              placeholder="Ví dụ: Nguyễn Minh Quân"
              required
              maxLength={100}
            />
          </label>
          <label>
            Số điện thoại / Zalo nhận lịch học
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="Ví dụ: 0901 234 567"
              required
              maxLength={24}
            />
          </label>
          {!context.grade && (
            <label>
              Khối lớp hiện tại của học viên (tùy chọn)
              <select name="grade" defaultValue="">
                <option value="">Chọn khối lớp / đối tượng</option>
                <option value="Tiểu học (Lớp 3 - 5)">Tiểu học (Lớp 3 - 5)</option>
                <option value="THCS (Lớp 6 - 9)">THCS (Lớp 6 - 9)</option>
                <option value="THPT (Lớp 10 - 12)">THPT (Lớp 10 - 12)</option>
                <option value="Sinh viên / Người đi làm">Sinh viên / Người đi làm</option>
              </select>
            </label>
          )}
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          {offerWait && (
            <label>
              <input
                type="checkbox"
                checked={wait}
                onChange={(e) => setWait(e.target.checked)}
              />{" "}
              Tôi muốn vào danh sách chờ
            </label>
          )}
          <button disabled={busy} className="primary">
            {busy ? "Đang gửi…" : context.classId ? "Xác nhận giữ chỗ ngay" : "Gửi đăng ký & Nhận lộ trình"}
          </button>
        </form>
      )}
    </dialog>
  );
}
