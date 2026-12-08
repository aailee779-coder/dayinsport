document.addEventListener('DOMContentLoaded',()=>{
 const root=document.querySelector('.dayin-know-dart');if(!root)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(!reduced.matches&&'IntersectionObserver'in window){
  root.classList.add('r-motion');
  const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');reveal.unobserve(e.target)}}),{threshold:.08});
  document.querySelectorAll('.r-reveal').forEach(e=>reveal.observe(e));
 }
 // Animate only visible demonstrations and keep reading available without JS.
 const motion=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('r-playing',e.isIntersecting&&!reduced.matches)),{threshold:.2});
 document.querySelectorAll('[data-r-motion]').forEach(e=>motion.observe(e));
 document.addEventListener('visibilitychange',()=>root.classList.toggle('r-paused',document.hidden));
});

/* Explicit controls keep the lesson readable, keyboard accessible and motion optional. */
document.addEventListener('DOMContentLoaded',()=>{
 const scoring=document.querySelector('.g-scoring-panel');
 scoring?.querySelectorAll('.g-zone-panel').forEach(panel=>panel.hidden=panel.id!=='score-single');
 scoring?.querySelectorAll('button[data-score]').forEach(button=>button.addEventListener('click',()=>{
  const selected=button.dataset.score;scoring.dataset.score=selected;
  scoring.querySelectorAll('button[data-score]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  scoring.querySelectorAll('.g-zone-panel').forEach(panel=>panel.hidden=panel.id!=='score-'+selected);
 }));
 const player=document.querySelector('.g-throw-player');
 player?.querySelectorAll('.g-throw-panel').forEach(panel=>panel.hidden=panel.id!=='throw-0');
 player?.querySelectorAll('button[data-throw]').forEach(button=>button.addEventListener('click',()=>{
  const selected=button.dataset.throw;
  player.querySelectorAll('button[data-throw]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  player.querySelectorAll('.g-throw-panel').forEach(panel=>panel.hidden=panel.id!=='throw-'+selected);
 }));
});
