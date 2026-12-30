(function(){
 'use strict';
 if(!document.body.hasAttribute('data-revamp-page'))return;
 document.querySelectorAll('[data-filter]').forEach(function(box){
  box.querySelectorAll('button').forEach(function(button){button.addEventListener('click',function(){
   var key=button.dataset.k;box.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(b===button));});
   document.querySelectorAll('#alumni-list>li').forEach(function(li){li.hidden=!!key&&li.dataset.k!==key;});
  });});
 });
 document.querySelectorAll('.toc').forEach(function(toc){
  var links=Array.from(toc.querySelectorAll('a')),headings=links.map(function(a){return document.getElementById(a.hash.slice(1));});
  function update(){var current=-1;headings.forEach(function(h,i){if(h&&h.getBoundingClientRect().top<180)current=i;});links.forEach(function(a,i){a.classList.toggle('on',i===current);});}
  addEventListener('scroll',update,{passive:true});update();
 });
 var catalogue;
 document.querySelectorAll('form[data-revamp-lead]').forEach(function(form){
  var submission;
  form.addEventListener('submit',async function(event){
   event.preventDefault();
   var status=form.querySelector('.lf-st'),button=form.querySelector('[type=submit]');
   if(button.disabled)return;
   var data=new FormData(form),get=function(k){return String(data.get(k)||'').trim();};
   function error(message){status.textContent=message;status.className='lf-st err';}
   if(!get('name')){error('Please add your name.');form.elements.name.focus();return;}
   if(!/^[0-9 ()-]{6,15}$/.test(get('phone'))){error('Please enter a valid mobile number.');form.elements.phone.focus();return;}
   if(get('email')&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get('email'))){error('Please enter a valid email.');return;}
   var byWhatsApp=get('replyWhatsApp')==='on',byEmail=get('replyEmail')==='on';
   if(byEmail&&!get('email')){error('Please add your email, or untick Email.');form.elements.email.focus();return;}
   button.disabled=true;status.textContent='Sending...';status.className='lf-st';
   try{
    if(!catalogue)catalogue=fetch('/data/program-catalog.json').then(function(r){if(!r.ok)throw Error('Catalogue unavailable');return r.json();}).catch(function(e){catalogue=null;throw e;});
    var approved=(await catalogue).programs.some(function(p){return p.status==='active'&&p.name===get('programName');});
    var payload={name:get('name'),email:get('email'),phone:get('cc')+' '+get('phone'),phoneCountryCode:get('cc'),formType:'general',source:'web',sourceLabel:['Edify Nuva',form.dataset.source||'Free class',get('programName'),get('mode')].filter(Boolean).join(' · '),pageUrl:location.href};
    if(approved)payload.programName=get('programName');
    if(byWhatsApp||byEmail){payload.consent=true;payload.communicationPreferences={version:1,responseChannels:(byWhatsApp?['whatsapp']:[]).concat(byEmail?['email']:[]),marketing:{email:byEmail,whatsapp:byWhatsApp}};}
    var signature=JSON.stringify(payload);if(!submission||submission.signature!==signature)submission={signature:signature,id:crypto.randomUUID()};payload.submissionId=submission.id;
    var response=await fetch('/api/intake',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}),result=await response.json();
    if(!response.ok||!result.ok)throw Error('Enquiry failed');
    status.textContent='Thank you. Your reference is '+result.number+'. An advisor will call you within one working day.';status.className='lf-st ok';form.reset();submission=null;
   }catch(e){error('We could not send this just now. Please call +91 99635 71616 or message us on WhatsApp.');}
   finally{button.disabled=false;}
  });
 });
})();
