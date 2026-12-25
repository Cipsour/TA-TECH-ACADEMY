// Nạp bằng --require trong tests/notify.test.mjs: ghi thư ra file thay vì kết nối SMTP.
const { appendFileSync } = require("node:fs");
const nodemailer = require("nodemailer");

nodemailer.createTransport = (options) => ({
  async sendMail(message) {
    if (process.env.MOCK_MAIL_MODE === "auth-error")
      throw Object.assign(new Error("Invalid login for " + options.auth.user), { code: "EAUTH" });
    if (process.env.MOCK_MAIL_MODE === "rejected") return { accepted: [], rejected: message.to };
    appendFileSync(process.env.MOCK_OUTBOX, JSON.stringify(message) + "\n");
    return { accepted: message.to };
  },
});
