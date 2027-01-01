(function () {
  'use strict';
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  // Events go straight to the Analytics property, as on the previous site. Tag Manager only loads the Google tag.
  function gtag() { window.dataLayer = window.dataLayer || []; window.dataLayer.push(arguments); }
  function track(o) { var q = { send_to: 'G-N35E9HQ187' }; Object.keys(o).forEach(function (k) { if (k !== 'event') q[k] = o[k]; }); gtag('event', o.event, q); }

  // Analytics cookies are off. Clear any left by earlier versions of the site, as the privacy page says.
  document.cookie.split(';').forEach(function (c) {
    var n = c.split('=')[0].trim(); if (!/^_ga(?:_|$)/.test(n)) return;
    ['', location.hostname, '.edifynuva.com'].forEach(function (d) { document.cookie = n + '=; Max-Age=0; Path=/; SameSite=Lax; Secure' + (d ? '; Domain=' + d : ''); });
  });

  // First page, referrer, campaign and pages seen in this visit. Sent with an enquiry, exactly as the previous site did.
  var visitKey='edify_visit',visit=null;
  function visitText(value,max){return String(value||'').replace(/[\u0000-\u001f<>]/g,' ').trim().slice(0,max);}
  try {
    visit=JSON.parse(sessionStorage.getItem(visitKey)||'null');
    if(!visit||!Array.isArray(visit.pages)){
      var from='';try{var origin=new URL(document.referrer);if(origin.hostname!==location.hostname)from=visitText(origin.hostname+(origin.pathname==='/'?'':origin.pathname),200);}catch(_){}
      visit={firstPage:visitText(location.pathname,200),referrer:from,pages:[]};
      var landing=new URLSearchParams(location.search);
      ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid'].forEach(function(key){var value=visitText(landing.get(key),160);if(value)visit[key]=value;});
    }
    var here=visitText(location.pathname,120);
    if(visit.pages[visit.pages.length-1]!==here)visit.pages.push(here);
    // Keep where they started and the latest pages.
    if(visit.pages.length>12)visit.pages=[visit.pages[0]].concat(visit.pages.slice(-11));
    sessionStorage.setItem(visitKey,JSON.stringify(visit));
  } catch(_) {}

  // On laptops the floating buttons wait until the seven programs have scrolled away, so they never cover the list.
  (function () {
    var list = document.querySelector('.home .seven'), dock = document.querySelector('.dock');
    if (!list || !dock || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (es) { dock.classList.toggle('away', es[es.length - 1].isIntersecting); }, { rootMargin: '-90px 0px 0px 0px' }).observe(list);
  })();

  // Header menus: hover on desktop, click and keyboard everywhere.
  function closeMenus() { $$('.has-menu.open').forEach(function (x) { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); }); }
  $$('.has-menu > button').forEach(function (b) {
    b.addEventListener('click', function () { var li = b.parentElement, open = !li.classList.contains('open'); closeMenus(); li.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)); });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.has-menu')) closeMenus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var o = document.querySelector('.has-menu.open'); closeMenus(); if (o) o.firstElementChild.focus(); } });
  var burger = document.querySelector('.burger'), mnav = document.getElementById('mnav');
  burger.addEventListener('click', function () { var open = mnav.hidden; mnav.hidden = !open; burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); });
  mnav.addEventListener('click', function (e) { if (e.target.closest('a')) { mnav.hidden = true; burger.setAttribute('aria-expanded', 'false'); } });

  // Program builder tabs.
  $$('[data-layers]').forEach(function (box) {
    var tabs = $$('[role=tab]', box);
    function sel(t, focus) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
      if (focus) t.focus();
      track({ event: 'select_program', program: t.querySelector('b').textContent });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { sel(t); });
      t.addEventListener('keydown', function (e) { var d = /Down|Right/.test(e.key) ? 1 : /Up|Left/.test(e.key) ? -1 : 0; if (e.key.indexOf('Arrow') === 0 && d) { e.preventDefault(); sel(tabs[(i + d + tabs.length) % tabs.length], true); } });
    });
  });

  // Alumni: pointing at a line, tapping it or tabbing to it shows that person large.
  $$('[data-spot]').forEach(function (ul) {
    var li = $$('li', ul);
    function show(x) { li.forEach(function (y) { y.classList.toggle('on', y === x); }); }
    // Portraits behind the first one load as the section comes near, so switching never shows an empty frame.
    new IntersectionObserver(function (en, ob) { if (en.some(function (e) { return e.isIntersecting; })) { $$('img', ul).forEach(function (i) { i.loading = 'eager'; }); ob.disconnect(); } }, { rootMargin: '900px' }).observe(ul);
    li.forEach(function (x) { ['pointerenter', 'focusin', 'click'].forEach(function (ev) { x.addEventListener(ev, function () { show(x); }); }); });
  });
  $$('[data-filter]').forEach(function (box) {
    var bs = $$('button', box), li = $$('#alumni-list > li');
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-k'); bs.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        li.forEach(function (x) { x.hidden = !!k && x.getAttribute('data-k') !== k; });
        track({ event: 'filter_alumni', track: k || 'all' });
      });
    });
  });

  // One dialog, two jobs: apply for a batch, or ask for the brochure. The page's own course is already chosen.
  var dlg = document.getElementById('apply'), prog = document.body.getAttribute('data-program'), pdf = document.body.getAttribute('data-bro'), broName = document.body.getAttribute('data-bro-name');
  // The page an enquiry came from, in words: the course on a course page, otherwise the page's own address.
  var here = prog || (location.pathname.replace(/\.html$/, '').replace(/\/$/, '').split('/').pop() || 'home').replace(/-/g, ' ').replace(/\b(fde|ai|uk|uae|usa)\b/g, function (w) { return w.toUpperCase(); }).replace(/^./, function (c) { return c.toUpperCase(); });
  if (dlg) {
    var df = dlg.querySelector('form'), ti = df.querySelector('.lf-t'), su = df.querySelector('.lf-s'), go = df.querySelector('button[type=submit]');
    var base = { t: ti.textContent, s: su.textContent, b: go.textContent, d: df.getAttribute('data-source') };
    $$('a[href="#apply"],a[href="#brochure"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (typeof dlg.showModal !== 'function') return;
        var bro = a.getAttribute('href') === '#brochure', name = prog || broName || 'course';
        e.preventDefault(); mnav.hidden = true;
        ti.textContent = bro ? 'Get the ' + name + ' brochure' : base.t;
        su.textContent = bro ? (pdf ? 'Enter a valid mobile number and email, and you can download the PDF straight away. An advisor follows up with the next batch dates and the fee.' : 'Tell us where to send it. An advisor shares the brochure with the next batch dates and the fee.') : base.s;
        go.textContent = bro ? (pdf ? 'Get the PDF' : 'Send me the brochure') : base.b;
        df.setAttribute('data-source', bro ? 'Brochure request: ' + name : base.d);
        df.querySelector('.lf-st').textContent = '';
        dlg.setAttribute('aria-label', ti.textContent); dlg.showModal(); dlg.querySelector('input').focus();
        var t = document.querySelector('h1'); track({ event: bro ? 'brochure_open' : 'apply_open', page_title: t ? t.textContent : '', cta_text: a.textContent });
      });
    });
    dlg.querySelector('[data-close]').addEventListener('click', function () { dlg.close(); }); dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  }

  // Call: choose the India or the US number.
  var calls = document.getElementById('calls'), cb = $$('[data-calls]');
  function callsOpen(on, from) { calls.hidden = !on; cb.forEach(function (b) { b.setAttribute('aria-expanded', String(on)); }); if (on) calls.querySelector('a').focus(); else if (from) from.focus(); }
  if (calls) {
    var last;
    cb.forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); last = b; calls.classList.toggle('low', !!b.closest('.dock')); callsOpen(calls.hidden); }); });
    document.addEventListener('click', function (e) { if (!calls.hidden && !e.target.closest('#calls')) callsOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !calls.hidden) callsOpen(false, last); });
  }

  // Three tracks: as the diagram comes into view the work moves through the four stages once, all tracks in step.
  // Pointing at a stage, or focusing it, shows that stage across the three tracks.
  $$('[data-trk]').forEach(function (t) {
    var N = 4, timer, i = 0;
    function at(n) { t.setAttribute('data-s', n); }
    function rest() { clearTimeout(timer); t.setAttribute('data-s', 'all'); }
    $$('.trk-h > div', t).forEach(function (h, k) { h.addEventListener('pointerenter', function () { clearTimeout(timer); at(k); }); h.addEventListener('pointerleave', rest); });
    $$('.trk-r', t).forEach(function (r) { $$('.trk-c', r).forEach(function (c, k) { c.addEventListener('pointerenter', function () { clearTimeout(timer); at(k); }); c.addEventListener('pointerleave', rest); }); });
    if (matchMedia('(prefers-reduced-motion:reduce)').matches || !('IntersectionObserver' in window)) return rest();
    at('off');
    new IntersectionObserver(function (en, ob) {
      if (!en.some(function (e) { return e.isIntersecting; })) return;
      ob.disconnect();
      (function next() { if (i < N) { at(i++); timer = setTimeout(next, 1100); } else rest(); })();
    }, { threshold: 0.35 }).observe(t);
  });

  // Contact clicks, for Tag Manager.
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]'); if (!a) return; var u = a.getAttribute('href');
    if (u.indexOf('tel:') === 0) track({ event: 'phone_click', link_url: u });
    else if (u.indexOf('wa.me') > -1) track({ event: 'whatsapp_click', link_url: u });
    else if (u.indexOf('mailto:') === 0) track({ event: 'email_click', link_url: u });
  });

  // Lead forms post to the same intake endpoint as the current site.
  $$('form[data-lead]').forEach(function (form) {
    var st = form.querySelector('.lf-st'), btn = form.querySelector('button[type=submit]'), sid = null;
    // The server sends the brochure's address only after it has checked the phone number and the email.
    function givePdf(file) {
      if (!/^\/assets\/brochures\/[\w-]+\.pdf$/.test(file || '')) return;
      var a = document.createElement('a'); a.href = file; a.setAttribute('download', file.split('/').pop()); a.className = 'btn btn-primary lf-pdf'; a.textContent = 'Download the brochure (PDF)';
      a.addEventListener('click', function () { track({ event: 'brochure_download', file_name: file.split('/').pop() }); });
      st.appendChild(a);
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form), v = function (k) { return String(d.get(k) || '').trim(); }, name = v('name'), phone = v('phone'), email = v('email');
      function err(m, f) { st.textContent = m; st.className = 'lf-st err'; if (f) form.elements[f].focus(); }
      if (!name) return err('Please add your name.', 'name');
      // Accept a number typed or pasted with its country code or a leading 0, then check its length for that country.
      var cc = form.elements.cc, code = v('cc').slice(1), rule = new RegExp('^(?:' + cc.options[cc.selectedIndex].getAttribute('data-p') + ')$'), num = phone.replace(/\D/g, '').replace(/^0+/, '');
      if (num.indexOf(code) === 0 && (phone.charAt(0) === '+' || !rule.test(num))) num = num.slice(code.length).replace(/^0+/, '');
      if (!/^\+?[0-9 ().-]+$/.test(phone) || !rule.test(num)) return err('Please check the mobile number and country code.', 'phone');
      if (pdf && /^Brochure/.test(form.getAttribute('data-source')) && !email) return err('Please add your email to get the brochure.', 'email');
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(email)) return err('Please enter a valid email.', 'email');
      sid = sid || (window.crypto && crypto.randomUUID ? crypto.randomUUID() : undefined);
      // The page decides the course. The label always names the page and the form; the program goes along when the lead system's own catalog has it.
      var sel = form.elements.programName, pick = sel ? sel.options[sel.selectedIndex] : null, about = v('programName');
      var crm = pick ? pick.hasAttribute('data-crm') ? about : '' : document.body.getAttribute('data-crm');
      var bro = /^Brochure/.test(form.getAttribute('data-source')), tail = ' page, ' + [bro ? 'Brochure' : form.getAttribute('data-kind') || 'Form', about].filter(Boolean).join(', ');
      var payload = { name: name, email: email, phone: v('cc') + ' ' + num, phoneCountryCode: v('cc'), formType: 'general', source: 'web', sourceLabel: (here.slice(0, Math.max(0, 66 - tail.length)) + tail).slice(0, 66), pageUrl: location.href, submissionId: sid, website: v('website') };
      if (bro && pdf) { payload.brochure = pdf; crm = crm || broName; }
      if (crm) payload.programName = crm;
      // The form says we reply on WhatsApp and email. It never asks for marketing updates, so none are allowed.
      payload.consent = true; if (visit) payload.visit = visit;
      payload.communicationPreferences = { version: 1, responseChannels: ['whatsapp'].concat(email ? ['email'] : []), marketing: { email: false, whatsapp: false } };
      btn.disabled = true; st.textContent = 'Sending...'; st.className = 'lf-st';
      fetch('/api/intake', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) { var x = new Error(j.error || 'failed'); x.field = j.field; throw x; } return j; }); })
        .then(function (j) {
          st.textContent = 'Thank you. ' + (bro ? j.brochure ? 'Your brochure is ready.' : 'We will send the brochure within one working day.' : 'An advisor will call you within one working day.'); st.className = 'lf-st ok'; givePdf(bro && j.brochure);
          form.reset(); sid = null;
          track({ event: 'advisor_request_submit', form_source: payload.sourceLabel, page: location.pathname });
          track({ event: 'generate_lead', form_source: payload.sourceLabel, program: about || prog || '', page: location.pathname });
          // A brochure request stays here, so the PDF button can be used. Every other enquiry goes to the thank-you page.
          if (!bro) { setTimeout(function () { location.assign('/thankyou'); }, 600); }
        })
        .catch(function (x) { if (x && x.field) return err(x.message, x.field); err('We could not send this just now. Please call +91 99635 71616 (India) or +1 256 388 7766 (US), or message us on WhatsApp.'); })
        .then(function () { btn.disabled = false; });
    });
  });

  // Table of contents follows the section in view.
  $$('.toc').forEach(function (toc) {
    var links = $$('a', toc), hs = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    function upd() { var best = -1; hs.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < 180) best = i; }); links.forEach(function (a, i) { a.classList.toggle('on', i === best); }); }
    addEventListener('scroll', upd, { passive: true }); upd();
  });

  // Knowledge base and glossary: filter as you type. Without script the full list stays.
  $$('[data-find]').forEach(function (q) {
    var box = q.closest('.kb-f'), st = box.querySelector('[role=status]'), groups = $$('[data-group]', box.parentNode);
    box.hidden = false;
    function run() {
      var w = q.value.toLowerCase().split(/\s+/).filter(Boolean), n = 0;
      groups.forEach(function (g) {
        var k = 0;
        $$('[data-item]', g).forEach(function (it) { var t = it.textContent.toLowerCase(), ok = w.every(function (x) { return t.indexOf(x) > -1; }); it.hidden = !ok; if (ok) k++; });
        g.hidden = !k; n += k;
      });
      st.textContent = !w.length ? '' : n ? n + (n === 1 ? ' result' : ' results') : 'Nothing matches that yet. Try a shorter word, or ask us on WhatsApp.';
    }
    q.addEventListener('input', run); if (q.value) run();
  });
})();
