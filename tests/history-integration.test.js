import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

test("تاریخچه گفتگو به موتور AI منتقل می‌شود", async () => {
  let receivedModel;
  let receivedMessages;

  const env = {
    AI: {
      async run(model, options) {
        receivedModel = model;
        receivedMessages = options.messages;
        return { response: "شهر قبلی آبیار بود." };
      }
    }
  };

  const request = new Request("https://example.test/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt: "نام شهر قبلی چه بود؟",
      history: [
        { role: "user", content: "یک شهر خیالی انتخاب کن." },
        { role: "assistant", content: "نام شهر خیالی آبیار است." }
      ]
    })
  });

  const response = await worker.fetch(request, env);
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.equal(receivedModel, "@cf/google/gemma-4-26b-a4b-it");
  assert.equal(receivedMessages[1].content, "یک شهر خیالی انتخاب کن.");
  assert.equal(receivedMessages[2].content, "نام شهر خیالی آبیار است.");
  assert.equal(receivedMessages[3].content, "نام شهر قبلی چه بود؟");
  assert.equal(data.reply, "شهر قبلی آبیار بود.");
});
