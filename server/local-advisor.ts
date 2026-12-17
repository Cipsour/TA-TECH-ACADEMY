
import { GoogleGenAI, Type } from "@google/genai";
import { programs } from "../src/data/programs";
import { COURSES_DATA } from "../src/data/coursesData";

const endpoint = "http://127.0.0.1:8317/api/chat";
const model = "ta-advisor";
const ids = [...programs.map(p => p.id), "general"];
const intents = ["advice", "schedule", "clarify"] as const;
type Intent = typeof intents[number];
type Turn = { role: "user" | "assistant"; content: string };
export interface ModelAdvice {
  provider: "gemini" | "groq" | "ollama";
  program: string;
  weekend: boolean;
  intent: Intent;
  advice: string;
}

const routingSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    program: { type: "string", enum: ids },
  },
  required: ["program"],
};
const catalogue = programs.map(p => p.id + " = " + p.title).join("\n");
let inFlight = 0;
let groqRetryAt = 0;
let geminiRetryAt = 0;

function providerKey(value: string | undefined) {
  const key = value?.trim();
  return key && !/^(?:your[_-]|my_|replace|AIzaSy\.+|changeme)/i.test(key) ? key : undefined;
}

const groqSchema = {
  ...routingSchema,
  properties: {
    ...routingSchema.properties,
    intent: { type: "string", enum: intents },
    advice: { type: "string" },
  },
  required: ["program", "intent", "advice"],
};

// Contact details belong in the registration form, not in cloud prompts.
function maskContacts(text: string) {
  return text.replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, "[email]")
    .replace(/(?<!\d)(?:\+?84|0)(?:[ .()-]*\d){9,10}(?!\d)/g, "[số điện thoại]");
}

async function geminiAdvice(key: string, turns: Turn[], context: string, weekend: boolean, scheduleQuestion: boolean): Promise<ModelAdvice> {
  const ai = new GoogleGenAI({ apiKey: key });
  const systemInstruction = [
    "Bạn là Thầy giáo tư vấn chọn lớp tại TA Tech Academy cho học sinh và phụ huynh bằng tiếng Việt tận tâm, rõ ràng.",
    "Chọn đúng program từ danh mục. HSG và Olympic là hsg, định hướng ngành là career. Nếu câu hỏi tiếp nối, giữ chương trình trước. Nếu chưa rõ hãy chọn general và hỏi một câu làm rõ.",
    "Với intent advice, viết tối đa hai câu: gợi ý phù hợp kinh nghiệm, mục tiêu và một bước thực hành cụ thể. Không hứa kết quả hay thu thập thông tin liên hệ, không tự bịa số tiền học phí.",
    "Với câu hỏi lịch, giá, đăng ký hoặc chỗ trống, chọn intent schedule và để advice rỗng. Hệ thống sẽ tra dữ liệu thật.",
    "Chương trình trước: " + context,
    catalogue,
  ].join("\n");

  const contents = turns.map(t => ({
    role: t.role === "assistant" ? "model" : "user",
    parts: [{ text: maskContacts(t.content) }],
  }));

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    contents,
    config: {
      systemInstruction,
      temperature: 0.2,
      maxOutputTokens: 600,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          program: { type: Type.STRING, enum: ids },
          intent: { type: Type.STRING, enum: [...intents] },
          advice: { type: Type.STRING },
        },
        required: ["program", "intent", "advice"],
      },
    },
  });

  const rawText = response.text?.trim() || "";
  if (!rawText) throw Error("empty_gemini_response");
  const result = JSON.parse(rawText);
  if (!result || !ids.includes(result.program) || !intents.includes(result.intent) || typeof result.advice !== "string") {
    throw Error("invalid_gemini_advice");
  }
  const intent = scheduleQuestion ? "schedule" : result.intent;
  if (intent !== "schedule" && !result.advice.trim()) throw Error("empty_advice");
  return {
    provider: "gemini",
    program: result.program,
    intent,
    weekend,
    advice: intent === "schedule" ? "" : result.advice.trim().slice(0, 900),
  };
}

async function groqAdvice(key: string, turns: Turn[], context: string, weekend: boolean, scheduleQuestion: boolean): Promise<ModelAdvice> {
  const groqModel = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: groqModel,
      ...(groqModel.includes("gpt-oss") ? { reasoning_effort: "low" } : {}),
      max_completion_tokens: 800,
      response_format: { type: "json_schema", json_schema: { name: "academy_advice", strict: true, schema: groqSchema } },
      messages: [{ role: "system", content: [
        "Bạn tư vấn chọn lớp cho học sinh và phụ huynh TA Tech Academy bằng tiếng Việt.",
        "Chọn đúng program từ danh mục. HSG và Olympic là hsg, định hướng ngành là career. Nếu câu hỏi tiếp nối, giữ chương trình trước. Nếu chưa rõ hãy chọn general và hỏi một câu làm rõ.",
        "Với intent advice, viết tối đa hai câu: gợi ý phù hợp kinh nghiệm, mục tiêu và một bước thực hành cụ thể. Không hứa kết quả hay thu thập thông tin liên hệ.",
        "Với câu hỏi lịch, giá, đăng ký hoặc chỗ trống, chọn intent schedule và để advice rỗng. Hệ thống sẽ tra dữ liệu thật.",
        "Chương trình trước: " + context, catalogue,
      ].join("\n") }, ...turns.map(t => ({ role: t.role, content: maskContacts(t.content) }))],
    }),
  });
  if (response.status === 429) {
    const retry = response.headers.get("retry-after");
    const seconds = Number(retry) || (Date.parse(retry || "") - Date.now()) / 1000 || 60;
    groqRetryAt = Date.now() + Math.max(1, seconds) * 1000;
  }
  if (!response.ok) throw Error("HTTP " + response.status);
  const { choices } = await response.json();
  if (choices?.[0]?.finish_reason !== "stop") throw Error("incomplete_response");
  const result = JSON.parse(choices[0].message.content);
  if (!result || !ids.includes(result.program) || !intents.includes(result.intent) || typeof result.advice !== "string") throw Error("invalid_advice");
  const intent = scheduleQuestion ? "schedule" : result.intent;
  if (intent !== "schedule" && !result.advice.trim()) throw Error("empty_advice");
  return { provider: "groq", program: result.program, intent, weekend, advice: intent === "schedule" ? "" : result.advice.trim().slice(0,900) };
}

async function complete(system: string, turns: Turn[], signal: AbortSignal, routing: boolean) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({
      model, stream: false, keep_alive: "30m",
      ...(routing ? { format: routingSchema } : {}),
      options: { temperature: 0, seed: 42, num_ctx: 4096, num_predict: routing ? 96 : 128, num_gpu: 0, num_thread: 4 },
      messages: [{ role: "system", content: system }, ...turns],
    }),
  });
  if (!response.ok) throw Error("ollama_http_" + response.status);
  const result = await response.json();
  if (routing && result.done_reason === "length") throw Error("route_cut_short");
  if (typeof result.message?.content !== "string" || !result.message.content.trim()) throw Error("empty_completion");
  return { text: result.message.content.trim() as string, cutShort: result.done_reason === "length" };
}

export async function inferAdvice(prompt: string, history: unknown, program?: string, weekend?: boolean): Promise<ModelAdvice | null> {
  if (process.env.TA_AI_DISABLED === "1" || inFlight >= 3) return null;
  const recent: Turn[] = Array.isArray(history) ? history.slice(-4).filter(
    (t): t is Turn => t && ["assistant","user"].includes(t.role) && typeof t.content === "string"
  ).map(t => ({ role: t.role, content: t.content.slice(0,450) })) : [];
  const normalized = prompt.toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d");
  const scheduleQuestion = /hoc phi|gia (bao nhieu|lop|khoa)|lich|con cho|khai giang|ca hoc|ca (cuoi tuan|thu|sang|chieu|toi)|bao nhieu tien|dong tien|khi nao mo/.test(normalized);
  const weekendOnly = /cuoi tuan|thu (bay|7)|chu nhat/.test(normalized) || (!!weekend && !/trong tuan|tat ca/.test(normalized));
  const turns: Turn[] = [...recent, { role: "user", content: prompt }];
  inFlight++;
  try {
    // Only bounded choices go through JSON. Free prose cannot truncate the route.
    const context = (ids.includes(program || "") ? program : "general") + (weekend ? ", cuối tuần" : "");
    const geminiKey = providerKey(process.env.GEMINI_API_KEY);
    if (geminiKey && Date.now() >= geminiRetryAt) {
      try {
        return await geminiAdvice(geminiKey, turns, context, weekendOnly, scheduleQuestion);
      } catch (error) {
        const msg = error instanceof Error ? error.message : "gemini_unavailable";
        if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
          geminiRetryAt = Date.now() + 60_000;
        }
        const status = error && typeof error === "object" && "status" in error ? error.status : undefined;
        console.warn("[gemini-advisor]", typeof status === "number" ? `HTTP ${status}` : "provider_unavailable");
      }
    }
    const key = providerKey(process.env.GROQ_API_KEY);
    if (key && Date.now() >= groqRetryAt) {
      try {
        return await groqAdvice(key, turns, context, weekendOnly, scheduleQuestion);
      } catch (error) {
        const reason = error instanceof Error && /^HTTP \d{3}$/.test(error.message) ? error.message : "provider_unavailable";
        console.warn("[groq-advisor]", reason);
      }
    }
    if (process.env.TA_OLLAMA_DISABLED === "1") return null;
    const signal = AbortSignal.timeout(120_000);
    const route = await complete(
      "Chỉ chọn mã chương trình liên quan đến câu hỏi cuối. Game, Scratch, Python cho học sinh: course-middle-school-roadmap. Thi học sinh giỏi: hsg. Chọn ngành: career. Nếu hỏi tiếp về học phí hoặc lịch, giữ mã đang trao đổi. Khi không xác định được chương trình, chọn general. Chủ đề trước: " + context + "\n" + catalogue,
      turns, signal, true
    );
    const decision = JSON.parse(route.text);
    if (!ids.includes(decision.program)) throw Error("invalid_route");
    const selection: ModelAdvice = { provider: "ollama", program: decision.program, intent: scheduleQuestion ? "schedule" : decision.program === "general" ? "clarify" : "advice", weekend: weekendOnly, advice: "" };
    if (selection.intent === "schedule") return selection;
    const title = programs.find(p => p.id === selection.program)?.title || "Chưa xác định";
    const course = COURSES_DATA.find(p=>p.id===selection.program);
    const examples = course?.modules.slice(0,3).map(m=>m.lessons[0]?.content).filter(Boolean).join(" ")
      || (selection.program==="hsg" ? "Đọc đề, thử thuật toán trên ví dụ, tự tạo bộ kiểm thử." : "Thử hoạt động ngành nghề dựa trên sở thích.");
    const prose = await complete(
      "Bạn là thầy dạy tin học. Trả lời trực tiếp bằng tiếng Việt trong hai câu. " +
      (selection.intent === "clarify" ? "Hỏi một câu về sở thích để chọn chương trình." : "Câu đầu đề xuất công cụ hoặc kỹ năng bắt đầu. Câu thứ hai chỉ dẫn một bài tập cụ thể để em làm ngay. Viết câu khẳng định, tránh nhắc lại câu hỏi.") +
      " Dùng chương trình: "+title+". Nội dung tham khảo: "+examples+". Ví dụ nếu em mới bắt đầu làm game, có thể dùng các khối Scratch để di chuyển nhân vật bằng phím mũi tên. Hệ thống tự tra học phí và ca học.",
      turns, signal, false
    );
    const sentences = prose.text.match(/[^.!?。！？]+[.!?。！？]+/gu);
    selection.advice = sentences?.slice(0,2).join("").trim() || (!prose.cutShort ? prose.text.slice(0,480) : "");
    if (!selection.advice) throw Error("incomplete_advice");
    return selection;
  } catch (error) {
    // Keep operational reasons without recording student questions or model output.
    const reason = error instanceof SyntaxError ? "invalid_route_json" : error instanceof Error ? error.message : "unknown";
    console.warn("[local-advisor]", reason);
    return null;
  } finally { inFlight--; }
}
