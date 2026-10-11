(function () {
  'use strict';

  var hostname = window.location.hostname.toLowerCase();
  var isAdmissionsDev = hostname === 'edifynuva-admissions-website-dev.vercel.app' || /^edifynuva-admissions-website-[a-z0-9-]+\.vercel\.app$/.test(hostname);
  if (isAdmissionsDev) {
    var banner=document.createElement('div');
    banner.textContent='Edify Nuva · Dev testing — synthetic enquiries only. WhatsApp: +91 9515175554; CRM messages are restricted to approved test recipients.';
    banner.setAttribute('role','note');
    banner.style.cssText='background:#311159;color:#fff;text-align:center;padding:10px 16px;font:600 13px/1.5 Arial;position:relative;z-index:999';
    document.body.prepend(banner);
    if (/^\/thankyou(?:\.html)?$/.test(location.pathname)) {
      try {var number=sessionStorage.getItem('edify_enquiry_number');if(/^LEAD-\d+$/.test(number || '')){var receipt=document.createElement('p');receipt.textContent='Your enquiry reference: '+number;receipt.style.cssText='text-align:center;padding:16px;font-weight:700';banner.after(receipt);}}catch(_){}
    }
    var meta=document.createElement('meta');meta.name='robots';meta.content='noindex,nofollow,noarchive';document.head.appendChild(meta);
    document.addEventListener('click',function(e){
      var a=e.target.closest('a');if(!a)return;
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

  // Give every page the same India call action. Mobile keeps the combined
  // WhatsApp + Call Us bar; desktop uses the homepage Call Us pill everywhere.
  var mobileContactQuery = window.matchMedia('(max-width: 768px)');
  var mobileContactStyle = document.createElement('style');
  mobileContactStyle.textContent = '@keyframes deCallPulse{0%,100%{transform:scale(1);box-shadow:0 8px 24px rgba(199,25,122,.4)}50%{transform:scale(1.08);box-shadow:0 14px 36px rgba(199,25,122,.55),0 0 0 10px rgba(199,25,122,.15)}}@keyframes deCallShake{0%,55%,100%{transform:rotate(0) scale(1)}10%{transform:rotate(-18deg) scale(1.18)}20%{transform:rotate(16deg) scale(1.18)}30%{transform:rotate(-14deg) scale(1.18)}40%{transform:rotate(12deg) scale(1.18)}50%{transform:rotate(0) scale(1)}}@media (min-width:769px){html body:not(#de-whatsapp-mobile-only) .btn_whatsapp{display:none!important}html body .btn_caller[data-de-shared-contact]{position:fixed!important;right:26px!important;bottom:24px!important;left:auto!important;top:auto!important;width:64px!important;height:64px!important;margin:0!important;padding:0!important;border:0!important;border-radius:50%!important;display:flex!important;align-items:center!important;justify-content:center!important;background:linear-gradient(135deg,#1f3fcf 0%,#6b1fb8 50%,#c7197a 100%)!important;box-shadow:0 8px 24px rgba(199,25,122,.4)!important;z-index:9998!important;cursor:pointer!important;text-decoration:none!important;animation:deCallPulse 2.4s ease-in-out infinite!important;animation-delay:1.2s!important}html body .btn_caller[data-de-shared-contact]:hover{transform:scale(1.1)!important;animation-play-state:paused!important}html body .btn_caller[data-de-shared-contact] span{position:absolute!important;right:100%!important;top:50%!important;width:140px!important;height:38px!important;margin:0!important;padding:0 14px!important;border:1.5px solid #6b46e5!important;border-right:0!important;border-radius:12px 0 0 12px!important;display:flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;background:#fff!important;color:#16151c!important;font:600 15px/1 "Inter Tight",Arial,sans-serif!important;white-space:nowrap!important;transform:translateY(-50%)!important;box-shadow:0 4px 12px rgba(0,0,0,.08)!important}html body .btn_caller[data-de-shared-contact] img{position:static!important;display:block!important;width:32px!important;height:32px!important;object-fit:contain!important;filter:drop-shadow(0 1px 2px rgba(0,0,0,.25))!important;animation:deCallShake 2.8s ease-in-out infinite!important;animation-delay:1.4s!important;transform-origin:center!important}html body .btn_caller[data-de-shared-contact]:focus-visible{outline:3px solid #1f3fcf!important;outline-offset:4px!important}}@media (max-width:768px){html,body{max-width:100vw!important;overflow-x:hidden!important}html body{padding-bottom:60px!important}html body .btn_whatsapp,html body .btn_caller{position:fixed!important;bottom:0!important;top:auto!important;width:50%!important;height:60px!important;margin:0!important;padding:0 12px!important;border:0!important;border-radius:0!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:10px!important;box-sizing:border-box!important;color:#fff!important;text-decoration:none!important;font:600 16.5px/1.2 "Inter Tight",Arial,sans-serif!important;box-shadow:0 -6px 20px rgba(0,0,0,.18)!important;z-index:10000!important;cursor:pointer!important}html body .btn_whatsapp{left:0!important;right:auto!important;background:linear-gradient(135deg,#25d366 0%,#128c7e 100%)!important}html body .btn_caller{left:50%!important;right:0!important;background:linear-gradient(135deg,#1f3fcf 0%,#6b1fb8 55%,#c7197a 100%)!important}html body .btn_caller::before{content:""!important;position:absolute!important;left:0!important;top:18%!important;width:1px!important;height:64%!important;background:rgba(255,255,255,.22)!important}html body .btn_whatsapp span,html body .btn_caller span{position:static!important;display:inline-flex!important;align-items:center!important;width:auto!important;height:auto!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;color:#fff!important;font:600 16.5px/1.2 "Inter Tight",Arial,sans-serif!important;letter-spacing:.01em!important;transform:none!important}html body .btn_whatsapp span::before{content:none!important;display:none!important}html body .btn_whatsapp img,html body .btn_caller img{position:static!important;display:block!important;width:30px!important;height:30px!important;object-fit:contain!important;filter:drop-shadow(0 1px 2px rgba(0,0,0,.2))!important}}@media (prefers-reduced-motion:reduce){html body .btn_caller[data-de-shared-contact],html body .btn_caller[data-de-shared-contact] img{animation:none!important}}';
  document.head.appendChild(mobileContactStyle);
  var callPanelStyle = document.createElement('style');
  callPanelStyle.textContent = '@keyframes deCallPanelRise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}@media (min-width:769px){html body .modal_caller[data-de-shared-call-panel]{display:none!important;position:fixed!important;right:24px!important;bottom:102px!important;left:auto!important;top:auto!important;width:320px!important;height:auto!important;margin:0!important;padding:0!important;border:0!important;border-radius:18px!important;overflow:hidden!important;background:#fff!important;box-shadow:0 28px 64px -18px rgba(20,15,10,.42),0 0 0 1px rgba(20,14,30,.05)!important;z-index:9999!important;transform:none!important}html body .modal_caller[data-de-shared-call-panel].active{display:block!important;animation:deCallPanelRise .22s cubic-bezier(.2,.8,.2,1) both!important}html body .modal_caller[data-de-shared-call-panel] .head_caller{position:relative!important;width:100%!important;height:auto!important;margin:0!important;padding:18px 52px 18px 22px!important;box-sizing:border-box!important;border-radius:0!important;background:linear-gradient(100deg,#5a44ef 0%,#a12fd6 52%,#e6239a 100%)!important}html body .modal_caller[data-de-shared-call-panel] .contact_txt_caller{position:static!important;display:block!important;color:#fff!important;font:700 15.5px/1.25 "Inter Tight",Arial,sans-serif!important;letter-spacing:-.01em!important}html body .modal_caller[data-de-shared-call-panel] .close_call_btn_caller{position:absolute!important;right:14px!important;top:50%!important;left:auto!important;bottom:auto!important;width:30px!important;height:30px!important;margin:0!important;padding:0!important;border:0!important;border-radius:50%!important;display:flex!important;align-items:center!important;justify-content:center!important;background:rgba(255,255,255,.18)!important;background-image:none!important;color:#fff!important;font:400 27px/1 Arial,sans-serif!important;box-shadow:none!important;transform:translateY(-50%)!important;cursor:pointer!important;text-decoration:none!important;transition:background .15s ease!important}html body .modal_caller[data-de-shared-call-panel] .close_call_btn_caller:hover,html body .modal_caller[data-de-shared-call-panel] .close_call_btn_caller:focus-visible{background:rgba(255,255,255,.34)!important}html body .modal_caller[data-de-shared-call-panel] .content_caller{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:22px!important;width:auto!important;margin:0!important;padding:26px 22px 24px!important;box-sizing:border-box!important;text-align:center!important;background:#fff!important}html body .modal_caller[data-de-shared-call-panel] .de-call-country{display:block!important;margin:0!important;padding:0!important;color:inherit!important;text-transform:none!important;font:inherit!important;letter-spacing:normal!important}html body .modal_caller[data-de-shared-call-panel] .de-call-country-label{display:flex!important;align-items:center!important;justify-content:center!important;gap:7px!important;margin:0 0 9px!important;color:#777386!important;font:600 11px/1.2 "JetBrains Mono",monospace!important;letter-spacing:.16em!important;text-transform:uppercase!important}html body .modal_caller[data-de-shared-call-panel] .de-call-flag{display:inline-flex!important;align-items:center!important;justify-content:center!important;font-size:17px!important;line-height:1!important;letter-spacing:0!important}html body .modal_caller[data-de-shared-call-panel] .popupNumber{display:block!important;margin:0!important;padding:0!important;background:linear-gradient(100deg,#3348dc 0%,#7131d4 52%,#db218f 100%)!important;-webkit-background-clip:text!important;background-clip:text!important;-webkit-text-fill-color:transparent!important;color:transparent!important;font:800 28px/1.05 "Inter Tight",Arial,sans-serif!important;letter-spacing:-.02em!important;text-decoration:none!important;transition:opacity .15s ease!important}html body .modal_caller[data-de-shared-call-panel] .popupNumber:hover{opacity:.82!important}}@media (max-width:768px){html body .modal_caller[data-de-shared-call-panel]{display:none!important}}@media (prefers-reduced-motion:reduce){html body .modal_caller[data-de-shared-call-panel].active{animation:none!important}}';
  document.head.appendChild(callPanelStyle);

  function closeCallPanel(returnFocus) {
    var panel = document.querySelector('.modal_caller[data-de-shared-call-panel]');
    var caller = document.querySelector('.btn_caller[data-de-shared-contact]');
    if (!panel) return;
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
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', 'Call Edify Nuva');
      panel.setAttribute('aria-hidden', 'true');
      panel.innerHTML = '<div class="head_caller"><span class="contact_txt_caller">Call Us</span><button class="close_call_btn_caller" type="button" aria-label="Close call options">&times;</button></div><div class="content_caller"><div class="de-call-country"><div class="de-call-country-label"><span class="de-call-flag" aria-hidden="true">🇮🇳</span><span>India</span></div><a class="popupNumber" aria-label="Call Edify Nuva India at +91 9963471616" href="tel:+919963471616">+91 9963471616</a></div><div class="de-call-country"><div class="de-call-country-label"><span class="de-call-flag" aria-hidden="true">🇺🇸</span><span>United States</span></div><a class="popupNumber" aria-label="Call Edify Nuva United States at +1 256 388 7766" href="tel:+12563887766">+1 256 388 7766</a></div></div>';
      panel.querySelector('.close_call_btn_caller').addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        closeCallPanel(true);
      });
    }

    callerWidget.setAttribute('aria-haspopup', 'dialog');
    callerWidget.setAttribute('aria-expanded', panel.classList.contains('active') ? 'true' : 'false');
    if (!callerWidget.hasAttribute('data-de-call-panel-bound')) {
      callerWidget.setAttribute('data-de-call-panel-bound', 'true');
      callerWidget.addEventListener('click', function (event) {
        if (mobileContactQuery.matches) return;
        event.preventDefault();
        event.stopPropagation();
        panel.classList.add('active');
        panel.setAttribute('aria-hidden', 'false');
        callerWidget.setAttribute('aria-expanded', 'true');
        var closeButton = panel.querySelector('.close_call_btn_caller');
        if (closeButton && typeof closeButton.focus === 'function') closeButton.focus();
      }, true);
    }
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
      callerWidget.href = 'tel:+919963471616';
      callerWidget.setAttribute('data-de-shared-contact', 'call');
      callerWidget.innerHTML = '<span>Call Us</span><img src="/images/call_o_o-32.webp" srcset="/images/call_o_o-32.webp 1x, /images/call_o_o-64.webp 2x" alt="" width="30" height="30" decoding="async">';
      document.body.appendChild(callerWidget);
    }
    callerWidget.setAttribute('data-de-shared-contact', 'call');
    callerWidget.setAttribute('aria-label', 'Call Edify Nuva India at +91 9963471616');
    if (callerWidget.tagName !== 'A') {
      callerWidget.setAttribute('role', 'button');
      callerWidget.setAttribute('tabindex', '0');
    }
    if (!callerWidget.hasAttribute('data-de-mobile-call-bound')) {
      callerWidget.setAttribute('data-de-mobile-call-bound', 'true');
      callerWidget.addEventListener('click', function (event) {
        if (!mobileContactQuery.matches) return;
        event.preventDefault();
        window.location.href = 'tel:+919963471616';
      });
      callerWidget.addEventListener('keydown', function (event) {
        if (!mobileContactQuery.matches || (event.key !== 'Enter' && event.key !== ' ')) return;
        event.preventDefault();
        window.location.href = 'tel:+919963471616';
      });
    }
    ensureCallPanel(callerWidget);
    removeDesktopWhatsAppWidget();
  }

  document.addEventListener('click', function (event) {
    if (mobileContactQuery.matches) return;
    var panel = document.querySelector('.modal_caller[data-de-shared-call-panel].active');
    if (!panel || panel.contains(event.target)) return;
    if (event.target.closest && event.target.closest('.btn_caller[data-de-shared-contact]')) return;
    closeCallPanel(false);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeCallPanel(true);
  });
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

  // Storage is denied until the visitor explicitly allows analytics.
  // Advertising remains denied for every choice. Restore a valid saved choice
  // before loading the Google tag so returning visitors use the correct state.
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
    var consentKey = 'edify_nuva_analytics_consent_v1';
    var consentLifetime = 180 * 24 * 60 * 60 * 1000;
    function savedConsent() {
      try {
        var record = JSON.parse(window.localStorage.getItem(consentKey));
        if (record && record.version === 1 &&
            (record.choice === 'granted' || record.choice === 'denied') &&
            typeof record.savedAt === 'number' && record.savedAt <= Date.now() &&
            Date.now() - record.savedAt < consentLifetime) return record.choice;
      } catch (_) { /* A blocked store never implies permission. */ }
      return null;
    }
    var analyticsChoice = savedConsent();
    function updateAnalyticsConsent(choice) {
      window.deAnalyticsAllowed = choice === 'granted';
      window.gtag('consent', 'update', {
        analytics_storage: window.deAnalyticsAllowed ? 'granted' : 'denied',
        ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
      });
    }
    if (analyticsChoice) updateAnalyticsConsent(analyticsChoice);

    function removeAnalyticsCookies() {
      // Remove only GA cookies belonging to this site when permission is withdrawn.
      document.cookie.split(';').forEach(function (cookie) {
        var name = cookie.split('=')[0].trim();
        if (!/^_ga(?:_|$)/.test(name)) return;
        ['', hostname, '.edifynuva.com'].forEach(function (domain) {
          document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure' +
            (domain ? '; Domain=' + domain : '');
        });
      });
    }
    function mountAnalyticsChoices() {
      if (document.getElementById('de-analytics-choice')) return;
      var style = document.createElement('style');
      style.textContent = '#de-analytics-choice{position:fixed;left:20px;bottom:78px;z-index:10002;box-sizing:border-box;width:min(540px,calc(100vw - 40px));max-height:calc(100dvh - 110px);overflow:auto;padding:22px;border:1px solid #d7cfdf;border-radius:18px;background:#fff;color:#17121e;box-shadow:0 12px 48px #17121e26;font:15px/1.5 "Inter Tight",Arial,sans-serif}#de-analytics-choice[hidden]{display:none}#de-analytics-choice h2{font:700 22px/1.2 "Inter Tight",Arial,sans-serif;margin:0 0 10px;color:#17121e}#de-analytics-choice p{font:inherit;margin:0 0 14px;color:#51475e}#de-analytics-choice a{color:#6b1fb8;text-decoration:underline}#de-analytics-choice .de-analytics-actions{display:flex;flex-wrap:wrap;gap:10px}#de-analytics-choice button,#de-analytics-settings{font:600 14px/1.3 "Inter Tight",Arial,sans-serif;border:1px solid #6b1fb8;border-radius:10px;padding:11px 16px;background:#fff;color:#5c2199;cursor:pointer}#de-analytics-choice button{flex:1}#de-analytics-choice button:hover,#de-analytics-settings:hover{background:#f4eefb}#de-analytics-choice button:focus-visible,#de-analytics-settings:focus-visible{outline:3px solid #1f3fcf;outline-offset:3px}#de-analytics-settings{position:fixed;left:20px;bottom:20px;z-index:9997;box-shadow:0 2px 12px #17121e18}#de-analytics-status{font-size:13px!important}#de-analytics-close{display:block;margin-top:12px;width:100%}#de-analytics-close[hidden]{display:none}@media(max-width:768px){#de-analytics-choice{left:12px;bottom:118px;width:calc(100vw - 24px);max-height:calc(100dvh - 142px);padding:18px}#de-analytics-settings{left:12px;bottom:70px;padding:8px 12px}}';
      document.head.appendChild(style);
      var panel = document.createElement('section');
      panel.id = 'de-analytics-choice';
      panel.setAttribute('aria-labelledby', 'de-analytics-heading');
      panel.hidden = !!analyticsChoice;
      panel.innerHTML = '<h2 id="de-analytics-heading">Analytics cookies</h2><p>May we use Google Analytics cookies to understand how visitors use our website and improve our programs? You can use the site either way. Advertising cookies stay off. <a href="/privacy#analytics">Privacy details</a>.</p><p id="de-analytics-status" aria-live="polite"></p><div class="de-analytics-actions"><button type="button" data-choice="denied">Decline analytics</button><button type="button" data-choice="granted">Allow analytics</button></div><button type="button" id="de-analytics-close" hidden>Close settings</button>';
      var settings = document.createElement('button');
      settings.type = 'button';
      settings.id = 'de-analytics-settings';
      settings.textContent = 'Cookie settings';
      settings.setAttribute('aria-controls', panel.id);
      function renderChoice() {
        settings.setAttribute('aria-expanded', String(!panel.hidden));
        panel.querySelector('#de-analytics-status').textContent = analyticsChoice
          ? 'Your current choice: analytics cookies ' + (analyticsChoice === 'granted' ? 'allowed.' : 'declined.')
          : 'Your choice is saved on this browser for up to 180 days.';
        panel.querySelector('#de-analytics-close').hidden = !analyticsChoice;
      }
      settings.addEventListener('click', function () {
        panel.hidden = false;
        renderChoice();
        panel.querySelector('[data-choice="denied"]').focus();
      });
      function closeChoices() { panel.hidden = true; renderChoice(); settings.focus(); }
      panel.querySelector('#de-analytics-close').addEventListener('click', closeChoices);
      panel.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && analyticsChoice) { event.preventDefault(); closeChoices(); }
      });
      panel.querySelectorAll('[data-choice]').forEach(function (button) {
        button.addEventListener('click', function () {
          analyticsChoice = button.getAttribute('data-choice');
          try {
            window.localStorage.setItem(consentKey, JSON.stringify({ version: 1, choice: analyticsChoice, savedAt: Date.now() }));
          } catch (_) { /* Honor the choice for this page even when storage is blocked. */ }
          updateAnalyticsConsent(analyticsChoice);
          if (analyticsChoice === 'denied') removeAnalyticsCookies();
          closeChoices();
        });
      });
      document.body.appendChild(panel);
      document.body.appendChild(settings);
      renderChoice();
      window.addEventListener('storage', function (event) {
        if (event.key !== consentKey && event.key !== null) return;
        analyticsChoice = savedConsent();
        updateAnalyticsConsent(analyticsChoice);
        if (analyticsChoice !== 'granted') removeAnalyticsCookies();
        panel.hidden = !!analyticsChoice;
        renderChoice();
      });
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mountAnalyticsChoices, { once: true });
    } else mountAnalyticsChoices();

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
    note.style.cssText = 'max-width:760px;margin:14px auto 0;text-align:center;color:#6b5e74;font-size:13px;line-height:1.55';
    var base = document.body.dataset.base || '';
    note.innerHTML = 'Employer feedback is published with the displayed attribution. <a href="' + base + 'website-facts.html" style="color:#6b1fb8;font-weight:700">See our testimonial and correction standards</a>.';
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
