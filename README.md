<div align="center">

<img src="assets/images/og-card.jpg" alt="Bilal Ayman Hijazi — Personal Portfolio" width="100%"/>

# بلال أيمن حجازي · Bilal Ayman Hijazi

**ملف أعمال شخصي ثنائي اللغة — طالب طموح في هندسة البرمجيات والذكاء الاصطناعي**
**A bilingual personal portfolio — aspiring Software Engineer and AI enthusiast**

[![Live site](https://img.shields.io/badge/Live%20site-open-8b5cf6?style=for-the-badge)](https://bilal-a-hijazi.github.io/bilal-portfolio/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-connect-0a66c2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/bilal-a-hijazi)
![Deploy](https://img.shields.io/github/actions/workflow/status/bilal-a-hijazi/bilal-portfolio/pages.yml?style=for-the-badge&label=deploy)

### 🌐 [bilal-a-hijazi.github.io/bilal-portfolio](https://bilal-a-hijazi.github.io/bilal-portfolio/)

</div>

---

## نظرة سريعة · Preview

<table>
  <tr>
    <td width="68%"><img src="docs/screenshots/hero-desktop.jpg" alt="Hero section"/></td>
    <td width="32%"><img src="docs/screenshots/hero-mobile.jpg" alt="Mobile view"/></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/projects.jpg" alt="Projects"/></td>
    <td><img src="docs/screenshots/skills.jpg" alt="Skills"/></td>
  </tr>
</table>

## المزايا · Features

- واجهة عربية RTL مع تبديل فوري للإنجليزية، ويُحفظ اختيار اللغة والمظهر · Arabic RTL UI with an instant English switch; language and theme are remembered
- مظهر داكن وفاتح · Dark and light themes
- سيرة ذاتية بصفحة واحدة PDF بالعربية والإنجليزية: التحميل والطباعة يفتحان نسخة لغة الزائر · One-page CV in Arabic and English; download and print follow the visitor's language
- تصفية المهارات والمشاريع · Skill and project filters
- مساعد ذكي يجيب عن أسئلة الزوار (Cloudflare Workers + Gemini) · AI assistant for visitor questions (Cloudflare Workers + Gemini)
- متجاوب مع الجوال ويحترم «تقليل الحركة» · Responsive and respects reduced-motion
- معاينة مشاركة احترافية على LinkedIn وواتساب · Rich link previews for LinkedIn and messaging apps

## التقنيات · Tech

HTML · CSS · JavaScript (no framework, no build step) · Cloudflare Workers · Gemini API · GitHub Pages

## هيكل المشروع · Structure

```
.
├── index.html
├── 404.html
├── assets/
│   ├── css/        main.css · enhance.css · assistant.css · tatreez-accent.css · premium.css
│   ├── js/         main.js · fx.js · assistant.js
│   ├── cv/         السيرتان PDF + المعاينات · CV PDFs and previews
│   ├── images/     صور WebP محسّنة + بطاقة المشاركة · optimised WebP + share card
│   └── favicon.svg
├── worker/         Cloudflare Worker للمساعد الذكي · AI assistant Worker
├── docs/screenshots/
├── .github/workflows/pages.yml   # نشر تلقائي · automatic deploy
├── robots.txt · sitemap.xml
└── README.md
```

## التشغيل محلياً · Run locally

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## النشر · Deploy

كل دفع إلى الفرع `main` ينشر الموقع تلقائياً على GitHub Pages.
Every push to `main` deploys the site to GitHub Pages automatically.

لتحديث السيرة الذاتية استبدل الملفين `assets/cv/Bilal-Hijazi-CV-ar.pdf` و`Bilal-Hijazi-CV-en.pdf` ثم حدّث صورتي المعاينة `preview-ar.webp` و`preview-en.webp`.

بعد تعديل أي ملف CSS أو JS حدّث رقم `?v=` بجانبه في `index.html` حتى يتحدث الكاش عند الزوار.

لتعديل المحتوى غيّر `data-ar` و`data-en` معاً في `index.html`. معلومات المساعد الذكي في `worker/profile.js` (انظر `worker/README.md`).

## تواصل · Contact

[LinkedIn](https://www.linkedin.com/in/bilal-a-hijazi) · [الموقع · Website](https://bilal-a-hijazi.github.io/bilal-portfolio/)

---

<sub>© Bilal Ayman Hijazi. جميع الحقوق محفوظة · All rights reserved.</sub>
