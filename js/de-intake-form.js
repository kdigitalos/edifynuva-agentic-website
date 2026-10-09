/**
 * Edify Nuva — sitewide intake form.
 *
 * How it plugs in:
 *   Every page already has a `<div id="freshworks_form_overlay">` shell in the
 *   footer with the Freshworks close button. This script:
 *     - Finds that shell (or builds one if missing).
 *     - Injects the DE intake form <form> inside it.
 *     - Exposes window.openFreshworksPopup() so all existing buttons keep working.
 *     - Redirects to /thankyou.html on successful submission.
 *
 *   Loaded lazily by js/main.js the first time openFreshworksPopup() is called,
 *   so it doesn't affect first-paint on any page.
 *
 * Config (optional, via <html data-*> or <body data-*>):
 *   data-intake-thankyou   Override the thank-you URL for this page
 *   data-intake-endpoint   Override the same-origin intake endpoint
 *   data-intake-source     Override sourceLabel sent to CRM
 *
 * The script derives a sensible default thankyou URL from the current page
 * depth (../thankyou.html for /programs/, /courses/, /demos/, else thankyou.html).
 */
(function () {
  'use strict';

  if (window.__deIntakeFormLoaded) return;
  window.__deIntakeFormLoaded = true;

  var DEFAULTS = {
    endpoint:    '/api/intake',
    sourceLabel: 'Website form'
  };

  // Guess a safe relative thankyou URL for pages served from /programs/, /courses/, /demos/
  // vs. the site root, so it works whether we're on a static preview or the live host.
  function defaultThankyouUrl() {
    var path = (location.pathname || '/').toLowerCase();
    if (/^\/(programs|courses|demos)\//.test(path)) return '../thankyou.html';
    return 'thankyou.html';
  }

  function readCfg() {
    var root = document.documentElement;
    var body = document.body || {};
    function pick(name) {
      return (root.dataset && root.dataset[name]) || (body.dataset && body.dataset[name]) || '';
    }
    return {
      endpoint:     pick('intakeEndpoint') || DEFAULTS.endpoint,
      thankyouUrl: pick('intakeThankyou') || defaultThankyouUrl(),
      sourceLabel: pick('intakeSource')  || DEFAULTS.sourceLabel
    };
  }

  var STYLE_ID = 'de-intake-form-style';
  var STYLE_CSS = [
    '.freshworks_form_overlay_content{max-height:calc(100dvh - 32px);overflow-y:auto;width:min(520px,calc(100vw - 24px))!important;box-sizing:border-box}',
    '#de_intake_form input,#de_intake_form select{min-width:0;box-sizing:border-box;width:100%}',
    '#de_intake_form .de-consent{display:flex;flex-direction:row;align-items:flex-start;gap:8px;font-weight:400;font-size:12px;line-height:1.5}',
    '#de_intake_form .de-consent input{width:18px;height:18px;flex:0 0 18px;padding:0;margin:2px 0 0}',
    '#de_intake_form{display:flex;flex-direction:column;gap:14px;padding:22px 24px 24px;font-family:inherit}',
    '#de_intake_form[hidden]{display:none}',
    '#de_intake_form label{display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--ink,#0E0A14);font-weight:600;letter-spacing:.01em}',
    '#de_intake_form .req{color:var(--magenta,#C7197A);margin-left:2px}',
    '#de_intake_form input,#de_intake_form select{',
    '  border:1px solid var(--rule,#E7E1DA);border-radius:10px;padding:12px 14px;',
    '  font:inherit;font-size:16px;color:var(--ink,#0E0A14);background:#fff;',
    '  transition:border-color .15s,box-shadow .15s;',
    '}',
    '#de_intake_form input:focus,#de_intake_form select:focus{',
    '  outline:none;border-color:var(--violet,#6B1FB8);',
    '  box-shadow:0 0 0 3px rgba(107,31,184,.12)',
    '}',
    '#de_intake_form .phone-row{display:grid;grid-template-columns:108px 1fr;gap:8px}',
    '#de_intake_form .phone-row select{padding:12px 8px}',
    '#de_intake_form button[type=submit]{',
    '  margin-top:6px;padding:13px 22px;border:none;border-radius:99px;',
    '  background:linear-gradient(135deg,var(--violet,#6B1FB8),var(--magenta,#C7197A));',
    '  color:#fff;font:inherit;font-size:14.5px;font-weight:600;letter-spacing:.01em;',
    '  cursor:pointer;transition:transform .15s,opacity .2s',
    '}',
    '#de_intake_form button[type=submit]:hover{transform:translateY(-1px)}',
    '#de_intake_form button[type=submit]:disabled{opacity:.6;cursor:not-allowed;transform:none}',
    '#de_intake_status{font-size:13px;min-height:18px;margin-top:2px;line-height:1.4}',
    '#de_intake_status.ok{color:var(--en-success,#147A58)}',
    '#de_intake_status.err{color:var(--en-error,#B42335)}',
    '#de_intake_form .hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}'
  ].join('');

  var FORM_HTML = ''
    + '<form id="de_intake_form" novalidate>'
    +   '<label>'
    +     '<span>Full name <span class="req">*</span></span>'
    +     '<input name="name" type="text" required autocomplete="name" placeholder="Your full name" maxlength="120" />'
    +   '</label>'
    +   '<label>'
    +     '<span>Mobile <span class="req">*</span></span>'
    +     '<span class="phone-row">'
    +       '<select name="phoneCountryCode" aria-label="Country calling code" required>'
    +         '<option value="+91" selected>🇮🇳 +91</option>'
    +         '<option value="+1">🇺🇸 +1</option>'
    +         '<option value="+44">🇬🇧 +44</option>'
    +         '<option value="+61">🇦🇺 +61</option>'
    +         '<option value="+65">🇸🇬 +65</option>'
    +         '<option value="+971">🇦🇪 +971</option>'
    +         '<option value="+974">🇶🇦 +974</option>'
    +         '<option value="+966">🇸🇦 +966</option>'
    +         '<option value="+49">🇩🇪 +49</option>'
    +         '<option value="+33">🇫🇷 +33</option>'
    +         '<option value="+254">🇰🇪 +254</option>'
    +       '</select>'
    +       '<input name="phone" aria-label="Mobile number" type="tel" required autocomplete="tel" inputmode="tel" placeholder="89775 32244" maxlength="15" />'
    +     '</span>'
    +   '</label>'
    +   '<label><span>Email (optional)</span><input name="email" type="email" autocomplete="email" maxlength="254"></label>'
    +   '<label><span>Program interest</span><select name="programName"><option value="">Help me choose</option></select></label>'
    +   '<label><span>How should we respond?</span><select name="responseChannel" required><option value="">Choose a response channel</option><option value="calls">Phone call</option><option value="email">Email</option><option value="whatsapp">WhatsApp</option><option value="web">Website chat</option></select></label><fieldset style="border:1px solid #ddd;border-radius:8px;padding:10px"><legend>Optional program updates</legend><p style="font-size:12px;line-height:1.5">Separate from your enquiry response. Leave unchecked for no automated updates. You can opt out anytime.</p><label class="de-consent de-agent-consent"><input name="marketingEmail" type="checkbox"><span>I agree to automated program updates by email.</span></label><label class="de-consent de-agent-consent"><input name="marketingWhatsApp" type="checkbox"><span>I agree to automated program updates by WhatsApp.</span></label></fieldset>'
    +   '<label class="de-consent"><input name="consent" type="checkbox" required><span>I request a response from Edify Nuva about this enquiry. This does not sign me up for marketing.</span></label>'
    +   '<label class="hp" aria-hidden="true">'
    +     'Referral hint <input name="de_referral_hint" type="text" tabindex="-1" autocomplete="new-password" />'
    +   '</label>'
    +   '<p style="font-size:12px;line-height:1.5;margin:0">We use your details to respond to this enquiry. <a href="/privacy.html">Privacy notice</a>.</p>'
    +   '<button type="submit">Request an advisor response</button>'
    +   '<div id="de_intake_status" role="status" aria-live="polite"></div>'
    + '</form>';

  var OVERLAY_SHELL_HTML = ''
    + '<div id="freshworks_form_overlay" class="freshworks_form_overlay">'
    +   '<div class="freshworks_form_overlay_content">'
    +     '<div class="freshworks_form_overlay_header">'
    +       '<h4 class="h4title">Get Skilled </h4>'
    +       '<button type="button" class="freshworks_form_overlay_close_button" aria-label="Close">&times;</button>'
    +     '</div>'
    +   '</div>'
    + '</div>';

  function injectStyleOnce() {
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = STYLE_CSS;
    document.head.appendChild(s);
  }

  function ensureOverlayShell() {
    var overlay = document.getElementById('freshworks_form_overlay');
    if (overlay) return overlay;
    var wrap = document.createElement('div');
    wrap.innerHTML = OVERLAY_SHELL_HTML;
    document.body.appendChild(wrap.firstChild);
    return document.getElementById('freshworks_form_overlay');
  }

  function mountForm(overlay) {
    if (document.getElementById('de_intake_form')) return;
    var content = overlay.querySelector('.freshworks_form_overlay_content');
    if (!content) return;

    // Strip any prior Freshworks widget / stale mount that a page still has inline.
    var stale = content.querySelectorAll('#freshworks-form-mount, script[src*="myfreshworks.com"]');
    for (var i = 0; i < stale.length; i++) {
      var node = stale[i];
      // The Freshworks <script> may have already inserted an iframe as a sibling — remove that too.
      var sibling = node.previousElementSibling;
      while (sibling && (sibling.tagName === 'IFRAME' || sibling.tagName === 'DIV' && sibling !== content.querySelector('.freshworks_form_overlay_header'))) {
        var toRemove = sibling;
        sibling = sibling.previousElementSibling;
        if (toRemove !== content.querySelector('.freshworks_form_overlay_header')) {
          toRemove.remove();
        }
      }
      node.remove();
    }

    var mountWrap = document.createElement('div');
    mountWrap.innerHTML = FORM_HTML;
    content.appendChild(mountWrap.firstChild);
    var unavailable = document.createElement('p');
    unavailable.className = 'de-intake-unavailable';
    unavailable.hidden = true;
    unavailable.style.cssText = 'padding:24px;line-height:1.6';
    unavailable.setAttribute('role', 'status');
    unavailable.innerHTML = 'Online enquiries are temporarily unavailable. Please <a href="tel:+919963471616">call +91 9963471616</a> or <a href="/contact.html">contact our team</a>.';
    content.appendChild(unavailable);
    fetch('/data/program-catalog.json').then(function(r){if(!r.ok) throw new Error('Catalogue unavailable');return r.json();}).then(function(catalog){
      var select = overlay.querySelector('[name="programName"]');
      catalog.programs.filter(function(p){return p.status === 'active';}).forEach(function(p){
        var option=document.createElement('option');option.value=p.name;option.textContent=p.name;
        if(location.pathname.replace(/\.html$/,'') === p.route) option.selected=true;
        select.appendChild(option);
      });
    }).catch(function(){ /* The visitor can still ask for help choosing. */ });
    fetch('/api/availability').then(function (response) {
      if (!response.ok) throw new Error('Availability check failed');
      return response.json();
    }).then(function (availability) {
      if (availability.enquiries !== false) return;
      var form = overlay.querySelector('#de_intake_form');
      var containedFocus = form.contains(document.activeElement);
      form.hidden = true;
      unavailable.hidden = false;
      if (containedFocus) unavailable.querySelector('a').focus();
    }).catch(function () { /* Submission errors retain the contact fallback. */ });
  }

  function wireForm(overlay, cfg) {
    var form   = overlay.querySelector('#de_intake_form');
    var status = overlay.querySelector('#de_intake_status');
    var submit = form.querySelector('button[type=submit]');
    var submission = null;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.textContent = '';
      status.className = '';

      var data      = new FormData(form);
      var name      = String(data.get('name')  || '').trim();
      var localNum  = String(data.get('phone') || '').trim();
      var countryCC = String(data.get('phoneCountryCode') || '+91').trim();
      // Honeypot: use an obscure field name Chrome/1Password won't recognize.
      // (autocomplete="off" is ignored for well-known names like "company", so
      // real users were getting silently dropped when their profile had a
      // saved employer.)
      var honeypot  = String(data.get('de_referral_hint') || '').trim();

      if (honeypot) return;
      if (!name || !localNum) {
        status.textContent = 'Please fill in name and mobile number.';
        status.className = 'err';
        return;
      }
      if (!/^[0-9 ()-]{6,15}$/.test(localNum)) {
        status.textContent = 'Please enter a valid mobile number.';
        status.className = 'err';
        return;
      }

      if (data.get('consent') !== 'on') {status.textContent='Please confirm that we may respond to this enquiry.';status.className='err';return;}
      var email=String(data.get('email') || '').trim();
      if(email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){status.textContent='Please enter a valid email.';status.className='err';return;}
      var responseChannel=String(data.get('responseChannel') || '');
      if(!responseChannel || (responseChannel==='email' || data.get('marketingEmail')==='on') && !email){status.textContent='Choose a response channel and provide an email address for email contact.';status.className='err';return;}
      var payload = {
        email: email,
        programName: String(data.get('programName') || ''),
        consent: true,
        communicationPreferences:{version:1,responseChannels:[responseChannel],marketing:{email:data.get('marketingEmail')==='on',whatsapp:data.get('marketingWhatsApp')==='on'}},
        name: name,
        phone: countryCC + ' ' + localNum,
        phoneCountryCode: countryCC,
        source: 'web',
        sourceLabel: cfg.sourceLabel,
        pageUrl: window.location.href
      };
      var signature = JSON.stringify(payload);
      if (!submission || submission.signature !== signature) submission = {signature:signature,id:crypto.randomUUID()};
      payload.submissionId = submission.id;

      submit.disabled = true;
      var originalLabel = submit.textContent;
      submit.textContent = 'Submitting…';

      fetch(cfg.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) {
            return { r: r, j: j };
          });
        })
        .then(function (out) {
          if (out.r.ok && out.j && out.j.ok) {
            if (typeof window.deTrack === 'function') {
              var attribution = window.deMeasurement && window.deMeasurement.advisorAttribution ? window.deMeasurement.advisorAttribution() : {};
              window.deTrack('advisor_request_submit', Object.assign({ form_source: cfg.sourceLabel }, attribution));
              window.deTrack('generate_lead', Object.assign({ form_source: cfg.sourceLabel }, attribution));
            }
            status.textContent = 'Saved as ' + out.j.number + '. Thank you.';
            status.className = 'ok';
            form.reset();
            submission = null;
            try { sessionStorage.setItem('dl_form_submitted', '1'); sessionStorage.setItem('edify_enquiry_number',out.j.number); } catch (_) {}
            setTimeout(function () { window.location.assign(cfg.thankyouUrl); }, 600);
          } else {
            status.textContent = ((out.j && out.j.error) || 'Something went wrong. Please try again.') + ' You can also call +91 9963471616.';
            status.className = 'err';
            submit.disabled = false;
            submit.textContent = originalLabel;
          }
        })
        .catch(function () {
          status.textContent = 'Network error. Please try again.';
          status.className = 'err';
          submit.disabled = false;
          submit.textContent = originalLabel;
        });
    });
  }

  function wireOverlay(overlay) {
    var previousFocus;
    var previousOverflow;
    var background = [];
    var opened = false;
    var heading = overlay.querySelector('.h4title');
    if (heading) { heading.id = 'de-intake-heading'; heading.textContent = 'Talk to an advisor'; }
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'de-intake-heading');
    overlay.setAttribute('tabindex', '-1');
    overlay.setAttribute('aria-hidden', 'true');
    function controls() {
      return Array.from(overlay.querySelectorAll('button, input, select, textarea, a[href], [tabindex]')).filter(function (node) {
        return !node.disabled && node.getAttribute('tabindex') !== '-1' && !node.closest('[hidden], [aria-hidden="true"]');
      });
    }
    function open() {
      if (opened) return;
      opened = true;
      previousFocus = document.activeElement;
      previousOverflow = document.body.style.overflow;
      background = Array.from(document.body.children).filter(function (node) { return node !== overlay; }).map(function (node) {
        var state = { node: node, inert: node.inert };
        node.inert = true;
        return state;
      });
      document.body.style.overflow = 'hidden';
      overlay.style.display = 'flex';
      overlay.setAttribute('aria-hidden', 'false');
      (overlay.querySelector('#de_intake_form:not([hidden]) input[name="name"]') || controls()[0] || overlay).focus();
    }
    function close() {
      if (!opened) return;
      opened = false;
      overlay.style.display = 'none';
      overlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = previousOverflow;
      background.forEach(function (state) { state.node.inert = state.inert; });
      background = [];
      if (previousFocus && previousFocus.isConnected) previousFocus.focus();
    }
    var closeBtn = overlay.querySelector('.freshworks_form_overlay_close_button');
    if (closeBtn) closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', function (event) { if (event.target === overlay) close(); });
    overlay.addEventListener('keydown', function (event) {
      if (!opened) return;
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); }
      if (event.key === 'Tab') {
        var items = controls();
        var first = items[0] || overlay;
        var last = items[items.length - 1] || overlay;
        if (event.shiftKey && (document.activeElement === first || document.activeElement === overlay)) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === overlay)) {
          event.preventDefault(); first.focus();
        }
      }
    });
    document.addEventListener('focusin', function (event) {
      if (opened && !overlay.contains(event.target)) (controls()[0] || overlay).focus();
    });
    return { open: open, close: close };
  }

  function boot() {
    injectStyleOnce();
    var overlay = ensureOverlayShell();
    if (!overlay) return;
    if (overlay.parentElement !== document.body) document.body.appendChild(overlay);
    mountForm(overlay);
    wireForm(overlay, readCfg());
    window.deIntake = wireOverlay(overlay);
    window.openFreshworksPopup = window.deIntake.open;

    // If a button was clicked while the script was still loading, honor that click now.
    if (window.__deIntakeOpenRequested) {
      window.__deIntakeOpenRequested = false;
      window.deIntake.open();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
