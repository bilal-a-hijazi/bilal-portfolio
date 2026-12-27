(function(){
var d=document,h=d.documentElement;
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}
function s(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function setLang(l){
 h.lang=l;h.dir=l==='ar'?'rtl':'ltr';
 d.querySelectorAll('[data-ar]').forEach(function(el){var v=el.getAttribute('data-'+l);if(v!=null&&!el.hasAttribute('data-ar-alt')&&el.tagName!=='IMG')el.textContent=v});
 d.querySelectorAll('img[data-ar-alt]').forEach(function(i){i.alt=i.getAttribute('data-'+l+'-alt')});
 d.querySelectorAll('img[data-ar-src]').forEach(function(i){i.src=i.getAttribute('data-'+l+'-src')});
 d.getElementById('langBtn').textContent=l==='ar'?'EN':'عربي';
 d.title=(l==='ar'?d.querySelector('h1').textContent+' | بلال أيمن حجازي':d.querySelector('h1').textContent+' | Bilal Hijazi');
 s('bilal-portfolio-lang',l);
}
var q=new URLSearchParams(location.search).get('lang');
var l0=q||g('bilal-portfolio-lang')||'ar';setLang(l0==='en'?'en':'ar');
d.getElementById('langBtn').addEventListener('click',function(){setLang(h.lang==='ar'?'en':'ar')});
var th=g('bilal-portfolio-theme-v2');if(th==='light'||th==='dark')h.setAttribute('data-theme',th);
d.getElementById('themeBtn').addEventListener('click',function(){var n=h.getAttribute('data-theme')==='light'?'dark':'light';h.setAttribute('data-theme',n);s('bilal-portfolio-theme-v2',n)});
var lb=d.getElementById('lb'),li=d.getElementById('lbi');
function close(){lb.hidden=true}
d.querySelectorAll('.zoom').forEach(function(b){b.addEventListener('click',function(){var i=b.querySelector('img');li.src=i.currentSrc||i.src;li.alt=i.alt;lb.hidden=false;d.getElementById('lbx').focus()})});
lb.addEventListener('click',function(e){if(e.target!==li)close()});
d.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
})();
