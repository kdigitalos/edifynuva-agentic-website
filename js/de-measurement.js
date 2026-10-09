(function () {
  'use strict';

  var MAX_VALUE_LENGTH = 100;
  var analyticsHosts = /^(?:edifynuva\.com|www\.edifynuva\.com|dev\.edifynuva\.com|edifynuva-website-git-(?:dev|prod)-[a-z0-9-]+\.vercel\.app)$/;
  var canSend = analyticsHosts.test(location.hostname.toLowerCase());
  var buffer = window.__deMeasurementEvents = window.__deMeasurementEvents || [];

  function route(value) {
    try {
      var parsed = new URL(value || location.href, location.href);
      return parsed.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '') || '/';
    } catch (_) {
      return '/';
    }
  }

  function label(value) {
    return String(value || '').replace(/\s+/g, ' ').trim().slice(0, MAX_VALUE_LENGTH);
  }

  function safeSearchTerm(value) {
    var raw = String(value || '').trim();
    if (!raw) return '';
    if (/@|https?:|www\.|\b(?:\+?\d[\d ()-]{6,}\d)\b/i.test(raw)) return '[redacted]';
    var normalized = raw.toLowerCase().replace(/[^a-z0-9+#. -]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!normalized) return '[redacted]';
    if (normalized.split(' ').length > 10) return '[long query]';
    return normalized.slice(0, 64);
  }

  function compact(params) {
    var output = { page_path: route(location.href) };
    Object.keys(params || {}).forEach(function (key) {
      var value = params[key];
      if (value === undefined || value === null || value === '') return;
      output[key.slice(0, 40)] = typeof value === 'string' ? label(value) : value;
    });
    return output;
  }

  function track(name, params) {
    var eventName = String(name || '').replace(/[^a-z0-9_]/gi, '_').slice(0, 40);
    if (!eventName) return;
    var eventParams = compact(params);
    buffer.push({ event: eventName, params: eventParams });
    if (buffer.length > 200) buffer.shift();
    if (canSend && typeof window.gtag === 'function') {
      // GTM initializes the production Google tag; route interaction events
      // explicitly instead of relying on a gtag config's default group.
      eventParams.send_to = /^(?:www\.)?edifynuva\.com$/.test(location.hostname.toLowerCase())
        ? 'G-N35E9HQ187' : 'G-VGHPXLV5W5';
      window.gtag('event', eventName, eventParams);
    }
  }

  function isProgramPath(path) {
    return /^\/(?:programs|courses)\//.test(path) || /^\/(?:forward-deployed-ai-engineer-course|salesforce-forward-deployed-ai-engineer-course|quality-engineering-course)$/.test(path);
  }

  function isResourcePath(path) {
    return /^\/resources\//.test(path) || /^\/(?:blog|ebooks|events|demos|job-roles|interview-guides|fde-knowledge-hub|what-is-a-forward-deployed|how-to-become-fde|fde-)/.test(path);
  }

  function advisorAttribution() {
    var current = route(location.href);
    var previous = document.referrer && new URL(document.referrer, location.href).origin === location.origin ? route(document.referrer) : '';
    var program = isProgramPath(current) ? current : '';
    var programEntry = previous === '/programs' ? 'program_directory' : previous === '/' && program ? 'home_program_card' : '';
    var assistedResource = isResourcePath(previous) ? previous : (isResourcePath(current) ? current : '');
    var careerInfluence = /\/(?:placement|alumni)$/.test(current) ? current.slice(1) : /\/(?:placement|alumni)$/.test(previous) ? previous.slice(1) : '';
    return {
      program_id: program,
      program_entry: programEntry,
      assisted_resource: assistedResource,
      career_influence: careerInfluence
    };
  }

  window.deTrack = track;
  window.deMeasurement = {
    track: track,
    safeSearchTerm: safeSearchTerm,
    advisorAttribution: advisorAttribution
  };

  var lastMegaMenuOpen = 0;
  function trackMegaMenuOpen(mode) {
    var now = Date.now();
    if (now - lastMegaMenuOpen < 500) return;
    lastMegaMenuOpen = now;
    track('mega_menu_open', { navigation_mode: mode });
  }

  document.addEventListener('pointerover', function (event) {
    if (matchMedia('(max-width:1100px)').matches) return;
    var menu = event.target.closest && event.target.closest('.r-programs-menu');
    if (!menu || event.relatedTarget && menu.contains(event.relatedTarget)) return;
    trackMegaMenuOpen('desktop');
  }, true);

  document.addEventListener('focusin', function (event) {
    if (matchMedia('(max-width:1100px)').matches || !event.target.closest || !event.target.closest('.r-programs-menu')) return;
    trackMegaMenuOpen('desktop');
  }, true);

  document.addEventListener('click', function (event) {
    var target = event.target.closest('a,button,summary');
    if (!target) return;
    var mobile = matchMedia('(max-width:1100px)').matches;
    var mobileNav = target.closest('.r-site-header') && document.querySelector('.r-links.is-open');

    if (target.matches('.r-menu-toggle')) {
      track(target.getAttribute('aria-expanded') === 'true' ? 'mobile_menu_exit' : 'mobile_menu_open', { exit_reason: target.getAttribute('aria-expanded') === 'true' ? 'toggle' : undefined });
      return;
    }

    if (mobile && mobileNav && target.matches('a')) {
      track('mobile_menu_exit', { exit_reason: 'navigation', destination_path: route(target.href) });
    }

    var areaButton = target.closest('.r-nav-area>button');
    if (mobile && areaButton) {
      track('mobile_accordion', {
        accordion_name: label(areaButton.textContent),
        accordion_action: areaButton.getAttribute('aria-expanded') === 'true' ? 'close' : 'open'
      });
    }

    var menuProgram = target.closest('.r-programs-menu .r-program-list a');
    if (menuProgram) {
      var group = menuProgram.closest('.r-program-group');
      track('mega_menu_program_click', {
        program_id: route(menuProgram.href),
        program_name: label(menuProgram.querySelector('strong') ? menuProgram.querySelector('strong').textContent : menuProgram.textContent),
        menu_category: label(group && group.querySelector('summary h3') ? group.querySelector('summary h3').textContent : ''),
        navigation_mode: mobile ? 'mobile' : 'desktop'
      });
      return;
    }

    var programMenuButton = target.closest('.r-programs-menu>button');
    if (programMenuButton && programMenuButton.getAttribute('aria-expanded') !== 'true') {
      trackMegaMenuOpen(mobile ? 'mobile' : 'desktop');
    }

    var href = target.matches('a') ? route(target.href) : '';
    if (href && isProgramPath(href)) {
      var sourceCard = target.closest('article,.prog-card,.program-card,.r-card');
      if (isResourcePath(route(location.href))) {
        track('resource_program_click', { resource_path: route(location.href), program_id: href });
      } else if (sourceCard && !menuProgram) {
        track('program_card_click', {
          program_id: href,
          program_name: label(sourceCard.querySelector('h2,h3,h4') ? sourceCard.querySelector('h2,h3,h4').textContent : ''),
          source_surface: route(location.href) === '/programs' ? 'program_directory' : 'site_card'
        });
      }
    }

    var advisor = target.closest('[data-advisor],[onclick*="openFreshworksPopup"]');
    if (advisor) track('advisor_request_open', Object.assign({ cta_label: label(advisor.textContent) }, advisorAttribution()));
  }, true);

  document.addEventListener('toggle', function (event) {
    var details = event.target.closest && event.target.closest('.r-program-group');
    if (!details || !matchMedia('(max-width:1100px)').matches) return;
    track('mobile_accordion', {
      accordion_name: label(details.querySelector('summary') ? details.querySelector('summary').textContent : ''),
      accordion_action: details.open ? 'open' : 'close'
    });
  }, true);
})();
