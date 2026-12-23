import { inferAdvice, type ModelAdvice } from "./local-advisor";
import { DatabaseSync } from "node:sqlite";
import {
  createHash,
  randomUUID,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { Express, RequestHandler } from "express";
import { findUserByEmail, getAllLeads, isDemoAccount, type Lead } from "./db";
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

function accountSecret(password: string) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + scryptSync(password, salt, 32).toString("hex");
}

const PARENT_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function generateParentCode() {
  const bytes = randomBytes(8);
  let out = "";
  for (let i = 0; i < 8; i++) {
    out += PARENT_CODE_ALPHABET[bytes[i] % PARENT_CODE_ALPHABET.length];
  }
  return `TA-${out.slice(0, 4)}-${out.slice(4)}`;
}

function normalizePhone(raw: string) {
  const cleaned = raw.replace(/[\s.()-]/g, "");
  if (cleaned.startsWith("+84")) return "0" + cleaned.slice(3);
  if (cleaned.startsWith("84") && cleaned.length >= 10) return "0" + cleaned.slice(2);
  return cleaned;
}

function normalizeParentCode(raw: string) {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function safeCodeMatch(expected: string, provided: string) {
  const a = createHash("sha256").update(normalizeParentCode(expected)).digest();
  const b = createHash("sha256").update(normalizeParentCode(provided)).digest();
  return timingSafeEqual(a, b);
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
    CREATE TABLE IF NOT EXISTS session_revocations(userId TEXT PRIMARY KEY, revokedAt INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS trial_events(
      id TEXT PRIMARY KEY,
      sessionId TEXT NOT NULL,
      lessonId TEXT NOT NULL,
      stage TEXT NOT NULL,
      programId TEXT,
      createdAt TEXT NOT NULL,
      UNIQUE(sessionId, lessonId, stage)
    );
    CREATE INDEX IF NOT EXISTS idx_trial_events_created ON trial_events(createdAt);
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
    if (!all("PRAGMA table_info(requests)").some(column => column.name === "parentCode")) {
      db.exec("ALTER TABLE requests ADD COLUMN parentCode TEXT");
    }
    if (!all("PRAGMA table_info(tasks)").some(column => column.name === "lessonId")) {
      db.exec("ALTER TABLE tasks ADD COLUMN lessonId TEXT");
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
    // Tự động cấp mã tra cứu phụ huynh cho các hồ sơ cũ chưa có parentCode
    const missingCodes = all("SELECT id FROM requests WHERE parentCode IS NULL OR parentCode = ''");
    for (const row of missingCodes) {
      run("UPDATE requests SET parentCode=? WHERE id=?", generateParentCode(), row.id);
    }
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
      const parentCode = generateParentCode();
      run(
        "INSERT INTO requests(id,name,phone,email,grade,desiredCourse,notes,source,status,createdAt,classId,seat,requestKey,parentCode) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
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
        parentCode,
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
    isDemoAccount(id) ? null : one("SELECT id,name,email,role FROM students WHERE id=?", id);
  function authenticate(email: string, password: string) {
    const student = one("SELECT * FROM students WHERE email=?", email);
    if (!student || isDemoAccount(student.id)) return null;
    const [salt, hash] = student.secret.split(":");
    return timingSafeEqual(
      scryptSync(password, salt, 32),
      Buffer.from(hash, "hex"),
    )
      ? studentById(student.id)
      : null;
  }

  async function createAdmin(rawEmail: string, rawName: string, password: string) {
    const email = value(rawEmail, 200).toLowerCase();
    const name = value(rawName, 100);
    need(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "Email chưa hợp lệ.");
    need(password.trim().length >= 16 && password.length <= 1024, "Mật khẩu phải từ 16 đến 1024 ký tự.");
    need(!(await findUserByEmail(email)), "Email đã có tài khoản.", 409);
    transaction(() => {
      need(!one("SELECT id FROM students WHERE email=?", email), "Email đã có tài khoản.", 409);
      run(
        "INSERT INTO students(id,email,name,secret,role) VALUES(?,?,?,?,'ADMIN')",
        randomUUID(),
        email,
        name,
        accountSecret(password),
      );
    });
  }

  // Thu hồi phiên: mọi token phát hành trước mốc này đều bị từ chối.
  // Lưu theo mốc thời gian để không phải ghi lại từng token đã phát hành.
  function sessionsRevokedAt(userId: string): number {
    const row = one("SELECT revokedAt FROM session_revocations WHERE userId=?", userId);
    return row ? Number(row.revokedAt) || 0 : 0;
  }

  function revokeSessions(userId: string): number {
    const now = Date.now();
    run(
      `INSERT INTO session_revocations(userId,revokedAt) VALUES(?,?)
       ON CONFLICT(userId) DO UPDATE SET revokedAt=excluded.revokedAt`,
      userId,
      now,
    );
    return now;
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
          const password = randomBytes(12).toString("base64url");
          run(
            "INSERT INTO students(id,email,name,secret,role) VALUES(?,?,?,?,'TEACHER')",
            randomUUID(),
            email,
            value(req.body.name, 100),
            accountSecret(password),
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
            account = { id: randomUUID() };
            run(
              "INSERT INTO students(id,email,name,secret) VALUES(?,?,?,?)",
              account.id,
              email,
              value(req.body.studentName || r.name, 100),
              accountSecret(password),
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
        let lessonId: string | null = null;
        if (req.body.lessonId !== undefined && req.body.lessonId !== null && req.body.lessonId !== "") {
          const clean = value(req.body.lessonId, 80);
          need(/^[a-z0-9-]+$/.test(clean), "Mã bài học tương tác chưa hợp lệ.");
          lessonId = clean;
        }
        run(
          "INSERT INTO tasks(id,classId,title,body,lessonId) VALUES(?,?,?,?,?)",
          id,
          req.params.id,
          value(req.body.title, 160),
          value(req.body.body, 5000),
          lessonId,
        );
        return { id, lessonId };
      }),
    );
    app.post(
      "/api/requests/:id/parent-code",
      staff,
      wrap((req) =>
        transaction(() => {
          const r = one("SELECT id,classId FROM requests WHERE id=?", req.params.id);
          need(r, "Không tìm thấy hồ sơ.", 404);
          if (req.user.role !== "ADMIN") owned(req, r.classId || "");
          const parentCode = generateParentCode();
          run("UPDATE requests SET parentCode=? WHERE id=?", parentCode, r.id);
          return { parentCode };
        }),
      ),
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
        const answers: number[] = Array.isArray(b.answers) ? b.answers.slice(0, 20).map((x: unknown) => Math.min(9, Math.max(0, Math.trunc(Number(x) || 0)))) : [];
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
        // Bài test 12 câu gửi thẳng mã chương trình đã gợi ý; chỉ nhận mã có trong danh mục.
        const requested = typeof b.program === "string" ? b.program.slice(0, 60) : "";
        const programId =
          requested && requested !== "career" && programs.some((p) => p.id === requested)
            ? requested
            : programMap[track] || "course-middle-school-roadmap";
        const tier = ["Tập sự", "Tập viên", "Lập trình viên"].includes(b.tier) ? String(b.tier) : "";
        const startPoint = typeof b.startPoint === "string" ? b.startPoint.slice(0, 80) : "";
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
          `Test đầu vào 12 câu (${prog.title})`,
          tier
            ? `Đúng ${score}/${maxScore} thử thách · ${tier} (${levelLabel})`
            : `Điểm: ${score}/${maxScore} (${levelLabel})`,
          startPoint ? `Bắt đầu: ${startPoint}` : "",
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
    app.post(
      "/api/parent/verified-lookup",
      wrap((req, res) => {
        res.set("Cache-Control", "no-store");
        const rawPhone = value(req.body?.phone, 30).replace(/[\s.()-]/g, "");
        need(
          /^(0\d{9,10}|\+?84\d{9,10})$/.test(rawPhone),
          "Vui lòng nhập đúng số điện thoại đã đăng ký (10 chữ số).",
        );
        const rawCode = value(req.body?.code, 32);
        need(
          normalizeParentCode(rawCode).length >= 6,
          "Vui lòng nhập đầy đủ mã tra cứu phụ huynh (ví dụ: TA-XXXX-XXXX).",
        );
        const targetPhone = normalizePhone(rawPhone);
        const candidates = all(
          "SELECT id,name,phone,grade,desiredCourse,status,seat,createdAt,classId,parentCode FROM requests WHERE parentCode IS NOT NULL AND parentCode <> '' ORDER BY createdAt DESC",
        );
        const matched = candidates.find(
          (r) =>
            normalizePhone(String(r.phone || "")) === targetPhone &&
            safeCodeMatch(String(r.parentCode), rawCode),
        );
        need(
          matched,
          "Số điện thoại hoặc mã tra cứu chưa chính xác.",
          401,
        );
        const cls = matched.classId
          ? one(
              "SELECT id,title,program,teacher,starts,location,sessions FROM classes WHERE id=?",
              matched.classId,
            )
          : null;
        const enrollment = one(
          "SELECT id,studentName,attended,assessment,certificate IS NOT NULL AS certified FROM enrollments WHERE requestId=?",
          matched.id,
        );
        let completedLessons = 0;
        let totalLessons = 0;
        let submittedTasks = 0;
        let totalTasks = 0;
        let recentFeedbacks: Array<{ title: string; feedback: string }> = [];
        if (enrollment && cls) {
          const course = COURSES_DATA.find((c) => c.id === cls.program);
          totalLessons =
            course?.modules.reduce((sum, m) => sum + m.lessons.length, 0) || 0;
          completedLessons =
            one(
              "SELECT count(*) AS c FROM lesson_progress WHERE enrollmentId=?",
              enrollment.id,
            )?.c || 0;
          const taskRows = all(
            "SELECT t.title,a.answer,a.feedback FROM tasks t LEFT JOIN answers a ON a.taskId=t.id AND a.enrollmentId=? WHERE t.classId=? ORDER BY t.rowid DESC",
            enrollment.id,
            cls.id,
          );
          totalTasks = taskRows.length;
          submittedTasks = taskRows.filter((t) => Boolean(t.answer)).length;
          recentFeedbacks = taskRows
            .filter((t) => Boolean(t.feedback))
            .slice(0, 6)
            .map((t) => ({ title: t.title, feedback: t.feedback }));
        }
        return {
          record: {
            studentName: enrollment?.studentName || matched.name,
            grade: matched.grade || "",
            desiredCourse: matched.desiredCourse,
            seat: matched.seat,
            status: matched.status,
            createdAt: matched.createdAt,
            classInfo: cls,
            enrollment: enrollment
              ? {
                  attended: Boolean(enrollment.attended),
                  assessment: enrollment.assessment || "",
                  certified: Boolean(enrollment.certified),
                  completedLessons,
                  totalLessons,
                  submittedTasks,
                  totalTasks,
                  recentFeedbacks,
                }
              : null,
          },
        };
      }),
    );
    const TRIAL_STAGES = ["open", "run", "complete", "view_classes", "register"] as const;
    app.post(
      "/api/analytics/trial-event",
      wrap((req) => {
        const b = req.body || {};
        const sessionId = value(b.sessionId, 64);
        need(/^[A-Za-z0-9_-]{8,64}$/.test(sessionId), "Mã phiên không hợp lệ.");
        const lessonId = value(b.lessonId, 60);
        need(/^[a-z0-9-]{1,60}$/.test(lessonId), "Mã bài học không hợp lệ.");
        const stage = value(b.stage, 24);
        need((TRIAL_STAGES as readonly string[]).includes(stage), "Giai đoạn phễu không hợp lệ.");
        let programId: string | null = null;
        if (b.programId !== undefined && b.programId !== null && b.programId !== "") {
          const cleanProg = value(b.programId, 80);
          need(/^[a-z0-9-]{1,80}$/.test(cleanProg), "Mã chương trình không hợp lệ.");
          programId = cleanProg;
        }
        run(
          "INSERT OR IGNORE INTO trial_events(id,sessionId,lessonId,stage,programId,createdAt) VALUES(?,?,?,?,?,?)",
          randomUUID(),
          sessionId,
          lessonId,
          stage,
          programId,
          now(),
        );
        return { ok: true };
      }),
    );
    app.get(
      "/api/analytics/trial-funnel",
      staff,
      wrap((req) => {
        const rawDays = String(req.query.days || "30");
        const days = rawDays === "all" ? null : [7, 30, 90].includes(Number(rawDays)) ? Number(rawDays) : 30;
        const sinceIso = days ? new Date(Date.now() - days * 86400000).toISOString() : null;
        const rows = sinceIso
          ? all("SELECT sessionId,lessonId,stage,programId,createdAt FROM trial_events WHERE createdAt>=?", sinceIso)
          : all("SELECT sessionId,lessonId,stage,programId,createdAt FROM trial_events");

        const stageSets: Record<string, Set<string>> = {};
        for (const s of TRIAL_STAGES) stageSets[s] = new Set();
        const allSessions = new Set<string>();
        const lessonMap = new Map<string, Record<string, Set<string>>>();

        for (const r of rows) {
          allSessions.add(r.sessionId);
          if (stageSets[r.stage]) stageSets[r.stage].add(r.sessionId);
          let entry = lessonMap.get(r.lessonId);
          if (!entry) {
            entry = {};
            for (const s of TRIAL_STAGES) entry[s] = new Set();
            lessonMap.set(r.lessonId, entry);
          }
          if (entry[r.stage]) entry[r.stage].add(r.sessionId);
        }

        const openCount = stageSets.open.size;
        const stages = TRIAL_STAGES.map((stage, idx) => {
          const count = stageSets[stage].size;
          const prevCount = idx === 0 ? count : stageSets[TRIAL_STAGES[idx - 1]].size;
          return {
            stage,
            count,
            rateFromOpen: openCount > 0 ? Math.round((count / openCount) * 100) : 0,
            stepRate: prevCount > 0 ? Math.round((count / prevCount) * 100) : 0,
          };
        });

        const lessons = Array.from(lessonMap.entries())
          .map(([lessonId, sets]) => {
            const opens = sets.open.size;
            const runs = sets.run.size;
            const completes = sets.complete.size;
            const viewClasses = sets.view_classes.size;
            const registers = sets.register.size;
            return {
              lessonId,
              open: opens,
              run: runs,
              complete: completes,
              view_classes: viewClasses,
              register: registers,
              completionRate: opens > 0 ? Math.round((completes / opens) * 100) : 0,
            };
          })
          .sort((a, b) => b.open - a.open || b.complete - a.complete || a.lessonId.localeCompare(b.lessonId));

        return {
          days: days ?? "all",
          totalEvents: rows.length,
          totalSessions: allSessions.size,
          stages,
          lessons,
        };
      }),
    );
  }
  return { mount, listLeads, register, patchLead, authenticate, studentById, createAdmin, sessionsRevokedAt, revokeSessions };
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
    reply: [approvedAdvice || fallbackPedagogyAdvice,askForDetails ? (approvedAdvice?"":"Chào bạn! Bạn đang quan tâm đến Lập trình Scratch & Python, Luyện thi HSG/Olympic, Chứng chỉ Quốc tế MOS/IC3 hay Ứng dụng AI? Bạn cũng có thể bấm nút Làm bài test đầu vào 4 phút ở trên để chọn đúng lớp nhé!") : availability].filter(Boolean).join("\n\n"),
    path:program?.path, wait:!askForDetails && matches.length===0
  };
}
