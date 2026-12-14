// Bundle API bằng esbuild: gộp code workspace (@ta-lms/shared là TypeScript),
// để các package npm ở ngoài (cài trong node_modules của image).
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8')); // chạy từ thư mục apps/api
const external = Object.keys(pkg.dependencies).filter((name) => !name.startsWith('@ta-lms/'));

await build({
  entryPoints: { server: 'src/server.ts', 'create-admin': 'scripts/create-admin.ts' },
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'esm',
  sourcemap: true,
  outdir: 'dist',
  external,
  logLevel: 'info'
});
