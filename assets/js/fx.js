/* Motion helpers: hero count-up and staggered reveals. Everything else is CSS. */
(()=>{
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 // stagger cards that reveal together
 document.querySelectorAll('.skills-grid,.project-grid,.timeline,.training-grid,.profile-journey-grid,.fact-grid,.contact-list').forEach(g=>{
  [...g.children].forEach((el,i)=>el.style.setProperty('--d',(reduce?0:(i%3)*90)+'ms'));
 });
 // count-up for the hero figures
 document.querySelectorAll('[data-count]').forEach(el=>{
  const raw=el.dataset.count,end=parseFloat(raw),suffix=el.dataset.suffix||'',dec=(raw.split('.')[1]||'').length;
  if(reduce||!isFinite(end))return;
  el.textContent=(0).toFixed(dec)+suffix;
  setTimeout(()=>{
   const t0=performance.now(),dur=1400;
   const tick=now=>{const k=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-k,3);el.textContent=(end*e).toFixed(dec)+suffix;if(k<1)requestAnimationFrame(tick)};
   requestAnimationFrame(tick);
  },700);
 });
})();
