/* Homepage highlights: automatic rotation, keyboard tabs and factory footage. */
(()=>{
 const showcase=document.querySelector('[data-home-showcase]');if(!showcase)return;
 const tabs=[...showcase.querySelectorAll('[data-home-tab]')],panels=[...showcase.querySelectorAll('[data-home-panel]')];
 const tablist=showcase.querySelector('.home-showcase-tabs>.wrap');
 const video=showcase.querySelector('[data-home-video]'),toggle=showcase.querySelector('[data-home-video-toggle]');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),delay=8000;
 let active='factory',visible=true,userPaused=false;
 let rotationTimer=null,rotationPaused=false,rotationExplicit=false,pointerInside=false;
 const motionReduced=()=>reduced.matches||document.documentElement.classList.contains('motion-reduced');
 const rotationToggle=document.createElement('button');rotationToggle.type='button';rotationToggle.className='home-rotation-toggle';rotationToggle.dataset.homeRotationToggle='';
 rotationToggle.innerHTML='<span data-home-rotation-action>Pause slideshow</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" fill="none" stroke="currentColor" stroke-width="2"/></svg>';showcase.append(rotationToggle);
 const rotationEnabled=()=>!rotationPaused&&(!motionReduced()||rotationExplicit);
 const focusInside=()=>showcase.contains(document.activeElement)&&document.activeElement!==rotationToggle;
 function rotationState(){const on=rotationEnabled();rotationToggle.querySelector('[data-home-rotation-action]').textContent=on?'Pause slideshow':'Play slideshow';rotationToggle.setAttribute('aria-label',on?'Pause automatic hero transitions':'Start automatic hero transitions');rotationToggle.querySelector('path').setAttribute('d',on?'M8 5v14M16 5v14':'M8 5v14l11-7z');showcase.dataset.rotating=String(on);}
 function scheduleRotation(){clearTimeout(rotationTimer);rotationTimer=null;rotationState();if(!rotationEnabled()||!visible||document.hidden||pointerInside||focusInside())return;rotationTimer=setTimeout(()=>{rotationTimer=null;const i=tabs.findIndex(t=>t.dataset.homeTab===active);activate(tabs[(i+1)%tabs.length].dataset.homeTab)},delay);}
 function buttonState(){if(!toggle||!video)return;const playing=!video.paused;toggle.querySelector('[data-home-video-action]').textContent=playing?'Pause video':'Play video';toggle.setAttribute('aria-label',playing?'Pause factory video':'Play factory video');toggle.setAttribute('aria-pressed',String(playing));toggle.querySelector('path').setAttribute('d',playing?'M8 5v14M16 5v14':'M8 5v14l11-7z');}
 function pause(){if(video&&!video.paused)video.pause();buttonState()}
 function syncVideo(){if(!video)return;const allowed=active==='factory'&&visible&&!document.hidden&&!userPaused;if(allowed){if(video.paused){const attempt=video.play();if(attempt?.catch)attempt.catch(()=>{if(video.paused)video.classList.remove('is-playing');buttonState()})}}else pause();}
 function activate(key,focus=false,updateHash=false){if(!panels.some(p=>p.dataset.homePanel===key))return;const changed=key!==active;active=key;showcase.dataset.active=key;tabs.forEach(tab=>{const on=tab.dataset.homeTab===key;tab.classList.toggle('is-active',on);tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;if(on&&focus)tab.focus()});panels.forEach(panel=>{const on=panel.dataset.homePanel===key;panel.hidden=!on;panel.classList.remove('is-entering');if(on&&changed&&!motionReduced())panel.classList.add('is-entering')});if(updateHash)history.replaceState(null,'','#home-'+(key==='connected'?'connect':key));syncVideo();scheduleRotation()}
 tablist.setAttribute('role','tablist');tabs.forEach((tab,i)=>{tab.id='home-showcase-tab-'+tab.dataset.homeTab;tab.setAttribute('role','tab');tab.setAttribute('aria-controls',tab.getAttribute('href').slice(1));tab.addEventListener('click',event=>{event.preventDefault();activate(tab.dataset.homeTab,false,true)});tab.addEventListener('keydown',event=>{let next=i;if(event.key==='ArrowRight')next=(i+1)%tabs.length;else if(event.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();activate(tabs[next].dataset.homeTab,true,true)})});
 panels.forEach(panel=>{panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','home-showcase-tab-'+panel.dataset.homePanel);panel.querySelectorAll('img').forEach(img=>{img.loading='eager'})});
 rotationToggle.addEventListener('click',()=>{if(rotationEnabled())rotationPaused=true;else{rotationPaused=false;rotationExplicit=true;pointerInside=false}scheduleRotation()});
 showcase.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){pointerInside=true;scheduleRotation()}});
 showcase.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse'){pointerInside=false;scheduleRotation()}});
 showcase.addEventListener('focusin',scheduleRotation);showcase.addEventListener('focusout',()=>queueMicrotask(scheduleRotation));
 if(video){video.muted=true;video.defaultMuted=true;video.playsInline=true;video.loop=true;video.autoplay=true;['muted','playsinline','loop','autoplay'].forEach(name=>video.setAttribute(name,''));video.controls=false;if(toggle)toggle.hidden=false;video.addEventListener('playing',()=>{if(active!=='factory'||!visible||document.hidden||userPaused){pause();return}video.classList.add('is-playing');buttonState()});video.addEventListener('pause',()=>{video.classList.remove('is-playing');buttonState()});video.addEventListener('loadeddata',syncVideo);video.addEventListener('canplay',syncVideo);video.addEventListener('ended',()=>{buttonState();syncVideo()});toggle?.addEventListener('click',()=>{if(video.paused){userPaused=false;syncVideo()}else{userPaused=true;pause()}});}
 const fromHash=()=>({'#home-factory':'factory','#home-oem':'oem','#home-connect':'connected'}[location.hash]);
 showcase.classList.add('is-enhanced');activate(fromHash()||'factory');
 addEventListener('hashchange',()=>{const key=fromHash();if(key)activate(key)});
 if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{const e=entries[0];visible=e.isIntersecting&&e.intersectionRatio>=.15;syncVideo();scheduleRotation()},{threshold:[0,.15]});observer.observe(showcase)}
 document.addEventListener('visibilitychange',()=>{syncVideo();scheduleRotation()});
 addEventListener('pageshow',()=>{syncVideo();scheduleRotation()});
 const motionChange=()=>{rotationExplicit=false;syncVideo();scheduleRotation()};
 reduced.addEventListener('change',motionChange);addEventListener('dayin-motion-change',motionChange);
})();
