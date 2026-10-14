(function () {
  'use strict';
  var started = false;
  var version = new URL(document.currentScript.src).searchParams.get('v') || '';
  function start() {
    if (started) return; started = true;
    var scripts = ['/js/resources.js', '/js/de-intake-form.js', '/js/site-governance.js', '/dev-home/media.js', '/dev-home/curriculum.js', '/dev-home/homepage.js'];
    if (document.body.hasAttribute('data-de-course-layout')) scripts.push('/dev-home/course-navigation.js');
    scripts.reduce(function (previous, src) {
      return previous.then(function () { return new Promise(function (resolve, reject) {
        var script = document.createElement('script'); script.src = src + (version ? '?v=' + encodeURIComponent(version) : '');
        script.onload = resolve; script.onerror = function () { reject(new Error('Website controls could not load.')); }; document.head.appendChild(script);
      }); });
    }, Promise.resolve()).catch(function (error) { console.error(error); });
  }
  document.addEventListener('de:design-hydrated', start, {once: true});
  if (window.__deDesignHydrated) start();
})();
