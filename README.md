<div align="center">

<img src="assets/images/og-card.jpg" alt="Bilal Ayman Hijazi — Personal Portfolio" width="100%"/>

# بلال أيمن حجازي · Bilal Ayman Hijazi

**ملف أعمال شخصي ثنائي اللغة — طالب طموح في هندسة البرمجيات والذكاء الاصطناعي**
**A bilingual personal portfolio — aspiring Software Engineer and AI enthusiast**

[![Live site](https://img.shields.io/badge/Live%20site-open-8b5cf6?style=for-the-badge)](https://bilal-a-hijazi.github.io/bilal-portfolio/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-connect-0a66c2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/bilal-a-hijazi)
![Deploy](https://img.shields.io/github/actions/workflow/status/bilal-a-hijazi/bilal-portfolio/pages.yml?style=for-the-badge&label=deploy)

### [bilal-a-hijazi.github.io/bilal-portfolio](https://bilal-a-hijazi.github.io/bilal-portfolio/)

</div>

---

## عن المشروع · About

موقع تعريفي أعرض فيه تعليمي ومشاريعي ومهاراتي وشهاداتي وسيرتي الذاتية بالعربية والإنجليزية. أنا حاصل على الثانوية العامة (الفرع العلمي، دفعة 2024) وأطمح إلى دراسة هندسة البرمجيات. بنيت الموقع بمساعدة أدوات الذكاء الاصطناعي، وهو مشروع تعلّم قيد التطوير وليس منتجاً احترافياً مكتملاً.

A personal website presenting my education, projects, skills, certificates and CV in Arabic and English. I completed the scientific stream of the Tawjihi (Class of 2024) and aims to study Software Engineering. I built it with the help of AI tools. It is a learning project in development, not a finished professional product.

| | |
|---|---|
| **الموقع · Live site** | [bilal-a-hijazi.github.io/bilal-portfolio](https://bilal-a-hijazi.github.io/bilal-portfolio/) |
| **اللغات · Languages** | العربية (RTL) · English |
| **التقنيات · Stack** | HTML · CSS · JavaScript · Cloudflare Workers · Gemini API |
| **الاستضافة · Hosting** | GitHub Pages |
| **التواصل · Contact** | [LinkedIn](https://www.linkedin.com/in/bilal-a-hijazi) · bilal.ayman.hijazi@gmail.com |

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
- معاينة مشاركة على LinkedIn وواتساب · Link previews for LinkedIn and messaging apps

## كيف بُني · How it was built

بدأت دون خبرة برمجية متقدمة. استعنت بأدوات الذكاء الاصطناعي (Claude وChatGPT) في بناء الواجهة وتنظيم المحتوى، وراجعت المخرجات وعدّلتها تدريجياً. تعلمت خلال العمل التعامل مع اتجاهي الكتابة (RTL/LTR)، وتقسيم المشكلات التقنية إلى أجزاء أصغر، وربط الواجهة بخدمة ذكاء اصطناعي عبر Cloudflare Worker.

I started without advanced programming experience. I used AI tools (Claude and ChatGPT) to build the interface and organize the content, then reviewed and refined the output step by step. Along the way I learned to handle right-to-left and left-to-right layouts, to break technical problems into smaller parts, and to connect the interface to an AI service through a Cloudflare Worker.

## التقنيات · Tech

HTML · CSS · JavaScript (no framework, no build step) · Cloudflare Workers · Gemini API · GitHub Pages · GitHub Actions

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

## النشر والصيانة · Deploy and maintenance

كل دفع إلى الفرع `main` ينشر الموقع تلقائياً على GitHub Pages.
Every push to `main` deploys the site to GitHub Pages automatically.

- **تحديث السيرة الذاتية · Updating the CV:** استبدل `assets/cv/Bilal-Hijazi-CV-ar.pdf` و`Bilal-Hijazi-CV-en.pdf` ثم حدّث صورتي المعاينة `preview-ar.webp` و`preview-en.webp`. · Replace both PDFs, then update the two preview images.
- **الكاش · Cache:** بعد تعديل أي ملف CSS أو JS حدّث رقم `?v=` بجانبه في `index.html`. · After editing a CSS or JS file, bump its `?v=` number in `index.html`.
- **المحتوى · Content:** غيّر `data-ar` و`data-en` معاً في `index.html`. · Change `data-ar` and `data-en` together in `index.html`.
- **المساعد الذكي · AI assistant:** معلوماته في `worker/profile.js`، والنشر بـ `npx wrangler deploy` (انظر [`worker/README.md`](worker/README.md)). · Its knowledge base is in `worker/profile.js`; deploy with `npx wrangler deploy` (see [`worker/README.md`](worker/README.md)).

## تواصل · Contact

[LinkedIn](https://www.linkedin.com/in/bilal-a-hijazi) · [الموقع · Website](https://bilal-a-hijazi.github.io/bilal-portfolio/) · bilal.ayman.hijazi@gmail.com

---

<sub>© Bilal Ayman Hijazi. جميع الحقوق محفوظة · All rights reserved.</sub>
