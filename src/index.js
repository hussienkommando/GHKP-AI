export const MODEL = "@cf/google/gemma-4-26b-a4b-it";
export const MAX_PROMPT_CHARS = 2000;
export const MAX_HISTORY_MESSAGES = 10;

export function sanitizeHistory(history) {
  if (!Array.isArray(history)) return [];

  return history.slice(-MAX_HISTORY_MESSAGES)
    .filter(m =>
      m &&
      ["user", "assistant"].includes(m.role) &&
      typeof m.content === "string" &&
      m.content.trim().length > 0 &&
      m.content.length <= MAX_PROMPT_CHARS
    )
    .map(m => ({
      role: m.role,
      content: m.content.trim()
    }));
}

export function validatePrompt(prompt) {
  return typeof prompt === "string" &&
    prompt.trim().length > 0 &&
    prompt.trim().length <= MAX_PROMPT_CHARS;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY"
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return json({
        ok: true,
        service: "G.H.K.P. AI",
        version: "0.5.0"
      });
    }

    if (url.pathname === "/api/chat") {
      if (request.method !== "POST") {
        return json({ error: "روش درخواست پشتیبانی نمی‌شود." }, 405);
      }

      if (!(request.headers.get("content-type") || "").includes("application/json")) {
        return json({ error: "نوع درخواست معتبر نیست." }, 415);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "متن درخواست معتبر نیست." }, 400);
      }

      const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";

      if (!validatePrompt(prompt)) {
        return json({ error: "متن باید بین ۱ تا ۲۰۰۰ نویسه باشد." }, 400);
      }

      const history = sanitizeHistory(body.history);

      if (!env?.AI || typeof env.AI.run !== "function") {
        return json({ error: "موتور هوش مصنوعی متصل نیست." }, 503);
      }

      try {
        const result = await env.AI.run(MODEL, {
          messages: [
            {
              role: "system",
              content: "You are G.H.K.P. AI, a helpful and honest assistant. Reply in the user's language."
            },
            ...history,
            { role: "user", content: prompt }
          ],
          max_tokens: 350,
          chat_template_kwargs: { enable_thinking: false }
        });

        const reply = result?.response ?? result?.choices?.[0]?.message?.content;

        if (typeof reply !== "string" || !reply.trim()) {
          return json({ error: "پاسخ معتبری دریافت نشد." }, 502);
        }

        return json({
          reply: reply.trim(),
          model: MODEL,
          version: "0.5.0"
        });
      } catch {
        return json({ error: "موتور هوش مصنوعی موقتاً در دسترس نیست." }, 503);
      }
    }

    if (env?.ASSETS) return env.ASSETS.fetch(request);

    return new Response("G.H.K.P. AI v0.5");
  }
};
