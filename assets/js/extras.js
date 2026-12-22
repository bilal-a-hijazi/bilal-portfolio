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

 /* ---------- Contact form ---------- */
 const cf=doc.getElementById('contactForm');
 if(cf){
  const TO='bilal.ayman.hijazi@gmail.com',KEYT='bilal_cf_last',GAP=60000;
  const st=doc.getElementById('cformStatus'),btn=cf.querySelector('.cform-send'),cnt=cf.querySelector('.cform-count');
  const ph=()=>{
   cf.querySelector('[name=name]').placeholder=tr('اسمك','Your name');
   cf.querySelector('[name=email]').placeholder='name@example.com';
   cf.querySelector('[name=message]').placeholder=tr('كيف أستطيع مساعدتك؟','How can I help?');
  };
  ph();new MutationObserver(ph).observe(root,{attributes:true,attributeFilter:['lang']});
  const msg=cf.querySelector('[name=message]');
  const upd=()=>{cnt.textContent=msg.value.length+' / 2000'};msg.addEventListener('input',upd);upd();
  const say=(t,cls)=>{st.className='cform-status'+(cls?' '+cls:'');st.textContent=t};
  const bad=(el,on)=>el.setAttribute('aria-invalid',on?'true':'false');
  cf.addEventListener('submit',async e=>{
   e.preventDefault();
   const f=new FormData(cf);
   if(f.get('website'))return; /* honeypot */
   const name=String(f.get('name')||'').trim(),email=String(f.get('email')||'').trim(),message=String(f.get('message')||'').trim();
   const okN=name.length>=2,okE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email),okM=message.length>=10;
   bad(cf.name,!okN);bad(cf.email,!okE);bad(cf.message,!okM);
   if(!okN||!okE||!okM){say(tr('يرجى تعبئة الاسم وبريد صحيح ورسالة لا تقل عن 10 أحرف.','Please enter your name, a valid email and a message of at least 10 characters.'),'err');(!okN?cf.name:!okE?cf.email:cf.message).focus();return}
   let last=0;try{last=+localStorage.getItem(KEYT)||0}catch(_){}
   if(Date.now()-last<GAP){say(tr('أرسلت رسالة قبل قليل، انتظر دقيقة ثم حاول مجدداً.','You just sent a message. Please wait a minute and try again.'),'err');return}
   btn.disabled=true;say(tr('جارٍ الإرسال…','Sending…'));
   try{
    const r=await fetch('https://formsubmit.co/ajax/'+TO,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
     body:JSON.stringify({name,email,message,_subject:'رسالة جديدة من موقعك الشخصي — '+name,_template:'table',_captcha:'false'})});
    const j=await r.json().catch(()=>({}));
    if(!r.ok||String(j.success)==='false')throw new Error('send');
    try{localStorage.setItem(KEYT,String(Date.now()))}catch(_){}
    cf.reset();upd();say(tr('وصلتني رسالتك، شكراً لك! سأردّ عليك قريباً.','Message sent, thank you! I’ll reply soon.'),'ok');
   }catch(_){
    st.className='cform-status err';st.textContent='';
    const a=doc.createElement('a');a.href='mailto:'+TO+'?subject='+encodeURIComponent(tr('رسالة من الموقع','Message from your website'))+'&body='+encodeURIComponent(message+'\n\n— '+name);a.textContent=tr('أرسلها عبر بريدك مباشرة','send it from your email app');
    st.append(tr('تعذر الإرسال الآن. يمكنك أن ','Could not send right now. You can '),a,'.');
   }finally{btn.disabled=false}
  });
 }
})();
