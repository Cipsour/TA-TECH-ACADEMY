// PM2 – mặc định 1 instance vì:
//  - Chế độ File Storage (không có DATABASE_URL) chỉ an toàn khi 1 process ghi file JSON.
//  - Rate limit đăng nhập/form lưu trong bộ nhớ, mỗi process đếm riêng.
// Chỉ tăng PM2_INSTANCES khi đã dùng PostgreSQL và chấp nhận rate limit theo từng process.
const instances = Number.parseInt(process.env.PM2_INSTANCES ?? '1', 10) || 1;

module.exports = {
  apps: [
    {
      name: "tuananhtinhoc-academy",
      script: "dist/server.cjs",
      instances,
      exec_mode: instances > 1 ? "cluster" : "fork",
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 3000
      }
    }
  ]
};
