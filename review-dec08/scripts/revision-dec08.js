(()=>{
 for(const form of document.querySelectorAll('[data-quote]')){
  const method=form.querySelector('[data-contact-method]'),input=form.querySelector('[data-contact-value]'),label=form.querySelector('[data-contact-label]');
  if(method&&input){const update=()=>{const email=method.value==='email';input.type=email?'email':'tel';input.autocomplete=email?'email':'tel';input.placeholder=email?'you@company.com':'+86 138 0000 0000';label.textContent=email?'Email':method.value==='phone'?'Phone number':'WhatsApp number';if(email)input.removeAttribute('pattern');else input.pattern='[+()0-9 .-]{7,30}';input.required=true};method.addEventListener('change',update);update()}
 }
 const header=document.querySelector('.site-header,header');if(header){const measure=()=>document.documentElement.style.setProperty('--review-header-height',header.getBoundingClientRect().height+'px');new ResizeObserver(measure).observe(header);measure()}
})();
