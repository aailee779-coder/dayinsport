(()=>{document.documentElement.classList.add('js');const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('#site-menu'),disclosures=[...document.querySelectorAll('.nav-disclosure')];
function close(){nav.classList.remove('is-open');toggle.setAttribute('aria-expanded','false');disclosures.forEach(d=>d.open=false)}
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',open);nav.classList.toggle('is-open',open)});
for(const d of disclosures)d.addEventListener('toggle',()=>{if(d.open)disclosures.filter(x=>x!==d).forEach(x=>x.open=false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const open=disclosures.find(d=>d.open),mobile=nav.classList.contains('is-open');close();if(mobile)toggle.focus();else open?.querySelector('summary').focus()}});document.addEventListener('click',e=>{if(!e.target.closest('.site-header'))close()});matchMedia('(min-width:1101px)').addEventListener('change',close);
new ResizeObserver(([e])=>document.documentElement.style.setProperty('--header-height',e.target.getBoundingClientRect().height+'px')).observe(document.querySelector('.site-header'));
})();
