// bilal-visit-counter: a tiny visitor counter. No cookies, no personal data stored.
// Stores only one number, plus a short-lived (1 hour) hashed marker per visitor so reloads are not double-counted.
const ALLOWED = ['https://bilal-a-hijazi.github.io'];

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const ok = ALLOWED.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': ok ? origin : ALLOWED[0],
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
      'Cache-Control': 'no-store'
    };
    const json = (obj, status = 200) =>
      new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const path = new URL(request.url).pathname;
    const read = async () => parseInt((await env.VISITS.get('total')) || '0', 10) || 0;

    if (request.method === 'GET' && path === '/count') return json({ count: await read() });

    if (request.method === 'POST' && path === '/hit') {
      if (!ok) return json({ error: 'forbidden' }, 403);
      let count = await read();
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip));
      const key = 'h:' + [...new Uint8Array(digest)].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
      if (!(await env.VISITS.get(key))) {
        count += 1;
        await env.VISITS.put('total', String(count));
        await env.VISITS.put(key, '1', { expirationTtl: 3600 });
      }
      return json({ count });
    }
    return json({ error: 'not found' }, 404);
  }
};
