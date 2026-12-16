import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { randomBytes, createHmac } from "node:crypto";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const binary = fileURLToPath(new URL("../dist/server.cjs", import.meta.url));

async function freePort() {
  const socket = createServer();
  socket.listen(0, "127.0.0.1");
  await once(socket, "listening");
  const port = socket.address().port;
  await new Promise((resolve) => socket.close(resolve));
  return port;
}

/** Dựng một máy chủ production trong thư mục tạm, trả về hàm gọi HTTP + hàm dọn. */
async function boot(t, { withAdmin = false } = {}) {
  const folder = await mkdtemp(path.join(os.tmpdir(), "ta-hardening-"));
  const port = await freePort();
  const salt = randomBytes(16).toString("hex");
  const jwt = randomBytes(32).toString("hex");
  const env = {
    SystemRoot: process.env.SystemRoot,
    TEMP: folder,
    NODE_ENV: "production",
    TA_AI_DISABLED: "1",
    AUTH_SALT: salt,
    JWT_SECRET: jwt,
    HOST: "127.0.0.1",
    PORT: String(port),
  };
  const origin = `http://127.0.0.1:${port}`;
  let proc;

  const admin = { email: "owner@example.test", password: randomBytes(18).toString("base64url") };
  await mkdir(path.join(folder, "data"));
  await writeFile(path.join(folder, "data", "users.json"), "[]");
  if (withAdmin) {
    const created = spawnSync(process.execPath, [binary, "--create-admin", admin.email, "Chủ nhiệm kiểm thử"], {
      cwd: folder, env, input: admin.password + "\n", encoding: "utf8", timeout: 8000,
    });
    assert.equal(created.status, 0, created.stderr);
  }

  proc = spawn(process.execPath, [binary], {
    cwd: folder, stdio: "ignore", windowsHide: true, env,
  });
  for (let i = 0; i < 120; i++) {
    try {
      if ((await fetch(origin + "/api/health")).ok) break;
    } catch {}
    if (proc.exitCode !== null) throw Error("Máy chủ kiểm thử đã dừng.");
    await new Promise((r) => setTimeout(r, 100));
  }
  t.after(async () => {
    if (proc && proc.exitCode === null && proc.signalCode === null) {
      const exited = once(proc, "exit");
      proc.kill();
      await exited;
    }
    await rm(folder, { recursive: true, force: true });
  });

  async function http(url, method = "GET", body, token) {
    const res = await fetch(origin + url, {
      method,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const type = res.headers.get("content-type") || "";
    return { status: res.status, headers: res.headers, body: type.includes("json") ? await res.json() : await res.text() };
  }
  return { http, admin, origin };
}

test("SEO: mỗi route có title/description/canonical riêng, sitemap và robots đúng", async (t) => {
  const { http } = await boot(t);

  const home = await http("/");
  assert.equal(home.status, 200);
  assert.match(home.body, /<title>TA Tech Academy/);
  assert.match(home.body, /rel="canonical" href="https:\/\/tuananhtinhoc\.info\.vn\/?"/);
  assert.match(home.body, /"@type":"EducationalOrganization"/);

  const discovery = await http("/kham-pha");
  assert.equal(discovery.status, 200);
  assert.match(discovery.body, /<title>Góc khám phá Tin học<\/title>/);
  assert.match(discovery.body, /rel="canonical" href="https:\/\/tuananhtinhoc\.info\.vn\/kham-pha"/);
  assert.match(discovery.body, /"@type":"BreadcrumbList"/);
  assert.doesNotMatch(discovery.body, /<title>TA Tech Academy - Đào tạo/);

  const article = await http("/kham-pha/hoc-cung-ai/bai-17");
  assert.equal(article.status, 200);
  assert.ok(article.body.includes('<title>12 lượt mượn sách có phải 12 bạn đọc? | Học cùng AI</title>'));
  assert.ok(article.body.includes('rel="canonical" href="https://tuananhtinhoc.info.vn/kham-pha/hoc-cung-ai/bai-17"'));

  const careerPath = "/kham-pha/nghe-nao-kho-bi-ai-thay-the";
  const careers = await http(careerPath + "/");
  assert.equal(careers.status, 200);
  assert.ok(careers.body.includes("<title>Nghề nào khó bị AI thay thế?</title>"));
  assert.ok(careers.body.includes(`rel="canonical" href="https://tuananhtinhoc.info.vn${careerPath}"`));

  const portal = await http("/admin");
  assert.equal(portal.status, 200);
  assert.match(portal.body, /name="robots" content="noindex, nofollow"/);

  const csp = discovery.headers.get("content-security-policy") || "";
  assert.match(csp, /script-src 'self' 'nonce-/);
  const nonce = csp.match(/'nonce-([^']+)'/)[1];
  assert.ok(discovery.body.includes(`nonce="${nonce}"`), "JSON-LD phải dùng đúng nonce của CSP");

  const sitemap = await http("/sitemap.xml");
  assert.ok(sitemap.body.includes(`<loc>https://tuananhtinhoc.info.vn${careerPath}</loc>`));
  assert.equal(sitemap.body.split('/kham-pha/hoc-cung-ai/bai-').length - 1, 48);
  assert.equal(sitemap.status, 200);
  assert.match(sitemap.body, /<loc>https:\/\/tuananhtinhoc\.info\.vn\/lop-dang-mo<\/loc>/);
  assert.doesNotMatch(sitemap.body, /\/admin/);
  assert.doesNotMatch(sitemap.body, /\/cong-hoc-vien/);

  const robots = await http("/robots.txt");
  assert.equal(robots.status, 200);
  assert.match(robots.body, /Disallow: \/admin/);
  assert.match(robots.body, /Sitemap: https:\/\/tuananhtinhoc\.info\.vn\/sitemap\.xml/);

  // Route tĩnh không tồn tại vẫn trả 404, không rơi vào SPA.
  assert.equal((await http("/khong-ton-tai.js")).status, 404);
});

test("Thu hồi phiên: logout-all làm token cũ mất hiệu lực", async (t) => {
  const { http, admin } = await boot(t, { withAdmin: true });

  const login = await http("/api/auth/login", "POST", admin);
  assert.equal(login.status, 200);
  const token = login.body.token;
  assert.equal((await http("/api/auth/me", "GET", undefined, token)).status, 200);

  const revoke = await http("/api/auth/logout-all", "POST", {}, token);
  assert.equal(revoke.status, 200);
  assert.equal(revoke.body.success, true);

  const after = await http("/api/auth/me", "GET", undefined, token);
  assert.equal(after.status, 401);
  assert.equal(after.body.code, "SESSION_REVOKED");

  // Đăng nhập lại vẫn hoạt động bình thường.
  const again = await http("/api/auth/login", "POST", admin);
  assert.equal(again.status, 200);
  assert.equal((await http("/api/auth/me", "GET", undefined, again.body.token)).status, 200);
});

test("Giới hạn tần suất: chặn dò mật khẩu và spam form đăng ký", async (t) => {
  const { http } = await boot(t);
  const attempts = [];
  for (let i = 0; i < 11; i++) {
    attempts.push((await http("/api/auth/login", "POST", { email: "khong-ton-tai@example.test", password: "sai-mat-khau" })).status);
  }
  assert.equal(attempts.filter((s) => s === 401).length, 10, "10 lần đầu phải là 401: " + attempts.join(","));
  assert.equal(attempts[10], 429, "lần thứ 11 phải bị chặn: " + attempts.join(","));

  const blocked = await http("/api/auth/login", "POST", { email: "x@example.test", password: "y" });
  assert.equal(blocked.status, 429);
  const retryAfter = Number(blocked.headers.get("retry-after"));
  assert.ok(retryAfter > 0 && retryAfter <= 15 * 60, "Retry-After phải nằm trong cửa sổ 15 phút");

  const leadStatuses = [];
  for (let i = 0; i < 7; i++) {
    const res = await http("/api/leads", "POST", {
      name: "Phụ huynh kiểm thử " + i,
      phone: "09000000" + String(i).padStart(2, "0"),
      desiredCourse: "Python",
      source: "FORM",
    });
    leadStatuses.push(res.status);
  }
  assert.equal(leadStatuses.filter((s) => s === 201).length, 6, "6 yêu cầu đầu phải được nhận: " + leadStatuses.join(","));
  assert.equal(leadStatuses[6], 429, "yêu cầu thứ 7 phải bị chặn: " + leadStatuses.join(","));
});
