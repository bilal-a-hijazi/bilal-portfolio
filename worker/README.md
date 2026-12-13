# Bilal AI Assistant — Cloudflare Worker

Worker الخاص بالمساعد الذكي في الموقع. يستقبل `POST /chat` ويتصل بـ Gemini.

- `profile.js` — قاعدة معلومات المساعد (عدّل الحقائق هنا).
- `index.js` — منطق الـ Worker: التحقق، CORS لعناوين محددة، تحديد معدل الطلبات، سجل المحادثة.
- السر `GEMINI_API_KEY` يُحفظ كـ Secret في Cloudflare ولا يوضع في الكود.

```bash
npx wrangler deploy
npx wrangler secret put GEMINI_API_KEY
```

طلب مثال:

```json
{ "message": "ما تخصص بلال؟", "history": [], "language": "ar" }
```
