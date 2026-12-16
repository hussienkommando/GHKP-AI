import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

test("تاریخچه دو گفتگوی مستقل با هم مخلوط نمی‌شود", async () => {
  const received = [];

  const env = {
    AI: {
      async run(model, options) {
        received.push(options.messages);
        return { response: "پاسخ آزمایشی" };
      }
    }
  };

  async function send(prompt, history) {
    const request = new Request("https://example.test/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, history })
    });

    return worker.fetch(request, env);
  }

  await send("پیام گفتگوی اول", [
    { role: "user", content: "موضوع اول" }
  ]);

  await send("پیام گفتگوی دوم", [
    { role: "user", content: "موضوع دوم" }
  ]);

  assert.equal(received.length, 2);
  assert.equal(received[0][1].content, "موضوع اول");
  assert.equal(received[1][1].content, "موضوع دوم");

  assert.equal(
    received[0].some(m => m.content === "موضوع دوم"),
    false
  );

  assert.equal(
    received[1].some(m => m.content === "موضوع اول"),
    false
  );
});
