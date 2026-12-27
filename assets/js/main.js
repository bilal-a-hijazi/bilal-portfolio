(()=>{
 const root=document.documentElement,themeBtn=document.getElementById('themeBtn'),langBtn=document.getElementById('langBtn');
 const menuBtn=document.getElementById('menuBtn'),nav=document.getElementById('navLinks'),toast=document.getElementById('toast');
 let lang='ar',toastTimer;
 const CV={ar:'assets/cv/Bilal-Hijazi-CV-ar.pdf',en:'assets/cv/Bilal-Hijazi-CV-en.pdf'};
 const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
 const savedTheme=(()=>{try{return localStorage.getItem('bilal-portfolio-theme-v2')}catch(e){return null}})();
 function setTheme(theme,persist){
  root.dataset.theme=theme;themeBtn.querySelector('use').setAttribute('href',theme==='dark'?'#i-sun':'#i-moon');
  themeBtn.title=theme==='dark'?'Switch to light mode':'Switch to dark mode';
  document.querySelector('meta[name="theme-color"]').content=theme==='dark'?'#0b0915':'#f5f3fb';
  if(persist){try{localStorage.setItem('bilal-portfolio-theme-v2',theme)}catch(e){}}
 }
 setTheme(savedTheme==='dark'?'dark':'light',false);
 themeBtn.addEventListener('click',()=>setTheme(root.dataset.theme==='dark'?'light':'dark',true));
 function setLanguage(next){
  lang=next;root.lang=next;root.dir=next==='ar'?'rtl':'ltr';
  document.querySelectorAll('[data-ar][data-en]').forEach(el=>{el.textContent=el.dataset[next]});
  document.querySelectorAll('.header-cv').forEach(a=>a.setAttribute('aria-label',next==='ar'?'تحميل السيرة الذاتية PDF':'Download CV (PDF)'));
  document.querySelectorAll('[data-cv-link]').forEach(a=>{a.href=CV[next];if(a.hasAttribute('download'))a.setAttribute('download',CV[next].split('/').pop())});
  const cvPreview=document.getElementById('cvPreview');
  if(cvPreview){cvPreview.src=cvPreview.dataset[next+'Src'];cvPreview.alt=next==='ar'?'معاينة السيرة الذاتية بالعربية':'Preview of the English CV'}
  const websitePreview=document.getElementById('personalWebsitePreview');
  if(websitePreview){websitePreview.src=websitePreview.dataset[next+'Src'];websitePreview.alt=next==='ar'?'معاينة النسخة العربية من الموقع الشخصي':'Preview of the English version of the personal website';}
  const minhatiImg=document.getElementById('minhatiProjectImage');
  if(minhatiImg){minhatiImg.src=minhatiImg.dataset[next+'Src'];minhatiImg.alt=minhatiImg.dataset[next+'Alt']}
  const kingdomPreview=document.getElementById('kingdomProjectImage');
  if(kingdomPreview){
   kingdomPreview.src=kingdomPreview.dataset[next+'Src'];
   kingdomPreview.alt=next==='ar'?'صورة مشروع مملكة الحكايات باللغة العربية':'Kingdom of Stories project image in English';
  }
  const assistantInput=document.getElementById('bilal-ai-input');
  if(assistantInput){assistantInput.placeholder=next==='ar'?'اكتب سؤالك هنا...' : 'Type your question here...';assistantInput.setAttribute('aria-label',next==='ar'?'اكتب سؤالك':'Type your question');}
  const assistantClose=document.getElementById('bilal-ai-close');if(assistantClose)assistantClose.setAttribute('aria-label',next==='ar'?'إغلاق':'Close');
  const assistantPanel=document.getElementById('bilal-ai-panel');if(assistantPanel)assistantPanel.setAttribute('aria-label',next==='ar'?'المساعد الذكي لبلال':'Bilal’s AI Assistant');
  langBtn.textContent=next==='ar'?'EN':'عربي';
  store.set('bilal-portfolio-lang',next);
  document.querySelector('meta[name="description"]').content=next==='ar'?'بلال أيمن حجازي — ملف أعمال شخصي، مهتم بهندسة البرمجيات والذكاء الاصطناعي والتجارب الرقمية.':"Bilal Ayman Hijazi — personal portfolio, interested in Software Engineering and Artificial Intelligence.";
  document.title=next==='ar'?'بلال أيمن حجازي | الملف الشخصي':'Bilal Ayman Hijazi | Personal Portfolio';
 }
 langBtn.addEventListener('click',()=>setLanguage(lang==='ar'?'en':'ar'));
 {const q=new URLSearchParams(location.search).get('lang'),saved=store.get('bilal-portfolio-lang'),start=q||saved;if(start==='en')setLanguage('en')}

 const quickCard=document.getElementById('quickCard');
 let lastFocus=null;
 const closeQuickCard=()=>{quickCard.classList.remove('open');document.body.style.overflow='';if(lastFocus)lastFocus.focus()};
 document.getElementById('quickCardBtn').addEventListener('click',e=>{lastFocus=e.currentTarget;quickCard.classList.add('open');document.body.style.overflow='hidden';document.getElementById('quickCardClose').focus()});
 document.getElementById('quickCardClose').addEventListener('click',closeQuickCard);
 document.getElementById('quickCardDone').addEventListener('click',closeQuickCard);
 document.getElementById('quickCardCv').addEventListener('click',closeQuickCard);
 quickCard.addEventListener('click',e=>{if(e.target===quickCard)closeQuickCard()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(quickCard.classList.contains('open'))closeQuickCard();closeMenu()}});

 function closeMenu(){nav.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');menuBtn.querySelector('use').setAttribute('href','#i-menu')}
 menuBtn.addEventListener('click',()=>{let open=nav.classList.toggle('open');menuBtn.setAttribute('aria-expanded',String(open));menuBtn.querySelector('use').setAttribute('href',open?'#i-x':'#i-menu')});
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
 document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!nav.contains(e.target)&&!menuBtn.contains(e.target))closeMenu()});
 document.getElementById('year').textContent=new Date().getFullYear();
 const printCv=document.getElementById('printCv');
 if(printCv){
  printCv.addEventListener('click',async()=>{
   const url=CV[lang];
   showToast(lang==='en'?'Opening the print dialog…':'جاري فتح نافذة الطباعة…');
   const fallback=()=>window.open(url,'_blank','noopener');
   try{
    const res=await fetch(url);if(!res.ok)throw new Error('cv');
    const blobUrl=URL.createObjectURL(await res.blob());
    const frame=document.createElement('iframe');
    frame.setAttribute('aria-hidden','true');frame.style.cssText='position:fixed;width:0;height:0;border:0;visibility:hidden';
    frame.onload=()=>{try{frame.contentWindow.focus();frame.contentWindow.print()}catch(e){fallback()}setTimeout(()=>{frame.remove();URL.revokeObjectURL(blobUrl)},60000)};
    frame.src=blobUrl;document.body.appendChild(frame);
   }catch(e){fallback()}
  });
 }

 function showToast(message){toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2200)}
document.querySelectorAll('#skillFilters .filter').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('active')?'true':'false'));
 document.querySelectorAll('#skillFilters .filter').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('#skillFilters .filter').forEach(b=>{b.classList.remove('active');b.setAttribute('aria-pressed','false')});btn.classList.add('active');btn.setAttribute('aria-pressed','true');
  document.querySelectorAll('.skill').forEach(card=>card.hidden=btn.dataset.filter!=='all'&&card.dataset.category!==btn.dataset.filter);
 }));
 document.querySelectorAll('.project-filter').forEach(btn=>{
  btn.type='button';
  btn.setAttribute('aria-pressed',btn.classList.contains('active')?'true':'false');
  btn.addEventListener('click',event=>{
   event.preventDefault();event.stopPropagation();
   const selected=btn.dataset.filter||'all';
   document.querySelectorAll('.project-filter').forEach(b=>{
    const active=b===btn;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active?'true':'false');
   });
   document.querySelectorAll('#projectGrid .project').forEach(card=>{
    const visible=selected==='all'||card.dataset.category===selected;
    card.hidden=!visible;
   });
  });
 });
 // stagger reveal inside grids + compact header on scroll
 document.querySelectorAll('.skills-grid,.project-grid,.timeline,.training-grid,.profile-journey-grid,.fact-grid').forEach(g=>[...g.children].forEach((c,i)=>c.style.setProperty('--i',Math.min(i,8))));
 const headerEl=document.querySelector('.header');
 const onScrollHeader=()=>headerEl.classList.toggle('scrolled',scrollY>24);
 addEventListener('scroll',onScrollHeader,{passive:true});onScrollHeader();
 const progress=document.getElementById('progress'),topBtn=document.getElementById('topBtn');
 function scrollUpdate(){
  const max=document.documentElement.scrollHeight-innerHeight;
  progress.style.width=(max>0?scrollY/max*100:0)+'%';topBtn.classList.toggle('show',scrollY>420);
 }
 addEventListener('scroll',scrollUpdate,{passive:true});scrollUpdate();
 topBtn.addEventListener('click',()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}));
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in');observer.unobserve(entry.target)}}),{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
 }else{document.querySelectorAll('.reveal').forEach(el=>el.classList.add('in'))}
 const sectionObserver=('IntersectionObserver' in window)?new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){document.querySelectorAll('.nav-links a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+entry.target.id))}
 }),{rootMargin:'-35% 0px -55% 0px'}):null;
 if(sectionObserver)document.querySelectorAll('main section[id]').forEach(s=>sectionObserver.observe(s));
 // pointer spotlight on cards
 if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  document.addEventListener('pointermove',e=>{
   const c=e.target.closest&&e.target.closest(".project,.skill,.timeline-card,.training,.journey-card");
   if(!c)return;const r=c.getBoundingClientRect();
   c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');
  },{passive:true});
 }
 // skills: collapse long list on small screens
 {
  const grid=document.getElementById('skillsGrid');
  if(grid){
   const LIMIT=6,btn=document.createElement('button');
   btn.type='button';btn.className='btn btn-ghost skills-more';btn.setAttribute('aria-expanded','false');
   grid.after(btn);let open=false;
   const label=()=>{
    const ar=open?'عرض أقل':'عرض كل المهارات',en=open?'Show less':'Show all skills';
    btn.dataset.ar=ar;btn.dataset.en=en;btn.textContent=lang==='ar'?ar:en;btn.setAttribute('aria-expanded',String(open));
   };
   const apply=()=>{
    const vis=[...grid.querySelectorAll('.skill')].filter(c=>!c.hidden);
    vis.forEach((c,i)=>c.classList.toggle('is-extra',i>=LIMIT));
    grid.classList.toggle('is-collapsed',!open);
    btn.hidden=vis.length<=LIMIT;label();
   };
   btn.addEventListener('click',()=>{open=!open;apply()});
   document.querySelectorAll('#skillFilters .filter').forEach(b=>b.addEventListener('click',()=>{open=false;setTimeout(apply,0)}));
   langBtn.addEventListener('click',()=>setTimeout(label,0));
   apply();
  }
 }
 window.Portfolio={showToast};
 {const sb=document.getElementById("shareSite");if(sb)sb.addEventListener("click",async()=>{const url=location.origin+location.pathname,data={title:document.title,url};try{if(navigator.share){await navigator.share(data);return}if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(url)}else{const a=document.createElement("textarea");a.value=url;a.style.cssText="position:fixed;opacity:.01";document.body.appendChild(a);a.select();document.execCommand("copy");a.remove()}showToast(lang==="en"?"Link copied":"تم نسخ الرابط")}catch(e){if(e&&e.name!=="AbortError")showToast(lang==="en"?"Could not copy the link":"تعذر نسخ الرابط")}})}
})();
