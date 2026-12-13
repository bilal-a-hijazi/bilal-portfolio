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
 const MAX_REQUEST_CHARS=18000;
 const REQUEST_TIMEOUT_MS=45000;
 const isAr=()=>document.documentElement.lang!=='en';
 const tr=(ar,en)=>isAr()?ar:en;
 const open=()=>{panel.classList.add('open');launcher.setAttribute('aria-expanded','true');input.focus()};
 const shut=()=>{panel.classList.remove('open');launcher.setAttribute('aria-expanded','false')};
 launcher.addEventListener('click',()=>panel.classList.contains('open')?shut():open());
 close?.addEventListener('click',shut);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
 document.querySelectorAll('.bilal-ai-suggestion').forEach(button=>button.addEventListener('click',()=>{
  input.value=isAr()?button.dataset.qAr:button.dataset.qEn;form.requestSubmit();
 }));
 function addMessage(text,who){
  const el=document.createElement('div');el.className='bilal-ai-msg '+who;
  const body=document.createElement('div');body.className='bilal-ai-msg-text';body.textContent=text;
  if(who==='bot'){
   const header=document.createElement('div');header.className='bilal-ai-msg-header';
   const label=document.createElement('span');label.className='bilal-ai-msg-label';
   label.textContent=isAr()?'الإجابة':'Answer';
   const copy=document.createElement('button');copy.type='button';copy.className='bilal-ai-copy';
   copy.innerHTML='<span aria-hidden="true">▢</span> '+(isAr()?'نسخ':'Copy');
   copy.setAttribute('aria-label',isAr()?'نسخ الإجابة كاملة':'Copy the full response');
   copy.addEventListener('click',async()=>{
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
   header.append(label,copy);header.hidden=true;el.append(header,body);
  }else{
   el.appendChild(body);
  }
  messages.appendChild(el);messages.scrollTop=messages.scrollHeight;return el;
 }
 function setMessageText(el,value,showContact=false){
  const body=el.querySelector('.bilal-ai-msg-text');
  if(body){
   body.textContent=value;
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
  if(busy)return;history=[];input.value='';messages.replaceChildren();
  const greeting=document.createElement('div');greeting.className='bilal-ai-msg bot';greeting.id='bilal-ai-welcome';
  greeting.textContent=isAr()?'مرحباً! أنا المساعد الذكي الخاص بملف بلال. اسألني عن تعليمه أو مهاراته أو مشاريعه.':'Hello! I’m the AI assistant for Bilal’s profile. Ask me about his education, skills or projects.';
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
   return pairs.length?(isAr()?'هذه الأسئلة وإجابات المساعد عليها في المحادثة الحالية، بالترتيب:\n\n':'Here are the questions and the assistant answers from this chat, in order:\n\n')+pairs.map((x,i)=>(i+1)+'. السؤال: '+x.question+'\nالإجابة: '+x.answer).join('\n\n'):(isAr()?'لا توجد أسئلة سابقة أُجيب عنها في هذه المحادثة.':'There are no earlier answered questions in this chat.');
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

 function buildRequestMessage(question){
  const ar=isAr();
  const languageRule=ar
   ?'أجب بالعربية الواضحة وبأسلوب طبيعي يفهم اللهجة الفلسطينية. اختصر غالباً في 2-5 جمل. افهم الأخطاء الإملائية والصياغات العامية. استخرج المعلومات المتعلقة ببلال من قاعدة بيانات الملف المرتبطة بالخادم (Worker) فقط، ولا تستخدم معلومات ملف شخصي مخزنة أو إجابات جاهزة محلياً في واجهة الموقع. استخدم سياق المحادثة فقط لفهم الإشارات والضمائر والأسئلة السابقة. لا تخترع. إذا لم تجد معلومة موثقة قل ذلك بوضوح وأضف [[NEED_BILAL]] مرة واحدة. لا تضف العلامة عند مشكلة اتصال.'
   :'Answer in clear, natural English, usually 2–5 sentences. Understand informal wording and typos. Retrieve profile facts only from the profile database connected to the server Worker; do not use locally hardcoded profile facts or canned profile answers in the page. Use conversation history only to resolve references. Never guess. If the verified fact is unavailable, say so and append [[NEED_BILAL]] once. Do not use it for connection errors.';
  const prior=history.slice(0,-1).slice(-12).map(t=>(t.role==='user'?(ar?'الزائر: ':'Visitor: '):(ar?'المساعد: ':'Assistant: '))+String(t.content||'')).join('\n');
  const conversation=prior?(ar?'سياق المحادثة السابقة:\n':'Previous conversation context:\n')+prior+'\n':'';
  return [languageRule,conversation,(ar?'السؤال الحالي: ':'Current question: ')+question].join('\n').slice(0,MAX_REQUEST_CHARS);
 }
 async function ask(question){
  if(!question||busy)return;
  busy=true;send.disabled=true;send.setAttribute('aria-busy','true');
  addMessage(question,'user');history.push({role:'user',content:question});
  const localAnswer=getConversationAnswer(question);
  if(localAnswer){const local=addMessage('', 'bot');setMessageText(local,localAnswer);history.push({role:'assistant',content:localAnswer});busy=false;send.disabled=false;send.removeAttribute('aria-busy');messages.scrollTop=messages.scrollHeight;return;}
  const waiting=addMessage(tr('جارٍ الحصول على الإجابة…','Getting the answer…'),'bot');
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),REQUEST_TIMEOUT_MS);
  try{
   const message=buildRequestMessage(question);
   const res=await fetch(ENDPOINT,{
    method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,
    body:JSON.stringify({message,language:isAr()?'ar':'en',response_language:isAr()?'ar':'en'})
   });
   let data={};try{data=await res.json()}catch(_){throw new Error(tr('وصل رد غير مفهوم من الخادم.','The server returned an unreadable response.'))}
   if(!res.ok)throw new Error(data.error||data.message||tr('تعذر الاتصال بالمساعد. حاول مرة أخرى.','Could not reach the assistant. Please try again.'));
   const rawAnswer=typeof data.reply==='string'?data.reply:(typeof data.answer==='string'?data.answer:'');
   if((data.status&&data.status!=='success')||!rawAnswer.trim())throw new Error(data.error||tr('لم تصل إجابة صالحة. حاول مرة أخرى.','No valid answer was returned. Please try again.'));
   const needsBilal=/\[\[NEED_BILAL\]\]/.test(rawAnswer);
   const answer=rawAnswer.replace(/\s*\[\[NEED_BILAL\]\]\s*/g,'').trim();
   if(!answer)throw new Error(tr('لم تصل إجابة واضحة. حاول مرة أخرى.','No clear answer was returned. Please try again.'));
   setMessageText(waiting,answer,needsBilal);
   history.push({role:'assistant',content:answer});
   if(history.length>MAX_HISTORY_MESSAGES)history=history.slice(-MAX_HISTORY_MESSAGES);
  }catch(error){
   setMessageText(waiting,error.name==='AbortError'
    ?tr('تأخر الرد أكثر من 45 ثانية. قد تكون المشكلة من الخادم أو Gemini؛ حاول مرة أخرى.','The response took more than 45 seconds. The server or Gemini may be delayed; please try again.')
    :(error.message||tr('حدث خطأ في الاتصال. حاول مرة أخرى لاحقاً.','A connection error occurred. Please try again later.')));
   history.pop();
  }finally{
   clearTimeout(timeout);busy=false;send.disabled=false;send.removeAttribute('aria-busy');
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
