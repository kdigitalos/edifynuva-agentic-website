(function(){
  'use strict';
  var form=document.getElementById('franchise-application');
  if(!form)return;
  var status=document.getElementById('franchise-form-status');
  var success=document.getElementById('franchise-success');
  var submit=form.querySelector('button[type="submit"]');
  var started=form.elements.startedAt;
  started.value=String(Date.now());

  var requestedType=new URLSearchParams(window.location.search).get('type');
  if(requestedType==='institution')form.elements.applicantType.value='College or university';

  function announce(message,type){
    status.textContent=message;
    status.className='f-form-status'+(type?' is-'+type:'');
  }
  function track(name,data){
    if(window.deAnalyticsAllowed!==true)return;
    window.dataLayer=window.dataLayer||[];
    window.dataLayer.push(Object.assign({event:name},data||{}));
    if(typeof window.gtag==='function')window.gtag('event',name,data||{});
  }
  function value(name){return String(form.elements[name].value||'').trim();}

  form.addEventListener('submit',function(event){
    event.preventDefault();
    announce('');
    if(!form.checkValidity()){
      form.reportValidity();
      announce('Please complete the required fields.','error');
      return;
    }
    var localPhone=value('phoneLocal');
    if(!/^[0-9 ()-]{6,15}$/.test(localPhone)){
      announce('Please enter a valid mobile number.','error');
      form.elements.phoneLocal.focus();
      return;
    }
    var countryCode=value('phoneCountryCode');
    var payload={
      formType:'franchise',
      name:value('name'),
      email:value('email'),
      phoneCountryCode:countryCode,
      phone:countryCode+' '+localPhone,
      organization:value('organization'),
      applicantType:value('applicantType'),
      cityCountry:value('cityCountry'),
      tracks:value('tracks'),
      launchTimeline:value('launchTimeline'),
      estimatedIntake:value('estimatedIntake'),
      background:value('background'),
      consent:form.elements.consent.checked,
      website:value('website'),
      startedAt:Number(value('startedAt')),
      sourceLabel:'Franchise application',
      pageUrl:window.location.href
    };
    submit.disabled=true;
    submit.textContent='Submitting…';
    track('franchise_application_start',{applicant_type:payload.applicantType});
    fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
      .then(function(response){return response.json().catch(function(){return {};}).then(function(json){return{response:response,json:json};});})
      .then(function(result){
        if(!result.response.ok||!result.json.ok)throw new Error(result.json.error||'Unable to submit right now. Please try again.');
        form.querySelectorAll('input,select,textarea,button').forEach(function(field){field.disabled=true;});
        announce('','success');
        success.hidden=false;
        success.focus();
        try{sessionStorage.setItem('dl_form_submitted','1');}catch(_){ }
        track('franchise_application_submit',{applicant_type:payload.applicantType,launch_timeline:payload.launchTimeline});
      })
      .catch(function(error){
        submit.disabled=false;
        submit.textContent='Submit application →';
        announce(error.message||'Unable to submit right now. Please try again.','error');
        track('franchise_application_error',{applicant_type:payload.applicantType});
      });
  });
})();
