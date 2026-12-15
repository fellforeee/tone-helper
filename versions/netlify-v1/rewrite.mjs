// Serverless function: the browser sends the message here, and this calls Gemini.
// The API key stays on Netlify (env var GEMINI_API_KEY) and never reaches the browser.

// Same idea as the class notebooks: if one model fails, try the next.
const MODEL_CANDIDATES = ["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-flash-latest"];

// v1 prompt: the simplest possible prompt, on purpose.
// It doesn't say who the message is for, what to keep, or what format to answer in.
// We will see what goes wrong, write it in DEVLOG.md, and fix it in v2.
// Every time you change the prompt, bump PROMPT_VERSION.
const PROMPT_VERSION = "v1";

function buildPrompt({ text, language }) {
  const langName = language === "en" ? "English" : "Korean";
  return `Make this message polite in ${langName}: ${text}`;
}

export default async (req) => {
  if (req.method !== "POST") {
    return Response.json({ error: "Use POST" }, { status: 405 });
  }

  // Trim spaces/newlines and stray quotes that often sneak in when the key is pasted.
  const apiKey = (process.env.GEMINI_API_KEY || "").trim().replace(/^["']|["']$/g, "");
  if (!apiKey) {
    return Response.json({ error: "GEMINI_API_KEY is not set on the server" }, { status: 500 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const text = (body.text || "").trim();
  if (!text) return Response.json({ error: "Message is empty" }, { status: 400 });
  if (text.length > 1500) return Response.json({ error: "Message is too long (max 1500)" }, { status: 400 });

  const prompt = buildPrompt({
    text,
    language: body.language === "en" ? "en" : "ko",
  });

  const errors = [];
  for (const model of MODEL_CANDIDATES) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        }
      );
      if (!res.ok) {
        const msg = `${model}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`;
        errors.push(msg);
        console.log(msg);
        // 400/401/403 = bad key or no permission. Every model would fail the same way, so stop here.
        if ([400, 401, 403].includes(res.status)) {
          return Response.json(
            {
              error: "The Gemini API key was rejected. Check GEMINI_API_KEY on Netlify.",
              // Safe hint to compare with the real key: first 3 + last 2 characters and the length only.
              detail: `Key on server: ${apiKey.slice(0, 3)}…${apiKey.slice(-2)} (${apiKey.length} characters)\n\n${msg}`,
            },
            { status: 500 }
          );
        }
        continue;
      }
      const data = await res.json();
      const output = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
      return Response.json({ result: output.trim(), model, promptVersion: PROMPT_VERSION });
    } catch (e) {
      errors.push(`${model}: ${e.message}`);
      console.log(`${model}: ${e.message}`);
    }
  }
  return Response.json({ error: "All models failed", detail: errors.join("\n\n") }, { status: 502 });
};

export const config = { path: "/api/rewrite" };
