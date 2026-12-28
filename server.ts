import path from "path";
import dotenv from "dotenv";
import { registerSeo } from "./server/seo";
import express from "express";
import { createServer as createViteServer } from "vite";
import { createApp } from "./server/app";
import { dataDir } from "./server/db";
import { logNotifyStatus } from "./server/lms/notify";
import { createOpeningStore } from "./server/openings";

dotenv.config();

function readPort(): number {
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error(`PORT không hợp lệ: ${process.env.PORT}`);
  return port;
}

async function startServer() {
  const PORT = readPort();
  const app = createApp();

  // Phục vụ thư mục hình ảnh tĩnh assets/images
  app.use('/assets/images', express.static(path.join(process.cwd(), 'assets/images')));
  app.use('/assets', express.static(path.join(process.cwd(), 'assets')));

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    // Nạp lịch lớp mở trước để HTML gửi Google có đúng lịch ngay từ lượt xem đầu
    await createOpeningStore(dataDir()).publicList().catch((err: unknown) => console.error('[LỚP MỞ]', err));
    registerSeo(app, distPath);
  }

  // Production đứng sau Nginx: chỉ nghe trong máy, để không ai gọi thẳng cổng này né giới hạn theo IP.
  const HOST = process.env.HOST || (process.env.NODE_ENV === "production" ? "127.0.0.1" : "0.0.0.0");
  app.listen(PORT, HOST, () => {
    console.log(`TA TECH Academy Server running on http://${HOST}:${PORT}`);
    logNotifyStatus();
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
  process.exitCode = 1;
});
