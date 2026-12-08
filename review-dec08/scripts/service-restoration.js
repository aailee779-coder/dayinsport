(()=>{
 const header=document.querySelector('.site-header'),categories=document.querySelector('.game-category-links');
 function size(){if(header)document.documentElement.style.setProperty('--service-header-height',header.getBoundingClientRect().height+'px');if(categories)document.documentElement.style.setProperty('--games-nav-height',categories.getBoundingClientRect().height+'px')}
 if('ResizeObserver'in window){const observer=new ResizeObserver(size);if(header)observer.observe(header);if(categories)observer.observe(categories)}
 addEventListener('resize',size,{passive:true});size();
 if(!categories)return;
 const links=[...categories.querySelectorAll('a[href^="#"]')],sections=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);let queued=false;
 function active(){queued=false;const boundary=(header?.getBoundingClientRect().height||0)+categories.getBoundingClientRect().height+40;let current=sections[0];for(const section of sections)if(section.getBoundingClientRect().top<=boundary)current=section;links.forEach(a=>{if(a.getAttribute('href')==='#'+current?.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
 addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(active)}},{passive:true});active();
})();
