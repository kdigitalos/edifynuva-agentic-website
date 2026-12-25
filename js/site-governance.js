(function () {
  'use strict';

  var hostname = window.location.hostname.toLowerCase();
  var isAdmissionsDev = hostname === 'edifynuva-admissions-website-dev.vercel.app' || /^edifynuva-admissions-website-[a-z0-9-]+\.vercel\.app$/.test(hostname);
  if (isAdmissionsDev) {
    var banner=document.getElementById('de-dev-notice') || document.createElement('div');
    banner.id='de-dev-notice';
    banner.textContent='Edify Nuva · Dev testing — synthetic enquiries only. WhatsApp: +91 9515175554; CRM messages are restricted to approved test recipients.';
    banner.setAttribute('role','note');
    banner.style.cssText='background:#0A1A55;color:#fff;text-align:center;padding:10px 16px;font:600 13px/1.5 Arial;position:relative;z-index:999';
    if (!banner.parentNode) document.body.prepend(banner);
    if (/^\/thankyou(?:\.html)?$/.test(location.pathname)) {
      try {var number=sessionStorage.getItem('edify_enquiry_number');if(/^LEAD-\d+$/.test(number || '')){var receipt=document.createElement('p');receipt.textContent='Your enquiry reference: '+number;receipt.style.cssText='text-align:center;padding:16px;font-weight:700';banner.after(receipt);}}catch(_){}
    }
    var meta=document.createElement('meta');meta.name='robots';meta.content='noindex,nofollow,noarchive';document.head.appendChild(meta);
    document.addEventListener('click',function(e){
      var a=e.target.closest('a');if(!a)return;
      // The Call launcher opens an on-page chooser; only its number links dial.
      if(a.matches('.btn_caller[data-de-shared-contact]'))return;
      var href=a.getAttribute('href') || '';
      if (/^https:\/\/wa\.me\/919515175554(?:\?|$)/.test(href)) return;
      if (/^(tel:|mailto:|https?:\/\/(wa\.me|api\.whatsapp|rzp\.io|pages\.razorpay))/.test(href) || /(^|\/)payment(?:\.html)?([?#]|$)/.test(href)) {
        e.preventDefault();window.alert('External contact and payments are disabled in Dev. Use the enquiry form or advisor chat.');
      }
    },true);
  }

  function reconcileWhatsAppLinks(root) {
    var links=root.querySelectorAll ? Array.from(root.querySelectorAll('a[href*="wa.me"],a[href*="api.whatsapp.com"]')) : [];
    if(root.matches && root.matches('a[href*="wa.me"],a[href*="api.whatsapp.com"]'))links.push(root);
    links.forEach(function(a){
      a.href='https://wa.me/919515175554'+(isAdmissionsDev?'?text='+encodeURIComponent('Edify Nuva Dev enquiry test only.'): '');
      a.setAttribute('aria-label',(isAdmissionsDev?'Dev WhatsApp test: ':'WhatsApp Edify Nuva: ')+'+91 9515175554');
      var label=(isAdmissionsDev?'Dev WhatsApp · ':'WhatsApp · ')+'+91 9515175554';
      if(!a.classList.contains('btn_whatsapp')&&!a.classList.contains('de-agent-contact')&&a.textContent!==label)a.textContent=label;
    });
  }
  reconcileWhatsAppLinks(document);
  new MutationObserver(function(mutations){mutations.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1)reconcileWhatsAppLinks(n);});});}).observe(document.body,{childList:true,subtree:true});

  // Give every page the same call action in the bottom-right corner: one round
  // Call button on desktop, with a round WhatsApp button beside it on phones.
  var mobileContactQuery = window.matchMedia('(max-width: 768px)');
  var mobileContactStyle = document.createElement('style');
  mobileContactStyle.textContent = 'html body .btn_caller[data-de-shared-contact]{position:fixed!important;top:auto!important;left:auto!important;width:48px!important;height:48px!important;margin:0!important;padding:0!important;border:1px solid rgba(255,255,255,.14)!important;border-radius:50%!important;display:flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;background:#0B0D12!important;box-shadow:0 10px 28px -10px rgba(14,10,20,.6)!important;color:#fff!important;cursor:pointer!important;text-decoration:none!important;animation:none!important;transition:background .18s,transform .18s!important}html body .btn_caller[data-de-shared-contact]:hover{background:#2b2335!important;transform:translateY(-1px)!important}html body .btn_caller[data-de-shared-contact]:focus-visible{outline:2px solid #1F45E0!important;outline-offset:3px!important}html body .btn_caller[data-de-shared-contact] img{display:none!important}html body .btn_caller[data-de-shared-contact]::before{content:""!important;position:static!important;display:block!important;width:20px!important;height:20px!important;background:#fff!important;-webkit-mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M22%2016.9v3a2%202%200%200%201-2.2%202%2019.8%2019.8%200%200%201-8.6-3.1%2019.5%2019.5%200%200%201-6-6A19.8%2019.8%200%200%201%202.1%204.2%202%202%200%200%201%204.1%202h3a2%202%200%200%201%202%201.7c.1%201%20.4%202%20.7%202.9a2%202%200%200%201-.4%202.1L8.1%2010a16%2016%200%200%200%206%206l1.3-1.3a2%202%200%200%201%202.1-.4c.9.3%201.9.6%202.9.7a2%202%200%200%201%201.6%201.9Z%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat!important;mask:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M22%2016.9v3a2%202%200%200%201-2.2%202%2019.8%2019.8%200%200%201-8.6-3.1%2019.5%2019.5%200%200%201-6-6A19.8%2019.8%200%200%201%202.1%204.2%202%202%200%200%201%204.1%202h3a2%202%200%200%201%202%201.7c.1%201%20.4%202%20.7%202.9a2%202%200%200%201-.4%202.1L8.1%2010a16%2016%200%200%200%206%206l1.3-1.3a2%202%200%200%201%202.1-.4c.9.3%201.9.6%202.9.7a2%202%200%200%201%201.6%201.9Z%22%2F%3E%3C%2Fsvg%3E") center/contain no-repeat!important}@media (min-width:769px){html body:not(#de-whatsapp-mobile-only) .btn_whatsapp{display:none!important}html body .btn_caller[data-de-shared-contact]{right:24px!important;bottom:24px!important;z-index:9998!important}html body .btn_caller[data-de-shared-contact] span{position:absolute!important;right:0!important;bottom:calc(100% + 8px)!important;top:auto!important;left:auto!important;width:auto!important;height:auto!important;margin:0!important;padding:7px 10px!important;border:0!important;border-radius:8px!important;display:block!important;background:#0B0D12!important;color:#fff!important;font:500 12.5px/1 "Red Hat Display",Arial,sans-serif!important;white-space:nowrap!important;box-shadow:none!important;transform:none!important;opacity:0!important;pointer-events:none!important;transition:opacity .15s!important}html body .btn_caller[data-de-shared-contact]:hover span,html body .btn_caller[data-de-shared-contact]:focus-visible span{opacity:1!important}}@media (max-width:768px){html,body{max-width:100vw!important;overflow-x:hidden!important}html body{padding-bottom:0!important}html body .btn_caller[data-de-shared-contact],html body .btn_whatsapp{bottom:calc(16px + env(safe-area-inset-bottom,0px))!important;z-index:10000!important}html body .btn_caller[data-de-shared-contact]{right:16px!important}html body .btn_whatsapp{position:fixed!important;top:auto!important;left:auto!important;right:74px!important;width:48px!important;height:48px!important;margin:0!important;padding:0!important;border:0!important;border-radius:50%!important;display:flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;background:#fff!important;box-shadow:0 10px 28px -10px rgba(14,10,20,.6)!important;cursor:pointer!important;text-decoration:none!important;animation:none!important}html body .btn_whatsapp img{position:static!important;display:block!important;width:48px!important;height:48px!important;object-fit:contain!important;filter:none!important;animation:none!important}html body .btn_whatsapp span,html body .btn_caller[data-de-shared-contact] span{position:absolute!important;width:1px!important;height:1px!important;margin:-1px!important;padding:0!important;border:0!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important}}@media (prefers-reduced-motion:reduce){html body .btn_caller[data-de-shared-contact]{transition:none!important}}';
  document.head.appendChild(mobileContactStyle);
  var callPanelStyle = document.createElement('style');
  callPanelStyle.textContent = '@keyframes deCallPanelRise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}html body .modal_caller[data-de-shared-call-panel]{display:none!important;position:fixed!important;right:24px!important;bottom:84px!important;left:auto!important;top:auto!important;width:300px!important;height:auto!important;margin:0!important;padding:0!important;border:0!important;border-radius:18px!important;overflow:hidden!important;background:#fff!important;box-shadow:0 28px 64px -18px rgba(20,15,10,.42),0 0 0 1px rgba(20,14,30,.05)!important;z-index:100010!important;transform:none!important}html body .modal_caller[data-de-shared-call-panel].active{display:block!important;animation:deCallPanelRise .22s cubic-bezier(.2,.8,.2,1) both!important}html body .modal_caller[data-de-shared-call-panel] .head_caller{position:relative!important;width:100%!important;height:auto!important;margin:0!important;padding:18px 52px 18px 22px!important;box-sizing:border-box!important;border-radius:0!important;background:#0B0D12!important}html body .modal_caller[data-de-shared-call-panel] .contact_txt_caller{position:static!important;display:block!important;color:#fff!important;font:700 15.5px/1.25 "Red Hat Display",Arial,sans-serif!important;letter-spacing:-.01em!important}html body .modal_caller[data-de-shared-call-panel] .close_call_btn_caller{position:absolute!important;right:14px!important;top:50%!important;left:auto!important;bottom:auto!important;width:30px!important;height:30px!important;margin:0!important;padding:0!important;border:0!important;border-radius:50%!important;display:flex!important;align-items:center!important;justify-content:center!important;background:rgba(255,255,255,.18)!important;background-image:none!important;color:#fff!important;font:400 27px/1 Arial,sans-serif!important;box-shadow:none!important;transform:translateY(-50%)!important;cursor:pointer!important;text-decoration:none!important;transition:background .15s ease!important}html body .modal_caller[data-de-shared-call-panel] .close_call_btn_caller:hover,html body .modal_caller[data-de-shared-call-panel] .close_call_btn_caller:focus-visible{background:rgba(255,255,255,.34)!important}html body .modal_caller[data-de-shared-call-panel] .content_caller{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:22px!important;width:auto!important;margin:0!important;padding:26px 22px 24px!important;box-sizing:border-box!important;text-align:center!important;background:#fff!important}html body .modal_caller[data-de-shared-call-panel] .de-call-country{display:block!important;margin:0!important;padding:0!important;color:inherit!important;text-transform:none!important;font:inherit!important;letter-spacing:normal!important}html body .modal_caller[data-de-shared-call-panel] .de-call-country-label{display:flex!important;align-items:center!important;justify-content:center!important;gap:7px!important;margin:0 0 9px!important;color:#777386!important;font:600 11px/1.2 "IBM Plex Mono",monospace!important;letter-spacing:.16em!important;text-transform:uppercase!important}html body .modal_caller[data-de-shared-call-panel] .de-call-flag{display:inline-flex!important;align-items:center!important;justify-content:center!important;font-size:17px!important;line-height:1!important;letter-spacing:0!important}html body .modal_caller[data-de-shared-call-panel] .popupNumber{display:block!important;margin:0!important;padding:0!important;background:none!important;-webkit-text-fill-color:#0B0D12!important;color:#0B0D12!important;font:700 24px/1.1 "Red Hat Display",Arial,sans-serif!important;letter-spacing:-.02em!important;text-decoration:none!important;transition:opacity .15s ease!important}html body .modal_caller[data-de-shared-call-panel] .popupNumber:hover{opacity:.82!important}html body .modal_caller[data-de-shared-call-panel].de-call-from-advisor{bottom:84px!important}@media (max-width:768px){html body .modal_caller[data-de-shared-call-panel],html body .modal_caller[data-de-shared-call-panel].de-call-from-advisor{right:16px!important;bottom:calc(76px + env(safe-area-inset-bottom,0px))!important;width:min(300px,calc(100vw - 32px))!important;max-height:calc(100dvh - 110px)!important;overflow:auto!important}}@media (prefers-reduced-motion:reduce){html body .modal_caller[data-de-shared-call-panel].active{animation:none!important}}';
  document.head.appendChild(callPanelStyle);

  var callPanelTrigger = null;
  var callTriggerSelector = ".btn_caller[data-de-shared-contact],.de-agent-contact-call";

  function closeCallPanel(returnFocus) {
    var panel = document.querySelector('.modal_caller[data-de-shared-call-panel]');
    var caller = callPanelTrigger;
    if (!panel || !panel.classList.contains('active')) return;
    panel.classList.remove('active');
    panel.setAttribute('aria-hidden', 'true');
    if (caller) caller.setAttribute('aria-expanded', 'false');
    if (returnFocus && caller && typeof caller.focus === 'function') caller.focus();
  }

  function ensureCallPanel(callerWidget) {
    var panel = document.querySelector('.modal_caller');
    if (!panel) {
      panel = document.createElement('div');
      panel.className = 'modal_caller';
      document.body.appendChild(panel);
    }
    if (!panel.hasAttribute('data-de-shared-call-panel')) {
      panel.setAttribute('data-de-shared-call-panel', 'true');
      panel.id = 'de-call-options';
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', 'Call Edify Nuva');
      panel.setAttribute('aria-hidden', 'true');
      panel.innerHTML = '<div class="head_caller"><span class="contact_txt_caller">Call Us</span><button class="close_call_btn_caller" type="button" aria-label="Close call options">&times;</button></div><div class="content_caller"><div class="de-call-country"><div class="de-call-country-label"><span class="de-call-flag" aria-hidden="true">🇮🇳</span><span>India</span></div><a class="popupNumber" aria-label="Call Edify Nuva India at +91 9963571616" href="tel:+919963571616">+91 9963571616</a></div><div class="de-call-country"><div class="de-call-country-label"><span class="de-call-flag" aria-hidden="true">🇺🇸</span><span>United States</span></div><a class="popupNumber" aria-label="Call Edify Nuva United States at +1 256 388 7766" href="tel:+12563887766">+1 256 388 7766</a></div></div>';
      panel.querySelector('.close_call_btn_caller').addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        closeCallPanel(true);
      });
    }

    if (callerWidget) {
      callerWidget.setAttribute('aria-haspopup', 'dialog');
      callerWidget.setAttribute('aria-controls', panel.id);
      callerWidget.setAttribute('aria-expanded', 'false');
    }
    return panel;
  }
  function openCallPanel(trigger) {
    var panel = ensureCallPanel();
    if (callPanelTrigger) callPanelTrigger.setAttribute('aria-expanded', 'false');
    callPanelTrigger = trigger;
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', panel.id);
    trigger.setAttribute('aria-expanded', 'true');
    panel.classList.toggle('de-call-from-advisor', trigger.classList.contains('de-agent-contact-call'));
    panel.classList.add('active');
    panel.setAttribute('aria-hidden', 'false');
    panel.querySelector('.close_call_btn_caller').focus();
  }
  function removeDesktopWhatsAppWidget() {
    if (mobileContactQuery.matches) return;
    document.querySelectorAll('.btn_whatsapp').forEach(function (widget) { widget.remove(); });
  }
  function ensureContactWidgets() {
    if (!document.body) return;

    if (mobileContactQuery.matches && !document.querySelector('.btn_whatsapp')) {
      var whatsAppWidget = document.createElement('a');
      whatsAppWidget.className = 'btn_whatsapp';
      whatsAppWidget.href = 'https://wa.me/919515175554';
      whatsAppWidget.target = '_blank';
      whatsAppWidget.rel = 'noopener';
      whatsAppWidget.setAttribute('aria-label', 'Chat with Edify Nuva on WhatsApp');
      whatsAppWidget.innerHTML = '<span>'+ (isAdmissionsDev?'Dev WhatsApp':'WhatsApp') +'</span><img src="/images/whatsapp.webp" alt="" width="30" height="30" decoding="async">';
      document.body.appendChild(whatsAppWidget);
    }

    var callerWidget = document.querySelector('.btn_caller');
    if (!callerWidget) {
      callerWidget = document.createElement('a');
      callerWidget.className = 'btn_caller';
      callerWidget.href = 'tel:+919963571616';
      callerWidget.setAttribute('data-de-shared-contact', 'call');
      callerWidget.innerHTML = '<span>Call Us</span><img src="/images/call_o_o-32.webp" srcset="/images/call_o_o-32.webp 1x, /images/call_o_o-64.webp 2x" alt="" width="30" height="30" decoding="async">';
      document.body.appendChild(callerWidget);
    }
    callerWidget.setAttribute('data-de-shared-contact', 'call');
    callerWidget.setAttribute('aria-label', 'Open call options');
    if (callerWidget.tagName !== 'A') {
      callerWidget.setAttribute('role', 'button');
      callerWidget.setAttribute('tabindex', '0');
    }
    ensureCallPanel(callerWidget);
    removeDesktopWhatsAppWidget();
  }

  // Capture legacy Call controls before their older direct-dial handlers.
  document.addEventListener('click', function (event) {
    var trigger = event.target.closest && event.target.closest(callTriggerSelector);
    if (!trigger) return;
    event.preventDefault();
    if (trigger.classList.contains('btn_caller')) event.stopPropagation();
    openCallPanel(trigger);
  }, true);
  document.addEventListener('click', function (event) {
    var panel = document.querySelector('.modal_caller[data-de-shared-call-panel].active');
    if (!panel || panel.contains(event.target)) return;
    if (event.target.closest && event.target.closest(callTriggerSelector)) return;
    closeCallPanel(false);
  });
  document.addEventListener('keydown', function (event) {
    var trigger = event.target.closest && event.target.closest(callTriggerSelector);
    if (trigger && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      event.stopPropagation();
      openCallPanel(trigger);
      return;
    }
    if (event.key === 'Escape' && document.querySelector('.modal_caller[data-de-shared-call-panel].active')) {
      event.preventDefault();
      event.stopPropagation();
      closeCallPanel(true);
    }
  }, true);
  var desktopWhatsAppObserver = new MutationObserver(function (mutations) {
    if (mobileContactQuery.matches) return;
    mutations.forEach(function (mutation) {
      mutation.addedNodes.forEach(function (node) {
        if (node.nodeType !== 1) return;
        if (node.matches && node.matches('.btn_whatsapp')) node.remove();
        else if (node.querySelectorAll) node.querySelectorAll('.btn_whatsapp').forEach(function (widget) { widget.remove(); });
      });
    });
  });
  desktopWhatsAppObserver.observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureContactWidgets, { once: true });
  } else {
    ensureContactWidgets();
  }
  if (mobileContactQuery.addEventListener) mobileContactQuery.addEventListener('change', ensureContactWidgets);
  else if (mobileContactQuery.addListener) mobileContactQuery.addListener(ensureContactWidgets);

  var isProductionAnalyticsHost = hostname === 'edifynuva.com' || hostname === 'www.edifynuva.com';
  var isAnalyticsHost = !isAdmissionsDev && (isProductionAnalyticsHost || hostname === 'dev.edifynuva.com' ||
    /^edifynuva-website-git-(?:dev|prod)-[a-z0-9-]+\.vercel\.app$/.test(hostname));

  // Analytics preference UI is paused. Keep storage denied for every visitor,
  // including returning visitors with an older saved grant.
  window.deAnalyticsAllowed = false;
  if (isAnalyticsHost) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

    window.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
      wait_for_update: 500
    });
    function removeAnalyticsCookies() {
      // Remove accessible legacy GA cookies while preserving unrelated site cookies.
      document.cookie.split(';').forEach(function (cookie) {
        var name = cookie.split('=')[0].trim();
        if (!/^_ga(?:_|$)/.test(name)) return;
        ['', hostname, '.edifynuva.com'].forEach(function (domain) {
          document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure' +
            (domain ? '; Domain=' + domain : '');
        });
      });
    }
    removeAnalyticsCookies();

    window.gtag('set', 'ads_data_redaction', true);
    window.gtag('set', 'url_passthrough', false);
    window.gtag('set', 'allow_google_signals', false);
    window.gtag('set', 'allow_ad_personalization_signals', false);
    window.gtag('js', new Date());

    var analyticsScript = document.createElement('script');
    analyticsScript.async = true;
    if (isProductionAnalyticsHost) {
      // GTM configures G-N35E9HQ187 and sends the single initial page view.
      // Keep gtag() available for the existing bounded interaction events.
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      analyticsScript.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-PR68MSM3';
      document.documentElement.setAttribute('data-de-tag-manager', 'GTM-PR68MSM3');
    } else {
      window.gtag('config', 'G-VGHPXLV5W5', {
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        send_page_view: true
      });
      analyticsScript.src = 'https://www.googletagmanager.com/gtag/js?id=G-VGHPXLV5W5';
    }
    document.head.appendChild(analyticsScript);
    document.documentElement.setAttribute('data-de-analytics', 'consent-mode-ga4');
  }

  // Sitewide interaction measurement respecting the Google tag consent state. The module records only
  // bounded page and UI labels; it does not use cookies or browser storage.
  var measurementScript = document.createElement('script');
  measurementScript.src = '/js/de-measurement.js?v=20260830-phase4';
  measurementScript.defer = true;
  document.head.appendChild(measurementScript);

  // Keep a visible path from employer feedback to the site's attribution and
  // correction policy without changing the approved testimonial copy.
  document.querySelectorAll('h2').forEach(function (heading) {
    if (!/employers say/i.test(heading.textContent || '')) return;
    var section = heading.closest('section, [id]') || heading.parentElement;
    if (!section || section.querySelector('.de-testimonial-standard')) return;
    var note = document.createElement('p');
    note.className = 'de-testimonial-standard';
    note.style.cssText = 'max-width:760px;margin:14px auto 0;text-align:center;color:#5C6270;font-size:13px;line-height:1.55';
    var base = document.body.dataset.base || '';
    note.innerHTML = 'Employer feedback is published with the displayed attribution. <a href="' + base + 'website-facts.html" style="color:#1F45E0;font-weight:700">See our testimonial and correction standards</a>.';
    var anchor = heading.parentElement;
    anchor.insertAdjacentElement('afterend', note);
  });

  // The owned Edify Nuva Sales Agent runs on Production, Dev and Test (plus
  // localhost). The new Production project uses the private CRM visitor
  // proxy for approved public knowledge; model credentials stay on AWS.
  // The owned widget supports desktop, tablet and mobile layouts.
  //
  // Intercom stays Dev-only. It is reachable there on the paths the agent
  // excludes (privacy, terms, signin, payment, thankyou) where a human-support
  // widget is still appropriate. Production loads no Intercom on any path.
  // Reverting is one edit: drop isProdHost from isAgentHost.
  var isTestHost = hostname === 'test.edifynuva.com' ||
    hostname === 'localhost' || hostname === '127.0.0.1' ||
    /^edifynuva-website-git-test-[a-z0-9-]+\.vercel\.app$/.test(hostname);
  var isDevHost = isAdmissionsDev || hostname === 'dev.edifynuva.com' ||
    /^edifynuva-website-git-dev-[a-z0-9-]+\.vercel\.app$/.test(hostname);
  var isProdHost = hostname === 'edifynuva-agentic-website-production.vercel.app' ||
    /^edifynuva-agentic-website-production-[a-z0-9-]+\.vercel\.app$/.test(hostname) ||
    hostname === 'edifynuva.com' ||
    hostname === 'www.edifynuva.com' ||
    /^edifynuva-website-git-prod-[a-z0-9-]+\.vercel\.app$/.test(hostname);
  var isAgentHost = isTestHost || isDevHost || isProdHost;
  var agentExcludedPath = /^\/(privacy|terms|signin|payment|thankyou)(?:\.html)?\/?$/.test(window.location.pathname);
  if (!window.matchMedia) return;

  var desktopQuery = window.matchMedia('(min-width: 1024px) and (pointer: fine)');

  if (isAgentHost && !agentExcludedPath) {
    var testControlStyle = document.createElement('style');
    testControlStyle.textContent = '@media(min-width:769px){.btn_whatsapp{display:none!important}}';
    document.head.appendChild(testControlStyle);
    var agentStyle = document.createElement('link');
    agentStyle.rel = 'stylesheet';
    agentStyle.href = '/css/de-sales-agent.css?v=20261009-inpage-v3';
    document.head.appendChild(agentStyle);
    var agentScript = document.createElement('script');
    agentScript.src = '/js/de-sales-agent.js?v=20261009-inpage-v3';
    agentScript.defer = true;
    document.head.appendChild(agentScript);
    document.documentElement.setAttribute('data-de-sales-agent', isTestHost ? 'test' : isDevHost ? 'dev' : 'prod');
    return;
  }

  if (isAdmissionsDev || !isDevHost) return;
  var appId = 'dyq0ysve';
  var loaded = false;

  function settings() {
    return {
      api_base: 'https://api-iam.intercom.io',
      app_id: appId
    };
  }

  function loadDesktopMessenger() {
    if (!desktopQuery.matches) return;
    document.documentElement.setAttribute('data-intercom-desktop', 'enabled');
    window.intercomSettings = settings();

    if (loaded) {
      if (typeof window.Intercom === 'function') window.Intercom('boot', settings());
      return;
    }

    loaded = true;
    var existing = window.Intercom;
    if (typeof existing === 'function') {
      existing('update', window.intercomSettings);
      return;
    }

    var queue = function () { queue.c(arguments); };
    queue.q = [];
    queue.c = function (args) { queue.q.push(args); };
    window.Intercom = queue;

    var insertScript = function () {
      var script = document.createElement('script');
      script.type = 'text/javascript';
      script.async = true;
      script.src = 'https://widget.intercom.io/widget/' + appId;
      var firstScript = document.getElementsByTagName('script')[0];
      firstScript.parentNode.insertBefore(script, firstScript);
    };

    if (document.readyState === 'complete') insertScript();
    else window.addEventListener('load', insertScript, { once: true });
  }

  function handleDesktopChange(event) {
    if (event.matches) {
      loadDesktopMessenger();
      return;
    }
    document.documentElement.removeAttribute('data-intercom-desktop');
    if (loaded && typeof window.Intercom === 'function') window.Intercom('shutdown');
  }

  loadDesktopMessenger();
  if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', handleDesktopChange);
  else if (desktopQuery.addListener) desktopQuery.addListener(handleDesktopChange);
})();
