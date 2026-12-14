module.exports = {
  apps: [
    {
      name: "tuananhtinhoc-academy",
      script: "dist/server.cjs",
      // 1 tiến trình: dữ liệu đang lưu file JSON, chạy cluster sẽ ghi đè lẫn nhau.
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        PORT: 3000
      }
    }
  ]
};
