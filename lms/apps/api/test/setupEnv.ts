// Mọi test dùng DB test riêng; không bao giờ chạm DB dev/production.
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = process.env.DATABASE_URL_TEST ?? 'postgresql://lms:lms_dev@localhost:5432/lms_test';
process.env.CORS_ORIGINS = 'http://lms.test,http://web.test';
process.env.LOG_LEVEL = 'silent';
process.env.STORAGE_DRIVER = 'local';
process.env.STORAGE_DIR = `${process.env.TMPDIR ?? '/tmp'}/ta-lms-test-storage`;
process.env.STORAGE_SIGNING_SECRET = 'test-secret-test-secret-test-secret-123';
process.env.PUBLIC_URL = 'http://lms.test';
