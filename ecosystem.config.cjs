module.exports = {
  apps: [
    {
      name: "tuananhtinhoc-academy",
      script: "dist/server.cjs",
      // Dữ liệu file JSON (data/*.json) không an toàn khi ghi từ nhiều tiến trình: chỉ chạy 1 instance.
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        PORT: 3000
      }
    }
  ]
};
