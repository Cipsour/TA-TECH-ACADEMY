import { execSync } from 'node:child_process';

/** Tạo lại schema DB test từ prisma/schema.prisma trước khi chạy cả bộ test. */
export default function setup() {
  const url = process.env.DATABASE_URL_TEST ?? 'postgresql://lms:lms_dev@localhost:5432/lms_test';
  if (!/lms_test|_test\b/.test(url)) throw new Error('DATABASE_URL_TEST phải trỏ tới DB có tên chứa "test".');
  execSync('pnpm exec prisma db push --force-reset --skip-generate', {
    stdio: 'pipe',
    env: { ...process.env, DATABASE_URL: url, PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION: 'yes' }
  });
}
