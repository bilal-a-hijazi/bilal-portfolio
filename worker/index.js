import { PROFILE } from "./profile.js";

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const MAX_QUESTION_CHARS = 1000;
const MAX_LEGACY_CHARS = 20000; // older page versions send one long combined message
const MAX_HISTORY_TURNS = 6;
const MAX_TURN_CHARS = 1000;
const RATE_LIMIT = { max: 12, windowMs: 60_000 };

const ALLOWED_ORIGINS = [
  "https://bilal-a-hijazi.github.io",
  "https://bilal-portfolio.bilalhijaze2.workers.dev",
  "http://localhost:8000",
  "http://127.0.0.1:8000",
  "http://localhost:8787",
];

const hits = new Map(); // best-effort per-isolate limiter
const DAILY_GLOBAL_DEFAULT = 300;
const DAILY_PER_IP_DEFAULT = 25;
const bi = (ar, en) => ar + " / " + en;

// Daily usage gate (Durable Object, atomic counters).
async function dailyGate(env, ip, device) {
  if (!env.COUNTER) return { ok: true, blocked: null };
  const day = new Date().toISOString().slice(0, 10);
  const deviceMax = Number(env.PER_DEVICE_DAILY) || 5;
  const ipMax = device ? Number(env.PER_IP_DAILY) || 20 : Number(env.PER_IP_STRICT) || 5;
  const globalMax = Number(env.DAILY_LIMIT) || 300;
  try {
    const stub = env.COUNTER.get(env.COUNTER.idFromName("usage"));
    const res = await stub.fetch("https://counter/check", {
      method: "POST",
      body: JSON.stringify({ day, ip, device, deviceMax, ipMax, globalMax }),
    });
    return await res.json();
  } catch (e) {
    console.error("dailyGate error:", e && e.message);
    return { ok: true, blocked: null };
  }
}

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
    if (!origin) return json({ error: "Origin not allowed." }, 403, origin);
    if (!env.GEMINI_API_KEY) return json({ error: "Gemini API key is not configured." }, 500, origin);

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    let over = limited(ip);
    if (!over && env.RATE_LIMITER) {
      try {
        const { success } = await env.RATE_LIMITER.limit({ key: ip });
        over = !success;
      } catch (e) {
        console.error("rate limiter error:", e && e.message);
      }
    }
    if (over) return json({ error: bi("طلبات كثيرة خلال وقت قصير، انتظر دقيقة وحاول مجدداً.", "Too many requests. Please wait a minute and try again.") }, 429, origin);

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
    const L = (ar, en) => (body.language === "en" ? en : ar);
    const device = typeof body.deviceId === "string" && /^[A-Za-z0-9-]{8,64}$/.test(body.deviceId) ? body.deviceId : null;
    const gate = await dailyGate(env, ip, device);
    if (gate.blocked === "device" || gate.blocked === "ip")
      return json({ error: L("وصلت للحد المسموح من الأسئلة اليوم. يمكنك المحاولة غداً أو التواصل مع بلال مباشرة على bilal.ayman.hijazi@gmail.com", "You have reached today's question limit. Please try again tomorrow or email Bilal directly at bilal.ayman.hijazi@gmail.com") }, 429, origin);
    if (gate.blocked === "global")
      return json({ error: L("وصل المساعد للحد اليومي من الاستخدام. حاول غداً أو راسل بلال مباشرة على bilal.ayman.hijazi@gmail.com", "The assistant has reached its daily usage limit. Please try again tomorrow or email Bilal directly at bilal.ayman.hijazi@gmail.com") }, 429, origin);
    const system = PROFILE + (lang ? `\nأجب هذه المرة باللغة: ${lang}.` : "");
    const model = env.MODEL || DEFAULT_MODEL;
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const payload = {
      systemInstruction: { parts: [{ text: system }] },
      contents: buildContents(body),
      generationConfig: { temperature: 0.4, maxOutputTokens: 2048 },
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
          if (res.status === 429)
            return json({ error: L("المساعد مشغول حالياً بسبب كثرة الاستخدام، حاول بعد قليل.", "The assistant is busy right now. Please try again shortly.") }, 429, origin);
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
        return json({ status: "success", reply: cleanAnswer(answer), model, remaining: typeof gate.remaining === "number" ? gate.remaining : undefined }, 200, origin);
      } catch (e) {
        lastError = e?.message || "Connection error.";
        if (attempt < 2) await wait(800 * (attempt + 1));
      }
    }
    console.error("Gemini failure:", lastError);
    return json({ error: "Unable to reach the assistant. Please try again later." }, 503, origin);
  },
};

export class UsageCounter {
  constructor(state) {
    this.state = state;
  }
  async fetch(request) {
    const { day, ip, device, deviceMax, ipMax, globalMax } = await request.json();
    const s = this.state.storage;
    const gKey = "g:" + day;
    const iKey = "i:" + day + ":" + ip;
    const dKey = device ? "d:" + day + ":" + device : null;

    const last = await s.get("lastClean");
    if (last !== day) {
      const all = await s.list();
      const stale = [];
      for (const k of all.keys()) if (k !== "lastClean" && k.split(":")[1] !== day) stale.push(k);
      for (let n = 0; n < stale.length; n += 128) await s.delete(stale.slice(n, n + 128));
      await s.put("lastClean", day);
    }

    const m = await s.get(dKey ? [gKey, iKey, dKey] : [gKey, iKey]);
    const g = m.get(gKey) || 0;
    const i = m.get(iKey) || 0;
    const d = dKey ? m.get(dKey) || 0 : 0;

    let blocked = null;
    if (dKey && d >= deviceMax) blocked = "device";
    else if (i >= ipMax) blocked = "ip";
    else if (g >= globalMax) blocked = "global";
    if (blocked) return new Response(JSON.stringify({ ok: false, blocked, remaining: 0 }));

    const entries = { [gKey]: g + 1, [iKey]: i + 1 };
    if (dKey) entries[dKey] = d + 1;
    await s.put(entries);
    const remaining = Math.max(0, Math.min(dKey ? deviceMax - (d + 1) : ipMax - (i + 1), ipMax - (i + 1)));
    return new Response(JSON.stringify({ ok: true, blocked: null, remaining }));
  }
}
