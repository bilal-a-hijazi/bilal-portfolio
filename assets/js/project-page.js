(function(){
var d=document,h=d.documentElement;
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}
function s(k,v){try{localStorage.setItem(k,v)}catch(e){}}
var vid=d.getElementById('demoVid')||d.getElementById('kclip'),dsrc=d.getElementById('demoSrc');
function setLang(l){
 h.lang=l;h.dir=l==='ar'?'rtl':'ltr';
 d.querySelectorAll('[data-ar]').forEach(function(el){var v=el.getAttribute('data-'+l);if(v!=null&&!el.hasAttribute('data-ar-alt')&&el.tagName!=='IMG')el.textContent=v});
 d.querySelectorAll('img[data-ar-alt]').forEach(function(i){i.alt=i.getAttribute('data-'+l+'-alt')});
 d.querySelectorAll('img[data-ar-src]').forEach(function(i){i.src=i.getAttribute('data-'+l+'-src')});
 if(vid&&dsrc){
  var src=dsrc,n=src.getAttribute('data-'+l+'-src'),was=!vid.paused;
  if(src.getAttribute('src')!==n){src.setAttribute('src',n);vid.setAttribute('poster',vid.getAttribute('data-'+l+'-poster'));vid.load();if(was&&!matchMedia('(prefers-reduced-motion:reduce)').matches)vid.play().catch(function(){})}
  vid.setAttribute('aria-label',l==='ar'?'فيديو منحتي AI بالعربية':'Minhati AI video in English');
 }
 d.getElementById('langBtn').textContent=l==='ar'?'EN':'عربي';
 d.getElementById('lbp').textContent=l==='ar'?'›':'‹';d.getElementById('lbn').textContent=l==='ar'?'‹':'›';
 d.title=(l==='ar'?d.querySelector('h1').textContent+' | بلال أيمن حجازي':d.querySelector('h1').textContent+' | Bilal Hijazi');
 s('bilal-portfolio-lang',l);
}
var q=new URLSearchParams(location.search).get('lang');
var l0=q||g('bilal-portfolio-lang')||'ar';setLang(l0==='en'?'en':'ar');
d.getElementById('langBtn').addEventListener('click',function(){setLang(h.lang==='ar'?'en':'ar')});
var th=g('bilal-portfolio-theme-v2');if(th==='light'||th==='dark')h.setAttribute('data-theme',th);
d.getElementById('themeBtn').addEventListener('click',function(){var n=h.getAttribute('data-theme')==='light'?'dark':'light';h.setAttribute('data-theme',n);s('bilal-portfolio-theme-v2',n)});
/* lightbox with previous / next */
var lb=d.getElementById('lb'),li=d.getElementById('lbi'),lc=d.getElementById('lbc'),zs=[].slice.call(d.querySelectorAll('.zoom')),cur=0;
function show(i){cur=(i+zs.length)%zs.length;var im=zs[cur].querySelector('img'),fc=zs[cur].parentNode.querySelector('figcaption');li.src=im.currentSrc||im.src;li.alt=im.alt;lc.textContent=fc?fc.textContent:'';lb.hidden=false;d.getElementById('lbx').focus()}
function close(){lb.hidden=true;if(zs[cur])zs[cur].focus()}
zs.forEach(function(b,i){b.addEventListener('click',function(){show(i)})});
var single=zs.length<2;d.getElementById('lbp').hidden=single;d.getElementById('lbn').hidden=single;
d.getElementById('lbx').addEventListener('click',close);
d.getElementById('lbp').addEventListener('click',function(e){e.stopPropagation();show(cur-1)});
d.getElementById('lbn').addEventListener('click',function(e){e.stopPropagation();show(cur+1)});
lb.addEventListener('click',function(e){if(e.target===lb||e.target===lc)close()});
d.addEventListener('keydown',function(e){if(lb.hidden)return;var rtl=h.dir==='rtl';if(e.key==='Escape')close();else if(e.key==='ArrowLeft')show(cur+(rtl?1:-1));else if(e.key==='ArrowRight')show(cur+(rtl?-1:1))});
var tx=null;lb.addEventListener('touchstart',function(e){tx=e.touches[0].clientX},{passive:true});
lb.addEventListener('touchend',function(e){if(tx==null||single)return;var dx=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(dx)>50)show(cur+(dx<0?1:-1)*(h.dir==='rtl'?-1:1))},{passive:true});
/* video: play only while visible */
if(vid&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){vid.play().catch(function(){})}else{vid.pause()}})},{threshold:.5}).observe(vid)}
/* reading progress + active section */
var pr=d.getElementById('prog');
function onS(){var m=h.scrollHeight-innerHeight;pr.style.transform='scaleX('+(m>0?Math.min(1,scrollY/m):0)+')'}
addEventListener('scroll',onS,{passive:true});onS();
var links=[].slice.call(d.querySelectorAll('#subnav a'));
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+x.target.id)})}})},{rootMargin:'-30% 0px -60% 0px'});
 links.forEach(function(a){var t=d.querySelector(a.getAttribute('href'));if(t)io.observe(t)})}
/* character strip arrows are native scroll; nothing else needed */
})();
