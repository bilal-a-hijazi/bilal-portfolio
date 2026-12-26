/* Skill map, live GitHub badge, time-aware greeting. No dependencies. */
(()=>{
 const doc=document,root=doc.documentElement;
 const ar=()=>root.lang!=='en';
 const tr=(a,e)=>ar()?a:e;
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;

 /* ---------- Skill map ---------- */
 const map=doc.getElementById('skillMap');
 if(map){
  const body=map.querySelector('.sm-body'),svg=map.querySelector('.sm-lines');
  const projects=[...map.querySelectorAll('.sm-p')],tools=[...map.querySelectorAll('.sm-t')];
  const NS='http://www.w3.org/2000/svg';
  const links=[];
  tools.forEach(t=>(t.dataset.links||'').split(/\s+/).filter(Boolean).forEach(id=>{
   const p=projects.find(x=>x.dataset.id===id);if(p)links.push({p,t,path:document.createElementNS(NS,'path')});
  }));
  links.forEach(l=>svg.append(l.path));
  let pinned=null,hover=null;
  const current=()=>hover||pinned;
  function apply(){
   const a=current();
   const on=l=>a&&(l.p===a||l.t===a);
   const lit=new Set();links.forEach(l=>{if(on(l)){lit.add(l.p);lit.add(l.t)}});
   map.classList.toggle('has-active',!!a);
   links.forEach(l=>l.path.classList.toggle('on',!!on(l)));
   [...projects,...tools].forEach(n=>{n.classList.toggle('on',lit.has(n)||n===a);n.setAttribute('aria-pressed',String(n===pinned))});
  }
  function layout(){
   const stacked=getComputedStyle(map.querySelector('.sm-body')).getPropertyValue('--sm-stacked').trim()==='1';
   svg.style.display=stacked?'none':'';if(stacked)return;
   const b=body.getBoundingClientRect();svg.setAttribute('viewBox','0 0 '+b.width+' '+b.height);svg.setAttribute('width',b.width);svg.setAttribute('height',b.height);
   links.forEach(l=>{
    const p=l.p.getBoundingClientRect(),t=l.t.getBoundingClientRect();
    const pLeft=p.left+p.width/2<t.left+t.width/2;
    const x1=(pLeft?p.right:p.left)-b.left,y1=p.top+p.height/2-b.top;
    const x2=(pLeft?t.left:t.right)-b.left,y2=t.top+t.height/2-b.top,dx=(x2-x1)*.5;
    l.path.setAttribute('d','M'+x1+' '+y1+' C'+(x1+dx)+' '+y1+' '+(x2-dx)+' '+y2+' '+x2+' '+y2);
   });
  }
  [...projects,...tools].forEach(n=>{
   n.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=n;apply()}});
   n.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hover=null;apply()}});
   n.addEventListener('focus',()=>{hover=n;apply()});
   n.addEventListener('blur',()=>{hover=null;apply()});
   n.addEventListener('click',()=>{pinned=pinned===n?null:n;apply()});
  });
  map.addEventListener('keydown',e=>{if(e.key==='Escape'){pinned=null;hover=null;apply()}});
  doc.addEventListener('click',e=>{if(pinned&&!map.contains(e.target)){pinned=null;apply()}});
  if('ResizeObserver' in window)new ResizeObserver(layout).observe(body);
  addEventListener('resize',layout);
  new MutationObserver(()=>requestAnimationFrame(layout)).observe(root,{attributes:true,attributeFilter:['lang']});
  addEventListener('load',layout);
  requestAnimationFrame(()=>{layout();apply()});
  setTimeout(layout,800);
 }

 /* ---------- Live GitHub badge ---------- */
 const badge=doc.querySelector('.live-badge');
 if(badge){
  const text=badge.querySelector('.live-badge-text'),KEY='bilal_gh_last',TTL=30*60*1000;
  let when=null;
  const rel=d=>{
   const s=Math.round((d-Date.now())/1000),a=Math.abs(s);
   const rtf=new Intl.RelativeTimeFormat(ar()?'ar':'en',{numeric:'auto'});
   if(a<60)return rtf.format(0,'second');
   if(a<3600)return rtf.format(Math.round(s/60),'minute');
   if(a<86400)return rtf.format(Math.round(s/3600),'hour');
   return rtf.format(Math.round(s/86400),'day');
  };
  const show=()=>{if(!when)return;text.textContent=tr('آخر تحديث للموقع: ','Site last updated: ')+rel(when);badge.hidden=false};
  const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(_){return null}};
  const cached=read();
  if(cached&&cached.t){when=new Date(cached.t);show()}
  if(!cached||Date.now()-cached.at>TTL){
   fetch('https://api.github.com/repos/bilal-a-hijazi/bilal-portfolio/commits?per_page=1',{headers:{Accept:'application/vnd.github+json'}})
    .then(r=>r.ok?r.json():Promise.reject(r.status))
    .then(j=>{const t=j&&j[0]&&j[0].commit&&(j[0].commit.committer||j[0].commit.author).date;if(!t)return;when=new Date(t);show();try{localStorage.setItem(KEY,JSON.stringify({t,at:Date.now()}))}catch(_){}})
    .catch(()=>{});
  }
  new MutationObserver(show).observe(root,{attributes:true,attributeFilter:['lang']});
 }

 /* ---------- Time-aware greeting ---------- */
 const hello=doc.querySelector('.hero h1 span[data-ar="مرحباً، أنا"]');
 if(hello){
  const h=new Date().getHours();
  const g=h>=5&&h<12?['صباح الخير، أنا','Good morning, I’m']:h>=12&&h<18?['مرحباً، أنا','Good afternoon, I’m']:['مساء الخير، أنا','Good evening, I’m'];
  hello.dataset.ar=g[0];hello.dataset.en=g[1];hello.textContent=tr(g[0],g[1]);
 }

 /* ---------- Scrollytelling journey ---------- */
 const jl=doc.querySelector('.journey-list');
 if(jl){
  const items=[...jl.querySelectorAll('.journey-item')];
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(!reduce)jl.classList.add('js-story');
  let ticking=false;
  const update=()=>{
   ticking=false;
   const r=jl.getBoundingClientRect(),vh=innerHeight,mark=vh*.6;
   const pr=Math.max(0,Math.min(1,(mark-r.top)/r.height));
   jl.style.setProperty('--prog',(pr*100).toFixed(1)+'%');
   items.forEach(it=>{
    const b=it.getBoundingClientRect();
    it.classList.toggle('is-on',b.top<mark+40);
    it.classList.toggle('is-now',b.top<mark&&b.bottom>mark);
   });
  };
  const req=()=>{if(!ticking){ticking=true;requestAnimationFrame(update)}};
  addEventListener('scroll',req,{passive:true});addEventListener('resize',req);
  update();
 }

 /* ---------- PWA: service worker + install button ---------- */
 if('serviceWorker' in navigator&&location.protocol!=='file:'){
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
 }
 const ib=doc.getElementById('installBtn');
 if(ib){
  let dp=null;
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;ib.hidden=false});
  ib.addEventListener('click',async()=>{
   if(!dp)return;
   dp.prompt();
   try{await dp.userChoice}catch(_){}
   dp=null;ib.hidden=true;
  });
  addEventListener('appinstalled',()=>{ib.hidden=true});
 }



 /* ---------- Certificate lightbox ---------- */
 doc.querySelectorAll('.cert-link').forEach(a=>{
  a.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.button!==0)return;
   e.preventDefault();
   const img=a.querySelector('img'),ov=doc.createElement('div');
   ov.className='cert-lb';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
   const big=doc.createElement('img');big.src=a.getAttribute('href');big.alt=img?img.alt:'';
   const x=doc.createElement('button');x.type='button';x.textContent='×';x.setAttribute('aria-label',tr('إغلاق','Close'));
   ov.append(big,x);doc.body.append(ov);doc.body.style.overflow='hidden';x.focus();
   const close=()=>{ov.remove();doc.body.style.overflow='';doc.removeEventListener('keydown',key,true);a.focus()};
   const key=ev=>{if(ev.key==='Escape'){ev.stopPropagation();close()}};
   ov.addEventListener('click',close);doc.addEventListener('keydown',key,true);
  });
 });

 /* ---------- Language for accessibility attributes (aria-label, title, alt) ---------- */
 {
  const A=[
   ['#navLinks','aria-label','التنقل الرئيسي','Main navigation'],
   ['#themeBtn','aria-label','تغيير المظهر','Toggle theme'],
   ['#menuBtn','aria-label','فتح القائمة','Open menu'],
   ['.portrait-frame img','alt','الصورة الشخصية لبلال أيمن حجازي','Portrait of Bilal Ayman Hijazi'],
   ['#projectFilters','aria-label','تصفية المشاريع','Filter projects'],
   ['#skillFilters','aria-label','تصفية المهارات','Filter skills'],
   ['#topBtn','aria-label','العودة للأعلى','Back to top'],
   ['#bilal-ai-launcher','aria-label','افتح المساعد الذكي لبلال','Open Bilal’s AI assistant'],
   ['#bilal-ai-launcher','title','اسأل المساعد الذكي عن بلال','Ask the AI assistant about Bilal'],
   ['#bilal-ai-new','aria-label','محادثة جديدة','New chat'],
   ['#bilal-ai-send','aria-label','إرسال','Send'],
   ['#quickCardClose','aria-label','إغلاق','Close'],
   ['img[src*="certificate-linkedin"]','alt','شهادة بناء العلامة الشخصية والتطوير المهني عبر LinkedIn للمتدرب Bilal A. Hijazi، ديسمبر 2026','LinkedIn Personal Branding & Career Development training certificate awarded to Bilal A. Hijazi, December 2026'],
   ['img[src*="certificate-ieee"]','alt','شهادة حضور من فرع IEEE الطلابي، أكتوبر 2026','IEEE Student Branch certificate of attendance, October 2026'],
   ['img[src*="certificate-website-design"]','alt','شهادة دورة تصميم المواقع الإلكترونية من مركز البرامج النسائية – رفح، 2021','Website Design training certificate from Women’s Programmes Center – Rafah, 2021']
  ];
  const lbl=el=>{ // generic: any [aria-label] that is a bilingual "AR / EN" string
   const v=el.getAttribute('aria-label')||'';const m=v.split(' / ');if(m.length===2)el.setAttribute('aria-label',ar()?m[0]:m[1]);
  };
  const apply=()=>{
   A.forEach(([sel,at,a,e])=>doc.querySelectorAll(sel).forEach(el=>el.setAttribute(at,ar()?a:e)));
   const tb=doc.getElementById('themeBtn');
   if(tb)tb.title=root.dataset.theme==='dark'?tr('التبديل إلى الوضع الفاتح','Switch to light mode'):tr('التبديل إلى الوضع الداكن','Switch to dark mode');
   doc.querySelectorAll('a[aria-label*=" / "]').forEach(lbl);
   const prev=doc.querySelector('[aria-label="معاينة الموقع الشخصي حسب اللغة"],[aria-label="Personal website preview by language"]');
   if(prev)prev.setAttribute('aria-label',tr('معاينة الموقع الشخصي حسب اللغة','Personal website preview by language'));
   const tools=doc.querySelector('.tools-strip');if(tools)tools.setAttribute('aria-label',tr('الأدوات','Tools'));
  };
  const origMinhati=doc.querySelector('a[aria-label*="Open Minhati"]');
  if(origMinhati)origMinhati.dataset.lbl=origMinhati.getAttribute('aria-label');
  const apply2=()=>{
   apply();
   if(origMinhati&&origMinhati.dataset.lbl){const m=origMinhati.dataset.lbl.split(' / ');origMinhati.setAttribute('aria-label',ar()?m[0]:m[1])}
  };
  apply2();
  new MutationObserver(apply2).observe(root,{attributes:true,attributeFilter:['lang','data-theme']});
 }

 /* ---------- Open the assistant from a link (?assistant=1) ---------- */
 if(new URLSearchParams(location.search).get('assistant')==='1'){
  addEventListener('load',()=>setTimeout(()=>{try{window.BilalAssistant&&window.BilalAssistant.open()}catch(_){}},400));
 }
})();

/* Hero portrait: pointer tilt + glare, and rotating tagline chip */
(function(){
  try{
    var art=document.querySelector('.hero-art'),fr=document.querySelector('.portrait-frame'),chip=document.querySelector('.hero .floating-chip');
    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!art||!fr||reduce)return;
    var g=document.createElement('span');g.className='glare';g.setAttribute('aria-hidden','true');fr.appendChild(g);
    var raf=0;
    function move(e){
      if(raf)return;
      raf=requestAnimationFrame(function(){
        raf=0;var r=fr.getBoundingClientRect();
        var x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
        x=Math.max(0,Math.min(1,x));y=Math.max(0,Math.min(1,y));
        fr.style.setProperty('--ry',((x-.5)*12).toFixed(2)+'deg');
        fr.style.setProperty('--rx',((.5-y)*10).toFixed(2)+'deg');
        fr.style.setProperty('--gx',(x*100)+'%');fr.style.setProperty('--gy',(y*100)+'%');
        fr.classList.add('tilting');
      });
    }
    function reset(){fr.style.setProperty('--rx','0deg');fr.style.setProperty('--ry','0deg');fr.classList.remove('tilting')}
    art.addEventListener('pointermove',move);art.addEventListener('pointerleave',reset);art.addEventListener('pointerup',function(e){if(e.pointerType!=='mouse')reset()});
    if(chip){
      var L={ar:['ذكاء اصطناعي ✦ برمجيات ✦ أفكار','غزة، فلسطين ✦ طالب طموح','أطمح لهندسة البرمجيات ✦ أتعلّم كل يوم'],
             en:['AI ✦ SOFTWARE ✦ IDEAS','GAZA, PALESTINE ✦ ASPIRING STUDENT','AIMING FOR SOFTWARE ENGINEERING ✦ LEARNING DAILY']};
      var i=0;
      setInterval(function(){
        if(document.hidden)return;
        var l=document.documentElement.lang==='en'?'en':'ar';
        i=(i+1)%L[l].length;chip.classList.add('swap');
        setTimeout(function(){chip.textContent=L[l][i];chip.classList.remove('swap')},260);
      },4200);
    }
  }catch(e){}
})();

/* Shareable profile card: draws a PNG (with QR) in the browser; saves it or shares it */
(function(){
  var btn=document.getElementById('quickCardImg');if(!btn)return;
  var URL_='bilal-a-hijazi.github.io/bilal-portfolio';
  function load(src){return new Promise(function(res,rej){var i=new Image();i.onload=function(){res(i)};i.onerror=rej;i.src=src})}
  function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
  function wrap(c,t,x,y,mw,lh){var w=t.split(' '),l='',yy=y;for(var i=0;i<w.length;i++){var tt=l?l+' '+w[i]:w[i];if(c.measureText(tt).width>mw&&l){c.fillText(l,x,yy);l=w[i];yy+=lh}else l=tt}c.fillText(l,x,yy);return yy}
  async function draw(){
    var en=document.documentElement.lang==='en',F=en?'Inter, "IBM Plex Sans Arabic", sans-serif':'"IBM Plex Sans Arabic", Inter, sans-serif';
    try{await document.fonts.load('700 40px "IBM Plex Sans Arabic"');await document.fonts.load('700 40px Inter')}catch(e){}
    var imgs=await Promise.all([load('assets/images/portrait-cut-800.webp'),load('assets/images/qr-site.png')]);
    var W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var c=cv.getContext('2d');
    c.direction=en?'ltr':'rtl';c.textAlign='center';
    var g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#241a55');g.addColorStop(.55,'#120d2b');g.addColorStop(1,'#0b0915');c.fillStyle=g;c.fillRect(0,0,W,H);
    var r1=c.createRadialGradient(900,120,0,900,120,520);r1.addColorStop(0,'rgba(124,92,255,.45)');r1.addColorStop(1,'transparent');c.fillStyle=r1;c.fillRect(0,0,W,H);
    var r2=c.createRadialGradient(140,1000,0,140,1000,520);r2.addColorStop(0,'rgba(45,212,191,.28)');r2.addColorStop(1,'transparent');c.fillStyle=r2;c.fillRect(0,0,W,H);
    c.fillStyle='#f5c66d';c.font='700 30px '+F;c.fillText(en?'PERSONAL PORTFOLIO · 2026':'ملف أعمال شخصي · 2026',W/2,80);
    // stage
    var sx=250,sy=190,sw=580,sh=520;
    c.save();rr(c,sx,sy,sw,sh,44);var sg=c.createLinearGradient(sx,sy,sx+sw,sy+sh);sg.addColorStop(0,'#5b3fd1');sg.addColorStop(1,'#14786f');c.fillStyle=sg;c.fill();c.restore();
    var gl=c.createRadialGradient(W/2,sy+200,0,W/2,sy+200,300);gl.addColorStop(0,'rgba(255,214,140,.5)');gl.addColorStop(1,'transparent');c.save();rr(c,sx,sy,sw,sh,44);c.clip();c.fillStyle=gl;c.fillRect(sx,sy,sw,sh);c.restore();
    c.save();c.beginPath();c.moveTo(sx,sy-140);c.lineTo(sx+sw,sy-140);c.lineTo(sx+sw,sy+sh-44);c.arcTo(sx+sw,sy+sh,sx+sw-44,sy+sh,44);c.lineTo(sx+44,sy+sh);c.arcTo(sx,sy+sh,sx,sy+sh-44,44);c.closePath();c.clip();
    var ph=sh*1.2,pw=ph;c.drawImage(imgs[0],W/2-pw/2,sy+sh-ph+4,pw,ph);c.restore();
    // name
    var ng=c.createLinearGradient(240,0,840,0);ng.addColorStop(0,'#f9d98f');ng.addColorStop(1,'#d9a24a');c.fillStyle=ng;c.font='800 74px '+F;c.fillText(en?'Bilal Ayman Hijazi':'بلال أيمن حجازي',W/2,812);
    c.fillStyle='#ffffff';c.font='700 34px '+F;c.fillText(en?'Gaza, Palestine':'غزة، فلسطين',W/2,866);
    c.fillStyle='#cfc6ea';c.font='600 33px '+F;wrap(c,en?'Aspiring to study a Bachelor\u2019s in Software Engineering':'أطمح لدراسة بكالوريوس هندسة البرمجيات',W/2,916,880,44);
    // facts
    var facts=en?['Tawjihi · Scientific stream · Class of 2024','Built Minhati AI (prototype) and Kingdom of Stories','PSD program completed · Dec 2026']:['الثانوية العامة · الفرع العلمي · دفعة 2024','بنيتُ منحتي AI (نموذج أولي) ومملكة الحكايات','برنامج PSD مكتمل · ديسمبر 2026'];
    c.font='600 30px '+F;
    for(var i=0;i<3;i++){var y=990+i*72;rr(c,130,y-42,820,58,29);c.fillStyle='rgba(255,255,255,.08)';c.fill();c.fillStyle='#ffffff';c.fillText(facts[i],W/2,y);}
    // footer with QR
    rr(c,130,1185,820,150,30);c.fillStyle='#ffffff';c.fill();
    c.drawImage(imgs[1],150,1195,130,130);
    c.fillStyle='#120d2b';c.direction='ltr';c.textAlign='center';c.font='700 30px Inter, sans-serif';c.fillText(URL_,615,1268);c.fillStyle='#5b5170';c.font='600 24px '+F;c.direction=en?'ltr':'rtl';c.fillText(en?'Scan to visit the website':'امسح الرمز لزيارة الموقع',615,1310);
    return cv;
  }
  var busy=false;
  btn.addEventListener('click',async function(){
    if(busy)return;busy=true;var old=btn.textContent;
    try{
      var cv=await draw();
      var blob=await new Promise(function(r){cv.toBlob(r,'image/png')});
      var file=new File([blob],'Bilal-Hijazi-profile-card.png',{type:'image/png'});
      if(navigator.canShare&&navigator.canShare({files:[file]})&&/Android|iPhone|iPad/i.test(navigator.userAgent)){
        try{await navigator.share({files:[file],title:'Bilal Hijazi',text:'https://'+URL_+'/'});busy=false;return}catch(e){if(e&&e.name==='AbortError'){busy=false;return}}
      }
      var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Bilal-Hijazi-profile-card.png';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
      btn.textContent=document.documentElement.lang==='en'?'Saved ✓':'تم الحفظ ✓';setTimeout(function(){btn.textContent=btn.getAttribute('data-'+(document.documentElement.lang==='en'?'en':'ar'))||old},2200);
    }catch(e){btn.textContent=document.documentElement.lang==='en'?'Could not create the image':'تعذّر إنشاء الصورة';setTimeout(function(){btn.textContent=btn.getAttribute('data-'+(document.documentElement.lang==='en'?'en':'ar'))||old},2500)}
    busy=false;
  });
})();
