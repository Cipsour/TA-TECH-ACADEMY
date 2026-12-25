// Chạy sau `npm run build`: node --test tests/notify.test.mjs
// Máy chủ thật + SMTP giả (thay nodemailer.createTransport). Không có email nào ra ngoài.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const binary = fileURLToPath(new URL("../dist/server.cjs", import.meta.url));
const mock = fileURLToPath(new URL("./mock-mailer.cjs", import.meta.url));
const configured = {
  GMAIL_USER: "sender@example.test",
  GMAIL_APP_PASSWORD: "mat-khau-ung-dung-gia",
  NOTIFICATION_RECEIVER_EMAIL: "thay@example.test, du-phong@example.test",
};
const enquiry = {
  name: "Phụ huynh Thử",
  phone: "0900000000",
  grade: "THCS (Lớp 6 - 9)",
  desiredCourse: "Tư vấn chọn chương trình",
  source: "FORM",
  requestKey: "khoa-1",
};

async function freePort() {
  const socket = createServer().listen(0, "127.0.0.1");
  await once(socket, "listening");
  const { port } = socket.address();
  await new Promise((resolve) => socket.close(resolve));
  return port;
}

async function withServer(env, run) {
  const folder = await mkdtemp(path.join(os.tmpdir(), "ta-notify-test-"));
  const outbox = path.join(folder, "outbox.jsonl");
  const port = await freePort();
  const base = `http://127.0.0.1:${port}/api/`;
  let logs = "";
  const proc = spawn(process.execPath, ["--require", mock, binary], {
    cwd: folder,
    env: { SystemRoot: process.env.SystemRoot, TEMP: folder, NODE_ENV: "production", TA_AI_DISABLED: "1", HOST: "127.0.0.1", PORT: String(port), MOCK_OUTBOX: outbox, ...env },
  });
  proc.stdout.on("data", (d) => (logs += d));
  proc.stderr.on("data", (d) => (logs += d));
  const until = async (check) => {
    for (let i = 0; i < 100; i++) {
      const value = await check();
      if (value) return value;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    throw Error("Hết thời gian chờ. Log:\n" + logs);
  };
  const api = async (url, method = "GET", body, token) => {
    const res = await fetch(base + url, {
      method,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
      body: body && JSON.stringify(body),
    });
    return { status: res.status, data: await res.json() };
  };
  try {
    await until(() => logs.includes("[EMAIL]"));
    await run({
      api,
      logs: () => logs,
      waitLog: (text) => until(() => logs.includes(text)),
      mails: async () => (await readFile(outbox, "utf8").catch(() => "")).split("\n").filter(Boolean).map((l) => JSON.parse(l)),
    });
  } finally {
    if (proc.exitCode === null) {
      const exited = once(proc, "exit");
      proc.kill();
      await exited;
    }
    await rm(folder, { recursive: true, force: true });
  }
}

async function crm(api) {
  const { data } = await api("auth/login", "POST", { email: "admin@tuananhtinhoc.info.vn", password: "Admin@123456" });
  const leads = (await api("leads", "GET", null, data.token)).data.leads.filter((l) => l.phone === enquiry.phone);
  return { leads, staff: (await api("school/staff", "GET", null, data.token)).data };
}

function assertNoPrivateData(logs) {
  for (const secret of [configured.GMAIL_APP_PASSWORD, configured.GMAIL_USER, "thay@example.test"])
    assert.ok(!logs.includes(secret), "Log lộ cấu hình email");
}

test("Đủ cấu hình: lưu CRM, gửi đúng 1 email, gửi lại không trùng, không tự tạo học viên LMS", () =>
  withServer(configured, async ({ api, logs, waitLog, mails }) => {
    const first = await api("leads", "POST", enquiry);
    assert.equal(first.status, 201);
    await waitLog("Gmail đã nhận thư");
    assert.equal((await api("leads", "POST", enquiry)).data.lead.id, first.data.lead.id);

    const sent = await mails();
    assert.equal(sent.length, 1);
    assert.deepEqual(sent[0].to, ["thay@example.test", "du-phong@example.test"]);
    assert.equal(sent[0].subject, "[TA Tech Academy] Đăng ký mới - Phụ huynh Thử");
    for (const text of [enquiry.phone, enquiry.grade, enquiry.desiredCourse]) assert.ok(sent[0].text.includes(text));

    const { leads, staff } = await crm(api);
    assert.equal(leads.length, 1);
    assert.equal(leads[0].status, "NEW");
    assert.deepEqual(staff.enrolled, []);
    assertNoPrivateData(logs());
  }));

test("Tên có xuống dòng không chèn được header email", () =>
  withServer(configured, async ({ api, waitLog, mails }) => {
    await api("leads", "POST", { ...enquiry, name: "An\r\nBcc: la@example.test" });
    await waitLog("Gmail đã nhận thư");
    assert.equal((await mails())[0].subject, "[TA Tech Academy] Đăng ký mới - An Bcc: la@example.test");
  }));

for (const [title, env, message] of [
  ["Thiếu địa chỉ nhận", { ...configured, NOTIFICATION_RECEIVER_EMAIL: "" }, "thiếu NOTIFICATION_RECEIVER_EMAIL"],
  ["Địa chỉ nhận sai định dạng", { ...configured, NOTIFICATION_RECEIVER_EMAIL: "khong-phai-email" }, "NOTIFICATION_RECEIVER_EMAIL sai định dạng"],
  ["Chưa cấu hình gì", {}, "thiếu GMAIL_USER"],
])
  test(title + ": hồ sơ vẫn vào CRM, không gửi email, log nêu tên biến", () =>
    withServer(env, async ({ api, logs, waitLog, mails }) => {
      assert.match(logs(), /đang TẮT/);
      assert.equal((await api("leads", "POST", enquiry)).status, 201);
      await waitLog("Bỏ qua hồ sơ");
      assert.ok(logs().includes(message));
      assert.deepEqual(await mails(), []);
      assert.equal((await crm(api)).leads.length, 1);
    }));

for (const [mode, message] of [["auth-error", "(EAUTH)"], ["rejected", "không chấp nhận người nhận"]])
  test(`SMTP lỗi (${mode}): đăng ký vẫn thành công, log không lộ cấu hình`, () =>
    withServer({ ...configured, MOCK_MAIL_MODE: mode }, async ({ api, logs, waitLog }) => {
      assert.equal((await api("leads", "POST", enquiry)).status, 201);
      await waitLog(message);
      assert.equal((await crm(api)).leads.length, 1);
      assertNoPrivateData(logs());
    }));
