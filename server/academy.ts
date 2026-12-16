import { inferAdvice, type ModelAdvice } from "./local-advisor";
import { DatabaseSync } from "node:sqlite";
import {
  randomUUID,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { Express, RequestHandler } from "express";
import { findUserByEmail, getAllLeads, type Lead } from "./db";
import { COURSES_DATA } from "../src/data/coursesData";
import {
  programs,
  schedule,
  tuition,
  type AcademyClass,
} from "../src/data/programs";

class InputError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}
function need(
  condition: unknown,
  message: string,
  status = 400,
): asserts condition {
  if (!condition) throw new InputError(message, status);
}
function value(input: unknown, max = 500) {
  need(
    typeof input === "string" && input.trim().length > 0 && input.length <= max,
    "Vui lòng kiểm tra thông tin đã nhập.",
  );
  return input.trim();
}
function integer(input: unknown, min: number, max: number) {
  need(
    typeof input === "number" &&
      Number.isInteger(input) &&
      input >= min &&
      input <= max,
    "Số lượng hoặc học phí chưa hợp lệ.",
  );
  return input;
}
export async function academyStore() {
  const folder = path.resolve("data");
  mkdirSync(folder, { recursive: true });
  const db = new DatabaseSync(path.join(folder, "academy.sqlite"));
  db.exec(`
    PRAGMA busy_timeout=5000;
    PRAGMA journal_mode=WAL;
    PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS classes(id TEXT PRIMARY KEY, owner TEXT NOT NULL, program TEXT NOT NULL, title TEXT NOT NULL,
      teacher TEXT NOT NULL, starts TEXT NOT NULL, location TEXT NOT NULL, fee INTEGER NOT NULL, capacity INTEGER NOT NULL, open INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS requests(id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT, grade TEXT,
      desiredCourse TEXT NOT NULL, notes TEXT, source TEXT NOT NULL, status TEXT NOT NULL, createdAt TEXT NOT NULL,
      classId TEXT REFERENCES classes(id), seat TEXT NOT NULL DEFAULT 'INQUIRY', requestKey TEXT UNIQUE);
    CREATE TABLE IF NOT EXISTS students(id TEXT PRIMARY KEY,email TEXT NOT NULL COLLATE NOCASE UNIQUE,name TEXT NOT NULL,secret TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'STUDENT');
    CREATE TABLE IF NOT EXISTS enrollments(id TEXT PRIMARY KEY,requestId TEXT NOT NULL UNIQUE REFERENCES requests(id),
      classId TEXT NOT NULL REFERENCES classes(id),userId TEXT NOT NULL,studentName TEXT NOT NULL,attended INTEGER DEFAULT 0,assessment TEXT DEFAULT '',certificate BLOB, UNIQUE(classId,userId));
    CREATE TABLE IF NOT EXISTS tasks(id TEXT PRIMARY KEY,classId TEXT NOT NULL REFERENCES classes(id),title TEXT NOT NULL,body TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS lesson_progress(enrollmentId TEXT NOT NULL REFERENCES enrollments(id),lessonId TEXT NOT NULL,
      PRIMARY KEY(enrollmentId,lessonId));
    CREATE TABLE IF NOT EXISTS answers(taskId TEXT NOT NULL REFERENCES tasks(id),enrollmentId TEXT NOT NULL REFERENCES enrollments(id),
      answer TEXT NOT NULL,feedback TEXT NOT NULL DEFAULT '',revision INTEGER NOT NULL DEFAULT 1, PRIMARY KEY(taskId,enrollmentId));
    CREATE VIEW IF NOT EXISTS class_summary AS SELECT c.*, c.capacity-(SELECT count(*) FROM requests r WHERE r.classId=c.id
      AND r.seat IN ('HELD','ENROLLED')) AS available FROM classes c;
  `);
  const all = (sql: string, ...params: any[]): any[] =>
    db.prepare(sql).all(...params);
  const one = (sql: string, ...params: any[]): any =>
    db.prepare(sql).get(...params);
  const run = (sql: string, ...params: any[]) => db.prepare(sql).run(...params);
  function transaction<T>(work: () => T) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = work();
      db.exec("COMMIT");
      return result;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  const oldLeads = await getAllLeads();
  transaction(() => {
    if (!all("PRAGMA table_info(classes)").some(column => column.name === "sessions")) {
      db.exec("ALTER TABLE classes ADD COLUMN sessions INTEGER CHECK (sessions BETWEEN 1 AND 1000)");
    }
    for (const l of oldLeads)
      run(
        "INSERT OR IGNORE INTO requests(id,name,phone,email,grade,desiredCourse,notes,source,status,createdAt) VALUES(?,?,?,?,?,?,?,?,?,?)",
        l.id,
        l.name,
        l.phone,
        l.email || "",
        l.grade || "",
        l.desiredCourse,
        l.notes || "",
        l.source,
        l.status,
        l.createdAt,
      );
  });
  const now = () => new Date().toISOString();
  function publicClasses(query: Record<string, unknown> = {}): AcademyClass[] {
    const where = ["open=1", "starts>?"];
    const params: (string | number)[] = [now()];
    function add(condition: string, parameter: string | number) {
      where.push(condition);
      params.push(parameter);
    }
    if (query.program) add("program=?", value(query.program, 150));
    for (const key of ["from", "to"] as const) {
      const date = query[key];
      if (!date) continue;
      need(typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date), "Ngày lọc không hợp lệ.");
      const midnight = new Date(date + "T00:00:00Z");
      need(Number.isFinite(midnight.getTime()) && midnight.toISOString().startsWith(date), "Ngày lọc không hợp lệ.");
      add(key === "from" ? "starts>=?" : "starts<?", new Date(midnight.getTime() + (key === "from" ? -7 : 17) * 3600000).toISOString());
    }
    need(!query.from || !query.to || String(query.from) <= String(query.to), "Ngày kết thúc phải từ ngày bắt đầu trở đi.");
    const daySql = "strftime('%w', starts, '+7 hours')";
    if (query.day === "weekend") where.push(daySql + " IN ('0','6')");
    else if (query.day) {
      need(typeof query.day === "string" && /^[0-6]$/.test(query.day), "Thứ trong tuần không hợp lệ.");
      add(daySql + "=?", query.day);
    }
    if (query.period) {
      const ranges = { morning: [0, 11], afternoon: [12, 17], evening: [18, 23] } as const;
      need(typeof query.period === "string" && Object.hasOwn(ranges, query.period), "Khung giờ không hợp lệ.");
      const [start, end] = ranges[query.period as keyof typeof ranges];
      where.push("CAST(strftime('%H', starts, '+7 hours') AS INTEGER) BETWEEN ? AND ?");
      params.push(start, end);
    }
    for (const [key, condition] of [["minFee","fee>=?"],["maxFee","fee<=?"],["sessions","sessions=?"]]) {
      if (query[key] === undefined || query[key] === "") continue;
      const raw = query[key];
      need(typeof raw === "string" && /^\d+$/.test(raw), "Số buổi hoặc học phí không hợp lệ.");
      add(condition, integer(Number(raw), key === "sessions" ? 1 : 0, key === "sessions" ? 1000 : 1000000000));
    }
    need(!query.minFee || !query.maxFee || Number(query.minFee) <= Number(query.maxFee), "Học phí tối đa phải bằng hoặc lớn hơn mức tối thiểu.");
    if (query.available === "1") where.push("available>0");
    return all("SELECT id,program,title,teacher,starts,location,fee,sessions,capacity,open,available FROM class_summary WHERE " + where.join(" AND ") + " ORDER BY starts, title, id", ...params);
  }
  function listLeads(): Lead[] {
    return all("SELECT * FROM requests ORDER BY createdAt DESC");
  }

  function register(b: any) {
    const name = value(b.name, 100),
      phone = value(b.phone, 30).replace(/[\s.()-]/g, "");
    need(
      /^(0\d{9,10}|\+?84\d{9,10})$/.test(phone),
      "Số điện thoại chưa hợp lệ.",
    );
    const key = b.requestKey ? value(b.requestKey, 100) : randomUUID();
    return transaction(() => {
      const previous = one("SELECT * FROM requests WHERE requestKey=?", key);
      if (previous) {
        need(
          previous.phone === phone &&
            previous.name === name &&
            previous.classId === (b.classId || null),
          "Vui lòng mở lại biểu mẫu.",
          409,
        );
        return { lead: previous, created: false };
      }
      let seat = "INQUIRY",
        goal = value(b.desiredCourse, 300);
      if (b.classId) {
        const c = one(
          "SELECT * FROM class_summary WHERE id=?",
          value(b.classId, 100),
        );
        need(
          c && c.open && c.starts > now(),
          "Ca này đã đóng. Vui lòng chọn ca khác.",
          409,
        );
        need(
          c.available > 0 || b.wait === true,
          "Ca vừa hết chỗ. Vui lòng đăng ký danh sách chờ hoặc chọn ca khác.",
          409,
        );
        seat = c.available > 0 ? "HELD" : "WAIT";
        goal = c.title;
      }
      const id = randomUUID();
      run(
        "INSERT INTO requests(id,name,phone,email,grade,desiredCourse,notes,source,status,createdAt,classId,seat,requestKey) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
        id,
        name,
        phone,
        String(b.email || "").slice(0, 240),
        String(b.grade || "").slice(0, 70),
        goal,
        String(b.notes || "").slice(0, 1200),
        ["ZALO", "LANDING"].includes(b.source) ? b.source : "FORM",
        "NEW",
        now(),
        b.classId || null,
        seat,
        key,
      );
      return {
        lead: one("SELECT * FROM requests WHERE id=?", id),
        created: true,
      };
    });
  }
  function patchLead(id: string, b: any) {
    const row = one("SELECT * FROM requests WHERE id=?", id);
    need(row, "Không tìm thấy hồ sơ.", 404);
    need(
      !b.status || ["NEW", "CONTACTED", "CONVERTED"].includes(b.status),
      "Trạng thái chưa hợp lệ.",
    );
    need(
      !b.status ||
        b.status === row.status ||
        (b.status !== "CONVERTED" && row.seat !== "ENROLLED"),
      "Dùng thao tác xếp lớp để ghi danh.",
      409,
    );
    run(
      "UPDATE requests SET status=?,notes=? WHERE id=?",
      b.status || row.status,
      b.notes ?? row.notes,
      id,
    );
    return one("SELECT * FROM requests WHERE id=?", id);
  }
  const studentById = (id: string) =>
    one("SELECT id,name,email,role FROM students WHERE id=?", id);
  function authenticate(email: string, password: string) {
    const student = one("SELECT * FROM students WHERE email=?", email);
    if (!student) return null;
    const [salt, hash] = student.secret.split(":");
    return timingSafeEqual(
      scryptSync(password, salt, 32),
      Buffer.from(hash, "hex"),
    )
      ? studentById(student.id)
      : null;
  }

  function mount(app: Express, auth: (roles?: string[]) => RequestHandler) {
    const staff = auth(["ADMIN", "TEACHER"]),
      student = auth(["STUDENT"]);
    const wrap =
      (fn: (req: any, res: any) => unknown): RequestHandler =>
      async (req, res) => {
        try {
          const data = await fn(req, res);
          if (!res.headersSent) res.json(data);
        } catch (e) {
          if (!(e instanceof InputError))
            console.error("Academy operation failed", e);
          res
            .status(e instanceof InputError ? e.status : 500)
            .json({
              error:
                e instanceof InputError
                  ? e.message
                  : "Không lưu được dữ liệu. Vui lòng thử lại.",
            });
        }
      };
    function owned(req: any, id: string) {
      const c = one("SELECT * FROM class_summary WHERE id=?", id);
      need(
        c && (req.user.role === "ADMIN" || c.owner === req.user.userId),
        "Không có quyền truy cập lớp.",
        403,
      );
      return c;
    }
    function cohort(req: any, assignedOwner?: string) {
      const b = req.body,
        existing = req.params.id ? owned(req, req.params.id) : null;
      need(
        programs.some((p) => p.id === b.program),
        "Chọn chương trình hợp lệ.",
      );
      const capacity = integer(b.capacity, 1, 1000),
        fee = integer(b.fee, 0, 1000000000);
      need(
        !existing || capacity >= existing.capacity - existing.available,
        "Sĩ số nhỏ hơn số chỗ đã giữ.",
        409,
      );
      const date = new Date(value(b.starts));
      need(Number.isFinite(date.getTime()), "Ngày giờ chưa hợp lệ.");
      const fields = [
        b.program,
        value(b.title, 150),
        value(b.teacher, 100),
        date.toISOString(),
        value(b.location, 240),
        fee,
        b.sessions === undefined ? existing?.sessions ?? null : (b.sessions === null ? null : integer(b.sessions, 1, 1000)),
        capacity,
        b.open === true ? 1 : 0,
      ];
      const id = existing?.id || randomUUID();
      if (existing)
        run(
          "UPDATE classes SET program=?,title=?,teacher=?,starts=?,location=?,fee=?,sessions=?,capacity=?,open=?,owner=? WHERE id=?",
          ...fields,
          assignedOwner || existing.owner,
          id,
        );
      else
        run(
          "INSERT INTO classes(program,title,teacher,starts,location,fee,sessions,capacity,open,id,owner) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
          ...fields,
          id,
          assignedOwner || req.user.userId,
        );
      return { id };
    }
    app.get(
      "/api/classes",
      wrap(req => publicClasses(req.query)),
    );
    async function publish(req: any) {
      let owner: string | undefined;
      if (req.body.teacherEmail) {
        need(
          req.user.role === "ADMIN",
          "Chỉ quản trị viên có thể phân công.",
          403,
        );
        const email = value(req.body.teacherEmail, 200).toLowerCase();
        const person =
          (await findUserByEmail(email)) ||
          one("SELECT id,role FROM students WHERE email=?", email);
        need(
          person && ["TEACHER", "ADMIN"].includes(person.role),
          "Chưa có tài khoản giáo viên với email này.",
        );
        owner = person.id;
      }
      return transaction(() => cohort(req, owner));
    }
    app.post("/api/classes", staff, wrap(publish));
    app.put("/api/classes/:id", staff, wrap(publish));
    app.delete("/api/classes/:id", auth(["ADMIN"]), wrap(req => transaction(() => {
      const id = value(req.params.id, 100);
      need(one("SELECT id FROM classes WHERE id=?", id), "Không tìm thấy lớp.", 404);
      const related = one("SELECT EXISTS(SELECT 1 FROM requests WHERE classId=?) OR EXISTS(SELECT 1 FROM enrollments WHERE classId=?) OR EXISTS(SELECT 1 FROM tasks WHERE classId=?) AS found", id, id, id);
      need(!related.found, "Lớp đã có hồ sơ hoặc bài tập. Hãy bỏ chọn Mở đăng ký công khai rồi lưu để đóng lớp.", 409);
      run("DELETE FROM classes WHERE id=?", id);
      return { ok: true };
    })));
    app.post(
      "/api/school/teachers",
      auth(["ADMIN"]),
      wrap(async (req) => {
        const email = value(req.body.email, 200).toLowerCase();
        need(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "Email chưa hợp lệ.");
        need(!(await findUserByEmail(email)), "Email đã có tài khoản.", 409);
        return transaction(() => {
          need(
            !one("SELECT id FROM students WHERE email=?", email),
            "Email đã có tài khoản.",
            409,
          );
          const password = randomBytes(12).toString("base64url"),
            salt = randomBytes(16).toString("hex");
          run(
            "INSERT INTO students(id,email,name,secret,role) VALUES(?,?,?,?,'TEACHER')",
            randomUUID(),
            email,
            value(req.body.name, 100),
            salt + ":" + scryptSync(password, salt, 32).toString("hex"),
          );
          return { email, password };
        });
      }),
    );
    app.get(
      "/api/school/staff",
      staff,
      wrap((req) => {
        const admin = req.user.role === "ADMIN",
          uid = req.user.userId;
        return {
          classes: all(
            "SELECT * FROM class_summary WHERE ? OR owner=? ORDER BY starts DESC",
            Number(admin),
            uid,
          ),
          requests: all(
            "SELECT r.* FROM requests r LEFT JOIN classes c ON c.id=r.classId WHERE ? OR c.owner=? ORDER BY r.createdAt DESC",
            Number(admin),
            uid,
          ),
          enrolled: all(
            "SELECT e.id,e.classId,e.userId,e.attended,e.assessment,e.certificate IS NOT NULL AS certified,e.studentName AS name FROM enrollments e JOIN requests r ON r.id=e.requestId JOIN classes c ON c.id=e.classId WHERE ? OR c.owner=?",
            Number(admin),
            uid,
          ),
          tasks: all(
            "SELECT t.* FROM tasks t JOIN classes c ON c.id=t.classId WHERE ? OR c.owner=?",
            Number(admin),
            uid,
          ),
          answers: all(
            "SELECT a.* FROM answers a JOIN tasks t ON t.id=a.taskId JOIN classes c ON c.id=t.classId WHERE ? OR c.owner=?",
            Number(admin),
            uid,
          ),
        };
      }),
    );
    app.post(
      "/api/requests/:id/release",
      staff,
      wrap((req) =>
        transaction(() => {
          const r = one("SELECT * FROM requests WHERE id=?", req.params.id);
          need(r?.classId, "Không tìm thấy ca.", 404);
          owned(req, r.classId);
          need(
            ["WAIT", "HELD", "RELEASED"].includes(r.seat),
            "Hồ sơ đã ghi danh.",
            409,
          );
          run("UPDATE requests SET seat='RELEASED' WHERE id=?", r.id);
          return { ok: true };
        }),
      ),
    );
    app.post(
      "/api/requests/:id/enroll",
      staff,
      wrap(async (req) => {
        const email = value(req.body.email, 200).toLowerCase();
        need(
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
          "Email học viên chưa hợp lệ.",
        );
        const legacy = await findUserByEmail(email);
        need(
          !legacy || legacy.role === "STUDENT",
          "Email này thuộc tài khoản nhân sự.",
        );
        return transaction(() => {
          const c = owned(req, value(req.body.classId)),
            r = one("SELECT * FROM requests WHERE id=?", req.params.id);
          need(r, "Không tìm thấy hồ sơ.", 404);
          if (req.user.role !== "ADMIN") owned(req, r.classId || "");
          let account =
            legacy || one("SELECT id,role FROM students WHERE email=?", email);
          need(
            !account || account.role === "STUDENT",
            "Email này thuộc tài khoản nhân sự.",
          );
          const prior = one(
            "SELECT * FROM enrollments WHERE requestId=?",
            r.id,
          );
          if (prior) {
            need(
              prior.classId === c.id && prior.userId === account?.id,
              "Hồ sơ đã được xếp lớp.",
              409,
            );
            return { id: prior.id };
          }
          need(
            (r.classId === c.id && r.seat === "HELD") || c.available > 0,
            "Lớp đã đầy.",
            409,
          );
          need(
            !account ||
              !one(
                "SELECT id FROM enrollments WHERE userId=? AND classId=?",
                account.id,
                c.id,
              ),
            "Học viên đã ở trong lớp này.",
            409,
          );
          let password;
          if (!account) {
            password = randomBytes(12).toString("base64url");
            const salt = randomBytes(16).toString("hex");
            account = { id: randomUUID() };
            run(
              "INSERT INTO students(id,email,name,secret) VALUES(?,?,?,?)",
              account.id,
              email,
              value(req.body.studentName || r.name, 100),
              salt + ":" + scryptSync(password, salt, 32).toString("hex"),
            );
          }
          const id = randomUUID();
          run(
            "INSERT INTO enrollments(id,requestId,classId,userId,studentName) VALUES(?,?,?,?,?)",
            id,
            r.id,
            c.id,
            account.id,
            value(req.body.studentName || r.name, 100),
          );
          run(
            "UPDATE requests SET classId=?,seat='ENROLLED',status='CONVERTED' WHERE id=?",
            c.id,
            r.id,
          );
          return { id, email, password };
        });
      }),
    );
    app.post(
      "/api/classes/:id/tasks",
      staff,
      wrap((req) => {
        owned(req, req.params.id);
        const id = randomUUID();
        run(
          "INSERT INTO tasks VALUES(?,?,?,?)",
          id,
          req.params.id,
          value(req.body.title, 160),
          value(req.body.body, 5000),
        );
        return { id };
      }),
    );
    app.patch(
      "/api/enrollments/:id",
      staff,
      wrap((req) => {
        const e = one("SELECT * FROM enrollments WHERE id=?", req.params.id);
        need(e, "Không tìm thấy ghi danh.", 404);
        owned(req, e.classId);
        if (req.body.pdf) {
          const bytes = Buffer.from(value(req.body.pdf, 1400000), "base64");
          need(
            bytes.subarray(0, 5).toString() === "%PDF-" &&
              bytes.length <= 1000000,
            "Chọn tệp PDF tối đa 1 MB.",
          );
          run("UPDATE enrollments SET certificate=? WHERE id=?", bytes, e.id);
        } else {
          run(
            "UPDATE enrollments SET attended=?,assessment=? WHERE id=?",
            Number(req.body.attended === true),
            String(req.body.assessment || "").slice(0, 3000),
            e.id,
          );
        }
        return { ok: true };
      }),
    );
    app.get(
      "/api/school/me",
      student,
      wrap((req) => {
        const enrollments = all(
          "SELECT e.id AS enrollmentId,e.assessment,e.attended,e.certificate IS NOT NULL AS certified,c.* FROM enrollments e JOIN classes c ON c.id=e.classId WHERE e.userId=?",
          req.user.userId,
        );
        return enrollments.map((e) => ({
          ...e,
          completed: all(
            "SELECT lessonId FROM lesson_progress WHERE enrollmentId=?",
            e.enrollmentId,
          ).map((row) => row.lessonId),
          tasks: all(
            "SELECT t.*,a.answer,a.feedback,a.revision FROM tasks t LEFT JOIN answers a ON a.taskId=t.id AND a.enrollmentId=? WHERE t.classId=? ORDER BY t.rowid",
            e.enrollmentId,
            e.id,
          ),
        }));
      }),
    );
    app.put(
      "/api/enrollments/:id/progress",
      student,
      wrap((req) => {
        const entry = one(
          "SELECT c.program FROM enrollments e JOIN classes c ON c.id=e.classId WHERE e.id=? AND e.userId=?",
          req.params.id,
          req.user.userId,
        );
        need(entry, "Không có quyền truy cập lớp.", 403);
        const lessonId = value(req.body.lessonId, 120);
        need(
          COURSES_DATA.find((c) => c.id === entry.program)?.modules.some((m) =>
            m.lessons.some((l) => l.id === lessonId),
          ),
          "Bài học ngoài chương trình.",
        );
        if (req.body.done === true)
          run(
            "INSERT OR IGNORE INTO lesson_progress VALUES(?,?)",
            req.params.id,
            lessonId,
          );
        else
          run(
            "DELETE FROM lesson_progress WHERE enrollmentId=? AND lessonId=?",
            req.params.id,
            lessonId,
          );
        return { ok: true };
      }),
    );
    app.get(
      "/api/enrollments/:id/certificate",
      student,
      wrap((req, res) => {
        const e = one(
          "SELECT certificate FROM enrollments WHERE id=? AND userId=?",
          req.params.id,
          req.user.userId,
        );
        need(e?.certificate, "Chưa có chứng nhận.", 404);
        res
          .type("application/pdf")
          .attachment("chung-nhan.pdf")
          .send(Buffer.from(e.certificate));
      }),
    );
    app.put(
      "/api/tasks/:id/answer",
      student,
      wrap((req) => {
        const e = one(
          "SELECT e.id FROM enrollments e JOIN tasks t ON t.classId=e.classId WHERE t.id=? AND e.userId=?",
          req.params.id,
          req.user.userId,
        );
        need(e, "Bài tập ngoài lớp của em.", 403);
        const answer = value(req.body.answer, 8000);
        run(
          `INSERT INTO answers(taskId,enrollmentId,answer) VALUES(?,?,?) ON CONFLICT(taskId,enrollmentId)
        DO UPDATE SET answer=excluded.answer,feedback='',revision=revision+1 WHERE answers.answer<>excluded.answer`,
          req.params.id,
          e.id,
          answer,
        );
        return { ok: true };
      }),
    );
    app.put(
      "/api/tasks/:id/feedback",
      staff,
      wrap((req) => {
        const t = one("SELECT classId FROM tasks WHERE id=?", req.params.id);
        need(t, "Không tìm thấy bài.", 404);
        owned(req, t.classId);
        const updated = run(
          "UPDATE answers SET feedback=? WHERE taskId=? AND enrollmentId=? AND revision=?",
          value(req.body.feedback, 3000),
          req.params.id,
          value(req.body.enrollmentId),
          integer(req.body.revision, 1, 1e9),
        );
        need(
          updated.changes,
          "Bài nộp đã thay đổi. Tải lại để chữa bản mới.",
          409,
        );
        return { ok: true };
      }),
    );
    app.post(
      "/api/ai/chat",
      wrap(async (req) => {
        const prompt = value(req.body.prompt, 1500);
        need(prompt, "Bạn hãy nhập câu hỏi.");
        const interpretation = await inferAdvice(prompt, req.body.history, req.body.program, req.body.weekend);
        const result = advisor(req.body, publicClasses(), interpretation);
        return {...result, mode:interpretation?"model":"lookup", provider:interpretation?.provider};
      }),
    );
    app.post(
      "/api/placement-test",
      wrap(async (req) => {
        const b = req.body || {};
        const track = ["programming", "hsg", "mos", "ai"].includes(b.track) ? b.track : "programming";
        const grade = String(b.grade || "THCS (Lớp 6 - 9)").slice(0, 70);
        const weekend = b.weekend === true;
        const answers: number[] = Array.isArray(b.answers) ? b.answers.map((x: unknown) => Number(x) || 0) : [];
        const score = integer(Number(b.score ?? 0), 0, 10);
        const maxScore = integer(Number(b.maxScore ?? 10), 1, 10);
        const strengths: string[] = Array.isArray(b.strengths) ? b.strengths.map((s: unknown) => String(s).slice(0, 120)).slice(0, 5) : [];
        const gaps: string[] = Array.isArray(b.gaps) ? b.gaps.map((s: unknown) => String(s).slice(0, 120)).slice(0, 5) : [];

        const programMap: Record<string, string> = {
          programming: "course-middle-school-roadmap",
          hsg: "hsg",
          mos: grade.includes("Tiểu học") ? "course-ic3-spark" : "course-mos-mastery",
          ai: "course-applied-ai-pro",
        };
        const programId = programMap[track] || "course-middle-school-roadmap";
        const prog = programs.find((p) => p.id === programId) || programs[0];
        const ratio = score / maxScore;
        const levelLabel =
          ratio >= 0.8
            ? "Trình độ Nâng cao / Tăng tốc"
            : ratio >= 0.5
              ? "Trình độ Phát triển Thực chiến"
              : "Trình độ Nền tảng Khởi đầu";

        const allOpen = publicClasses();
        const exactMatches = allOpen.filter(
          (c) =>
            c.program === programId &&
            (!weekend || [0, 6].includes(new Date(Date.parse(c.starts) + 7 * 36e5).getUTCDay())),
        );
        const classes = exactMatches.length > 0 ? exactMatches : allOpen.filter((c) => c.program === programId);

        const aiPrompt = `Học viên khối ${grade} vừa hoàn thành bài kiểm tra đầu vào chuyên đề ${prog.title}, đạt ${score}/${maxScore} điểm (${levelLabel}). Điểm mạnh: ${strengths.join(", ") || "Tư duy logic tốt"}. Cần bổ sung: ${gaps.join(", ") || "Thực hành dự án"}. Hãy đưa ra lời khuyên học tập khích lệ.`;
        const ai = await inferAdvice(aiPrompt, [], programId, weekend);
        const defaultAdvice =
          ratio >= 0.8
            ? `Em có nền tảng tư duy rất vững (${score}/${maxScore} điểm)! Em có thể vào thẳng giai đoạn rèn thuật toán chuyên sâu và làm dự án thực tế thuộc chương trình ${prog.title}.`
            : ratio >= 0.5
              ? `Em đã nắm được tư duy logic cốt lõi (${score}/${maxScore} điểm). Lộ trình ${prog.title} sẽ giúp em lấp đầy các khoảng trống kỹ thuật và tự tay hoàn thiện sản phẩm.`
              : `Khởi đầu rất tốt (${score}/${maxScore} điểm)! Em sẽ được Thầy Tuấn Anh hướng dẫn từng bước từ gốc tư duy trực quan trong chương trình ${prog.title} để tiến bộ vững chắc.`;

        const summaryNote = [
          `Test đầu vào 5 câu (${prog.title})`,
          `Điểm: ${score}/${maxScore} (${levelLabel})`,
          strengths.length ? `Mạnh: ${strengths.join(", ")}` : "",
          gaps.length ? `Cần rèn: ${gaps.join(", ")}` : "",
          weekend ? "Ưu tiên ca Cuối tuần" : "Linh hoạt lịch học",
        ]
          .filter(Boolean)
          .join(" | ");

        return {
          program: programId,
          programTitle: prog.title,
          levelLabel,
          score,
          maxScore,
          weekend,
          answersCount: answers.length,
          advice: ai?.advice || defaultAdvice,
          provider: ai?.provider || "lookup",
          classes,
          summaryNote,
        };
      }),
    );
  }
  return { mount, listLeads, register, patchLead, authenticate, studentById };
}

function folded(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}
function advisor(b: any, classes: AcademyClass[], ai:ModelAdvice|null) {
  const q = folded(value(b.prompt, 1500)),
    prior = programs.find((p) => p.id === b.program);
  const monthPattern = /\bthang\s+(1[0-2]|0?[1-9])\b(?:\s*(?:\/|-|nam\s+|\s)\s*(20\d{2})\b)?/;
  const recent = Array.isArray(b.history) ? b.history.slice(-4).reverse() : [];
  const period = q.match(monthPattern) || recent.filter(t => t?.role === "user" && typeof t.content === "string")
    .map(t => folded(t.content).match(monthPattern)).find(Boolean);
  const periodLabel = period ? " tháng " + Number(period[1]) + (period[2] ? "/" + period[2] : "") : "";
  const allPrograms = /(?:nhung|cac|tat ca|toan bo) (?:ca|lop)|(?:co|mo) (?:ca|lop) (?:nao|gi)/.test(q)
    && !/hsg|olympic|lap trinh|scratch|\bgame\b|mos|ic3|huong nghiep|nganh|python|\bai\b/.test(q);
  const gameQuestion = /\b(?:game|scratch)\b/.test(q);
  const program =
    programs.find((p) => folded(p.title) === q) ||
    (/olympic|hsg|gioi tin|doi tuyen|\bluyen(?:\s+thi)?\b|\bthi\s+tin\b/.test(q)
      ? programs[0]
      : /huong nghiep|nganh/.test(q)
        ? programs[1]
        : gameQuestion
          ? programs.find(p => p.id === "course-middle-school-roadmap")
          : programs.find((p) =>
            ["mos", "ic3", "python", "scratch", "ai"].some(
              (word) =>
                new RegExp("\\b" + word + "\\b").test(q) &&
                folded(p.title).includes(word),
            ),
          )) ||
    (!allPrograms && (programs.find(p=>p.id===ai?.program) || prior)) || undefined;
  const weekend =
    /cuoi tuan|thu (bay|7)|chu nhat/.test(q) ||
    ((b.weekend === true || ai?.weekend===true) && !/trong tuan|tat ca/.test(q));
  const matches = classes.filter(
    (c) =>
      (!program || program.id === c.program) &&
      (!period || (() => {
        const local = new Date(Date.parse(c.starts) + 7 * 36e5);
        return local.getUTCMonth() + 1 === Number(period[1]) && (!period[2] || local.getUTCFullYear() === Number(period[2]));
      })()) &&
      (!weekend ||
        [0, 6].includes(new Date(Date.parse(c.starts) + 7 * 36e5).getUTCDay())),
  );
  const target =
    (program?.title || "Lớp đang mở") + (weekend ? " cuối tuần" : "") + periodLabel;
  const askForDetails = !period && !program && !weekend && !/hoc phi|lich|lop|ca hoc/.test(q);
  const logistics = !!period || /hoc phi|bao nhieu tien|con cho|lich hoc|ca hoc|bao gio|bao nhieu buoi|may buoi|so buoi/.test(q) || ai?.intent==="schedule";
  const approvedAdvice = ai && !logistics && !/(?:[0-9][.,0-9 ]*\s*(?:đồng|vnd|vnđ|triệu|nghìn|giờ|chỗ)|miễn phí|khai giảng ngày)/i.test(ai.advice) ? ai.advice : "";
  const pedagogyFallbackMap: Record<string, string> = {
    "course-middle-school-roadmap": "Em có thể bắt đầu với lập trình trực quan Scratch rồi tiến lên Python. Hãy thử tạo một trò chơi nhỏ điều khiển nhân vật bằng phím mũi tên và cộng điểm khi chạm vật phẩm.",
    "hsg": "Để ôn luyện Học sinh giỏi & Olympic Tin học, em nên rèn tư duy phân tích độ phức tạp thuật toán, mảng, tìm kiếm nhị phân và tự tạo bộ kiểm thử (test cases) cho các trường hợp biên.",
    "career": "Em có thể trải nghiệm cả hai hướng: tự thiết kế một giao diện ứng dụng nhỏ hoặc phân tích một bảng số liệu thực tế để xem mình yêu thích Kỹ thuật phần mềm hay Khoa học dữ liệu hơn.",
    "course-ic3-spark": "Với chứng chỉ quốc tế IC3 Spark, em sẽ học cách làm chủ máy tính, quản lý tệp đám mây, sử dụng Word/PowerPoint chuẩn và quy tắc an toàn trên Internet qua phần mềm GMetrix.",
    "course-mos-mastery": "Để đạt 900+/1000 điểm chứng chỉ quốc tế MOS (Word, Excel, PowerPoint), bạn nên luyện thao tác chuẩn với Heading Styles, hàm XLOOKUP/PivotTable và Slide Master trên hệ thống giả lập GMetrix.",
    "course-applied-ai-pro": "Trong chương trình Ứng dụng AI Thực chiến, bạn sẽ làm chủ khung kỹ thuật Prompt Engineering, chống ảo giác dữ liệu (Grounding) và xây dựng AI Agent tự động hóa báo cáo, slide, công việc.",
  };
  const fallbackPedagogyAdvice = !ai && !logistics && program?.id ? (pedagogyFallbackMap[program.id] || "") : "";
  const single = matches.length === 1 && logistics ? matches[0] : undefined;
  const availability = single
    ? single.title+" khai giảng "+schedule(single.starts)+" tại "+single.location+". "+(single.sessions == null ? "Chưa cập nhật số buổi. " : "Học "+single.sessions+" buổi. ")+"Học phí: "+tuition(single.fee)+". "+(single.available?"Còn "+single.available+" chỗ.":"Lớp đã đủ chỗ.")
    : matches.length ? "Có "+matches.length+" ca phù hợp"+periodLabel+"."
    : "Chưa có ca"+(weekend?" cuối tuần":"")+" được công bố"+periodLabel+(program?" cho chương trình "+program.title:"")+". Bạn có thể để lại yêu cầu để giáo viên báo khi mở lớp.";
  return {
    program: program?.id, weekend, goal:target,
    classes:askForDetails?[]:matches,
    reply: [approvedAdvice || fallbackPedagogyAdvice,askForDetails ? (approvedAdvice?"":"Chào bạn! Bạn đang quan tâm đến Lập trình Scratch & Python, Luyện thi HSG/Olympic, Chứng chỉ Quốc tế MOS/IC3 hay Ứng dụng AI? Bạn cũng có thể bấm nút Làm bài Test đánh giá năng lực 3 phút ở trên để chọn đúng lớp nhé!") : availability].filter(Boolean).join("\n\n"),
    path:program?.path, wait:!askForDetails && matches.length===0
  };
}
