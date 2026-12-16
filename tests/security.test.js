import test from "node:test";
import assert from "node:assert/strict";
import { MODEL, MAX_PROMPT_CHARS, validatePrompt } from "../src/index.js";

test("مدل پیش‌فرض تعریف شده است", () => {
  assert.equal(MODEL, "@cf/google/gemma-4-26b-a4b-it");
});

test("حداکثر طول پیام ۲۰۰۰ نویسه است", () => {
  assert.equal(MAX_PROMPT_CHARS, 2000);
});

test("پیام معتبر پذیرفته می‌شود", () => {
  assert.equal(validatePrompt("سلام"), true);
});

test("پیام خالی رد می‌شود", () => {
  assert.equal(validatePrompt("   "), false);
});

test("پیام بیش از حد مجاز رد می‌شود", () => {
  assert.equal(validatePrompt("ا".repeat(2001)), false);
});

test("ورودی غیرمتنی رد می‌شود", () => {
  assert.equal(validatePrompt(null), false);
  assert.equal(validatePrompt(123), false);
});

import { sanitizeHistory } from "../src/index.js";

test("تاریخچه معتبر حفظ می‌شود", () => {
  const result = sanitizeHistory([
    { role: "user", content: "سلام" },
    { role: "assistant", content: "درود" }
  ]);
  assert.equal(result.length, 2);
  assert.equal(result[0].content, "سلام");
});

test("فاصله اضافی پیام‌ها حذف می‌شود", () => {
  const result = sanitizeHistory([
    { role: "user", content: "  سلام  " }
  ]);
  assert.equal(result[0].content, "سلام");
});

test("نقش غیرمجاز حذف می‌شود", () => {
  const result = sanitizeHistory([
    { role: "system", content: "پیام غیرمجاز" },
    { role: "user", content: "سلام" }
  ]);
  assert.equal(result.length, 1);
});

test("پیام خالی و بیش از حد مجاز حذف می‌شود", () => {
  const result = sanitizeHistory([
    { role: "user", content: "   " },
    { role: "assistant", content: "ا".repeat(2001) }
  ]);
  assert.equal(result.length, 0);
});

test("فقط ۱۰ پیام آخر نگهداری می‌شود", () => {
  const history = Array.from({ length: 12 }, (_, i) => ({
    role: "user",
    content: `پیام ${i + 1}`
  }));
  const result = sanitizeHistory(history);
  assert.equal(result.length, 10);
  assert.equal(result[0].content, "پیام 3");
});

test("ورودی غیرآرایه به تاریخچه خالی تبدیل می‌شود", () => {
  assert.deepEqual(sanitizeHistory(null), []);
  assert.deepEqual(sanitizeHistory("سلام"), []);
});
