import { defineConfig } from 'vitest/config';

// Test tích hợp dùng PostgreSQL thật (DATABASE_URL_TEST), chạy tuần tự vì dùng chung 1 DB.
export default defineConfig({
  test: {
    globalSetup: ['./test/globalSetup.ts'],
    setupFiles: ['./test/setupEnv.ts'],
    fileParallelism: false,
    testTimeout: 20000,
    hookTimeout: 60000
  }
});
