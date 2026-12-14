// Mọi test dùng DB test riêng; không bao giờ chạm DB dev/production.
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = process.env.DATABASE_URL_TEST ?? 'postgresql://lms:lms_dev@localhost:5432/lms_test';
process.env.CORS_ORIGINS = 'http://lms.test,http://web.test';
process.env.LOG_LEVEL = 'silent';
