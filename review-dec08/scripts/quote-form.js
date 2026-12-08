(()=>{for(const form of document.querySelectorAll('[data-quote]')){
 let key=crypto.randomUUID(),lastPayload='',sent=false;
 const button=form.querySelector('[type=submit]'),buttonLabel=button.innerHTML,status=form.querySelector('.form-status');
 form.addEventListener('input',()=>{if(sent){sent=false;key=crypto.randomUUID();button.disabled=false;button.innerHTML=buttonLabel;status.textContent=''}});
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(form.dataset.preview==='true'){status.textContent='Preview only: your inquiry has not been sent or saved.';status.focus();return}if(sent||form.getAttribute('aria-busy')==='true')return;
  form.querySelectorAll('[data-server-error]').forEach(e=>e.remove());for(const input of form.querySelectorAll('[aria-invalid]')){input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby')}
  const data=new FormData(form),payload=Object.fromEntries(data);for(const k of ['featuresRequested','brandingRequested'])payload[k]=data.getAll(k);
  const serialized=JSON.stringify(payload);if(lastPayload&&serialized!==lastPayload)key=crypto.randomUUID();lastPayload=serialized;
  const controls=[...form.elements].map(el=>[el,el.disabled]);controls.forEach(([el])=>el.disabled=true);form.setAttribute('aria-busy','true');status.classList.remove('error');status.textContent='Submitting your inquiry…';let fieldErrors;
  try{
   const response=await fetch('/dayinsport/review-dec08/api/quotes',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:serialized,signal:AbortSignal.timeout(15000)});const result=await response.json();status.textContent=result.message;
   if(!response.ok){status.classList.add('error');fieldErrors=result.errors}
   else{sent=true;status.textContent+=' Reference: '+result.receipt;button.textContent=result.mode==='capture'?'Inquiry captured':'Inquiry accepted'}
  }catch{status.textContent='We could not confirm the result. Check your connection and retry this same inquiry; the request reference prevents duplicate capture.';status.classList.add('error')}
  finally{controls.forEach(([el,disabled])=>el.disabled=disabled);button.disabled=sent;form.removeAttribute('aria-busy');status.focus()}
  if(fieldErrors){for(const [name,message] of Object.entries(fieldErrors)){const input=form.elements.namedItem(name);if(!input?.setAttribute)continue;const error=document.createElement('span');error.id='error-'+name;error.dataset.serverError='';error.className='field-error';error.textContent=message;input.after(error);input.setAttribute('aria-invalid','true');input.setAttribute('aria-describedby',error.id)}form.dispatchEvent(new CustomEvent('quote-errors',{detail:fieldErrors}))}
 });
}})();
