// bilal-feedback: stores 👍/👎 ratings of AI-assistant answers. No IP or cookie is stored.
// Each rating keeps: rating, the visitor's question (200 chars), the start of the answer (240 chars), language, time. Auto-deleted after 90 days.
const ALLOWED = ['https://bilal-a-hijazi.github.io'];
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const ok = ALLOWED.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': ok ? origin : ALLOWED[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
      'Cache-Control': 'no-store'
    };
    const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const path = new URL(request.url).pathname;
    if (request.method !== 'POST' || path !== '/rate') return json({ error: 'not found' }, 404);
    if (!ok) return json({ error: 'forbidden' }, 403);
    let body;
    try { body = await request.json(); } catch { return json({ error: 'bad request' }, 400); }
    const rating = body && body.rating;
    if (rating !== 'up' && rating !== 'down') return json({ error: 'bad rating' }, 400);
    // light abuse protection: max 30 ratings per hour per visitor (hashed, not stored long)
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip));
    const lk = 'l:' + [...new Uint8Array(d)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
    const used = parseInt((await env.FEEDBACK.get(lk)) || '0', 10) || 0;
    if (used >= 30) return json({ error: 'slow down' }, 429);
    await env.FEEDBACK.put(lk, String(used + 1), { expirationTtl: 3600 });
    const clip = (v, n) => String(v == null ? '' : v).slice(0, n);
    const entry = { rating, q: clip(body.q, 200), a: clip(body.a, 240), lang: body.lang === 'en' ? 'en' : 'ar', t: new Date().toISOString() };
    const key = 'fb:' + Date.now() + ':' + Math.random().toString(36).slice(2, 7);
    await env.FEEDBACK.put(key, JSON.stringify(entry), { expirationTtl: 60 * 60 * 24 * 90 });
    const ck = rating === 'up' ? 'count_up' : 'count_down';
    await env.FEEDBACK.put(ck, String((parseInt((await env.FEEDBACK.get(ck)) || '0', 10) || 0) + 1));
    return json({ ok: true });
  }
};
