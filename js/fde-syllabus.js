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
        'a=a*.5+.5;vec3 c1=vec3(.05,.15,.56),c2=vec3(.12,.27,.88),c3=vec3(.26,.45,1.),k=vec3(.043,.051,.07);' +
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
    var showTabs = $$('.fx-show-tab', showSec);
    var showCards = $('.fx-show-cards', showSec), showMore = $('.fx-show-more', showSec);
    var showFit = function () {
      if (!showCards) return;
      var s0 = showSec.getBoundingClientRect(), c0 = showCards.getBoundingClientRect(), m0 = showMore ? showMore.getBoundingClientRect() : null;
      showSec.style.setProperty('--show-top', Math.round(c0.top - s0.top - 14) + 'px');
      showSec.style.setProperty('--show-bottom', Math.round(m0 ? s0.bottom - m0.top : 40) + 'px');
    };
    showFit(); window.addEventListener('resize', showFit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(showFit);
    if (window.ResizeObserver) new ResizeObserver(showFit).observe(showSec);
    var showPick = function (tab) {
      var slug = tab.dataset.show, cv = $('.fx-3d', showSec);
      showSec.setAttribute('data-course', slug);
      if (cv) cv.setAttribute('data-scene', tab.dataset.scene);
      showTabs.forEach(function (t) { t.classList.toggle('is-active', t === tab); });
      $$('.fx-show-card', showSec).forEach(function (c) { c.classList.toggle('is-active', c.dataset.course === slug); });
    };
    showSec.addEventListener('click', function (ev) { var tab = ev.target.closest('.fx-show-tab'); if (tab) showPick(tab); });
    // The stage moves to the next track by itself. The timer is the line that fills under the
    // active tab: when it ends, the next tab is picked. The stylesheet pauses that line while
    // the pointer or keyboard focus is on the tabs or the card, which pauses the timer with it.
    if (!calm && showTabs.length > 1 && 'IntersectionObserver' in window) {
      showSec.addEventListener('animationend', function (ev) {
        if (ev.animationName !== 'fxShowFill' || !ev.target.classList.contains('is-active')) return;
        showPick(showTabs[(showTabs.indexOf(ev.target) + 1) % showTabs.length]);
      });
      new IntersectionObserver(function (es) { showSec.classList.toggle('is-auto', es[0].isIntersecting); }, {threshold: 0.3}).observe(showSec);
    }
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

  /* 5a. Why now: the cards rise in once and every number counts up to its value.
     The small figures in the cards loop in the stylesheet. */
  var wn = $('.wn');
  if (wn && !calm && 'IntersectionObserver' in window) {
    var wnPut = function (el, v) { el.textContent = (el.dataset.pre || '') + Math.round(v).toLocaleString('en-US') + (el.dataset.suf || ''); };
    wn.classList.add('is-live');
    var wnSeen = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      wnSeen.disconnect(); wn.classList.add('is-in');
      $$('[data-wn]', wn).forEach(function (el, i) {
        var to = Number(el.dataset.wn), t0 = 0, ms = 1300 + i * 140;
        if (!isFinite(to)) return;
        var tick = function (now) { if (!t0) t0 = now; var k = Math.min(1, (now - t0) / ms); wnPut(el, to * (1 - Math.pow(1 - k, 4))); if (k < 1) window.requestAnimationFrame(tick); };
        wnPut(el, 0); window.requestAnimationFrame(tick);
      });
    }, {threshold: 0.18});
    wnSeen.observe(wn);
  }

  /* 5b. The role map: a ring of track panels. The panels stand in a circle (each turned
        360/N degrees and pushed out by r = (w / 2) / tan(180/N)). The ring opens with a
        long spin as the section arrives, then turns one panel at a time: by itself, when a
        role is picked, when a side panel is clicked, or when it is dragged. */
  var rm = $('.fx-rolemap');
  if (rm && $('.fx-ring', rm)) (function () {
    var list = function (sel) { return Array.prototype.slice.call(rm.querySelectorAll(sel)); };
    var sec = rm.closest('.fx-roles') || rm, stage = $('.fx-ring-stage', rm), ring = $('.fx-ring', rm);
    var panels = list('.fx-ring-panel'), shades = list('.fx-ring-shade'), chips = list('.fx-rm-from'), caps = list('.fx-ring-cap');
    var N = panels.length, STEP = 360 / N, w = 0, R = 0, cur = 0, vel = 0, target = 0, shown = -1, raf = 0, last = 0;
    var seen = false, user = false, hover = false, drag = null, moved = false, timer = null, t0 = 0;
    var tones = panels.map(function (p) { return window.getComputedStyle(p).getPropertyValue('--tone').trim() || '#1F45E0'; });
    var glowBox = $('.fx-ring-glow', rm), glows = [document.createElement('i'), document.createElement('i')], glowOn = 0, hit = [];
    glows.forEach(function (g) { glowBox.appendChild(g); });
    var size = function () {
      var vw = window.innerWidth, h;
      w = vw < 700 ? Math.min(vw * 0.5, 220) : Math.min(vw * 0.16, 214);
      h = w * 1.3;
      R = w / 2 / Math.tan(Math.PI / N) + w * 0.12;
      panels.forEach(function (p) { p.style.width = w + 'px'; p.style.height = h + 'px'; p.style.marginLeft = -w / 2 + 'px'; p.style.marginTop = -h / 2 + 'px'; });
      panels.forEach(function (p, i) { p.style.transform = 'rotateY(' + i * STEP + 'deg) translateZ(' + R + 'px)'; });
      stage.style.setProperty('--rw', Math.round(w) + 'px'); stage.style.setProperty('--rh', Math.round(h) + 'px');
      stage.style.height = Math.round(h + (vw < 700 ? 64 : 84)) + 'px';
    };
    var show = function (i) {
      shown = i;
      chips.forEach(function (c, k) { c.classList.toggle('is-on', k === i); });
      caps.forEach(function (c, k) { c.classList.toggle('is-on', k === i); });
      panels.forEach(function (c, k) { c.classList.toggle('is-front', k === i); });
      glowOn = 1 - glowOn;
      glows[glowOn].style.color = tones[i];
      glows[glowOn].classList.add('is-on'); glows[1 - glowOn].classList.remove('is-on');
    };
    var pick = function (i) {
      var base = Math.round(target), d = i - (((base % N) + N) % N);
      if (d > N / 2) d -= N;
      if (d < -N / 2) d += N;
      target = base + d;
    };
    var draw = function (now) {
      var dt = Math.min(0.05, (now - last) / 1000), spin = 0, lift = 1, k, i, a, c, k2, fi;
      last = now;
      if (!calm && t0) {
        k = Math.min(1, (now - t0) / 2400);
        spin = 200 * (k >= 1 ? 0 : Math.pow(2, -10 * k));
        lift = 1 - Math.pow(1 - Math.min(1, (now - t0) / 1400), 3);
      }
      if (drag) vel = 0;
      else if (calm) cur = target;
      else { vel += ((target - cur) * 30 - vel * 9.6) * dt; cur += vel * dt; }
      var theta = -cur * STEP + spin;
      ring.style.transform = 'translateZ(' + -R + 'px) rotateX(-6deg) rotateY(' + theta + 'deg) scale(' + (0.85 + 0.15 * lift) + ')';
      for (i = 0; i < N; i++) {
        a = ((((i * STEP + theta) % 360) + 360) % 360) * (Math.PI / 180);
        c = Math.cos(a); k2 = (c + 1) / 2;
        panels[i].style.opacity = String((0.3 + 0.7 * Math.pow(k2, 0.9)) * lift);
        panels[i].style.setProperty('--sx', (Math.sin(a) * 34).toFixed(1) + '%');
        if (hit[i] !== (c > 0.3)) { hit[i] = c > 0.3; panels[i].style.pointerEvents = hit[i] ? 'auto' : 'none'; }
        shades[i].style.opacity = String(0.82 * Math.pow(1 - k2, 1.2));
      }
      fi = ((Math.round(cur) % N) + N) % N;
      if (fi !== shown) show(fi);
      if (seen) raf = window.requestAnimationFrame(draw);
    };
    var stop = function () { window.clearInterval(timer); timer = null; rm.classList.remove('is-auto'); };
    var play = function () {
      if (calm || user || timer || !seen || document.hidden) return;
      rm.classList.add('is-auto');
      timer = window.setInterval(function () { if (!drag) target = Math.round(target) + 1; }, 3500);
    };
    var choose = function (i) { stop(); pick(i); play(); };
    size(); show(0); rm.classList.add('is-live');
    window.addEventListener('resize', size);
    chips.forEach(function (c, i) { c.addEventListener('click', function () { choose(i); }); });
    panels.forEach(function (p, i) {
      p.addEventListener('click', function () {
        if (moved) return;
        var go = caps[i] && caps[i].querySelector('a');
        if (i === shown && go) window.location.href = go.href; else choose(i);
      });
    });
    stage.addEventListener('pointerenter', function () { hover = true; });
    stage.addEventListener('pointerleave', function () { hover = false; });
    stage.addEventListener('pointerdown', function (ev) { if (ev.button) return; drag = {x: ev.clientX, c: cur}; moved = false; });
    window.addEventListener('pointermove', function (ev) {
      if (!drag) return;
      var dx = ev.clientX - drag.x;
      if (Math.abs(dx) > 6 && !moved) { moved = true; stop(); stage.classList.add('is-drag'); }
      if (moved) { cur = drag.c - dx / (w * 1.05); target = cur; }
    });
    var release = function () {
      if (!drag) return;
      drag = null; target = Math.round(cur); stage.classList.remove('is-drag');
      window.setTimeout(function () { moved = false; }, 0);
      play();
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        seen = es[0].isIntersecting;
        window.cancelAnimationFrame(raf);
        if (seen) { last = window.performance.now(); if (!t0) t0 = last; raf = window.requestAnimationFrame(draw); play(); } else stop();
      }, {threshold: 0.2}).observe(stage);
    } else { seen = true; t0 = last = window.performance.now(); raf = window.requestAnimationFrame(draw); }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else play(); });
  })();

  /* 6. The founder section is constructed by six agents working at the same time, then
        rebuilt after a five-second hold. Each agent has its own pointer and its own part.
        It travels to the part, drags out a frame for it, and the part is filled in inside
        that frame. Pointers follow a curved path and slow into each stop; drags are straight.
        It runs only while in view and can be paused. Touch screens and narrow layouts get
        the same order without pointers or frames. */
  if (!calm) $$('.cw').forEach(function (cw) {
    var stageEl = $('.cw-stage', cw), nameEl = $('.cw-name', cw);
    if (!stageEl || !nameEl || !('IntersectionObserver' in window)) return;
    var full = nameEl.textContent, HOLD = 5000, inView = false, paused = false, running = false, built = false;
    var pointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches && window.innerWidth > 1020;
    var esc = function (t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    var wait = function (ms) { return new Promise(function (r) { window.setTimeout(r, ms); }); };
    var box = function () { return stageEl.getBoundingClientRect(); };
    var show = function (sel) { $$(sel, cw).forEach(function (el) { el.classList.add('is-in'); }); };
    var agent = function (label, tone) {
      var el = document.createElement('div'), me = {el: el, x: 0, y: 0};
      el.className = 'cw-cursor'; el.setAttribute('aria-hidden', 'true'); el.style.setProperty('--c', tone);
      el.innerHTML = '<i></i><span>' + label + '</span>'; stageEl.appendChild(el);
      me.put = function (x, y) { me.x = x; me.y = y; el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; };
      // A hand does not move in straight lines or at one speed: the path bows a little, the
      // time grows with the distance, and the speed rises and falls smoothly (minimum jerk).
      me.go = function (to, pace, straight, each) {
        if (!pointer) return wait(140);
        return new Promise(function (done) {
          var fx = me.x, fy = me.y, dx = to.x - fx, dy = to.y - fy, d = Math.sqrt(dx * dx + dy * dy) || 1;
          var ms = Math.min(720, 200 + d * 0.62) * (pace || 1), bow = straight ? 0 : Math.min(90, d * 0.22) * (dx > 0 ? -1 : 1), nx = -dy / d, ny = dx / d;
          var ax = fx + dx * 0.32 + nx * bow, ay = fy + dy * 0.32 + ny * bow, bx = fx + dx * 0.8 + nx * bow * 0.3, by = fy + dy * 0.8 + ny * bow * 0.3, t0 = 0;
          var step = function (now) {
            if (!t0) t0 = now;
            var k = Math.min(1, (now - t0) / ms), e = k * k * k * (k * (k * 6 - 15) + 10), m = 1 - e;
            me.put(m * m * m * fx + 3 * m * m * e * ax + 3 * m * e * e * bx + e * e * e * to.x, m * m * m * fy + 3 * m * m * e * ay + 3 * m * e * e * by + e * e * e * to.y);
            if (each) each();
            if (k < 1) window.requestAnimationFrame(step); else done();
          };
          window.requestAnimationFrame(step);
        });
      };
      me.press = function () {
        if (!pointer) return wait(0);
        return wait(110).then(function () { el.classList.remove('is-press'); void el.offsetWidth; el.classList.add('is-press'); return wait(210); });
      };
      // Drag a frame out over one part, fill the part in, then let the frame go.
      me.make = function (sel, pad, fill) {
        if (!pointer) return wait(140).then(fill);
        var b = box(), r = $(sel, cw).getBoundingClientRect(), f = null;
        var l = Math.max(5, r.left - b.left - pad), t = Math.max(5, r.top - b.top - pad), x2 = Math.min(b.width - 5, r.right - b.left + pad), y2 = Math.min(b.height - 5, r.bottom - b.top + pad);
        return me.go({x: l, y: t}).then(me.press).then(function () {
          f = document.createElement('div'); f.className = 'cw-frame'; f.setAttribute('aria-hidden', 'true'); f.style.setProperty('--c', tone);
          f.style.left = l + 'px'; f.style.top = t + 'px'; f.style.width = '0px'; f.style.height = '0px';
          stageEl.insertBefore(f, el);
          return me.go({x: x2, y: y2}, 0.82, true, function () { f.style.width = Math.max(0, me.x - l) + 'px'; f.style.height = Math.max(0, me.y - t) + 'px'; });
        }).then(function () { f.classList.add('is-set'); return fill(); })
          .then(function () { return wait(220); })
          .then(function () { f.classList.add('is-gone'); window.setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 520); });
      };
      me.enter = function (x, y, after) { me.put(x, y); return wait(after).then(function () { if (pointer) el.classList.add('is-on'); return wait(pointer ? 220 : 0); }); };
      me.leave = function (to) { return me.go(to, 1.1).then(function () { el.classList.remove('is-on'); }); };
      return me;
    };
    var typeName = function (n) {
      if (n > full.length) return wait(160).then(function () { nameEl.textContent = full; });
      nameEl.innerHTML = esc(full.slice(0, n)) + '<span class="cw-caret"></span>';
      var ch = full.charAt(n - 1);
      return wait(ch === ' ' ? 60 : ch === '.' ? 70 : 24 + Math.random() * 30).then(function () { return typeName(n + 1); });
    };
    var name = agent('Name', '#FFFFFF'), title = agent('Title', '#7FE3F0'), photo = agent('Portrait', '#FFB400'), story = agent('Story', '#A9C1FF'), vision = agent('Vision', '#FF8A5C'), nums = agent('Numbers', '#62D84E');
    var build = function () {
      var b = box(), W = b.width, H = b.height;
      var count = function (i) {
        var sel = '.cw-inspector dl div:nth-child(' + i + ')', r = $(sel, cw).getBoundingClientRect();
        return nums.go({x: r.left - b.left + r.width * 0.34, y: r.top - b.top + r.height * 0.62}, 0.8).then(nums.press).then(function () { show(sel); $$(sel + ' [data-count]', cw).forEach(function (d) { countUp(d, 480); }); return wait(110); });
      };
      // Six jobs at once. Each agent starts from a different edge, a beat after the last.
      return Promise.all([
        name.enter(W * 0.16, H + 6, 0)
          .then(function () { return name.make('.cw-name', 10, function () { return typeName(1); }); })
          .then(function () { return name.leave({x: -30, y: H * 0.26}); }),
        title.enter(-24, H * 0.1, 150)
          .then(function () { return title.make('.cw-hello', 8, function () { show('.cw-hello'); }); })
          .then(function () { return title.make('.cw-role', 8, function () { show('.cw-role'); }); })
          .then(function () { return title.leave({x: -30, y: H * 0.5}); }),
        photo.enter(W * 0.66, -22, 80)
          .then(function () { return photo.make('.cw-photo', -14, function () { cw.classList.add('s-p'); return wait(380); }); })
          .then(function () { return photo.leave({x: W * 0.6, y: H + 30}); }),
        story.enter(-24, H * 0.74, 260)
          .then(function () { return story.make('.cw-bio', 10, function () { show('.cw-bio'); return wait(260); }); })
          .then(function () { return story.leave({x: -30, y: H * 0.66}); }),
        vision.enter(W * 0.34, H + 6, 380)
          .then(function () { return vision.make('.cw-vision', 8, function () { show('.cw-vision'); return wait(320); }); })
          .then(function () { return vision.leave({x: W * 0.3, y: H + 30}); }),
        nums.enter(W + 10, H * 0.16, 200)
          .then(function () { return nums.make('.cw-inspector dl', 8, function () { show('.cw-inspector>.fx-k'); return count(1).then(function () { return count(2); }).then(function () { return count(3); }); }); })
          .then(function () { return nums.make('.cw-loc', 8, function () { show('.cw-loc'); }); })
          .then(function () { return nums.leave({x: W + 30, y: H * 0.86}); })
      ]);
    };
    // Clear the canvas for the next build: everything eases out, then the text is emptied.
    var clear = function () {
      cw.classList.add('is-clearing'); cw.classList.remove('s-p');
      $$('.is-in', cw).forEach(function (el) { el.classList.remove('is-in'); });
      return wait(620).then(function () { nameEl.textContent = ''; $$('[data-count]', cw).forEach(function (d) { d.textContent = '0'; }); cw.classList.remove('is-clearing'); return wait(280); });
    };
    var run = function () {
      running = true;
      return (built ? clear() : Promise.resolve()).then(build).then(function () { built = true; return wait(HOLD); }).then(function () {
        running = false;
        if (inView && !paused) run();
      });
    };
    var toggle = document.createElement('button');
    toggle.type = 'button'; toggle.className = 'cw-pause'; toggle.setAttribute('aria-pressed', 'false'); toggle.textContent = 'Pause';
    toggle.addEventListener('click', function () {
      paused = !paused; toggle.setAttribute('aria-pressed', String(paused)); toggle.textContent = paused ? 'Play' : 'Pause';
      if (!paused && inView && !running) run();
    });
    cw.appendChild(toggle);
    nameEl.setAttribute('aria-label', full);
    cw.classList.add('is-pre'); nameEl.textContent = '';
    $$('[data-count]', cw).forEach(function (d) { d.textContent = '0'; });
    new IntersectionObserver(function (es) { inView = es[0].isIntersecting; if (inView && !running && !paused) run(); }, {threshold: 0.3}).observe(cw);
  });

  /* 7. Sections ease in as they are reached */
  if (!calm && 'IntersectionObserver' in window) {
    var rv = $$('.fx h2,.fx .fx-sub,.fx-rm-hint,.fx-stats li,.fx-rail li,.fx-loop-cards article,.fx-corner-grid a,.fx-other,.fx-two>*,.fx-first-brief,.fx-outcomes').filter(function (el) { return !el.closest('.fx-pd,.cw,.fx-course'); });
    var rvSeen = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); rvSeen.unobserve(en.target); } }); }, {rootMargin: '0px 0px -8% 0px'});
    rv.forEach(function (el) { var sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0; el.style.setProperty('--rv', Math.min(sib, 6) * 0.06 + 's'); el.classList.add('fx-rv'); rvSeen.observe(el); });
  }
  }
})();
