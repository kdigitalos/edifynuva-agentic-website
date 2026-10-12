(function () {
  'use strict';
  var devHost = /^edifynuva-admissions-website-[a-z0-9-]+\.vercel\.app$/.test(location.hostname);
  var localHost = location.hostname === '127.0.0.1' || location.hostname === 'localhost';
  window.deHomepageSubmitBrochure = async function (event, component) {
    event.preventDefault();
    if (component._homeSubmitting) return;
    if (!devHost && !localHost) {
      component.setState({ error: 'This homepage form is available in Dev review only.' });
      return;
    }
    var form = event.currentTarget;
    var values = new FormData(form);
    var payload = {
      name: String(values.get('name') || '').trim(),
      email: String(values.get('email') || '').trim(),
      phone: String(values.get('phone') || '').trim(),
      phoneCountryCode: String(values.get('phoneCountryCode') || '+91'),
      website: String(values.get('website') || ''),
      programName: 'Forward Deployed AI Engineer',
      sourceLabel: 'Dev homepage brochure request',
      formType: 'general',
      pageUrl: location.href
    };
    var fingerprint = JSON.stringify(payload);
    if (component._homeFingerprint !== fingerprint) {
      component._homeFingerprint = fingerprint;
      component._homeSubmissionId = crypto.randomUUID();
    }
    payload.submissionId = component._homeSubmissionId;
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
        throw new Error('Your request could not be saved. Please try again.');
      }
      component.setState({ sent: true, reference: result.number, error: '' });
    } catch (error) {
      component.setState({ error: error.name === 'AbortError'
        ? 'Saving timed out. Please retry; the same reference prevents a duplicate.'
        : 'Your request could not be saved. Please try again.' });
    } finally {
      clearTimeout(timeout);
      component._homeSubmitting = false;
      component.setState({ busy: false });
    }
  };
  document.addEventListener('click', function (event) {
    var trigger = event.target.closest && event.target.closest('[data-home-enquiry]');
    if (!trigger) return;
    event.preventDefault();
    if (window.deIntake && window.deIntake.open) window.deIntake.open();
    else if (window.openFreshworksPopup) window.openFreshworksPopup();
    var select = document.querySelector('#de_intake_form [name="programName"]');
    var program = trigger.getAttribute('data-home-program') || 'Forward Deployed AI Engineer';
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
