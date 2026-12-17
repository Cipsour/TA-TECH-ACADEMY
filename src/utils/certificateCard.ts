import { generateQrMatrix } from "./qrMatrix";

export interface CertificateCardOptions {
  studentName: string;
  badgeLabel: string;
  title: string;
  scoreLine: string;
  noteLine: string;
  shareUrl: string;
  qrCaption?: string;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function renderCertificateBlob(
  options: CertificateCardOptions,
): Promise<Blob> {
  const W = 1200;
  const H = 675;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Trình duyệt không hỗ trợ xuất ảnh Canvas.");

  // Nền xanh lục bảo đặc trưng TA Tech Academy
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0e2924");
  bg.addColorStop(0.55, "#15463b");
  bg.addColorStop(1, "#1e5b4b");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Lưới nền tinh tế
  ctx.strokeStyle = "rgba(216, 246, 173, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Viền khung chứng nhận
  drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 24);
  ctx.strokeStyle = "rgba(216, 246, 173, 0.55)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Logo thương hiệu góc trên trái
  drawRoundedRect(ctx, 64, 58, 56, 56, 14);
  ctx.fillStyle = "#d8f6ad";
  ctx.fill();
  ctx.fillStyle = "#10322b";
  ctx.font = "800 28px Inter, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("TA", 92, 96);

  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 26px Inter, system-ui, sans-serif";
  ctx.fillText("TA Tech Academy", 136, 84);
  ctx.fillStyle = "#c8e6d9";
  ctx.font = "500 17px Inter, system-ui, sans-serif";
  ctx.fillText("Học Tin học, Lập trình & AI cùng Thầy Nguyễn Tuấn Anh", 136, 110);

  // Pill huy hiệu
  const pillText = options.badgeLabel.toUpperCase();
  ctx.font = "700 16px Inter, system-ui, sans-serif";
  const pillWidth = Math.min(720, ctx.measureText(pillText).width + 36);
  drawRoundedRect(ctx, 64, 152, pillWidth, 38, 19);
  ctx.fillStyle = "rgba(216, 246, 173, 0.18)";
  ctx.fill();
  ctx.strokeStyle = "#d8f6ad";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "#e3ffc2";
  ctx.fillText(pillText, 82, 177);

  // Ghi nhận tên học viên
  ctx.fillStyle = "#bfe0d2";
  ctx.font = "600 20px Inter, system-ui, sans-serif";
  ctx.fillText("CHỨNG NHẬN HOÀN THÀNH DÀNH CHO", 64, 232);

  const displayName = options.studentName.trim() || "Học viên TA Tech Academy";
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 46px Inter, system-ui, sans-serif";
  const nameLines = wrapText(ctx, displayName, 730, 1);
  ctx.fillText(nameLines[0] || displayName, 64, 286);

  // Tiêu đề thử thách
  ctx.fillStyle = "#d8f6ad";
  ctx.font = "700 30px Inter, system-ui, sans-serif";
  const titleLines = wrapText(ctx, options.title, 730, 2);
  let y = 342;
  for (const line of titleLines) {
    ctx.fillText(line, 64, y);
    y += 40;
  }

  // Hộp kết quả nổi bật
  drawRoundedRect(ctx, 64, y + 6, 730, 112, 16);
  ctx.fillStyle = "rgba(8, 28, 24, 0.52)";
  ctx.fill();
  ctx.strokeStyle = "rgba(182, 227, 138, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 23px Inter, system-ui, sans-serif";
  ctx.fillText(options.scoreLine.slice(0, 62), 88, y + 46);

  ctx.fillStyle = "#cde5da";
  ctx.font = "500 18px Inter, system-ui, sans-serif";
  const noteLines = wrapText(ctx, options.noteLine, 682, 2);
  noteLines.forEach((nl, idx) => {
    ctx.fillText(nl, 88, y + 78 + idx * 24);
  });

  // Footer ngày & liên hệ
  const todayStr = new Date().toLocaleDateString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  ctx.fillStyle = "#b5d6c7";
  ctx.font = "500 17px Inter, system-ui, sans-serif";
  ctx.fillText(`Ngày cấp: ${todayStr}  ·  tuananhtinhoc.info.vn  ·  Zalo Thầy Tuấn Anh: 0901 315 275`, 64, H - 56);

  // Khung QR bên phải (quét mở đúng bài thử thách / test đầu vào)
  const qrBoxX = 852;
  const qrBoxY = 152;
  const qrBoxW = 284;
  const qrBoxH = 382;
  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxW, qrBoxH, 22);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  const matrix = generateQrMatrix(options.shareUrl);
  const quiet = 3;
  const totalModules = matrix.length + quiet * 2;
  const qrPixelSize = 236;
  const moduleSize = qrPixelSize / totalModules;
  const qrOriginX = qrBoxX + (qrBoxW - qrPixelSize) / 2;
  const qrOriginY = qrBoxY + 24;

  ctx.fillStyle = "#0e2924";
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix.length; c++) {
      if (!matrix[r][c]) continue;
      ctx.fillRect(
        qrOriginX + (c + quiet) * moduleSize,
        qrOriginY + (r + quiet) * moduleSize,
        Math.ceil(moduleSize),
        Math.ceil(moduleSize),
      );
    }
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#12493b";
  ctx.font = "700 18px Inter, system-ui, sans-serif";
  ctx.fillText(options.qrCaption || "Quét QR để thử sức ngay", qrBoxX + qrBoxW / 2, qrBoxY + 292);
  ctx.fillStyle = "#416358";
  ctx.font = "500 15px Inter, system-ui, sans-serif";
  ctx.fillText("Miễn phí · Chạy ngay trên web", qrBoxX + qrBoxW / 2, qrBoxY + 318);
  ctx.fillStyle = "#16614e";
  ctx.font = "700 15px Inter, system-ui, sans-serif";
  ctx.fillText("tuananhtinhoc.info.vn", qrBoxX + qrBoxW / 2, qrBoxY + 348);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Không thể xuất ảnh chứng nhận PNG."));
    }, "image/png");
  });
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
