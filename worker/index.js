import { PROFILE } from "./profile.js";

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const MAX_QUESTION_CHARS = 2000;
const MAX_LEGACY_CHARS = 20000; // older page versions send one long combined message
const MAX_HISTORY_TURNS = 12;
const MAX_TURN_CHARS = 1500;
const RATE_LIMIT = { max: 12, windowMs: 60_000 };

const ALLOWED_ORIGINS = [
  "https://bilal-a-hijazi.github.io",
  "https://bilal-portfolio.bilalhijaze2.workers.dev",
  "http://localhost:8000",
  "http://127.0.0.1:8000",
  "http://localhost:8787",
];

const hits = new Map(); // best-effort per-isolate limiter

function corsHeaders(origin) {
  const h = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (origin && ALLOWED_ORIGINS.includes(origin)) h["Access-Control-Allow-Origin"] = origin;
  return h;
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) },
  });
}

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < RATE_LIMIT.windowMs);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 500) for (const [k, v] of hits) if (!v.some((t) => now - t < RATE_LIMIT.windowMs)) hits.delete(k);
  return list.length > RATE_LIMIT.max;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function cleanAnswer(text) {
  return text
    .replace(/\*\*(.+?)\*\*/gs, "$1")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/^\s*[*-]\s+/gm, "• ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function buildContents(body) {
  const question = String(body.message).trim();
  const turns = [];
  if (Array.isArray(body.history)) {
    for (const t of body.history.slice(-MAX_HISTORY_TURNS)) {
      const text = String(t?.content ?? "").trim().slice(0, MAX_TURN_CHARS);
      if (!text) continue;
      const role = t.role === "assistant" || t.role === "model" ? "model" : "user";
      const last = turns[turns.length - 1];
      if (last && last.role === role) last.parts[0].text += "\n" + text;
      else turns.push({ role, parts: [{ text }] });
    }
    while (turns.length && turns[0].role !== "user") turns.shift();
  }
  const last = turns[turns.length - 1];
  if (last && last.role === "user") last.parts[0].text += "\n" + question;
  else turns.push({ role: "user", parts: [{ text: question }] });
  return turns;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const url = new URL(request.url);

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(origin) });
    if (origin && !ALLOWED_ORIGINS.includes(origin)) return json({ error: "Origin not allowed." }, 403, origin);

    if (url.pathname === "/" && request.method === "GET")
      return json({ status: "success", message: "Bilal AI Assistant API is running." }, 200, origin);
    if (url.pathname !== "/chat") return json({ error: "Not found" }, 404, origin);
    if (request.method !== "POST") return json({ error: "Method not allowed. Use POST." }, 405, origin);
    // Browsers always send Origin on cross-origin POSTs. Requests without it (curl, scripts)
    // are not coming from the site, so refuse them before they spend Gemini quota.
    // Note: Origin can be forged outside a browser, so this is a first filter, not full protection.
    if (!origin) return json({ error: "Origin required." }, 403, origin);
    if (!env.GEMINI_API_KEY) return json({ error: "Gemini API key is not configured." }, 500, origin);

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (limited(ip)) return json({ error: "Too many requests. Please wait a minute and try again." }, 429, origin);

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Invalid JSON request." }, 400, origin);
    }
    const message = body?.message;
    if (typeof message !== "string" || !message.trim()) return json({ error: "Please provide a message." }, 400, origin);
    const isLegacy = !Array.isArray(body.history);
    if (message.length > (isLegacy ? MAX_LEGACY_CHARS : MAX_QUESTION_CHARS))
      return json({ error: "Message is too long." }, 400, origin);

    const lang = body.language === "en" ? "English" : body.language === "ar" ? "Arabic" : null;
    const system = PROFILE + (lang ? `\nأجب هذه المرة باللغة: ${lang}.` : "");
    const model = env.MODEL || DEFAULT_MODEL;
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const payload = {
      systemInstruction: { parts: [{ text: system }] },
      contents: buildContents(body),
      generationConfig: { temperature: 0.4, maxOutputTokens: 800 },
    };

    let lastError = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
          body: JSON.stringify(payload),
        });
        const result = await res.json().catch(() => ({}));
        if (!res.ok) {
          lastError = result?.error?.message || "Gemini API request failed.";
          if ((res.status === 429 || res.status >= 500) && attempt < 2) {
            await wait(800 * (attempt + 1));
            continue;
          }
          return json({ error: "The assistant is temporarily unavailable. Please try again." }, 502, origin);
        }
        const answer = result?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("").trim();
        if (!answer) {
          const blocked = result?.promptFeedback?.blockReason;
          return json(
            { status: "success", reply: blocked ? "لا أستطيع الإجابة عن هذا السؤال. اسألني عن بلال وتعليمه ومشاريعه." : "", model },
            blocked ? 200 : 502,
            origin,
          );
        }
        return json({ status: "success", reply: cleanAnswer(answer), model }, 200, origin);
      } catch (e) {
        lastError = e?.message || "Connection error.";
        if (attempt < 2) await wait(800 * (attempt + 1));
      }
    }
    console.error("Gemini failure:", lastError);
    return json({ error: "Unable to reach the assistant. Please try again later." }, 503, origin);
  },
};
