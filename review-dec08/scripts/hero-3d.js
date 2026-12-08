// Scroll motion for the approved hero concept and its silent video loop.
const section=document.querySelector('[data-cgi-story]');
if(section){
 const figures=[...section.querySelectorAll('[data-hero-product]')], count=section.querySelector('[data-hero-count]'), chapter=section.querySelector('[data-hero-chapter]');
 const mq=matchMedia('(prefers-reduced-motion: reduce)');let raf=0,current=0,target=0;
 const clamp=n=>Math.max(0,Math.min(1,n));
 const reduced=()=>mq.matches||document.documentElement.classList.contains('motion-reduced');
 function paint(p){section.style.setProperty('--hero-progress',p);section.dataset.progress=p.toFixed(3);}

 function frame(){raf=0;current=reduced()?0:current+(target-current)*.16;paint(current);if(Math.abs(target-current)>.0005&&!reduced())raf=requestAnimationFrame(frame)}
 function update(){const off=reduced();section.classList.toggle('cgi-static',off);const rect=section.getBoundingClientRect(),top=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height'))||80;target=off?0:clamp((top-rect.top)/Math.max(1,rect.height-innerHeight+top));if(!raf)raf=requestAnimationFrame(frame)}
 section.dataset.renderer='hero-concept';window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);window.addEventListener('dayin-motion-change',update);mq.addEventListener('change',update);window.addEventListener('pageshow',update);update();
}

// Local silent loop: load only when motion is allowed; pause outside the viewport.
(()=>{const video=document.querySelector('[data-hero-video]'),button=document.querySelector('[data-hero-video-toggle]');if(!video)return;let userPaused=false,visible=true,failed=false;const media=matchMedia('(prefers-reduced-motion: reduce)');
function sync(){const disabled=media.matches||document.documentElement.classList.contains('motion-reduced')||navigator.connection?.saveData;const shouldPlay=!disabled&&!userPaused&&visible&&!document.hidden&&!failed;button.hidden=disabled||failed;if(shouldPlay){if(!video.src)video.src='/dayinsport/review-dec08/assets/video/dayin-hero-loop.mp4';video.play().then(()=>{video.classList.add('is-playing');button.textContent='Pause video';button.setAttribute('aria-label','Pause hero video')}).catch(()=>{video.classList.remove('is-playing');button.textContent='Play video';button.setAttribute('aria-label','Play hero video')})}else{video.pause();if(disabled||failed)video.classList.remove('is-playing');button.textContent='Play video';button.setAttribute('aria-label','Play hero video')}}
button.addEventListener('click',()=>{userPaused=!video.paused;sync()});video.addEventListener('error',()=>{failed=true;sync()});new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()},{threshold:.05}).observe(video.parentElement);media.addEventListener('change',sync);window.addEventListener('dayin-motion-change',sync);document.addEventListener('visibilitychange',sync);sync();})();
