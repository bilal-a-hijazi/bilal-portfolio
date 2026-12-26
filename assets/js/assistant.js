(()=>{
 const ENDPOINT='https://bilal-ai-assistant.bilalhijaze2.workers.dev/chat';
 const showToast=msg=>window.Portfolio?window.Portfolio.showToast(msg):alert(msg);
 const launcher=document.getElementById('bilal-ai-launcher'),
 panel=document.getElementById('bilal-ai-panel'),
 close=document.getElementById('bilal-ai-close'),
 newChat=document.getElementById('bilal-ai-new'),
 form=document.getElementById('bilal-ai-form'),
 input=document.getElementById('bilal-ai-input'),
 messages=document.getElementById('bilal-ai-messages'),
 send=document.getElementById('bilal-ai-send');
 if(!launcher||!panel||!form||!messages||!send||!input)return;

 let history=[],busy=false;
 const MAX_HISTORY_MESSAGES=100;
  const REQUEST_TIMEOUT_MS=45000;
 const isAr=()=>document.documentElement.lang!=='en';
 const tr=(ar,en)=>isAr()?ar:en;
 const getDeviceId=()=>{try{let v=localStorage.getItem('bilal_ai_did');if(!v){v=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2)+Date.now());localStorage.setItem('bilal_ai_did',v)}return v}catch(_){return ''}};
 const LINK_RE=/(https?:\/\/[^\s<>"']+|[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+|(?:www\.)?(?:linkedin\.com|github\.com|[a-z0-9-]+\.github\.io)\/[^\s<>"']*)/gi;
 const linkStyle=document.createElement('style');
 linkStyle.textContent='.bilal-ai-link{display:inline-block;max-width:100%;direction:ltr;unicode-bidi:isolate;word-break:break-all;color:#1d4ed8!important;text-decoration:underline;font-weight:600}:root[data-theme="dark"] .bilal-ai-link{color:#93c5fd!important}';
 document.head.appendChild(linkStyle);

 const EMP_RE=/\*\*([^*\n]+)\*\*|(\d{1,3}(?:[.,]\d+)?\s?%|\d{1,3}\s?\/\s?100|\b(?:19|20)\d{2}\b|\d+\s?(?:ساعة|ساعات|ساعه|hours?)|منحتي\s?AI|Minhati AI|مملكة الحكايات|Kingdom of Stories|IEEE|Paper Airplanes|هندسة البرمجيات|Software Engineering|الذكاء الاصطناعي|Artificial Intelligence|الثانوية العامة|High School|Türkiye Burslari|Cloudflare Workers|GitHub Pages|Gemini|ChatGPT|Claude|CapCut|Google Flow|Minus AI)/gi;
 function rich(el,chunk){
  let last=0;
  for(const m of chunk.matchAll(EMP_RE)){
   if(m.index>last)el.append(chunk.slice(last,m.index).replace(/\*\*/g,''));
   const st=document.createElement('strong');st.className='bilal-ai-em';st.textContent=m[1]||m[2];el.append(st);
   last=m.index+m[0].length;
  }
  if(last<chunk.length)el.append(chunk.slice(last).replace(/\*\*/g,''));
 }
 /* typewriter: reveal text nodes progressively, like a person typing */
 function typeIn(body){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const w=document.createTreeWalker(body,NodeFilter.SHOW_TEXT),nodes=[];let n;
  while((n=w.nextNode()))nodes.push([n,n.nodeValue]);
  const total=nodes.reduce((a,x)=>a+x[1].length,0);
  if(total<2)return;
  nodes.forEach(x=>{x[0].nodeValue=''});
  body.classList.add('is-typing');body.dataset.typing='1';
  const dur=Math.min(5500,Math.max(900,total*24)),t0=performance.now();let raf=0;
  const paint=c=>{let left=c;for(const [node,full] of nodes){const k=Math.max(0,Math.min(left,full.length));node.nodeValue=full.slice(0,k);left-=k}};
  const finish=()=>{cancelAnimationFrame(raf);paint(total);body.classList.remove('is-typing');delete body.dataset.typing;body.removeEventListener('click',finish);messages.scrollTop=messages.scrollHeight};
  const step=t=>{const c=Math.min(total,Math.round((t-t0)/dur*total));paint(c);messages.scrollTop=messages.scrollHeight;if(c<total)raf=requestAnimationFrame(step);else finish()};
  body.addEventListener('click',finish);
  raf=requestAnimationFrame(step);
 }
 function renderText(el,value){
  el.replaceChildren();
  const text=String(value);let last=0;
  for(const m of text.matchAll(LINK_RE)){
   const raw=m[0].replace(/[.,،؛:!؟)»"'\]]+$/,'');
   if(m.index>last)rich(el,text.slice(last,m.index));
   const isMail=/^[^\s@\/]+@[^\s@\/]+$/.test(raw);
   const a=document.createElement('a');
   a.href=isMail?'mailto:'+raw:(/^https?:/i.test(raw)?raw:'https://'+raw);
   a.textContent=raw;a.className='bilal-ai-link';
   if(!isMail){a.target='_blank';a.rel='noopener noreferrer';}
   el.append(a);last=m.index+raw.length;
  }
  if(last<text.length)rich(el,text.slice(last));
 }
 const open=()=>{renderQuota();panel.classList.add('open');launcher.setAttribute('aria-expanded','true');input.focus()};
 const shut=()=>{if(typeof stopSpeaking==='function')stopSpeaking();panel.classList.remove('open');launcher.setAttribute('aria-expanded','false')};
 launcher.addEventListener('click',()=>panel.classList.contains('open')?shut():open());
 window.BilalAssistant={open:()=>{if(!panel.classList.contains('open'))open()},ask:q=>{if(!panel.classList.contains('open'))open();if(busy)return;input.value=String(q||'').slice(0,1000);form.requestSubmit()}};
 close?.addEventListener('click',shut);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
 const QUOTA_MAX=5,QUOTA_KEY='bilal_ai_quota';
 const utcDay=()=>new Date().toISOString().slice(0,10);
 const readQuota=()=>{try{const q=JSON.parse(localStorage.getItem(QUOTA_KEY)||'null');if(q&&q.d===utcDay()&&Number.isFinite(q.r))return Math.max(0,Math.min(QUOTA_MAX,q.r))}catch(_){}return QUOTA_MAX};
 const writeQuota=r=>{try{localStorage.setItem(QUOTA_KEY,JSON.stringify({d:utcDay(),r}))}catch(_){}};
 input.maxLength=1000;
 const quotaEl=document.createElement('div');quotaEl.id='bilal-ai-quota';quotaEl.setAttribute('aria-live','polite');
 const quotaDots=document.createElement('span');quotaDots.className='q-dots';quotaDots.setAttribute('aria-hidden','true');
 for(let i=0;i<QUOTA_MAX;i++)quotaDots.append(document.createElement('i'));
 const quotaText=document.createElement('span');quotaText.className='q-text';
 quotaEl.append(quotaDots,quotaText);form.parentNode.insertBefore(quotaEl,form);
 function renderQuota(){
  const r=readQuota(),out=r<=0;
  [...quotaDots.children].forEach((d,i)=>d.classList.toggle('on',i<r));
  quotaEl.classList.toggle('low',r<=1);
  quotaText.textContent=out
   ?tr('انتهت أسئلتك لليوم. عُد غداً أو راسل بلال مباشرة.','You have used all your questions for today. Come back tomorrow or email Bilal directly.')
   :tr('الأسئلة المتبقية اليوم: '+r+' من '+QUOTA_MAX,'Questions left today: '+r+' of '+QUOTA_MAX);
  input.disabled=out;send.disabled=out||busy;
  if(out){if(!input.dataset.qPrev)input.dataset.qPrev=input.placeholder;input.placeholder=tr('انتهت أسئلة اليوم','No questions left today');}
  else if(input.dataset.qPrev){input.placeholder=input.dataset.qPrev;delete input.dataset.qPrev;}
 }
 renderQuota();
 const sugBox=document.getElementById('bilal-ai-suggestions');
 const SUG_POOL=[
  ['ما تخصص بلال المستهدف؟','What is Bilal’s target field?',['تخصص','هندسة','major','field','software','engineering']],
  ['ما أبرز مشاريعه؟','What are his main projects?',['مشروع','مشاريع','project','built']],
  ['كيف أتواصل مع بلال؟','How can I contact Bilal?',['تواصل','بريد','contact','email','linkedin']],
  ['ما الذي يميّز بلال؟','What makes Bilal stand out?',['يميز','قوة','stand','strength']],
  ['ما التدريبات والشهادات التي حصل عليها؟','What training and certificates has he earned?',['شهادة','شهادات','تدريب','دورة','certificate','training','course','ieee','linkedin','psd']],
  ['لماذا يريد دراسة هندسة البرمجيات؟','Why does he want to study software engineering?',['لماذا','دافع','هدف','why','goal','motivation']],
  ['اكتب لي نبذة قصيرة عن بلال بالإنجليزية','Write me a short introduction to Bilal',['نبذة','تعريف','intro','about','who']],
  ['ماذا تعلّم من مشروع «منحتي AI»؟','What did he learn from the “Minhati AI” project?',['منحتي','minhati','منح','scholarship']],
  ['ما قصة مشروع «مملكة الحكايات»؟','What is the “Kingdom of Stories” project?',['مملكة','حكايات','kingdom','stories','فيديو','video','شخصيات']],
  ['ما الأدوات التي يستخدمها؟','Which tools does he use?',['أدوات','chatgpt','gemini','claude','cloudflare','tools','capcut']],
  ['ما معدله في الثانوية العامة؟','What was his high school average?',['ثانوية','معدل','school','average','تعليم','education','85']],
  ['ما أهدافه المستقبلية؟','What are his future goals?',['هدف','أهداف','مستقبل','منحة','goal','future','scholarship']],
  ['ما اللغات التي يتقنها؟','Which languages does he speak?',['لغة','لغات','انجليزي','إنجليزي','english','language','arabic']],
  ['ماذا يعمل على تعلّمه الآن؟','What is he learning right now?',['الآن','يتعلم','learning','now','تطوير']]
 ];
 const sugUsed=new Set();
 let sugCtx='';
 function renderSuggestions(){
  if(!sugBox)return;
  const ctx=sugCtx.toLowerCase();
  const score=i=>SUG_POOL[i][2].reduce((n,k)=>n+(ctx.includes(k.toLowerCase())?1:0),0);
  const left=SUG_POOL.map((q,i)=>i).filter(i=>!sugUsed.has(i)).map(i=>[i,ctx?score(i):0]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]).slice(0,3).map(x=>x[0]);
  sugBox.replaceChildren();
  sugBox.hidden=left.length===0||readQuota()<=0;
  left.forEach(i=>{
   const b=document.createElement('button');b.type='button';b.className='bilal-ai-suggestion';
   b.textContent=tr(SUG_POOL[i][0],SUG_POOL[i][1]);b.dataset.i=i;sugBox.append(b);
  });
 }
 sugBox?.addEventListener('click',e=>{
  const b=e.target.closest('.bilal-ai-suggestion');if(!b||busy)return;
  const i=Number(b.dataset.i);sugUsed.add(i);
  input.value=tr(SUG_POOL[i][0],SUG_POOL[i][1]);form.requestSubmit();
 });
 /* Save the chat as a text file */
 const saveBtn=document.getElementById('bilal-ai-save');
 const labelSave=()=>{if(saveBtn){const t=tr('حفظ المحادثة','Save chat');saveBtn.setAttribute('aria-label',t);saveBtn.title=t}};
 labelSave();
 new MutationObserver(labelSave).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 saveBtn?.addEventListener('click',()=>{
  const turns=history.filter(h=>h&&h.content);
  if(!turns.length){showToast(tr('لا توجد محادثة لحفظها بعد.','There is no conversation to save yet.'));return}
  const d=new Date(),pad=n=>String(n).padStart(2,'0'),stamp=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const lines=[tr('محادثة مع المساعد الذكي لبلال أيمن حجازي','Conversation with Bilal Ayman Hijazi’s AI assistant'),stamp,'https://bilal-a-hijazi.github.io/bilal-portfolio/','',''];
  turns.forEach(h=>{lines.push((h.role==='user'?tr('أنت: ','You: '):tr('المساعد: ','Assistant: '))+String(h.content).trim(),'')});
  lines.push(tr('ملاحظة: قد يخطئ الذكاء الاصطناعي، فتحقق من المعلومات المهمة.','Note: AI can make mistakes, so please verify important information.'));
  const blob=new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/plain;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='bilal-assistant-chat-'+stamp+'.txt';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  showToast(tr('تم حفظ المحادثة.','Chat saved.'));
 });
 const BIO={
  ar:'بلال أيمن حجازي، حاصل على الثانوية العامة (الفرع العلمي، دفعة 2024) من قطاع غزة، بمعدل 85.1% ودرجة 93/100 في تكنولوجيا المعلومات. طوّر بمساعدة أدوات الذكاء الاصطناعي منصة «منحتي AI» وموقعه الشخصي ثنائي اللغة، وأنتج فيديو «مملكة الحكايات». يتقدم لمنح دراسية لدراسة بكالوريوس هندسة البرمجيات.\nللتواصل: bilal.ayman.hijazi@gmail.com\nhttps://www.linkedin.com/in/bilal-a-hijazi',
  en:'Bilal Ayman Hijazi completed the Tawjihi (Scientific Stream, Class of 2024) from the Gaza Strip, with an overall average of 85.1% and 93/100 in Information Technology. With the help of AI tools he built the Minhati AI scholarship platform and his bilingual personal website, and produced the short video “Kingdom of Stories”. He is applying for scholarships to study a Bachelor’s in Software Engineering.\nContact: bilal.ayman.hijazi@gmail.com\nhttps://www.linkedin.com/in/bilal-a-hijazi'
 };
 const bioBtn=document.createElement('button');bioBtn.type='button';bioBtn.id='bilal-ai-bio';
 const renderBio=()=>{bioBtn.textContent=tr('📋 انسخ نبذة جاهزة عن بلال','📋 Copy a ready-made bio')};
 renderBio();sugBox?.after(bioBtn);
 bioBtn.addEventListener('click',async()=>{
  const value=isAr()?BIO.ar:BIO.en;
  try{
   if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(value);
   else{const a=document.createElement('textarea');a.value=value;a.setAttribute('readonly','');a.style.cssText='position:fixed;top:0;width:2px;height:2px;opacity:.01;font-size:16px';document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();if(!ok)throw new Error('copy-failed')}
   showToast(tr('تم نسخ النبذة','Bio copied'));
  }catch(_){showToast(tr('تعذر النسخ. حاول مجدداً.','Copy failed. Please try again.'))}
 });

 /* "See the evidence": links under an answer to the part of the site that backs it up */
 const EVID=[
  [/PSD|Paper Airplanes|المهارات المهنية|برنامج تطوير/i,'برنامج PSD','PSD program','#education'],
  [/LinkedIn|لينكد|العلامة الشخصية|أثر/i,'شهادة LinkedIn','LinkedIn certificate','#certificates'],
  [/IEEE|الحاسوب إلى عقلية|عقلية المهندس/i,'شهادة IEEE','IEEE certificate','#certificates'],
  [/منحتي|Minhati/i,'صفحة منحتي AI','Minhati AI page','projects/minhati-ai.html'],
  [/مملكة الحكايات|Kingdom of Stories|الفيديو القصصي/i,'صفحة مملكة الحكايات','Kingdom of Stories page','projects/kingdom-of-stories.html'],
  [/الموقع الشخصي|personal website|Cloudflare|هذا الموقع/i,'صفحة الموقع الشخصي','Personal website page','projects/personal-website.html'],
  [/الثانوية|التوجيهي|المعدل|85\.1|Tawjihi|high school|مدارس غزة|Gaza Schools/i,'قسم التعليم','Education section','#education'],
  [/مهارة|مهارات|skills|HTML|ChatGPT|Gemini/i,'قسم المهارات','Skills section','#skills'],
  [/مبادرة|الزملاء|40 طالب|initiative|classmates/i,'المبادرة الطلابية','Student initiative','#leadership'],
  [/السيرة الذاتية|\bCV\b|resume/i,'السيرة الذاتية','CV','#cv'],
  [/تواصل|البريد|contact|email|LinkedIn\.com/i,'التواصل','Contact','#contact']
 ];
 function attachEvidence(el,question,answer){
  el.querySelectorAll('.bilal-ai-evidence').forEach(x=>x.remove());
  const hay=question+' '+answer,seen=new Set(),hits=[];
  for(const [re,ar,en,href] of EVID){if(hits.length>=3)break;if(re.test(hay)&&!seen.has(href)){seen.add(href);hits.push([ar,en,href])}}
  if(!hits.length)return;
  const box=document.createElement('div');box.className='bilal-ai-evidence';
  const lab=document.createElement('span');lab.className='bilal-ai-evlabel';lab.textContent=tr('شوف الدليل:','See the evidence:');box.append(lab);
  hits.forEach(([ar,en,href])=>{
   const a=document.createElement('a');a.href=href;a.className='bilal-ai-evchip';a.textContent=tr(ar,en)+' ↗';
   a.addEventListener('click',()=>{setTimeout(()=>{if(launcher.getAttribute('aria-expanded')==='true'&&href.charAt(0)==='#')launcher.click()},0)});
   box.append(a)});
  const body=el.querySelector('.bilal-ai-msg-text');(body||el).after(box);
  messages.scrollTop=messages.scrollHeight;
 }
 const TR_LANGS=[['English','الإنجليزية','English'],['Turkish','التركية','Türkçe'],['Arabic','العربية','العربية']];
 const FB_URL='https://bilal-feedback.bilalhijaze2.workers.dev/rate';
 function attachRate(el,question,answer){
  const header=el.querySelector('.bilal-ai-msg-header');if(!header)return;
  header.querySelectorAll('.bilal-ai-rate').forEach(x=>x.remove());
  const wrap=document.createElement('span');wrap.className='bilal-ai-rate';wrap.setAttribute('role','group');
  wrap.setAttribute('aria-label',tr('تقييم الإجابة','Rate this answer'));
  const mk=(v,emoji,ar,en)=>{
   const b=document.createElement('button');b.type='button';b.className='bilal-ai-rbtn';b.dataset.v=v;b.textContent=emoji;
   b.title=tr(ar,en);b.setAttribute('aria-label',tr(ar,en));return b};
  const up=mk('up','👍','إجابة مفيدة','Helpful answer'),down=mk('down','👎','إجابة غير مفيدة','Not helpful');
  wrap.append(up,down);
  wrap.addEventListener('click',e=>{
   const b=e.target.closest('.bilal-ai-rbtn');if(!b||wrap.dataset.done)return;
   wrap.dataset.done='1';b.classList.add('on');wrap.querySelectorAll('.bilal-ai-rbtn').forEach(x=>{x.disabled=true});
   showToast(tr('شكراً لتقييمك!','Thanks for your feedback!'));
   try{fetch(FB_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({rating:b.dataset.v,q:question.slice(0,200),a:answer.slice(0,240),lang:isAr()?'ar':'en'}),keepalive:true}).catch(()=>{})}catch(_){}
  });
  header.insertBefore(wrap,header.lastElementChild);
 }
 function attachTranslate(el){
  messages.querySelectorAll('.bilal-ai-trans').forEach(x=>x.remove());
  const header=el.querySelector('.bilal-ai-msg-header');if(!header)return;
  const sel=document.createElement('select');sel.className='bilal-ai-trans';
  sel.setAttribute('aria-label',tr('ترجمة الإجابة','Translate the answer'));
  const first=document.createElement('option');first.value='';first.textContent=tr('🌐 ترجمة','🌐 Translate');sel.append(first);
  TR_LANGS.forEach(([v,ar,nat])=>{const o=document.createElement('option');o.value=v;o.textContent=isAr()?ar:nat;sel.append(o)});
  sel.addEventListener('change',()=>{
   const i=sel.selectedIndex-1;sel.selectedIndex=0;if(i<0||busy)return;
   const [v,ar]=TR_LANGS[i];
   ask(isAr()?'ترجم إجابتك الأخيرة إلى '+ar+'.':'Translate your last answer into '+v+'. Output only the translation.');
  });
  header.insertBefore(sel,header.lastElementChild);
 }

 /* ---------- Voice: speech-to-text input and read-aloud ---------- */
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 const canSpeak='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
 let rec=null,listening=false,speakingEl=null;
 const MIC_SVG='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';
 if(SR){
  const mic=document.createElement('button');mic.type='button';mic.id='bilal-ai-mic';mic.innerHTML=MIC_SVG;
  const micLabel=()=>{const t=tr('تكلّم بدل الكتابة','Speak instead of typing');mic.setAttribute('aria-label',t);mic.title=t};
  micLabel();send.before(mic);
  mic.addEventListener('click',()=>{
   if(listening){try{rec&&rec.stop()}catch(_){}return}
   if(busy||readQuota()<=0)return;
   try{window.speechSynthesis&&speechSynthesis.cancel()}catch(_){}
   rec=new SR();rec.lang=isAr()?'ar-SA':'en-US';rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=1;
   let gotFinal=false;
   rec.onstart=()=>{listening=true;mic.classList.add('on');input.placeholder=tr('أسمعك… تكلّم الآن','Listening… speak now')};
   rec.onresult=e=>{let t='';for(const r of e.results){t+=r[0].transcript;if(r.isFinal)gotFinal=true}input.value=t.slice(0,1000)};
   rec.onerror=e=>{
    if(e.error==='not-allowed'||e.error==='service-not-allowed')showToast(tr('اسمح باستخدام المايك من إعدادات المتصفح.','Allow microphone access in your browser settings.'));
    else if(e.error==='no-speech')showToast(tr('ما سمعت شيئاً، حاول مجدداً.','Did not hear anything, please try again.'));
    else if(e.error==='network')showToast(tr('تعذر التعرف على الصوت الآن.','Speech recognition is unavailable right now.'));
   };
   rec.onend=()=>{listening=false;mic.classList.remove('on');input.placeholder=tr('اكتب سؤالك هنا...','Type your question here...');renderQuota();if(gotFinal&&input.value.trim()&&!busy)form.requestSubmit()};
   try{rec.start()}catch(_){listening=false}
  });
  new MutationObserver(micLabel).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 }
 function speechLang(text){
  if(/[\u0600-\u06FF]/.test(text))return 'ar';
  if(/[ğĞşŞıİ]/.test(text))return 'tr';
  return isAr()?'en':'en';
 }
 function stopSpeaking(){try{window.speechSynthesis&&speechSynthesis.cancel()}catch(_){}if(speakingEl){speakingEl.classList.remove('on');speakingEl=null}}
 function makeSpeak(body){
  if(!canSpeak){makeSpeak.last=null;return false}
  const b=document.createElement('button');b.type='button';b.className='bilal-ai-speak';
  const lab=()=>{const t=b.classList.contains('on')?tr('إيقاف','Stop'):tr('استمع','Listen');b.textContent='🔊 '+t;b.setAttribute('aria-label',tr('قراءة الإجابة بصوت عالٍ','Read the answer aloud'))};
  lab();
  b.addEventListener('click',()=>{
   if(b.closest('.bilal-ai-msg')?.classList.contains('is-waiting'))return;
   if(speakingEl===b){stopSpeaking();lab();return}
   stopSpeaking();
   if(body.dataset.typing)body.click();
   const text=(body.textContent||'').replace(/https?:\/\/\S+/g,' ').replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,' ').replace(/[•*#]/g,' ').trim();
   if(!text)return;
   const code=speechLang(text);
   const voices=speechSynthesis.getVoices(),v=voices.find(x=>x.lang&&x.lang.toLowerCase().startsWith(code));
   if(!v&&voices.length&&code==='ar'){showToast(tr('لا يوجد صوت عربي على جهازك.','No Arabic voice is installed on this device.'));return}
   const lang=v?v.lang:(code==='ar'?'ar-SA':code==='tr'?'tr-TR':'en-US');
   /* split into short chunks: long utterances stall silently in Chrome */
   const parts=(text.slice(0,3000).match(/[^.!?؟。\n]+[.!?؟。]*/g)||[text]).map(x=>x.trim()).filter(Boolean);
   const chunks=[];let cur='';
   for(const part of parts){if((cur+' '+part).length>160&&cur){chunks.push(cur);cur=part}else cur=cur?cur+' '+part:part}
   if(cur)chunks.push(cur);
   speakingEl=b;b.classList.add('on');lab();
   const done=()=>{if(speakingEl===b){b.classList.remove('on');speakingEl=null;lab()}};
   chunks.forEach((c,i)=>{
    const u=new SpeechSynthesisUtterance(c);
    if(v)u.voice=v;u.lang=lang;u.rate=.98;
    u.onerror=done;if(i===chunks.length-1)u.onend=done;
    speechSynthesis.speak(u);
   });
  });
  makeSpeak.last=b;return true;
 }
 renderSuggestions();
 new MutationObserver(()=>{renderQuota();renderSuggestions();renderBio()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 function addMessage(text,who){
  const el=document.createElement('div');el.className='bilal-ai-msg '+who;
  const body=document.createElement('div');body.className='bilal-ai-msg-text';body.textContent=text;
  if(who==='bot'){
   const header=document.createElement('div');header.className='bilal-ai-msg-header';
   const label=document.createElement('span');label.className='bilal-ai-msg-label';
   label.textContent=isAr()?'الإجابة':'Answer';
   const copy=document.createElement('button');copy.type='button';copy.className='bilal-ai-copy';
   copy.innerHTML='<svg aria-hidden="true" class="ico"><use href="#i-copy"/></svg> '+(isAr()?'نسخ':'Copy');
   copy.setAttribute('aria-label',isAr()?'نسخ الإجابة كاملة':'Copy the full response');
   copy.addEventListener('click',async()=>{
    if(body.dataset.typing)body.click();
    const value=body.textContent||'';
    if(!value.trim())return;
    try{
     if(navigator.clipboard&&window.isSecureContext){
      await navigator.clipboard.writeText(value);
     }else{
      const area=document.createElement('textarea');
      area.value=value;area.setAttribute('readonly','');
      area.style.cssText='position:fixed;inset-inline-start:0;top:0;width:2px;height:2px;padding:0;border:0;opacity:.01;font-size:16px;z-index:2147483647';
      document.body.appendChild(area);area.focus({preventScroll:true});area.select();area.setSelectionRange(0,area.value.length);
      const ok=document.execCommand('copy');area.remove();
      if(!ok)throw new Error('copy-failed');
     }
     showToast(isAr()?'تم نسخ الإجابة كاملة':'Full response copied');
    }catch(_){showToast(isAr()?'تعذر النسخ. افتح الموقع عبر HTTPS وحاول مجدداً.':'Copy failed. Open the site over HTTPS and try again.');}
   });
   header.append(label,...(makeSpeak(body)?[makeSpeak.last]:[]),copy);header.hidden=true;el.append(header,body);
  }else{
   el.appendChild(body);
  }
  messages.appendChild(el);messages.scrollTop=messages.scrollHeight;return el;
 }
 function setMessageText(el,value,showContact=false,animate=false){
  const body=el.querySelector('.bilal-ai-msg-text');
  if(body){
   renderText(body,value);el.classList.remove('is-waiting');if(animate)typeIn(body);
   const header=el.querySelector('.bilal-ai-msg-header');if(header)header.hidden=false;
   el.querySelector('#bilal-ai-contact')?.remove();
   if(showContact){
    const lastQuestion=[...history].reverse().find(item=>item.role==='user')?.content||'';
    const subject=tr('سؤال يحتاج إلى إجابة من بلال','Question needing Bilal’s response');
    const bodyText=tr('السؤال: ','Question: ')+lastQuestion+'\n\n'+tr('لم يتمكن المساعد من الإجابة اعتماداً على المعلومات المتاحة.','The assistant could not answer from the available information.');
    const link=document.createElement('a');link.id='bilal-ai-contact';link.href='mailto:bilal.ayman.hijazi@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(bodyText);
    link.textContent=tr('لم أتمكن من الإجابة عن هذا السؤال. أرسله إلى بلال','I could not answer this question. Send it to Bilal');
    link.setAttribute('aria-label',tr('إرسال السؤال الذي تعذر على المساعد الإجابة عنه إلى بلال عبر البريد الإلكتروني','Email the unanswered question to Bilal'));
    el.appendChild(link);
   }
  }else el.textContent=value;
 }
 function startNewChat(){
  if(busy)return;stopSpeaking();history=[];sugCtx='';input.value='';messages.replaceChildren();sugUsed.clear();renderSuggestions();
  const greeting=document.createElement('div');greeting.className='bilal-ai-msg bot';greeting.id='bilal-ai-welcome';
  const greetAr='مرحباً! أنا المساعد الذكي الخاص بملف بلال. اسألني عن تعليمه أو مهاراته أو مشاريعه، وسأجيبك اعتماداً على المعلومات المتاحة في هذه الصفحة.',
   greetEn='Hello! I’m the AI assistant for Bilal’s profile. Ask about his education, skills or projects, and I’ll answer using the information available on this page.';
  greeting.dataset.ar=greetAr;greeting.dataset.en=greetEn;greeting.textContent=isAr()?greetAr:greetEn;
  messages.appendChild(greeting);input.focus();
 }
 newChat?.addEventListener('click',startNewChat);
 function normalizeArabic(value){
  return String(value||'').toLowerCase().normalize('NFKC')
   .replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي')
   .replace(/[ـ]/g,'').replace(/[؟?]/g,' ').replace(/\s+/g,' ').trim();
 }
 function getConversationAnswer(question){
  const q=normalizeArabic(question);
  // Exclude the current question: only earlier turns are valid conversation history.
  const prior=history.slice(0,-1);
  const userTurns=prior.filter(x=>x.role==='user').map(x=>x.content);
  const assistantTurns=prior.filter(x=>x.role==='assistant').map(x=>x.content);
  const asksAll=/((كل|جميع|اذكر|اعرض|هات|احضر|حضّر|جهز).{0,65}(الاسئله|اسئلتي|الاسئله التي سالت|اللي سالت)|(الاسئله|اسئلتي).{0,80}(سالتك|سالت|طرحت|بدايه المحادثه|المحادثه الحاليه))/.test(q);
  const asksQuestionsAndAnswers=/(الاجابات|الاجوبه|الردود).{0,70}(الاسئله|اسئلتي)|(الاسئله|اسئلتي).{0,70}(اجبت|جاوبت|رديت|اجابات)/.test(q) || /(شو|ما|ايش).{0,35}(جاوبتني|اجبتني).{0,35}(اسئلتي|الاسئله)/.test(q);
  if(asksQuestionsAndAnswers){
   const pairs=[];
   for(let i=0;i<prior.length;i++){
    if(prior[i].role==='user'){
     const next=prior.slice(i+1).find(x=>x.role==='assistant');
     if(next)pairs.push({question:prior[i].content,answer:next.content});
    }
   }
   return pairs.length?(isAr()?'هذه الأسئلة وإجابات المساعد عليها في المحادثة الحالية، بالترتيب:\n\n':'Here are the questions and the assistant answers from this chat, in order:\n\n')+pairs.map((x,i)=>(i+1)+'. '+tr('السؤال: ','Question: ')+x.question+'\n'+tr('الإجابة: ','Answer: ')+x.answer).join('\n\n'):(isAr()?'لا توجد أسئلة سابقة أُجيب عنها في هذه المحادثة.':'There are no earlier answered questions in this chat.');
  }
  if(asksAll){
   return userTurns.length?(isAr()?'هذه الأسئلة التي طرحتها قبل هذا السؤال في المحادثة الحالية، بالترتيب:\n':'These are the questions you asked before this one, in order:\n')+userTurns.map((v,i)=>(i+1)+'. '+v).join('\n'):(isAr()?'لا توجد أسئلة سابقة في سجل هذه المحادثة.':'There are no earlier questions in this chat.');
  }
  const ordinalMatch=q.match(/(?:السوال|سوال)\s*(?:رقم\s*)?(\d+|الاول|اول|الاولي|الثاني|الثانيه|الثالث|الثالثه|الرابع|الرابعه|الخامس|الخامسه|السادس|السادسه|السابع|السابع|الثامن|الثامنه|التاسع|التاسعه|العاشر|العاشره)/);
  const ordWords={'الاول':1,'اول':1,'الاولي':1,'الثاني':2,'الثانيه':2,'الثالث':3,'الثالثه':3,'الرابع':4,'الرابعه':4,'الخامس':5,'الخامسه':5,'السادس':6,'السادسه':6,'السابع':7,'الثامن':8,'الثامنه':8,'التاسع':9,'التاسعه':9,'العاشر':10,'العاشره':10};
  let n=ordinalMatch?(Number(ordinalMatch[1])||ordWords[ordinalMatch[1]]||0):0;
  const asksFirst=/اول\s+(سوال|شيء|حاجه)/.test(q) && /(سالتك|سالته|طرحته|بالمحادثه|في المحادثه)/.test(q);
  if(asksFirst)n=1;
  if(n && /(السوال|سوال)/.test(q) && /(كان|هو|هي|قلت|طرح|سالت|ترجم|ترجمه|اذكر|هات|ما|شو|ايش)/.test(q)){
   if(/ترجم|ترجمه/.test(q)){
    const target=userTurns[n-1];
    if(target)return isAr()?'ترجمة السؤال رقم '+n+' إلى الإنجليزية:\n'+target:'English translation of question '+n+':\n'+target;
   }
   return userTurns[n-1]?(isAr()?'السؤال رقم '+n+' الذي طرحته هو:\n':'Your question number '+n+' was:\n')+userTurns[n-1]:(isAr()?'لم أجد سؤالاً سابقاً بهذا الرقم في سجل المحادثة الحالية.':'I could not find an earlier question with that number in this chat.');
  }
  if(/ترجم|ترجمه/.test(q) && /(السوال|سوالي|اللي سالت|الذي سالت|السابق|قبل)/.test(q)){
   const previousQuestion=userTurns[userTurns.length-1];
   if(previousQuestion)return isAr()?'ترجمة سؤالك السابق إلى الإنجليزية:\n'+previousQuestion:'English translation of your previous question:\n'+previousQuestion;
  }
  if(/(ماذا|شو|ايش|ما).{0,25}(اجبتني|جاوبتني|ردك|رديت|اجابتك|الجواب السابق)/.test(q)||/(اخر|السابق).{0,15}(اجابه|رد)/.test(q)){
   return assistantTurns.length?(isAr()?'آخر إجابة لي كانت:\n':'My last answer was:\n')+assistantTurns[assistantTurns.length-1]:(isAr()?'لا توجد إجابة سابقة في هذه المحادثة.':'There is no previous answer in this chat.');
  }
  return null;
 }

 async function ask(question){
  if(!question||busy)return;
  busy=true;send.disabled=true;send.setAttribute('aria-busy','true');
  addMessage(question,'user');history.push({role:'user',content:question});
  const localAnswer=getConversationAnswer(question);
  if(localAnswer){const local=addMessage('', 'bot');setMessageText(local,localAnswer);history.push({role:'assistant',content:localAnswer});busy=false;send.disabled=false;send.removeAttribute('aria-busy');messages.scrollTop=messages.scrollHeight;renderQuota();return;}
  if(readQuota()<=0){const m=addMessage('','bot');setMessageText(m,quotaText.textContent);history.pop();busy=false;renderQuota();return;}
  const waiting=addMessage(tr('جارٍ الحصول على الإجابة','Getting the answer'),'bot');waiting.classList.add('is-waiting');{const wb=waiting.querySelector('.bilal-ai-msg-text');wb.replaceChildren();const d=document.createElement('span');d.className='bilal-ai-dots';d.setAttribute('aria-hidden','true');d.innerHTML='<i></i><i></i><i></i>';const l=document.createElement('span');l.className='bilal-ai-typing-label';l.textContent=tr('المساعد يكتب','Assistant is typing');wb.append(l,d)}
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),REQUEST_TIMEOUT_MS);
  try{
   const prior=history.slice(0,-1).slice(-12).map(t=>({role:t.role,content:String(t.content||'').slice(0,1500)}));
   const res=await fetch(ENDPOINT,{
    method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,
    body:JSON.stringify({message:question.slice(0,1000),history:prior,language:isAr()?'ar':'en',deviceId:getDeviceId()})
   });
   let data={};try{data=await res.json()}catch(_){throw new Error(tr('وصل رد غير مفهوم من الخادم.','The server returned an unreadable response.'))}
   if(res.status===429&&/للحد المسموح|للحد اليومي|question limit|daily usage limit/i.test(String(data.error||'')))writeQuota(0);
   if(!res.ok)throw new Error(data.error||data.message||tr('تعذر الاتصال بالمساعد. حاول مرة أخرى.','Could not reach the assistant. Please try again.'));
   const rawAnswer=typeof data.reply==='string'?data.reply:(typeof data.answer==='string'?data.answer:'');
   if((data.status&&data.status!=='success')||!rawAnswer.trim())throw new Error(data.error||tr('لم تصل إجابة صالحة. حاول مرة أخرى.','No valid answer was returned. Please try again.'));
   const needsBilal=/\[\[NEED_BILAL\]\]/.test(rawAnswer);
   const answer=rawAnswer.replace(/\s*\[\[NEED_BILAL\]\]\s*/g,'').trim();
   if(!answer)throw new Error(tr('لم تصل إجابة واضحة. حاول مرة أخرى.','No clear answer was returned. Please try again.'));
   setMessageText(waiting,answer,needsBilal,true);
   attachTranslate(waiting);
   if(!/ترجم إجابتك الأخيرة|Translate your last answer/.test(question)){attachRate(waiting,question,answer);if(!needsBilal)attachEvidence(waiting,question,answer)}
   history.push({role:'assistant',content:answer});sugCtx=question+' '+answer;SUG_POOL.forEach((q,i)=>{if(q[0]===question||q[1]===question)sugUsed.add(i)});
   writeQuota(typeof data.remaining==='number'?Math.max(0,Math.min(QUOTA_MAX,data.remaining)):Math.max(0,readQuota()-1));
   if(history.length>MAX_HISTORY_MESSAGES)history=history.slice(-MAX_HISTORY_MESSAGES);
  }catch(error){
   setMessageText(waiting,error.name==='AbortError'
    ?tr('تأخر الرد أكثر من 45 ثانية. قد تكون المشكلة من الخادم أو Gemini؛ حاول مرة أخرى.','The response took more than 45 seconds. The server or Gemini may be delayed; please try again.')
    :(error.message||tr('حدث خطأ في الاتصال. حاول مرة أخرى لاحقاً.','A connection error occurred. Please try again later.')));
   history.pop();
  }finally{
   clearTimeout(timeout);busy=false;send.disabled=false;send.removeAttribute('aria-busy');renderQuota();renderSuggestions();
   messages.scrollTop=messages.scrollHeight;input.focus();
  }
 }
 form.addEventListener('submit',event=>{
  event.preventDefault();const question=input.value.trim();if(!question||busy)return;input.value='';ask(question);
 });
 input.addEventListener('keydown',event=>{
  if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();form.requestSubmit()}
 });
})();
