// Enhances /fde-syllabus. The page is complete without this file:
// every track and module is in the HTML. This adds the brief, the
// turning campus, the track switcher, stage filter and search.
(function () {
  'use strict';
  // The homepage is rendered by the design runtime after this script runs, so
  // wait for the content instead of assuming it is already in the document.
  var found = function () { var n = document.querySelector('.fx'); return n && !n.closest('x-dc'); }; // a node still inside the runtime's template will be replaced
  if (found()) init();
  else {
    var mo = new MutationObserver(function () { if (found()) { mo.disconnect(); window.setTimeout(init, 120); } });
    mo.observe(document.documentElement, {childList: true, subtree: true});
    window.setTimeout(function () { mo.disconnect(); }, 12000);
  }
  function init() {
  var root = document;
  document.documentElement.classList.add('fx-js');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* 1. The brief: three decisions */
  var brief = $('.fx-brief');
  if (brief) {
    var say = $('.fx-say', brief), done = $('.fx-done', brief), steps = $$('.fx-steps li', brief), score = 0;
    done.hidden = true;
    var show = function (n) {
      $$('.fx-q', brief).forEach(function (q) { q.hidden = Number(q.dataset.q) !== n; });
      steps.forEach(function (li, i) { li.classList.toggle('is-now', i + 1 === n); li.classList.toggle('is-done', i + 1 < n); });
    };
    var finish = function () {
      $$('.fx-q', brief).forEach(function (q) { q.hidden = true; });
      steps.forEach(function (li) { li.classList.remove('is-now'); li.classList.add('is-done'); });
      say.textContent = '';
      $('.fx-done-score', brief).textContent = score + ' of 3 calls a senior engineer would make';
      done.hidden = false;
    };
    brief.addEventListener('click', function (ev) {
      var b = ev.target.closest('.fx-q button');
      if (b) {
        var q = b.closest('.fx-q');
        if (q.classList.contains('is-locked')) return;
        var ok = b.dataset.ok === '1';
        b.classList.add(ok ? 'is-ok' : 'is-no');
        say.textContent = b.dataset.say + (ok ? '' : ' Try the other options, or go on.');
        if (!ok) { q.dataset.missed = '1'; return; }
        if (!q.dataset.missed) score += 1;
        q.classList.add('is-locked');
        var next = Number(q.dataset.q) + 1;
        window.setTimeout(function () { if (next > 3) finish(); else { show(next); } }, calm ? 0 : 1400);
        return;
      }
      if (ev.target.closest('[data-brief-reset]')) {
        score = 0; done.hidden = true; say.textContent = '';
        $$('.fx-q', brief).forEach(function (q) { q.classList.remove('is-locked'); delete q.dataset.missed; $$('button', q).forEach(function (x) { x.classList.remove('is-ok', 'is-no'); }); });
        show(1);
      }
    });
    show(1);
  }

  /* 2. The hero field: a small WebGL shader, paused when off screen */
  var canvas = $('.fx-field');
  if (canvas && !calm) {
    var gl = null;
    try { gl = canvas.getContext('webgl', {antialias: false, alpha: false, powerPreference: 'low-power'}); } catch (err) { gl = null; }
    if (gl) {
      var vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
      var fs = 'precision mediump float;uniform vec2 r;uniform float t;' +
        'float n(vec2 p){return sin(p.x)*sin(p.y);}' +
        'void main(){vec2 u=gl_FragCoord.xy/r;vec2 p=u*vec2(3.2,2.4);float a=0.;' +
        'for(int i=1;i<5;i++){float f=float(i);p+=vec2(sin(p.y*1.3+t*.13*f),cos(p.x*1.1-t*.1*f))*.62;a+=n(p*f*.7)/f;}' +
        'a=a*.5+.5;vec3 c1=vec3(.12,.25,.81),c2=vec3(.42,.12,.72),c3=vec3(.78,.1,.48),k=vec3(.055,.04,.08);' +
        'vec3 c=mix(c1,c2,smoothstep(.2,.6,a));c=mix(c,c3,smoothstep(.55,.95,a));' +
        'float v=smoothstep(1.25,.15,length((u-vec2(.5,.5))*vec2(1.,1.25)));' +
        'float g=step(.985,fract(u.x*r.x/46.))+step(.985,fract(u.y*r.y/46.));' +
        'c=mix(k,c,(.18+.6*a)*v)+g*.035*v;gl_FragColor=vec4(c,1.);}';
      var mk = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      var prog = gl.createProgram();
      gl.attachShader(prog, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog);
      if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        var loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        var ur = gl.getUniformLocation(prog, 'r'), ut = gl.getUniformLocation(prog, 't'), live = false, raf = 0, slow = 0, last = 0;
        var size = function () { var w = Math.max(1, Math.round(canvas.clientWidth / 2)), h = Math.max(1, Math.round(canvas.clientHeight / 2)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); } };
        var frame = function (now) {
          if (!live) return;
          // Step down for good on devices that cannot keep up.
          if (last && now - last > 70) { slow += 1; if (slow > 24) { live = false; canvas.classList.remove('is-on'); return; } }
          last = now; size(); gl.uniform2f(ur, canvas.width, canvas.height); gl.uniform1f(ut, now / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          raf = window.requestAnimationFrame(frame);
        };
        new IntersectionObserver(function (es) {
          var on = es[0].isIntersecting && slow <= 24;
          if (on && !live) { live = true; last = 0; canvas.classList.add('is-on'); raf = window.requestAnimationFrame(frame); }
          if (!on) { live = false; window.cancelAnimationFrame(raf); }
        }).observe(canvas);
      }
    }
  }

  /* 2b. Homepage showcase: one stage, five themed scenes */
  var showSec = $('.fx-show');
  if (showSec) {
    showSec.addEventListener('click', function (ev) {
      var tab = ev.target.closest('.fx-show-tab'); if (!tab) return;
      var slug = tab.dataset.show, cv = $('.fx-3d', showSec);
      showSec.setAttribute('data-course', slug);
      if (cv) cv.setAttribute('data-scene', tab.dataset.scene);
      $$('.fx-show-tab', showSec).forEach(function (t) { t.classList.toggle('is-active', t === tab); });
      $$('.fx-show-card', showSec).forEach(function (c) { c.classList.toggle('is-active', c.dataset.course === slug); });
    });
  }

  /* 3. Tracks: the campus, the list and the syllabus stay in step */
  var scene = $('.fx-scene'), input = $('.fx-search input'), count = $('.fx-count');
  var current = ($('.fx-course.is-active') || {dataset: {}}).dataset.course, stage = 'all';
  var filter = function () {
    var panel = $('.fx-course.is-active'); if (!panel) return;
    var q = (input && input.value || '').trim().toLowerCase(), shown = 0, total = 0;
    $$('.fx-stage', panel).forEach(function (st) {
      var match = stage === 'all' || st.dataset.stage === stage, any = false;
      $$('.fx-mod', st).forEach(function (m) {
        var hit = match && (!q || m.textContent.toLowerCase().indexOf(q) !== -1);
        m.hidden = !hit; total += 1; if (hit) { shown += 1; any = true; }
      });
      st.hidden = !any;
    });
    if (count) count.textContent = q || stage !== 'all' ? shown + ' of ' + total + ' modules shown' : total + ' modules in this track';
  };
  var pick = function (slug, scroll) {
    if (!slug || !$('.fx-course[data-course="' + slug + '"]')) return;
    current = slug;
    $$('.fx-course,.fx-tab,.fx-b,.fx-map-item,.fx-map-card').forEach(function (el) { el.classList.toggle('is-active', el.dataset.course === slug); });
    $$('.fx-tab').forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.course === slug)); });
    filter();
    if (scroll) { var syl = $('#syllabus'); if (syl) syl.scrollIntoView({behavior: calm ? 'auto' : 'smooth', block: 'start'}); }
  };
  root.addEventListener('click', function (ev) {
    var open = ev.target.closest('[data-open-course]');
    if (open) { ev.preventDefault(); pick(open.dataset.openCourse, true); return; }
    var el = ev.target.closest('.fx-b,.fx-map-item,.fx-tab');
    if (el && !(scene && scene.dataset.moved === '1')) pick(el.dataset.course, false);
    var st = ev.target.closest('.fx-stagetabs button');
    if (st) { stage = st.dataset.stage; $$('.fx-stagetabs button').forEach(function (b) { b.classList.toggle('is-active', b === st); }); filter(); }
  });
  root.addEventListener('keydown', function (ev) {
    var b = ev.target.closest && ev.target.closest('.fx-b');
    if (b && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); pick(b.dataset.course, false); }
  });
  if (input) input.addEventListener('input', filter);
  var fromHash = function () { var m = /^#track-([a-z-]+)$/.exec(window.location.hash); if (m) pick(m[1], true); };
  window.addEventListener('hashchange', fromHash);
  filter(); fromHash();

  /* 4. Turning the campus: drag, or a slow sway while it is in view */
  if (scene) {
    var rz = -34, start = null, touched = false, seen = false;
    var set = function (v) { rz = Math.max(-78, Math.min(78, v)); scene.style.setProperty('--rz', rz.toFixed(2) + 'deg'); };
    scene.addEventListener('pointerdown', function (ev) { start = {x: ev.clientX, rz: rz}; scene.dataset.moved = '0'; touched = true; });
    window.addEventListener('pointermove', function (ev) {
      if (!start) return;
      var dx = ev.clientX - start.x;
      if (Math.abs(dx) > 6) { scene.dataset.moved = '1'; scene.classList.add('is-drag'); set(start.rz + dx * 0.32); }
    });
    window.addEventListener('pointerup', function () { if (!start) return; start = null; scene.classList.remove('is-drag'); window.setTimeout(function () { scene.dataset.moved = '0'; }, 0); });
    scene.addEventListener('keydown', function (ev) { if (ev.key === 'ArrowLeft') { touched = true; set(rz - 8); } if (ev.key === 'ArrowRight') { touched = true; set(rz + 8); } });
    if (!calm) {
      new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, {threshold: 0.3}).observe(scene);
      var t0 = 0;
      var sway = function (now) {
        if (touched) return;
        if (seen) { if (!t0) t0 = now; scene.classList.add('is-drag'); set(-34 + Math.sin((now - t0) / 2600) * 9); }
        window.requestAnimationFrame(sway);
      };
      window.requestAnimationFrame(sway);
    }
  }

  /* 5. Numbers count up the first time they are seen */
  var countUp = function (el, ms) {
    var to = Number(el.dataset.count), t0 = 0;
    if (calm || !isFinite(to)) { el.textContent = el.dataset.count; return; }
    var tick = function (now) { if (!t0) t0 = now; var k = Math.min(1, (now - t0) / (ms || 1000)); el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) window.requestAnimationFrame(tick); };
    el.textContent = '0'; window.requestAnimationFrame(tick);
  };
  var stats = $('.fx-stats');
  if (stats && !calm) {
    var statsSeen = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; statsSeen.disconnect(); $$('[data-count]', stats).forEach(function (el) { countUp(el, 1200); }); }, {threshold: 0.4});
    statsSeen.observe(stats);
  }

  /* 6. The founder section builds itself: agents draw the guides, type the name, scan the portrait in */
  var cw = $('.cw');
  if (cw && !calm) {
    var stageEl = $('.cw-stage', cw), guides = $('.cw-guides', cw), nameEl = $('.cw-name', cw), status = $('.cw-status', cw), replay = $('.cw-replay', cw);
    var full = nameEl.textContent, timers = [], agents = [];
    nameEl.setAttribute('aria-label', full);
    [16, 47, 83].forEach(function (p) { var i = document.createElement('i'); i.className = 'h'; i.style.top = p + '%'; guides.appendChild(i); });
    [5, 50.5, 79].forEach(function (p) { var i = document.createElement('i'); i.className = 'v'; i.style.left = p + '%'; guides.appendChild(i); });
    var later = function (fn, ms) { timers.push(window.setTimeout(fn, ms)); };
    var build = function () {
      timers.forEach(window.clearTimeout); timers = []; agents.forEach(function (a) { a.remove(); }); agents = [];
      cw.classList.remove('s-g', 's-c', 's-p', 's-n', 'is-scan'); cw.classList.add('is-pre');
      nameEl.textContent = ''; status.textContent = '24 agents · building';
      $$('[data-count]', cw).forEach(function (d) { d.textContent = '0'; });
      var box = stageEl.getBoundingClientRect(), targets = $$('.cw-hello,.cw-name,.cw-role,.cw-bio,.cw-vision,.cw-photo,.cw-inspector dl div,.cw-loc,.cw-guides i', cw);
      for (var k = 0; k < 24; k++) {
        var a = document.createElement('div'); a.className = 'cw-agent'; a.innerHTML = '<span>agent ' + (k < 9 ? '0' : '') + (k + 1) + '</span>';
        a.style.transform = 'translate(' + (box.width * 0.42 + ((k * 37) % 90) - 45) + 'px,' + (box.height * 0.45 + ((k * 53) % 60) - 30) + 'px)';
        stageEl.appendChild(a); agents.push(a);
      }
      later(function () { agents.forEach(function (a) { a.style.opacity = '1'; }); }, 40);
      later(function () {
        cw.classList.add('s-g');
        agents.forEach(function (a, k) { var r = targets[k % targets.length].getBoundingClientRect(), u = ((k * 61) % 100) / 100, v = ((k * 29) % 100) / 100; a.style.transform = 'translate(' + Math.max(4, Math.min(box.width - 70, r.left - box.left + r.width * u)) + 'px,' + Math.max(4, Math.min(box.height - 30, r.top - box.top + r.height * v)) + 'px)'; });
      }, 380);
      later(function () {
        var n = 0, type = function () { n += 1; nameEl.innerHTML = full.slice(0, n).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '<span class="cw-caret"></span>'; if (n < full.length) later(type, 70); else later(function () { nameEl.textContent = full; }, 500); };
        type();
      }, 800);
      later(function () { cw.classList.add('s-p', 'is-scan'); }, 1100);
      later(function () { cw.classList.add('s-c'); }, 1450);
      later(function () { cw.classList.add('s-n'); $$('[data-count]', cw).forEach(function (d) { countUp(d, 900); }); }, 1800);
      later(function () { agents.forEach(function (a) { a.style.opacity = '0'; }); status.textContent = 'Built in 3.0 s by 24 agents'; }, 3000);
      later(function () { agents.forEach(function (a) { a.remove(); }); agents = []; cw.classList.remove('is-pre', 's-g', 's-c', 's-p', 's-n', 'is-scan'); nameEl.textContent = full; }, 3500);
    };
    cw.classList.add('is-pre'); nameEl.textContent = '';
    var cwSeen = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; cwSeen.disconnect(); build(); }, {threshold: 0.3});
    cwSeen.observe(cw);
    if (replay) replay.addEventListener('click', build);
  }

  /* 7. Sections ease in as they are reached */
  if (!calm && 'IntersectionObserver' in window) {
    var rv = $$('.fx h2,.fx .fx-sub,.fx-rolemap li,.fx-stats li,.fx-rail li,.fx-loop-cards article,.fx-corner-grid a,.fx-other,.fx-two>*,.fx-first-brief,.fx-outcomes').filter(function (el) { return !el.closest('.fx-pd,.cw,.fx-course'); });
    var rvSeen = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); rvSeen.unobserve(en.target); } }); }, {rootMargin: '0px 0px -8% 0px'});
    rv.forEach(function (el) { var sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0; el.style.setProperty('--rv', Math.min(sib, 6) * 0.06 + 's'); el.classList.add('fx-rv'); rvSeen.observe(el); });
  }
  }
})();
