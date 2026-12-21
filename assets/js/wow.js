/* Command palette (Ctrl/Cmd+K) and the hero "ask me" bar. No dependencies. */
(()=>{
 const doc=document,root=doc.documentElement;
 const ar=()=>root.lang!=='en';
 const tr=(a,e)=>ar()?a:e;
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const toast=m=>window.Portfolio&&window.Portfolio.showToast&&window.Portfolio.showToast(m);
 const norm=s=>String(s).toLowerCase().replace(/[\u064B-\u065F\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
 const askAssistant=q=>{
  if(window.BilalAssistant)window.BilalAssistant.ask(q);
  else{doc.getElementById('bilal-ai-launcher')?.click()}
 };
 const goTo=id=>()=>{const el=doc.getElementById(id);if(el)el.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})};

 /* ---------- Command palette ---------- */
 const EMAIL='bilal.ayman.hijazi@gmail.com';
 const ITEMS=[
  {g:['التنقل','Navigate'],ar:'الصفحة الرئيسية',en:'Home',kw:'home top',run:goTo('home')},
  {g:['التنقل','Navigate'],ar:'من أنا',en:'About',kw:'about me bio',run:goTo('about')},
  {g:['التنقل','Navigate'],ar:'التعليم والرحلة',en:'Education & journey',kw:'education journey timeline study',run:goTo('education')},
  {g:['التنقل','Navigate'],ar:'المشاريع',en:'Projects',kw:'projects work minhati kingdom',run:goTo('projects')},
  {g:['التنقل','Navigate'],ar:'المهارات',en:'Skills',kw:'skills tools ai',run:goTo('skills')},
  {g:['التنقل','Navigate'],ar:'الشهادات',en:'Certificates',kw:'certificates training ieee',run:goTo('certificates')},
  {g:['التنقل','Navigate'],ar:'القيادة والمبادرات',en:'Leadership',kw:'leadership volunteer community',run:goTo('leadership')},
  {g:['التنقل','Navigate'],ar:'السيرة الذاتية',en:'Resume',kw:'cv resume',run:goTo('cv')},
  {g:['التنقل','Navigate'],ar:'تواصل',en:'Contact',kw:'contact email',run:goTo('contact')},
  {g:['إجراءات','Actions'],ar:'اسأل المساعد الذكي',en:'Ask the AI assistant',kw:'ai assistant chat ask',run:()=>doc.getElementById('bilal-ai-launcher')?.click()},
  {g:['إجراءات','Actions'],ar:'تحميل السيرة الذاتية (PDF)',en:'Download resume (PDF)',kw:'cv download pdf',run:()=>{const a=doc.querySelector('.header-cv');if(a)a.click()}},
  {g:['إجراءات','Actions'],ar:'نسخ البريد الإلكتروني',en:'Copy email address',kw:'email copy mail',run:async()=>{try{await navigator.clipboard.writeText(EMAIL);toast(tr('تم نسخ البريد','Email copied'))}catch(_){toast(EMAIL)}}},
  {g:['إجراءات','Actions'],ar:'فتح LinkedIn',en:'Open LinkedIn',kw:'linkedin',run:()=>window.open('https://www.linkedin.com/in/bilal-a-hijazi','_blank','noopener')},
  {g:['إجراءات','Actions'],ar:'فتح GitHub',en:'Open GitHub',kw:'github code',run:()=>window.open('https://github.com/bilal-a-hijazi','_blank','noopener')},
  {g:['المظهر','Preferences'],ar:'تبديل اللغة (عربي / English)',en:'Switch language (عربي / English)',kw:'language arabic english lang',run:()=>doc.getElementById('langBtn')?.click()},
  {g:['المظهر','Preferences'],ar:'تبديل الوضع الفاتح / الداكن',en:'Toggle light / dark theme',kw:'theme dark light mode',run:()=>doc.getElementById('themeBtn')?.click()}
 ];
 const box=doc.createElement('div');box.id='cmdk';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
 box.innerHTML='<div class="cmdk-panel"><div class="cmdk-top"><svg aria-hidden="true" class="ico"><use href="#i-search"/></svg><input id="cmdk-input" type="text" role="combobox" aria-expanded="true" aria-controls="cmdk-list" aria-autocomplete="list" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></div><ul id="cmdk-list" role="listbox"></ul><div class="cmdk-foot"><span></span></div></div>';
 doc.body.appendChild(box);
 const inp=box.querySelector('#cmdk-input'),list=box.querySelector('#cmdk-list'),foot=box.querySelector('.cmdk-foot span');
 let shown=[],active=0,lastFocus=null;
 const label=it=>ar()?it.ar:it.en;
 function render(){
  const q=norm(inp.value.trim());
  shown=ITEMS.filter(it=>!q||q.split(/\s+/).every(w=>norm(it.ar+' '+it.en+' '+it.kw).includes(w)));
  if(inp.value.trim().length>2)shown=shown.concat([{g:['المساعد','Assistant'],ar:'اسأل المساعد: «'+inp.value.trim()+'»',en:'Ask the assistant: “'+inp.value.trim()+'”',ask:inp.value.trim()}]);
  active=Math.min(active,Math.max(0,shown.length-1));
  list.replaceChildren();
  let lastG='';
  shown.forEach((it,i)=>{
   const g=tr(it.g[0],it.g[1]);
   if(g!==lastG){const h=doc.createElement('li');h.className='cmdk-group';h.setAttribute('role','presentation');h.textContent=g;list.append(h);lastG=g}
   const li=doc.createElement('li');li.id='cmdk-o'+i;li.setAttribute('role','option');li.className='cmdk-item'+(i===active?' on':'');li.setAttribute('aria-selected',i===active);
   li.textContent=label(it);li.addEventListener('click',()=>run(i));li.addEventListener('pointermove',()=>{if(active!==i){active=i;mark()}});
   list.append(li);
  });
  if(!shown.length){const e=doc.createElement('li');e.className='cmdk-empty';e.textContent=tr('لا نتائج. جرّب كلمة أخرى.','No results. Try another word.');list.append(e)}
  inp.setAttribute('aria-activedescendant',shown.length?'cmdk-o'+active:'');
 }
 function mark(){
  list.querySelectorAll('.cmdk-item').forEach((li,i)=>{li.classList.toggle('on',i===active);li.setAttribute('aria-selected',i===active)});
  inp.setAttribute('aria-activedescendant','cmdk-o'+active);
  list.querySelector('.cmdk-item.on')?.scrollIntoView({block:'nearest'});
 }
 function open(){
  if(!box.hidden)return;lastFocus=doc.activeElement;
  inp.placeholder=tr('ابحث أو اسأل المساعد…','Search or ask the assistant…');
  foot.textContent=tr('↑↓ للتنقل · Enter للتنفيذ · Esc للإغلاق','↑↓ navigate · Enter run · Esc close');
  inp.value='';active=0;render();box.hidden=false;doc.body.classList.add('cmdk-open');inp.focus();
 }
 function close(){if(box.hidden)return;box.hidden=true;doc.body.classList.remove('cmdk-open');lastFocus&&lastFocus.focus&&lastFocus.focus()}
 function run(i){
  const it=shown[i];if(!it)return;close();
  setTimeout(()=>{it.ask?askAssistant(it.ask):it.run()},60);
 }
 inp.addEventListener('input',()=>{active=0;render()});
 box.addEventListener('mousedown',e=>{if(e.target===box)close()});
 doc.addEventListener('keydown',e=>{
  const typing=/^(INPUT|TEXTAREA|SELECT)$/.test((doc.activeElement||{}).tagName)||(doc.activeElement&&doc.activeElement.isContentEditable);
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();box.hidden?open():close();return}
  if(e.key==='/'&&!typing&&box.hidden&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();open();return}
  if(box.hidden)return;
  if(e.key==='Escape'){e.preventDefault();close()}
  else if(e.key==='ArrowDown'){e.preventDefault();if(shown.length){active=(active+1)%shown.length;mark()}}
  else if(e.key==='ArrowUp'){e.preventDefault();if(shown.length){active=(active-1+shown.length)%shown.length;mark()}}
  else if(e.key==='Enter'){e.preventDefault();run(active)}
  else if(e.key==='Tab'){e.preventDefault()}
 });
 const tools=doc.querySelector('.nav-tools'),themeBtn=doc.getElementById('themeBtn');
 const btn=doc.createElement('button');btn.type='button';btn.id='cmdkBtn';btn.className='icon-btn';
 btn.innerHTML='<svg aria-hidden="true" class="ico"><use href="#i-search"/></svg>';
 const setBtn=()=>{const t=tr('بحث وأوامر (Ctrl K)','Search & commands (Ctrl K)');btn.setAttribute('aria-label',t);btn.title=t;box.setAttribute('aria-label',tr('قائمة الأوامر','Command menu'))};
 setBtn();btn.addEventListener('click',open);
 if(tools)tools.insertBefore(btn,themeBtn||tools.firstChild);
 new MutationObserver(()=>{setBtn();if(!box.hidden){inp.placeholder=tr('ابحث أو اسأل المساعد…','Search or ask the assistant…');render()}}).observe(root,{attributes:true,attributeFilter:['lang']});

 /* ---------- Hero "ask me" bar ---------- */
 const form=doc.getElementById('heroAsk'),hin=doc.getElementById('heroAskInput');
 if(form&&hin){
  const EX=[
   ['ما أبرز مشاريع بلال؟','What are Bilal’s main projects?'],
   ['كيف بنى هذا الموقع؟','How did he build this website?'],
   ['ما الذي يميّز بلال؟','What makes Bilal stand out?'],
   ['كيف أتواصل مع بلال؟','How can I contact Bilal?']
  ];
  let ei=0,ci=0,timer=null,dir=1;
  const cur=()=>tr(EX[ei][0],EX[ei][1]);
  const idle=()=>doc.activeElement===hin||hin.value||doc.hidden;
  if(reduce){const set=()=>{hin.placeholder=cur()};set();new MutationObserver(set).observe(root,{attributes:true,attributeFilter:['lang']})}
  else{
   const step=()=>{
    if(idle()){timer=setTimeout(step,600);return}
    const t=cur();
    if(dir>0){ci++;hin.placeholder=t.slice(0,ci)+'▏';if(ci>=t.length){dir=-1;timer=setTimeout(step,1800);return}timer=setTimeout(step,55)}
    else{ci-=2;if(ci<=0){ci=0;dir=1;ei=(ei+1)%EX.length;hin.placeholder='▏';timer=setTimeout(step,350);return}hin.placeholder=t.slice(0,ci)+'▏';timer=setTimeout(step,22)}
   };
   step();
   new MutationObserver(()=>{ci=0;dir=1}).observe(root,{attributes:true,attributeFilter:['lang']});
   hin.addEventListener('blur',()=>{if(!hin.value){ci=0;dir=1}});
  }
  const lab=()=>{hin.setAttribute('aria-label',tr('اسأل المساعد الذكي عن بلال','Ask the AI assistant about Bilal'));form.querySelector('button').setAttribute('aria-label',tr('إرسال السؤال','Send question'))};
  lab();new MutationObserver(lab).observe(root,{attributes:true,attributeFilter:['lang']});
  form.addEventListener('submit',e=>{e.preventDefault();const q=hin.value.trim();if(!q)return;hin.value='';askAssistant(q)});
 }
})();
