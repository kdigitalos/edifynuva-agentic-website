(function () {
  'use strict';
  var productionHost = location.hostname === 'www.edifynuva.com' || location.hostname === 'edifynuva.com';
  var stagedHost = /^edifynuva-agentic-website-production-[a-z0-9-]+-kd-igital-os\.vercel\.app$/.test(location.hostname);
  window.deHomepageSubmitBrochure = async function (event, component) {
    event.preventDefault();
    if (component._homeSubmitting) return;
    if (!productionHost && !stagedHost) {
      component.setState({ error: 'This enquiry form is available on the Edify Nuva website only.' });
      return;
    }
    var form = event.currentTarget;
    var values = new FormData(form);
    var countryCode = String(values.get('phoneCountryCode') || '+91');
    var nationalPhone = String(values.get('phone') || '').trim();
    if (nationalPhone.indexOf(countryCode) === 0) nationalPhone = nationalPhone.slice(countryCode.length).trim();
    var payload = {
      name: String(values.get('name') || '').trim(),
      email: String(values.get('email') || '').trim(),
      phone: countryCode + ' ' + nationalPhone,
      phoneCountryCode: countryCode,
      website: String(values.get('website') || ''),
      programName: component.state && component.state.c ? component.state.c.brochureProgram : 'Forward Deployed AI Engineer',
      sourceLabel: 'Homepage brochure request',
      formType: 'general',
      pageUrl: location.href
    };
    // The form says we reply on WhatsApp and email. Follow-ups need the tick.
    var followUps = values.get('followUps') === 'on';
    payload.consent = true;
    payload.communicationPreferences = { version: 1, responseChannels: ['whatsapp'].concat(payload.email ? ['email'] : []), marketing: { email: followUps && !!payload.email, whatsapp: followUps } };
    var fingerprint = JSON.stringify(payload);
    if (component._homeFingerprint !== fingerprint) {
      component._homeFingerprint = fingerprint;
      component._homeSubmissionId = crypto.randomUUID();
      component._homeVisit = window.deVisit && window.deVisit();
    }
    payload.submissionId = component._homeSubmissionId;
    if (component._homeVisit) payload.visit = component._homeVisit;
    component._homeSubmitting = true;
    component.setState({ busy: true, error: '' });
    var controller = new AbortController();
    var timeout = setTimeout(function () { controller.abort(); }, 15000);
    try {
      var response = await fetch('/api/intake', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload), signal: controller.signal
      });
      var result = await response.json();
      if (!response.ok || !result.ok || !/^LEAD-\d+$/.test(result.number || '')) {
        var failure = new Error('Your request could not be saved. Please try again.');
        if (response.status >= 400 && response.status < 500 && typeof result.error === 'string' && result.error.length <= 200) failure.userMessage = result.error;
        throw failure;
      }
      component.setState({ sent: true, reference: result.number, error: '' });
    } catch (error) {
      component.setState({ error: error.name === 'AbortError'
        ? 'Saving timed out. Please retry; the same reference prevents a duplicate.'
        : error.userMessage || 'Your request could not be saved. Please try again.' });
    } finally {
      clearTimeout(timeout);
      component._homeSubmitting = false;
      component.setState({ busy: false });
    }
  };
  document.addEventListener('click', function (event) {
    var trigger = event.target.closest && event.target.closest('[data-home-enquiry]');
    if (!trigger && document.body.hasAttribute('data-dev-course-program') && event.target.closest) trigger = event.target.closest('a[href="#brochure"],a[href="#apply"]');
    if (!trigger && document.body.hasAttribute('data-dev-course-program') && event.target.closest) {
      var courseLink = event.target.closest('a[href]');
      if (courseLink) {
        var destination = new URL(courseLink.href, location.href);
        if (destination.origin === location.origin && destination.pathname === location.pathname && /^(#brochure|#apply)$/.test(destination.hash)) trigger = courseLink;
      }
    }
    if (!trigger) return;
    event.preventDefault();
    if (window.deIntake && window.deIntake.open) window.deIntake.open();
    else if (window.openFreshworksPopup) window.openFreshworksPopup();
    var select = document.querySelector('#de_intake_form [name="programName"]');
    var program = trigger.getAttribute('data-home-program') || document.body.getAttribute('data-dev-course-program') || 'Forward Deployed AI Engineer';
    if (!select) return;
    function selectProgram() {
      if (!Array.from(select.options).some(function (option) { return option.value === program; })) return false;
      select.value = program;
      return true;
    }
    if (!selectProgram()) {
      var observer = new MutationObserver(function () { if (selectProgram()) observer.disconnect(); });
      observer.observe(select, { childList: true });
      setTimeout(function () { observer.disconnect(); }, 8000);
    }
  });
})();
