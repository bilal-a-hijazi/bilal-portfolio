# بلال أيمن حجازي — الملف الشخصي · Bilal Ayman Hijazi — Portfolio

موقع ملف أعمال شخصي ثنائي اللغة (العربية / English) مبني بـ HTML وCSS وJavaScript صرف، بدون أي أدوات بناء.
A bilingual (Arabic / English) personal portfolio built with plain HTML, CSS and JavaScript — no build step.

**الموقع المباشر · Live site:** https://bilal-a-hijazi.github.io/bilal-portfolio/

## المزايا · Features

- واجهة عربية RTL مع تبديل فوري للإنجليزية (يُحفظ اختيار اللغة والمظهر) · RTL Arabic UI with instant English switch (language and theme are remembered)
- مظهر داكن وفاتح · Dark and light themes
- سيرة ذاتية قابلة للحفظ بصيغة PDF عبر الطباعة · CV that saves to PDF through the print dialog
- تصفية المهارات والمشاريع · Skill and project filters
- مساعد ذكي يجيب عن أسئلة الزوار (يتصل بـ Cloudflare Worker) · AI assistant for visitor questions (talks to a Cloudflare Worker)
- متجاوب مع الجوال، ويحترم إعداد «تقليل الحركة» · Responsive and respects reduced-motion

## هيكل المشروع · Structure

```
.
├── index.html
├── assets/
│   ├── css/
│   │   ├── main.css          # التصميم العام · site styles
│   │   ├── enhance.css       # التحسينات البصرية · visual enhancements
│   │   └── assistant.css     # المساعد الذكي · AI assistant styles
│   ├── js/
│   │   ├── main.js           # اللغة، المظهر، الفلاتر، السيرة · language, theme, filters, CV
│   │   └── assistant.js      # المساعد الذكي · AI assistant
│   ├── images/               # صور WebP محسّنة · optimised WebP images
│   └── favicon.svg
├── worker/                   # Cloudflare Worker للمساعد الذكي · AI assistant Worker
├── .github/workflows/pages.yml   # نشر تلقائي على GitHub Pages
├── robots.txt
└── README.md
```

## التشغيل محلياً · Run locally

افتح `index.html` مباشرة في المتصفح، أو شغّل خادماً بسيطاً:

```bash
python3 -m http.server 8000
# ثم افتح http://localhost:8000
```

## النشر · Deploy

مفعّل حالياً عبر GitHub Pages. Currently deployed with GitHub Pages.

1. ارفع المشروع إلى مستودع جديد على GitHub.
2. من **Settings → Pages** اختر **Source: GitHub Actions**.
3. كل دفع (push) إلى الفرع `main` ينشر الموقع تلقائياً.

## ملاحظات · Notes

- عنوان المساعد الذكي معرَّف في أعلى `assets/js/assistant.js` (`ENDPOINT`)، وكوده ومعلوماته في مجلد `worker/` (انظر `worker/README.md`).
- لتعديل المحتوى النصي غيّر الخاصيتين `data-ar` و`data-en` معاً في `index.html`.

© Bilal Ayman Hijazi. جميع الحقوق محفوظة · All rights reserved.
