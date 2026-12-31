import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(__dirname, '../..');
const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8');

const pattern = /^location ~ (\S+) \{$/m.exec(read('deploy/nginx/ta-academy-api.conf'))?.[1];
const toWebsite = (url: string) => new RegExp(pattern ?? '(?!)').test(url);

/** Mọi đường dẫn API khai báo trong server/app.ts, trừ tiền tố chung "/api". */
const declared = [...read('server/app.ts').matchAll(/app\.(?:get|post|put|patch|delete|use)\('(\/api\/[^']+)'/g)].map((m) => m[1]!);

describe('Nginx chạy chung website (3000) và LMS trường học (3005)', () => {
  it('mọi API của website đều vào port 3000', () => {
    expect(declared.length).toBeGreaterThan(10);
    expect(declared.filter((url) => !toWebsite(url))).toEqual([]);
  });

  it('API của LMS trường học không bị website giành mất', () => {
    const lms = [
      '/api/auth/teacher/login', '/api/auth/teacher/logout', '/api/auth/teacher/me', '/api/auth/teacher/password',
      '/api/answer-review', '/api/assessment-settings', '/api/assignments', '/api/attempts', '/api/attempts/draft', '/api/catalog',
      '/api/custom-assessments', '/api/essay-grades/batch', '/api/essay-grades/export', '/api/exam-sessions/start', '/api/exam-sessions/event',
      '/api/manual-grades', '/api/question-bank', '/api/student/attempts', '/api/student/session', '/api/student/verify',
      '/api/test-mode/launch', '/api/test-mode/run', '/api/app/login', '/api/app/home', '/api/app-students',
    ];
    expect(lms.filter(toWebsite)).toEqual([]);
  });
});
