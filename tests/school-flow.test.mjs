import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createHmac, randomBytes } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:net";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

test("Tuyển sinh, giữ chỗ, phân quyền, bài nộp và duy trì dữ liệu", async (t) => {
  const folder = await mkdtemp(path.join(os.tmpdir(), "ta-school-test-"));
  const binary = fileURLToPath(new URL("../dist/server.cjs", import.meta.url));
  const environment = {
    SystemRoot: process.env.SystemRoot,
    TEMP: folder,
    NODE_ENV: "production",
    TA_AI_DISABLED: "1",
    AUTH_SALT: randomBytes(16).toString("hex"),
  };
  let signingKey = randomBytes(32).toString("hex");
  const adminAccount = { email: "staff-owner@example.test", password: randomBytes(18).toString("base64url") };
  const spareAccount = { email: "other-student@example.test", password: randomBytes(18).toString("base64url") };
  const disabledAccount = { email: "retired-demo@example.test", password: randomBytes(18).toString("base64url") };
  const legacyFixture = (account, id, role) => ({
    id, name: account.email, role, email: account.email,
    passwordHash: createHmac("sha256", environment.AUTH_SALT).update(account.password).digest("hex"),
  });
  const socket = createServer();
  socket.listen(0, "127.0.0.1");
  await once(socket, "listening");
  const port = socket.address().port;
  await new Promise((resolve) => socket.close(resolve));
  const base = "http://127.0.0.1:" + port + "/api/";
  let proc;
  async function start() {
    proc = spawn(process.execPath, [binary], {
      cwd: folder,
      stdio: "ignore",
      windowsHide: true,
      env: {
        ...environment,
        JWT_SECRET: signingKey,
        HOST: "127.0.0.1",
        PORT: String(port),
      },
    });
    for (let i = 0; i < 100; i++) {
      try {
        if ((await fetch(base + "health")).ok) return;
      } catch {}
      if (proc.exitCode !== null) throw Error("Máy chủ kiểm thử đã dừng.");
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    throw Error("Không kết nối được máy chủ kiểm thử.");
  }
  async function stop() {
    if (proc && proc.exitCode === null && proc.signalCode === null) {
      const exited = once(proc, "exit");
      proc.kill();
      await exited;
    }
  }
  t.after(async () => {
    await stop();
    await rm(folder, { recursive: true, force: true });
  });
  async function request(url, method = "GET", body, token) {
    const res = await fetch(base + url, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const type = res.headers.get("content-type") || "";
    return {
      status: res.status,
      data: type.includes("json") ? await res.json() : await res.text(),
    };
  }
  async function ok(...args) {
    const r = await request(...args);
    assert.ok(r.status < 300, JSON.stringify(r));
    return r.data;
  }
  async function login(email, password) {
    return (await ok("auth/login", "POST", { email, password })).token;
  }
  const withoutKey = spawnSync(process.execPath, [binary], { cwd: folder, env: environment, encoding: "utf8", timeout: 10000 });
  assert.equal(withoutKey.status, 1);
  assert.match(withoutKey.stderr, /JWT_SECRET/);
  const withoutSalt = spawnSync(process.execPath, [binary, "--check-config"], {
    cwd: folder, env: { ...environment, JWT_SECRET: signingKey, AUTH_SALT: "" }, encoding: "utf8", timeout: 10000,
  });
  assert.equal(withoutSalt.status, 1);
  assert.match(withoutSalt.stderr, /AUTH_SALT/);

  await mkdir(path.join(folder, "data"));
  await writeFile(path.join(folder, "data", "users.json"), JSON.stringify([
    legacyFixture(spareAccount, "qa-student", "STUDENT"),
    legacyFixture(disabledAccount, "user-admin-01", "ADMIN"),
  ]));
  function createAdmin() {
    return spawnSync(process.execPath, [binary, "--create-admin", adminAccount.email, "Quản trị kiểm thử"], {
      cwd: folder, env: { ...environment, JWT_SECRET: signingKey },
      input: adminAccount.password + "\n", encoding: "utf8", timeout: 10000,
    });
  }
  assert.equal(createAdmin().status, 0);
  assert.equal(createAdmin().status, 1);
  await start();
  assert.equal((await request("auth/login", "POST", disabledAccount)).status, 401);
  const admin = await login(adminAccount.email, adminAccount.password);
  const spare = await login(spareAccount.email, spareAccount.password);
  const saturday = new Date();
  saturday.setUTCDate(
    saturday.getUTCDate() + 7 + ((6 - saturday.getUTCDay() + 7) % 7),
  );
  saturday.setUTCHours(2, 0, 0, 0);
  const draft = {
    title: "HSG kiểm thử",
    program: "hsg",
    teacher: "GV kiểm thử",
    starts: saturday.toISOString(),
    capacity: 1,
    fee: 120000,
    open: false,
    location: "Online",
  };
  let id, teacher, lead, wait, student, task, enrollment, certificate;
  const enquiry = {
    name: "Liên hệ thử",
    phone: "0000000000",
    desiredCourse: "Kiểm thử",
    grade: "THCS",
    notes: "Hoạt động: so sánh lượng mưa",
  };
  await t.test(
    "01 · Công bố lớp, phân công giáo viên và cập nhật học phí",
    async () => {
      const account = await ok(
        "school/teachers",
        "POST",
        { name: "GV thử", email: "teacher@example.test" },
        admin,
      );
      teacher = await login(account.email, account.password);
      id = (await ok("classes", "POST", draft, admin)).id;
      assert.equal((await ok("classes")).length, 0);
      await ok(
        "classes/" + id,
        "PUT",
        { ...draft, open: true, teacherEmail: account.email },
        admin,
      );
      assert.equal((await ok("classes"))[0].available, 1);
      assert.equal(
        (await ok("school/staff", "GET", null, teacher)).classes[0].id,
        id,
      );
      assert.equal(
        (await request("classes", "POST", draft, spare)).status,
        403,
      );
    },
  );
  await t.test(
    "02 · Hai yêu cầu đồng thời tranh chỗ cuối, đăng ký lại và danh sách chờ",
    async () => {
      const keys = ["first-A", "first-B"];
      const results = await Promise.all(
        keys.map((requestKey) =>
          request("leads", "POST", { ...enquiry, classId: id, requestKey }),
        ),
      );
      assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
      const winner = results.findIndex((r) => r.status === 201);
      lead = results[winner].data.lead.id;
      const retry = await ok("leads", "POST", {
        ...enquiry,
        classId: id,
        requestKey: keys[winner],
      });
      assert.equal(retry.lead.id, lead);
      const waiting = await ok("leads", "POST", {
        ...enquiry,
        classId: id,
        wait: true,
        requestKey: "wait",
      });
      wait = waiting.lead.id;
      assert.equal(waiting.lead.seat, "WAIT");
      assert.equal((await ok("classes"))[0].available, 0);
      assert.equal(
        (
          await request("bookings", "POST", {
            ...enquiry,
            bookingDate: "2099-01-01",
          })
        ).status,
        409,
      );
    },
  );
  await t.test(
    "03 · Nhả chỗ, xếp người chờ và tạo quyền truy cập lớp",
    async () => {
      await ok("requests/" + lead + "/release", "POST", {}, teacher);
      const details = {
        classId: id,
        email: "learner@example.test",
        studentName: "Học sinh thử",
      };
      const result = await ok(
        "requests/" + wait + "/enroll",
        "POST",
        details,
        teacher,
      );
      enrollment = result.id;
      assert.equal(
        (await ok("requests/" + wait + "/enroll", "POST", details, teacher)).id,
        enrollment,
      );
      student = await login(result.email, result.password);
      assert.equal(
        (await ok("school/me", "GET", null, student))[0].title,
        draft.title,
      );
      assert.deepEqual(await ok("school/me", "GET", null, spare), []);
      assert.equal(
        (await ok("school/staff", "GET", null, teacher)).enrolled[0].name,
        details.studentName,
      );
      assert.equal(
        (
          await request(
            "requests/" + lead + "/enroll",
            "POST",
            { ...details, email: "another@example.test" },
            teacher,
          )
        ).status,
        409,
      );
    },
  );
  await t.test(
    "04 · Bài nộp, chữa bài, sửa lại, điểm danh và PDF đúng học sinh",
    async () => {
      task = (
        await ok(
          "classes/" + id + "/tasks",
          "POST",
          { title: "Mảng", body: "Giải thích trường hợp mảng rỗng" },
          teacher,
        )
      ).id;
      assert.equal(
        (
          await request(
            "tasks/" + task + "/answer",
            "PUT",
            { answer: "test" },
            spare,
          )
        ).status,
        403,
      );
      await ok(
        "tasks/" + task + "/answer",
        "PUT",
        { answer: "Lời giải 1" },
        student,
      );
      const review = {
        feedback: "Bổ sung mảng rỗng",
        enrollmentId: enrollment,
        revision: 1,
      };
      await ok("tasks/" + task + "/feedback", "PUT", review, teacher);
      assert.equal(
        (await ok("school/me", "GET", null, student))[0].tasks[0].feedback,
        review.feedback,
      );
      await ok(
        "tasks/" + task + "/answer",
        "PUT",
        { answer: "Lời giải 2" },
        student,
      );
      assert.equal(
        (await request("tasks/" + task + "/feedback", "PUT", review, teacher))
          .status,
        409,
      );
      await ok(
        "tasks/" + task + "/feedback",
        "PUT",
        { ...review, revision: 2, feedback: "Đạt" },
        teacher,
      );
      await ok(
        "enrollments/" + enrollment,
        "PATCH",
        { attended: true, assessment: "Buổi sau học mảng" },
        teacher,
      );
      assert.equal(
        (
          await request(
            "enrollments/" + enrollment + "/certificate",
            "GET",
            null,
            student,
          )
        ).status,
        404,
      );
      certificate = "%PDF-1.4\n%QA\n%%EOF";
      await ok(
        "enrollments/" + enrollment,
        "PATCH",
        { pdf: Buffer.from(certificate).toString("base64") },
        teacher,
      );
      assert.equal(
        await ok(
          "enrollments/" + enrollment + "/certificate",
          "GET",
          null,
          student,
        ),
        certificate,
      );
      assert.equal(
        (
          await request(
            "enrollments/" + enrollment + "/certificate",
            "GET",
            null,
            spare,
          )
        ).status,
        404,
      );
    },
  );
  await t.test(
    "05 · Trợ lý dùng lịch thật, theo ngữ cảnh và chuyển yêu cầu về CRM",
    async () => {
      const gameAdvice = await ok("ai/chat", "POST", {
        prompt: "Con lớp 7 thích làm game, nên học gì?",
      });
      assert.equal(gameAdvice.program, "course-middle-school-roadmap");
      assert.equal(gameAdvice.mode, "lookup");
      assert.match(gameAdvice.reply, /Scratch/);
      const chat = await ok("ai/chat", "POST", {
        prompt: "Lớp HSG cuối tuần còn chỗ không?",
      });
      assert.equal(chat.classes[0].id, id);
      assert.equal(chat.weekend, true);
      assert.equal(chat.classes[0].available, 0);
      await ok(
        "classes/" + id,
        "PUT",
        { ...draft, fee: 175000, open: true },
        teacher,
      );
      const follow = await ok("ai/chat", "POST", {
        prompt: "Thế học phí bao nhiêu?",
        program: chat.program,
        weekend: chat.weekend,
      });
      assert.equal(follow.classes[0].fee, 175000);
      await ok("classes/" + id, "PUT", { ...draft, open: false }, teacher);
      const empty = await ok("ai/chat", "POST", { prompt: "HSG cuối tuần" });
      assert.equal(empty.wait, true);
      const general = await ok("leads", "POST", {
        ...enquiry,
        desiredCourse: "Báo khi có " + empty.goal,
      });
      const row = (await ok("leads", "GET", null, admin)).leads.find(
        (r) => r.id === general.lead.id,
      );
      assert.equal(row.notes, enquiry.notes);
      assert.equal(row.grade, "THCS");
      assert.equal(
        (await request("leads", "POST", { ...enquiry, classId: id })).status,
        409,
      );
    },
  );
  await t.test(
    "06 · Hồ sơ, lớp học, điểm danh và bài chữa còn sau khi khởi động lại",
    async () => {
      await stop();
      await start();
      const [c] = await ok("school/me", "GET", null, student);
      assert.equal(c.attended, 1);
      assert.equal(c.tasks[0].answer, "Lời giải 2");
      assert.equal(c.tasks[0].feedback, "Đạt");
      assert.equal(c.certified, 1);
      assert.equal(
        (await ok("leads", "GET", null, admin)).leads.find((r) => r.id === wait)
          .status,
        "CONVERTED",
      );
      assert.equal((await request("school/staff")).status, 401);
    },
  );
  await t.test(
    "07 · Tiến độ bài học chỉ thuộc lớp và tài khoản đã ghi danh",
    async () => {
      const course = await ok(
        "classes",
        "POST",
        { ...draft, program: "course-ic3-spark", open: true },
        admin,
      );
      const r = await ok("leads", "POST", { ...enquiry, classId: course.id });
      const result = await ok(
        "requests/" + r.lead.id + "/enroll",
        "POST",
        { classId: course.id, email: spareAccount.email },
        admin,
      );
      const url = "enrollments/" + result.id + "/progress";
      await ok(url, "PUT", { lessonId: "l-ic3-1", done: true }, spare);
      assert.deepEqual(
        (await ok("school/me", "GET", null, spare))[0].completed,
        ["l-ic3-1"],
      );
      assert.equal(
        (
          await request(
            url,
            "PUT",
            { lessonId: "l-ic3-1", done: false },
            student,
          )
        ).status,
        403,
      );
      assert.equal(
        (await request(url, "PUT", { lessonId: "unknown", done: true }, spare))
          .status,
        400,
      );
      await ok(url, "PUT", { lessonId: "l-ic3-1", done: false }, spare);
      assert.deepEqual(
        (await ok("school/me", "GET", null, spare))[0].completed,
        [],
      );
    },
  );
  await t.test("08 · Lọc theo giờ Việt Nam, số buổi, học phí và xóa lớp", async () => {
    const route = "classes?from=2099-02-01&to=2099-02-01&day=0&period=morning&sessions=8&minFee=0&maxFee=0&available=1";
    const fixture = { ...draft, starts: "2099-01-31T17:15:00Z", sessions: 8, open: true, fee: 0 };
    const { id: testId } = await ok("classes", "POST", fixture, admin);
    assert.deepEqual((await ok(route)).map(c => c.id), [testId]);
    for (const changed of [route.replace("morning","evening"), route.replace("sessions=8","sessions=6"), route.replace("day=0","day=1")]) {
      assert.deepEqual(await ok(changed), []);
    }
    assert.equal((await request("classes?from=2099-02-30")).status, 400);
    assert.equal((await request("classes?minFee=25&maxFee=0")).status, 400);
    await ok("classes/"+testId, "PUT", {...fixture, sessions:12, fee:600000}, admin);
    assert.deepEqual(await ok(route), []);
    assert.ok((await ok("classes?sessions=12&minFee=600000&maxFee=600000")).some(c=>c.id===testId));
    assert.equal((await request("classes/"+testId, "DELETE", undefined, teacher)).status, 403);
    assert.equal((await request("classes/"+id, "DELETE", undefined, admin)).status, 409);
    await ok("classes/"+testId, "DELETE", undefined, admin);
    assert.equal((await request("classes/"+testId, "DELETE", undefined, admin)).status, 404);
    assert.ok(!(await ok("classes")).some(c=>c.id===testId));
  });
  await t.test("09 · Bài test đầu vào 12 câu chấm điểm và gợi ý đúng ca học thật", async () => {
    const saturdayClass = {
      ...draft,
      title: "HSG Thuật toán Thứ Bảy",
      program: "hsg",
      open: true,
      fee: 250000,
    };
    const { id: hsgClassId } = await ok("classes", "POST", saturdayClass, admin);
    const placement = await ok("placement-test", "POST", {
      track: "hsg",
      grade: "THCS (Lớp 6 - 9)",
      weekend: true,
      answers: [1, 0, 0, 0],
      score: 9,
      maxScore: 10,
      strengths: ["Hiểu bản chất Tìm kiếm nhị phân", "Xử lý trường hợp biên"],
      gaps: [],
    });
    assert.equal(placement.program, "hsg");
    assert.equal(placement.score, 9);
    assert.ok(placement.levelLabel.includes("Nâng cao"));
    assert.ok(placement.classes.some(c => c.id === hsgClassId));
    assert.ok(placement.summaryNote.includes("Test đầu vào 12 câu"));
    const twelve = await ok("placement-test", "POST", {
      program: "hsg",
      track: "mos",
      grade: "THCS (Lớp 6 - 9)",
      answers: Array(40).fill(99),
      score: 7,
      maxScore: 8,
      tier: "Lập trình viên",
      startPoint: "Học phần 5 – Thuật toán",
      strengths: ["Vòng lặp"],
      gaps: ["Tìm lỗi"],
    });
    assert.equal(twelve.program, "hsg");
    assert.equal(twelve.answersCount, 20);
    assert.ok(twelve.levelLabel.includes("Nâng cao"));
    assert.ok(twelve.summaryNote.includes("Đúng 7/8 thử thách · Lập trình viên"));
    assert.ok(twelve.summaryNote.includes("Bắt đầu: Học phần 5"));
    const bogus = await ok("placement-test", "POST", { program: "career", track: "ai", tier: "<script>", score: 3, maxScore: 8 });
    assert.equal(bogus.program, "course-applied-ai-pro");
    assert.ok(!bogus.summaryNote.includes("<script>"));
    await ok("classes/" + hsgClassId, "DELETE", undefined, admin);
  });
  await t.test("10 · Tra cứu điện thoại tạm dừng và không đọc hồ sơ", async () => {
    for (const phone of [enquiry.phone, "0000000001"]) {
      const res = await fetch(base + "parent/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      assert.equal(res.status, 410);
      assert.equal(res.headers.get("cache-control"), "no-store");
      assert.deepEqual(Object.keys(await res.json()), ["error"]);
    }
  });
  await t.test("10b · Tra cứu phụ huynh có xác minh SĐT + mã bảo mật, ẩn ghi chú nội bộ và gắn lessonId LMS", async () => {
    const staffData = await ok("school/staff", "GET", null, admin);
    const enrolledRequest = staffData.requests.find((r) => r.id === wait);
    assert.ok(enrolledRequest?.parentCode && enrolledRequest.parentCode.startsWith("TA-"));

    // Sai mã hoặc thiếu mã phải bị chặn 401/400 và không trả dữ liệu học viên
    assert.equal((await request("parent/verified-lookup", "POST", { phone: enquiry.phone })).status, 400);
    const wrongCode = await request("parent/verified-lookup", "POST", {
      phone: enquiry.phone,
      code: "TA-0000-0000",
    });
    assert.equal(wrongCode.status, 401);
    assert.deepEqual(Object.keys(wrongCode.data), ["error"]);

    // Đúng SĐT + đúng mã -> chỉ trả đúng 1 hồ sơ đã lọc trường theo quyền (KHÔNG lộ notes/parentCode)
    const verified = await ok("parent/verified-lookup", "POST", {
      phone: enquiry.phone,
      code: enrolledRequest.parentCode,
    });
    assert.equal(verified.record.studentName, "Học sinh thử");
    assert.equal(verified.record.notes, undefined);
    assert.equal(verified.record.parentCode, undefined);
    assert.equal(verified.record.phone, undefined);
    assert.ok(verified.record.enrollment);

    // Xoay mã mới: mã cũ mất hiệu lực ngay, mã mới dùng được
    const rotated = await ok("requests/" + wait + "/parent-code", "POST", {}, teacher);
    assert.ok(rotated.parentCode && rotated.parentCode !== enrolledRequest.parentCode);
    assert.equal(
      (await request("parent/verified-lookup", "POST", {
        phone: enquiry.phone,
        code: enrolledRequest.parentCode,
      })).status,
      401,
    );
    assert.equal(
      (await ok("parent/verified-lookup", "POST", {
        phone: enquiry.phone,
        code: rotated.parentCode,
      })).record.studentName,
      "Học sinh thử",
    );

    // Giao bài tương tác gắn lessonId vào lớp -> học viên thấy đúng lessonId trong LMS
    const linked = await ok(
      "classes/" + id + "/tasks",
      "POST",
      { title: "Python Đoán số", body: "Làm bài tương tác", lessonId: "python" },
      teacher,
    );
    assert.equal(linked.lessonId, "python");
    const me = await ok("school/me", "GET", null, student);
    assert.ok(me[0].tasks.some((item) => item.id === linked.id && item.lessonId === "python"));

    // Đăng ký mới trả luôn parentCode cho RegistrationModal hiển thị
    const freshLead = await ok("leads", "POST", {
      name: "Phụ huynh mã mới",
      phone: "0912345678",
      desiredCourse: "Python",
      requestKey: "parent-code-check",
    });
    assert.ok(freshLead.lead.parentCode && freshLead.lead.parentCode.startsWith("TA-"));
  });
  await t.test("10c · Phễu học thử ghi nhận sự kiện, chống trùng lặp và phân quyền báo cáo", async () => {
    const sid1 = "session_alpha_001";
    const sid2 = "session_beta_002";
    for (const stage of ["open", "open", "run", "complete", "view_classes", "register"]) {
      await ok("analytics/trial-event", "POST", {
        sessionId: sid1,
        lessonId: "python",
        stage,
        programId: "course-middle-school-roadmap",
      });
    }
    await ok("analytics/trial-event", "POST", {
      sessionId: sid2,
      lessonId: "python",
      stage: "open",
    });
    await ok("analytics/trial-event", "POST", {
      sessionId: sid2,
      lessonId: "excel",
      stage: "open",
    });
    assert.equal((await request("analytics/trial-event", "POST", { sessionId: sid1, lessonId: "python", stage: "invalid" })).status, 400);
    assert.equal((await request("analytics/trial-funnel", "GET")).status, 401);
    assert.equal((await request("analytics/trial-funnel", "GET", undefined, student)).status, 403);

    const funnel = await ok("analytics/trial-funnel?days=30", "GET", null, teacher);
    assert.equal(funnel.totalSessions, 2);
    const openStage = funnel.stages.find((s) => s.stage === "open");
    const completeStage = funnel.stages.find((s) => s.stage === "complete");
    const registerStage = funnel.stages.find((s) => s.stage === "register");
    assert.equal(openStage.count, 2);
    assert.equal(completeStage.count, 1);
    assert.equal(completeStage.rateFromOpen, 50);
    assert.equal(registerStage.count, 1);

    const pyRow = funnel.lessons.find((l) => l.lessonId === "python");
    assert.equal(pyRow.open, 2);
    assert.equal(pyRow.complete, 1);
    assert.equal(pyRow.register, 1);
  });
  await t.test("11 · Gói tĩnh và security headers chỉ phục vụ frontend", async () => {
    const root = new URL("/", base);
    const page = await fetch(root);
    assert.equal(page.status, 200);
    assert.equal(page.headers.get("x-content-type-options"), "nosniff");
    assert.equal(page.headers.get("x-frame-options"), "DENY");
    assert.match(page.headers.get("content-security-policy"), /frame-ancestors 'none'/);
    const jsPath = (await page.text()).match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
    assert.ok(jsPath);
    const script = await fetch(new URL(jsPath, root));
    assert.equal(script.status, 200);
    assert.doesNotMatch(await script.text(), /retired-demo|handleQuickFill|Admin@123456|Hocvien@123456/);
    for (const file of ["server.cjs", "server.cjs.map"]) {
      assert.equal((await fetch(new URL(file, root))).status, 404);
    }
  });
  await t.test("12 · Xoay khóa ký thu hồi phiên cũ và giữ quyền đăng nhập", async () => {
    await stop();
    signingKey = randomBytes(32).toString("hex");
    await start();
    assert.equal((await request("auth/me", "GET", undefined, admin)).status, 401);
    const newAdmin = await login(adminAccount.email, adminAccount.password);
    assert.equal((await ok("auth/me", "GET", undefined, newAdmin)).user.role, "ADMIN");
  });
});
