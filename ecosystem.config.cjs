module.exports = {
  apps: [
    {
      name: "tuananhtinhoc-academy",
      script: "dist/server.cjs",
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        HOST: "127.0.0.1",
        PORT: 3000
      }
    }
  ]
};
