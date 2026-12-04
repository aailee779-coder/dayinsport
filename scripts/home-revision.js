/* Homepage highlights: keyboard tabs and user-controlled factory footage. */
(()=>{
 const showcase=document.querySelector('[data-home-showcase]');if(!showcase)return;
 const tabs=[...showcase.querySelectorAll('[data-home-tab]')],panels=[...showcase.querySelectorAll('[data-home-panel]')];
 const tablist=showcase.querySelector('.home-showcase-tabs>.wrap');
 const video=showcase.querySelector('[data-home-video]'),toggle=showcase.querySelector('[data-home-video-toggle]');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let active='factory',visible=true,userPaused=false,explicitPlay=false,systemPausing=false;
 const motionReduced=()=>reduced.matches||document.documentElement.classList.contains('motion-reduced');
 function buttonState(){if(!toggle||!video)return;const playing=!video.paused;toggle.querySelector('[data-home-video-action]').textContent=playing?'Pause video':'Play video';toggle.setAttribute('aria-label',playing?'Pause factory video':'Play factory video');toggle.setAttribute('aria-pressed',String(playing));toggle.querySelector('path').setAttribute('d',playing?'M8 5v14M16 5v14':'M8 5v14l11-7z');}
 function pause(){if(video&&!video.paused){systemPausing=true;video.pause()}buttonState()}
 function syncVideo(){if(!video)return;const allowed=active==='factory'&&visible&&!document.hidden&&!userPaused&&(!motionReduced()||explicitPlay);if(allowed){const attempt=video.play();if(attempt?.catch)attempt.catch(()=>{video.classList.remove('is-playing');buttonState()})}else pause();}
 function activate(key,focus=false,updateHash=false){if(!panels.some(p=>p.dataset.homePanel===key))return;active=key;showcase.dataset.active=key;tabs.forEach(tab=>{const on=tab.dataset.homeTab===key;tab.classList.toggle('is-active',on);tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;if(on&&focus)tab.focus()});panels.forEach(panel=>{panel.hidden=panel.dataset.homePanel!==key});if(updateHash)history.replaceState(null,'','#home-'+(key==='connected'?'connect':key));syncVideo()}
 tablist.setAttribute('role','tablist');tabs.forEach((tab,i)=>{tab.id='home-showcase-tab-'+tab.dataset.homeTab;tab.setAttribute('role','tab');tab.setAttribute('aria-controls',tab.getAttribute('href').slice(1));tab.addEventListener('click',event=>{event.preventDefault();activate(tab.dataset.homeTab,false,true)});tab.addEventListener('keydown',event=>{let next=i;if(event.key==='ArrowRight')next=(i+1)%tabs.length;else if(event.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();activate(tabs[next].dataset.homeTab,true,true)})});
 panels.forEach(panel=>{panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','home-showcase-tab-'+panel.dataset.homePanel)});
 if(video){video.autoplay=false;video.removeAttribute('autoplay');video.controls=false;if(toggle)toggle.hidden=false;video.addEventListener('playing',()=>{systemPausing=false;if((motionReduced()&&!explicitPlay)||active!=='factory'||!visible||document.hidden||userPaused){pause();return}video.classList.add('is-playing');buttonState()});video.addEventListener('pause',()=>{if(systemPausing)systemPausing=false;else if(active==='factory'&&visible&&!document.hidden&&!motionReduced())userPaused=true;video.classList.remove('is-playing');buttonState()});video.addEventListener('ended',buttonState);toggle?.addEventListener('click',()=>{if(video.paused){userPaused=false;explicitPlay=true;syncVideo()}else{userPaused=true;explicitPlay=false;pause()}});}
 const fromHash=()=>({'#home-factory':'factory','#home-oem':'oem','#home-connect':'connected'}[location.hash]);
 showcase.classList.add('is-enhanced');activate(fromHash()||'factory');
 addEventListener('hashchange',()=>{const key=fromHash();if(key)activate(key)});
 if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;syncVideo()},{threshold:.15});observer.observe(showcase)}
 document.addEventListener('visibilitychange',syncVideo);
 reduced.addEventListener('change',()=>{explicitPlay=false;syncVideo()});
 addEventListener('dayin-motion-change',()=>{explicitPlay=false;syncVideo()});
})();
