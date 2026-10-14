(function () {
  'use strict';
  function start() {
    var observer;
    function show(node) { node.classList.add('de-media-ready'); if (observer) observer.unobserve(node); }
    if ('IntersectionObserver' in window) observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) show(entry.target); });
    }, {rootMargin: '200px'});
    function scan() { document.querySelectorAll('[data-de-background]:not(.de-media-ready)').forEach(function (node) {
      if (observer) observer.observe(node); else show(node);
    }); }
    scan();
    // Observe user-selected cards and new content without repainting the page.
    new MutationObserver(scan).observe(document.getElementById('dc-root'), {childList: true, subtree: true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 50); });
  else setTimeout(start, 50);
})();
