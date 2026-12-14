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

  /* 3. Tracks: the campus and the syllabus stay in step.
        The syllabus opens as a timeline: every module is a stop on a rail, and one
        module is on screen at a time. The complete list is one switch away. */
  var scene = $('.fx-scene'), input = $('.fx-search input'), count = $('.fx-count'), syl = $('.fx-syl');
  var current = ($('.fx-course.is-active') || {dataset: {}}).dataset.course, stage = 'all', xOn = !!syl;
  var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var two = function (n) { return (n < 10 ? '0' : '') + n; };
  var showX = function (panel, i, quiet) {
    var x = panel._x; if (!x || !x.mods[i]) return;
    var m = x.mods[i], st = m.stage, gate = $('.fx-gate', st), n = x.mods.length;
    x.i = i; x.seen[i] = 1;
    $$('.fx-xnode', x.bar).forEach(function (nd, k) { nd.classList.toggle('is-current', k === i); nd.classList.toggle('is-seen', !!x.seen[k]); nd.setAttribute('aria-selected', String(k === i)); nd.tabIndex = k === i ? 0 : -1; });
    x.view.innerHTML = '<div class="fx-xhead"><span class="fx-xstep">Stage ' + esc(st.dataset.stage) + '</span><strong>' + esc($('h3', st).textContent) + '</strong>' + (gate ? '<p class="fx-gate">' + gate.innerHTML + '</p>' : '') + '</div>' +
      '<div class="fx-xcard" data-kind="' + esc(m.el.dataset.kind || '') + '"><span class="fx-xbig" aria-hidden="true">' + two(i + 1) + '</span>' + m.el.innerHTML + '</div>' +
      '<div class="fx-xfoot"><button type="button" class="fx-xstepb" data-x-go="-1"' + (i === 0 ? ' disabled' : '') + '>← Previous</button><span class="fx-xprog" aria-hidden="true"><i style="width:' + ((i + 1) / n * 100).toFixed(1) + '%"></i></span><span class="fx-xnum">' + two(i + 1) + ' / ' + two(n) + '</span><button type="button" class="fx-xstepb fx-xnext" data-x-go="1"' + (i === n - 1 ? ' disabled' : '') + '>Next module →</button></div>';
    if (!quiet && !calm) { x.view.classList.remove('is-in'); void x.view.offsetWidth; x.view.classList.add('is-in'); }
    var cur = $('.fx-xnode.is-current', x.bar); if (cur && x.bar.scrollWidth > x.bar.clientWidth) x.bar.scrollTo({left: cur.offsetLeft - x.bar.clientWidth / 2, behavior: calm ? 'auto' : 'smooth'});
  };
  var buildX = function (panel) {
    if (panel._x) return;
    var stagesEl = $('.fx-stages', panel), mods = [], bar = document.createElement('div'), view = document.createElement('div');
    bar.className = 'fx-xbar'; bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', 'Modules, in order, by stage');
    $$('.fx-stage', stagesEl).forEach(function (st) {
      var seg = document.createElement('div'); seg.className = 'fx-xseg';
      seg.innerHTML = '<span class="fx-xstage"><b>' + esc(st.dataset.stage) + '</b>' + esc($('h3', st).textContent) + '</span><div class="fx-xnodes"></div>';
      $$('.fx-mod', st).forEach(function (m) {
        var nd = document.createElement('button'), lab = $('.fx-mod-n', m), ttl = $('h4', m);
        nd.type = 'button'; nd.className = 'fx-xnode'; nd.setAttribute('role', 'tab'); nd.dataset.xi = String(mods.length); nd.textContent = lab ? lab.textContent : String(mods.length + 1); nd.title = ttl ? ttl.textContent : '';
        seg.lastChild.appendChild(nd); mods.push({el: m, stage: st, text: m.textContent.toLowerCase()});
      });
      bar.appendChild(seg);
    });
    view.className = 'fx-xview'; view.setAttribute('aria-live', 'polite');
    stagesEl.parentNode.insertBefore(bar, stagesEl); stagesEl.parentNode.insertBefore(view, stagesEl);
    panel._x = {mods: mods, bar: bar, view: view, i: 0, seen: {}};
    showX(panel, 0, true);
  };
  var filter = function () {
    var panel = $('.fx-course.is-active'); if (!panel) return;
    var q = (input && input.value || '').trim().toLowerCase(), shown = 0, total = 0;
    if (xOn) {
      buildX(panel);
      var x = panel._x, first = -1; total = x.mods.length;
      $$('.fx-xnode', x.bar).forEach(function (nd, k) { var hit = !q || x.mods[k].text.indexOf(q) !== -1; nd.classList.toggle('is-dim', !hit); if (hit) { shown += 1; if (first < 0) first = k; } });
      if (q && first >= 0 && x.mods[x.i].text.indexOf(q) === -1) showX(panel, first);
      if (count) count.textContent = q ? shown + ' of ' + total + ' modules match' : total + ' modules in this track · ' + Object.keys(x.seen).length + ' opened';
      return;
    }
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
  if (syl) {
    syl.classList.add('is-x');
    var tools = $('.fx-tools', syl);
    if (tools) { var sw = document.createElement('button'); sw.type = 'button'; sw.className = 'fx-xtoggle'; sw.setAttribute('data-x-toggle', '1'); sw.textContent = 'Show the full list'; tools.insertBefore(sw, tools.firstChild); }
  }
  var pick = function (slug, scroll) {
    if (!slug || !$('.fx-course[data-course="' + slug + '"]')) return;
    current = slug;
    $$('.fx-course,.fx-tab,.fx-b,.fx-map-card').forEach(function (el) { el.classList.toggle('is-active', el.dataset.course === slug); });
    $$('.fx-tab').forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.course === slug)); });
    filter();
    if (scroll) { var top = $('#syllabus'); if (top) top.scrollIntoView({behavior: calm ? 'auto' : 'smooth', block: 'start'}); }
  };
  // In-page links scroll in place. With a <base> element a bare #hash would
  // otherwise resolve against the site root and load another page.
  root.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a || ev.defaultPrevented || a.hasAttribute('data-open-course')) return;
    var id = a.getAttribute('href').slice(1), target = id && document.getElementById(id);
    if (!target) return;
    ev.preventDefault(); target.scrollIntoView({behavior: calm ? 'auto' : 'smooth', block: 'start'});
    if (window.history && window.history.replaceState) window.history.replaceState(null, '', window.location.pathname + window.location.search + '#' + id);
  });
  root.addEventListener('click', function (ev) {
    var open = ev.target.closest('[data-open-course]');
    if (open) { ev.preventDefault(); pick(open.dataset.openCourse, true); return; }
    var el = ev.target.closest('.fx-b,.fx-tab');
    if (el && !(scene && scene.dataset.moved === '1')) pick(el.dataset.course, false);
    var st = ev.target.closest('.fx-stagetabs button');
    if (st) { stage = st.dataset.stage; $$('.fx-stagetabs button').forEach(function (b) { b.classList.toggle('is-active', b === st); }); filter(); }
    var panel = $('.fx-course.is-active'), nd = ev.target.closest('.fx-xnode'), go = ev.target.closest('[data-x-go]');
    if (nd && panel) { showX(panel, Number(nd.dataset.xi)); filter(); }
    if (go && panel && panel._x) { showX(panel, panel._x.i + Number(go.dataset.xGo)); filter(); }
    var tg = ev.target.closest('[data-x-toggle]');
    if (tg && syl) { xOn = !xOn; syl.classList.toggle('is-x', xOn); tg.textContent = xOn ? 'Show the full list' : 'Back to the timeline'; filter(); }
  });
  root.addEventListener('keydown', function (ev) {
    var b = ev.target.closest && ev.target.closest('.fx-b');
    if (b && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); pick(b.dataset.course, false); }
    var nd = ev.target.closest && ev.target.closest('.fx-xnode'), panel = $('.fx-course.is-active');
    if (nd && panel && panel._x && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')) {
      ev.preventDefault(); showX(panel, Math.max(0, Math.min(panel._x.mods.length - 1, panel._x.i + (ev.key === 'ArrowRight' ? 1 : -1)))); filter();
      var cur = $('.fx-xnode.is-current', panel._x.bar); if (cur) cur.focus();
    }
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

  /* 6. The founder section assembles itself and comes apart again on a seven-second loop.
        Agents draw the guides, type the name, scan the portrait in and count the numbers;
        then they take it apart in reverse. It runs only while in view, and can be paused. */
  if (!calm) $$('.cw').forEach(function (cw) {
    var stageEl = $('.cw-stage', cw), guides = $('.cw-guides', cw), nameEl = $('.cw-name', cw), status = $('.cw-status', cw), toggle = $('.cw-toggle', cw);
    var full = nameEl.textContent, timers = [], agents = [], inView = false, paused = false, running = false;
    var esc = function (t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    nameEl.setAttribute('aria-label', full);
    [16, 47, 83].forEach(function (p) { var i = document.createElement('i'); i.className = 'h'; i.style.top = p + '%'; guides.appendChild(i); });
    [5, 50.5, 79].forEach(function (p) { var i = document.createElement('i'); i.className = 'v'; i.style.left = p + '%'; guides.appendChild(i); });
    for (var k = 0; k < 24; k++) { var a = document.createElement('div'); a.className = 'cw-agent'; a.innerHTML = '<span>agent ' + (k < 9 ? '0' : '') + (k + 1) + '</span>'; stageEl.appendChild(a); agents.push(a); }
    var later = function (fn, ms) { timers.push(window.setTimeout(fn, ms)); };
    var show = function (on) { agents.forEach(function (a) { a.style.opacity = on ? '1' : '0'; }); };
    var gather = function (box) { agents.forEach(function (a, k) { a.style.transform = 'translate(' + (box.width * 0.42 + ((k * 37) % 90) - 45) + 'px,' + (box.height * 0.45 + ((k * 53) % 60) - 30) + 'px)'; }); };
    var spread = function (box) {
      var targets = $$('.cw-hello,.cw-name,.cw-role,.cw-bio,.cw-vision,.cw-photo,.cw-inspector dl div,.cw-loc,.cw-guides i', cw);
      agents.forEach(function (a, k) { var r = targets[k % targets.length].getBoundingClientRect(), u = ((k * 61) % 100) / 100, v = ((k * 29) % 100) / 100; a.style.transform = 'translate(' + Math.max(4, Math.min(box.width - 70, r.left - box.left + r.width * u)) + 'px,' + Math.max(4, Math.min(box.height - 30, r.top - box.top + r.height * v)) + 'px)'; });
    };
    var typeName = function (n, step, gap, done) { nameEl.innerHTML = esc(full.slice(0, n)) + '<span class="cw-caret"></span>'; var next = n + step; if (next >= 0 && next <= full.length) later(function () { typeName(next, step, gap, done); }, gap); else if (done) done(); };
    var built = function () { timers.forEach(window.clearTimeout); timers = []; running = false; show(false); cw.classList.remove('is-scan', 'is-unscan'); cw.classList.add('is-pre', 's-g', 's-p', 's-c', 's-n'); nameEl.textContent = full; $$('[data-count]', cw).forEach(function (d) { d.textContent = d.dataset.count; }); };
    var cycle = function () {
      timers.forEach(window.clearTimeout); timers = []; running = true;
      var box = stageEl.getBoundingClientRect();
      cw.classList.remove('s-g', 's-c', 's-p', 's-n', 'is-scan', 'is-unscan'); cw.classList.add('is-pre');
      nameEl.textContent = ''; status.textContent = '24 agents · assembling';
      $$('[data-count]', cw).forEach(function (d) { d.textContent = '0'; });
      gather(box); later(function () { show(true); }, 40);
      later(function () { cw.classList.add('s-g'); spread(box); }, 350);
      later(function () { typeName(1, 1, 64, function () { later(function () { if (running) nameEl.textContent = full; }, 300); }); }, 750);
      later(function () { cw.classList.add('s-p', 'is-scan'); }, 1050);
      later(function () { cw.classList.add('s-c'); }, 1400);
      later(function () { cw.classList.add('s-n'); $$('[data-count]', cw).forEach(function (d) { countUp(d, 900); }); }, 1750);
      later(function () { show(false); cw.classList.remove('is-scan'); status.textContent = 'Assembled by 24 agents'; }, 2900);
      // Hold, then take it apart in reverse.
      later(function () { spread(stageEl.getBoundingClientRect()); show(true); status.textContent = '24 agents · taking it apart'; }, 5250);
      later(function () { cw.classList.remove('s-n'); }, 5450);
      later(function () { cw.classList.remove('s-c'); typeName(full.length - 1, -1, 34); }, 5650);
      later(function () { cw.classList.remove('s-p'); cw.classList.add('is-unscan'); gather(stageEl.getBoundingClientRect()); }, 5900);
      later(function () { cw.classList.remove('s-g'); }, 6200);
      later(function () { show(false); cw.classList.remove('is-unscan'); nameEl.textContent = ''; }, 6650);
      later(function () { if (inView && !paused) cycle(); else built(); }, 7000);
    };
    cw.classList.add('is-pre'); nameEl.textContent = '';
    new IntersectionObserver(function (es) { inView = es[0].isIntersecting; if (inView && !running && !paused) cycle(); }, {threshold: 0.25}).observe(cw);
    if (toggle) toggle.addEventListener('click', function () {
      paused = !paused; toggle.setAttribute('aria-pressed', String(paused)); toggle.textContent = paused ? 'Play' : 'Pause';
      if (paused) { built(); status.textContent = 'Paused'; } else if (inView) cycle();
    });
  });

  /* 7. Sections ease in as they are reached */
  if (!calm && 'IntersectionObserver' in window) {
    var rv = $$('.fx h2,.fx .fx-sub,.fx-rolemap li,.fx-stats li,.fx-rail li,.fx-loop-cards article,.fx-corner-grid a,.fx-other,.fx-two>*,.fx-first-brief,.fx-outcomes').filter(function (el) { return !el.closest('.fx-pd,.cw,.fx-course'); });
    var rvSeen = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); rvSeen.unobserve(en.target); } }); }, {rootMargin: '0px 0px -8% 0px'});
    rv.forEach(function (el) { var sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0; el.style.setProperty('--rv', Math.min(sib, 6) * 0.06 + 's'); el.classList.add('fx-rv'); rvSeen.observe(el); });
  }
  }
})();
