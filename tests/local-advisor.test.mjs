import assert from "node:assert/strict";
import { test } from "node:test";
import { inferAdvice } from "../server/local-advisor.ts";

function configureKey(t, value) {
  const oldKey = process.env.GROQ_API_KEY;
  if (value) process.env.GROQ_API_KEY = value;
  else delete process.env.GROQ_API_KEY;
  t.after(() => {
    if (oldKey === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = oldKey;
  });
}

test("Trả lời câu đã hoàn chỉnh khi Ollama dừng giữa câu kế tiếp", async t => {
  configureKey(t);
  const requests = [];
  t.mock.method(globalThis, "fetch", async (_url, init) => {
    const body = JSON.parse(init.body);
    requests.push(body);
    const result = body.format
      ? { done_reason: "stop", message: { content: '{"program":"course-middle-school-roadmap"}' } }
      : { done_reason: "length", message: { content: "Em có thể bắt đầu bằng Scratch. Hãy thử tạo một trò" } };
    return Response.json(result);
  });
  const result = await inferAdvice("Con lớp 7 thích làm game, nên học gì?", []);
  assert.equal(result.advice, "Em có thể bắt đầu bằng Scratch.");
  assert.equal(result.weekend, false);
  assert.equal(requests.length, 2);
  const fees = await inferAdvice("Thế học phí cuối tuần là bao nhiêu?", [], result.program);
  assert.equal(fees.intent, "schedule");
  assert.equal(fees.weekend, true);
  assert.equal(requests.length, 3);
});

test("GPT trả lời trong một lần gọi và giữ ngữ cảnh khi hỏi lịch", async t => {
  configureKey(t, "dummy-test-key");
  const requests = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://api.groq.com/openai/v1/chat/completions");
    assert.equal(init.headers.Authorization, "Bearer dummy-test-key");
    const body = JSON.parse(init.body);
    assert.equal(body.model, "openai/gpt-oss-120b");
    assert.equal(body.response_format.json_schema.strict, true);
    const schedule = requests.length > 0;
    requests.push(body);
    const reply = {program:"hsg", intent:schedule?"schedule":"advice", advice:schedule?"":"Em thử viết một vòng lặp để tìm số lớn nhất trong dãy."};
    return Response.json({choices:[{finish_reason:"stop",message:{content:JSON.stringify(reply)}}]});
  });
  const first = await inferAdvice("Em muốn thi HSG, số của em là 0912 345 678.", []);
  assert.equal(first.provider, "groq");
  assert.equal(first.program, "hsg");
  assert.doesNotMatch(JSON.stringify(requests[0]), /0912/);
  const second = await inferAdvice("Lớp này có ca cuối tuần không?", [{role:"assistant",content:first.advice}], first.program);
  assert.equal(second.intent, "schedule");
  assert.equal(second.weekend, true);
  assert.equal(second.advice, "");
  assert.match(requests[1].messages[0].content, /Chương trình trước: hsg/);
  assert.equal(requests.length, 2);
});

test("Khi Groq hết hạn mức, dùng Qwen và tôn trọng Retry-After", async t => {
  configureKey(t, "dummy-test-key");
  let groq = 0, local = 0;
  t.mock.method(globalThis,"fetch", async (url, init) => {
    if (url.startsWith("https://api.groq.com/")) {
      groq++;
      return new Response(null, {status:429,headers:{"retry-after":"60"}});
    }
    assert.equal(url, "http://127.0.0.1:8317/api/chat");
    assert.equal(init.headers.Authorization, undefined);
    local++;
    return Response.json({done_reason:"stop",message:{content:'{"program":"hsg"}'}});
  });
  for (let i=0;i<2;i++) {
    const result = await inferAdvice("Học phí lớp HSG?", []);
    assert.equal(result.provider, "ollama");
  }
  assert.equal(groq, 1);
  assert.equal(local, 2);
});
