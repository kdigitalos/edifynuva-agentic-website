// The homepage hero: a tile with the Edify Nuva mark swings on a cord, and the
// cord wipes between two worlds. Swinging left to right it reveals the role a
// visitor knows today; swinging back it turns that role into its forward
// deployed version. Each full swing brings the next pair. The tile can be
// grabbed and thrown.
// The words are in the HTML, so the hero reads without this file. Three.js
// loads only when WebGL is available and motion is allowed.
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let el = null;

function webgl() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (err) { return false; }
}

function boot() {
  el = document.querySelector('.fx-pd'); // looked up only now: the design runtime may have replaced the node
  if (!el) return;
  if (calm || !webgl()) { el.classList.add('pd-still'); return; }
  import('./vendor/three.module.min.js').then((T) => pendulum(T)).catch((err) => { console.warn('pendulum', (err && err.stack) || err); el.classList.add('pd-still'); });
}
// The homepage is rendered by the design runtime after this script runs, so
// wait for the element instead of assuming it is already in the document.
function whenPresent(selector, run) {
  const found = () => { const n = document.querySelector(selector); return n && !n.closest('x-dc'); }; // a node still inside the runtime's template will be replaced
  if (found()) { run(); return; }
  const mo = new MutationObserver(() => { if (found()) { mo.disconnect(); window.setTimeout(run, 120); } });
  mo.observe(document.documentElement, {childList: true, subtree: true});
  window.setTimeout(() => mo.disconnect(), 12000);
}
whenPresent('.fx-pd', boot);

function pendulum(THREE) {
  const $ = (s) => el.querySelector(s);
  let roles = [];
  try { roles = JSON.parse(el.dataset.roles || '[]'); } catch (err) { roles = []; }
  if (!roles.length) { el.classList.add('pd-still'); return; }
  const lineL = $('.pd-l'), lineR = $('.pd-r'), wordL = $('[data-l]'), wordR = $('[data-r]');
  const svg = $('.pd-cord'), cords = [...svg.querySelectorAll('line')], knot = svg.querySelector('circle');
  const shadow = $('.pd-shadow'), grab = $('.pd-grab'), hit = $('.pd-hit'), canvas = $('canvas.pd-gl');
  // Each pair brings its own colours. A side is repainted only while the cord has it fully hidden.
  const paint = (layer, c) => { if (!c) return; layer.style.setProperty('--bg', c[0]); layer.style.setProperty('--fg', c[1]); layer.style.setProperty('--word', c[2] || `linear-gradient(${c[1]},${c[1]})`); };
  const intro = wordR.textContent;
  const SPEED = 0.82, TILE = '#1B1230';

  /* ---------- the tile ---------- */
  let renderer;
  try { renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true}); } catch (err) { el.classList.add('pd-still'); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(0, 1, 0, -1, -2000, 2000); // CSS pixels, so the tile meets the 2D cord exactly

  // A small studio for the reflections: soft boxes, and a bounce in the brand violet.
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({color: new THREE.Color('#1F45E0').multiplyScalar(0.3), side: THREE.BackSide})));
  const box = (w, h, p, col, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide})); m.position.set(p[0], p[1], p[2]); m.lookAt(0, 0, 0); env.add(m); };
  box(30, 10, [-10, 22, 16], '#ffffff', 5); box(6, 30, [24, 0, 10], '#ffffff', 2.2); box(40, 14, [0, -20, 10], '#C93A12', 1.3); box(14, 20, [-26, 0, 4], '#1230A8', 2.4);
  const pmrem = new THREE.PMREMGenerator(renderer), envRT = pmrem.fromScene(env, 0.03);
  scene.environment = envRT.texture;
  const sun = new THREE.DirectionalLight(0xffffff, 1.2); sun.position.set(-1, 2, 3); scene.add(sun);

  const shape = new THREE.Shape(), h = 0.5, r = 0.24;
  shape.moveTo(-h + r, -h); shape.lineTo(h - r, -h); shape.quadraticCurveTo(h, -h, h, -h + r); shape.lineTo(h, h - r); shape.quadraticCurveTo(h, h, h - r, h);
  shape.lineTo(-h + r, h); shape.quadraticCurveTo(-h, h, -h, h - r); shape.lineTo(-h, -h + r); shape.quadraticCurveTo(-h, -h, -h + r, -h);
  const geo = new THREE.ExtrudeGeometry(shape, {depth: 0.16, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 8, curveSegments: 24});
  geo.translate(0, 0, -0.08);
  const body = new THREE.MeshPhysicalMaterial({color: TILE, roughness: 0.24, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.5});
  const fc = document.createElement('canvas'); fc.width = fc.height = 512;
  const faceTex = new THREE.CanvasTexture(fc); faceTex.colorSpace = THREE.SRGBColorSpace; faceTex.anisotropy = 8;
  const faceMat = new THREE.MeshPhysicalMaterial({map: faceTex, transparent: true, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, emissive: 0xffffff, emissiveMap: faceTex, emissiveIntensity: 0.3});
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), faceMat); face.position.z = 0.155;
  const loopMat = new THREE.MeshPhysicalMaterial({color: '#8E5BE0', roughness: 0.3, metalness: 0.7});
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 12, 32), loopMat); loop.position.set(0, 0.6, 0);
  const tile = new THREE.Group(); tile.add(new THREE.Mesh(geo, body), face, loop); scene.add(tile);
  const loopTop = new THREE.Vector3(0, 0.67, 0); // where the cord is tied, in the tile's own units

  // The face: the Edify Nuva mark on a white plate. Until the image arrives, a plain plate.
  function drawFace(img) {
    const x = fc.getContext('2d'); x.clearRect(0, 0, 512, 512);
    x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(56, 56, 400, 400, 96); x.fill();
    if (img) { const k = Math.min(300 / img.width, 300 / img.height); x.imageSmoothingQuality = 'high'; x.drawImage(img, 256 - (img.width * k) / 2, 256 - (img.height * k) / 2, img.width * k, img.height * k); }
    faceTex.needsUpdate = true;
  }
  drawFace(null);
  if (el.dataset.logo) { const im = new Image(); im.onload = () => drawFace(im); im.src = el.dataset.logo; }

  /* ---------- layout: the tile hangs below the words, only the cord crosses them ---------- */
  let W = 1, H = 1, phone = false, pivot = {x: 0, y: 0}, L = 0, amp = 0, tileSize = 80, widest = null, shrink = 1;
  const ink = (n) => { const rg = document.createRange(); rg.selectNodeContents(n); return rg.getBoundingClientRect(); };
  const tileSizeFor = () => Math.min(phone ? Math.min(W * 0.18, 72) : Math.min(Math.max(W * 0.07, 80), 128), H * 0.15);
  const pivotY = () => -H * (phone ? 2 : 1.1); // high above, so the cord stays nearly upright
  function measureAll() {
    // The swing is sized for the widest word on either side, so every new word goes in fully hidden.
    const hr = el.getBoundingClientRect(), keepL = wordL.textContent, keepR = wordR.textContent; let l = 1e9, rr = -1e9, t = 1e9, b = -1e9;
    const take = (x) => { l = Math.min(l, x.left - hr.left); rr = Math.max(rr, x.right - hr.left); t = Math.min(t, x.top - hr.top); b = Math.max(b, x.bottom - hr.top); };
    for (const x of roles) { wordL.textContent = x.from; take(ink(wordL)); wordR.textContent = x.to; take(ink(wordR)); }
    wordR.textContent = intro; take(ink(wordR));
    wordL.textContent = keepL; wordR.textContent = keepR;
    widest = {l, r: rr, t, b};
  }
  function textBox() {
    if (widest) return widest;
    // If the widest word cannot be cleared without the tile leaving the hero, make the words a little smaller.
    shrink = 1; el.style.setProperty('--pd-shrink', 1);
    for (let i = 0; i < 7; i++) {
      measureAll();
      const ts = tileSizeFor(), py = pivotY(), Lt = widest.b + ts * 1.05 - py;
      const need = Math.atan((Math.max(W / 2 - widest.l, widest.r - W / 2) + (phone ? 12 : 26)) / (widest.t - py));
      const can = Math.asin(Math.min(0.98, (W / 2 - ts * (phone ? 0.5 : 0.75)) / Lt));
      const foot = [$('.pd-r .pd-sum'), $('.pd-cta')].find((n) => n && n.offsetHeight > 0), floor = foot ? foot.getBoundingClientRect().top - el.getBoundingClientRect().top - 10 : H - 10; // the tile hangs clear of the summary and buttons
      const low = widest.b + ts * 1.75;
      if (need <= can && low <= floor) break;
      const kw = need > can ? Math.tan(can) / Math.tan(need) : 1;
      const kh = low > floor ? Math.max(0.5, (floor - ts * 1.75 - widest.t) / Math.max(1, widest.b - widest.t)) : 1;
      shrink = Math.max(0.42, shrink * Math.max(0.6, Math.min(kw, kh)) * 0.99); el.style.setProperty('--pd-shrink', shrink);
      if (shrink <= 0.42) { measureAll(); break; }
    }
    return widest;
  }
  function layout() {
    W = el.clientWidth; H = el.clientHeight; phone = W < 700; widest = null;
    renderer.setSize(W, H, false);
    camera.left = 0; camera.right = W; camera.top = 0; camera.bottom = -H; camera.updateProjectionMatrix();
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    fit(true);
  }
  function fit(snap) {
    tileSize = tileSizeFor();
    const tb = textBox(); pivot = {x: W / 2, y: pivotY()};
    const Lt = tb.b + tileSize * 1.05 - pivot.y; // the tile's centre, just below the words
    let a = Math.atan((Math.max(W / 2 - tb.l, tb.r - W / 2) + (phone ? 12 : 26)) / (tb.t - pivot.y)); // the cord clears the words
    a = Math.min(a, Math.asin(Math.min(0.98, (W / 2 - tileSize * (phone ? 0.5 : 0.75)) / Lt))); // and the tile stays on screen
    L = snap || !L ? Lt : L + (Lt - L) * 0.15; amp = snap || !amp ? a : amp + (a - amp) * 0.15;
  }
  const ro = new ResizeObserver(() => layout()); ro.observe(el);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { widest = null; });

  /* ---------- the swing: a steady rhythm plus whatever the visitor throws at it ---------- */
  let phase = -Math.PI / 2, kick = 0, kickV = 0, theta = 0, omega = 0, lastSide = 1, dragging = null, hist = [], i = 0, shown = null;
  function step(dt) {
    phase += (Math.PI * 2 * dt) / (3.4 / SPEED);
    const steady = amp * Math.sin(phase);
    if (dragging) { kick = dragging.theta - steady; kickV = 0; } else { kickV += (-kick * 7 - kickV * 1.1) * dt; kick += kickV * dt; } // a soft spring: a throw swings for a while
    const prev = theta; theta = Math.max(-1.2, Math.min(1.2, steady + kick)); omega = (theta - prev) / Math.max(1e-4, dt);
  }
  // The cord as a wiper: clip to one side of its line.
  function half(dx, dy, keepRight) {
    const pts = [[0, 0], [W, 0], [W, H], [0, H]], out = [], px = pivot.x, py = pivot.y;
    const side = (x, y) => (dx * (y - py) - dy * (x - px)) * (keepRight ? -1 : 1);
    for (let k = 0; k < 4; k++) {
      const a = pts[k], b = pts[(k + 1) % 4], sa = side(a[0], a[1]), sb = side(b[0], b[1]);
      if (sa >= 0) out.push(a);
      if ((sa >= 0) !== (sb >= 0)) { const t = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    return out.length ? `polygon(${out.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})` : 'polygon(0 0,0 0,0 0)';
  }

  /* ---------- grab and throw (only the tile takes the pointer, so the page still scrolls) ---------- */
  const local = (e) => { const b = el.getBoundingClientRect(); return {x: e.clientX - b.left, y: e.clientY - b.top}; };
  grab.addEventListener('pointerdown', (e) => { dragging = {theta}; hist = []; grab.setPointerCapture(e.pointerId); });
  grab.addEventListener('pointermove', (e) => {
    if (!dragging) return; const p = local(e); dragging.theta = Math.atan2(p.x - pivot.x, p.y - pivot.y);
    hist.push({t: performance.now(), a: dragging.theta}); if (hist.length > 6) hist.shift();
  });
  const release = () => {
    if (!dragging) return;
    const v = hist.length > 1 ? (hist[hist.length - 1].a - hist[0].a) / Math.max(0.016, (hist[hist.length - 1].t - hist[0].t) / 1000) : 0;
    dragging = null; kickV = Math.max(-6, Math.min(6, v));
  };
  grab.addEventListener('pointerup', release); grab.addEventListener('pointercancel', release);

  // The headline links to the track on show, or to the role map while a familiar role is up.
  let lastHref = '';
  const setLink = (fde) => {
    const href = fde ? (shown ? shown.href : '#deploy') : '#roles';
    if (href !== lastHref) { hit.setAttribute('href', href); hit.setAttribute('aria-label', fde ? (shown ? 'Open the ' + shown.to + ' track' : 'See the forward deployed tracks') : 'See how each role maps to a forward deployed track'); lastHref = href; }
  };

  /* ---------- frame: only while the hero is on screen ---------- */
  let visible = true, raf = 0, last = performance.now();
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }).observe(el);
  function frame(now) {
    raf = 0; if (!visible) return;
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    fit(false); step(dt);
    const tx = pivot.x + Math.sin(theta) * L, ty = pivot.y + Math.cos(theta) * L;
    // The tile first: it hangs from its loop, turning a little round the cord as it swings.
    tile.position.set(tx, -ty, 0); tile.scale.setScalar(tileSize);
    tile.rotation.set(0.1 + omega * 0.03, -theta * 0.45 + omega * 0.08, theta); tile.updateMatrixWorld();
    // Then the cord, tied to where the loop really is on screen.
    const k = loopTop.clone().applyMatrix4(tile.matrixWorld), kx = k.x, ky = -k.y;
    cords.forEach((c) => { c.setAttribute('x1', pivot.x); c.setAttribute('y1', pivot.y); c.setAttribute('x2', kx); c.setAttribute('y2', ky); });
    knot.setAttribute('cx', kx); knot.setAttribute('cy', ky);
    // The wipe follows the cord exactly: the familiar role on its left, the forward deployed role on its right.
    const len = Math.hypot(kx - pivot.x, ky - pivot.y) || 1, dx = (kx - pivot.x) / len, dy = (ky - pivot.y) / len;
    lineL.style.clipPath = half(dx, dy, false); lineR.style.clipPath = half(dx, dy, true);
    const sw = theta / (amp || 1), show = (x) => { const k = Math.max(0, Math.min(1, x * 2.4 - 0.25)); return (k * k * (3 - 2 * k)).toFixed(3); };
    wordL.style.opacity = show(sw); wordR.style.opacity = show(-sw);
    // Each side changes its word only while it is fully hidden: at the far right the
    // forward deployed role is hidden, at the far left the familiar one is.
    const side = Math.sign(omega);
    if (!dragging) {
      if (side < 0 && lastSide > 0 && theta > amp * 0.55) { shown = roles[i]; wordR.textContent = shown.to; paint(lineR, shown.r); }
      if (side > 0 && lastSide < 0 && theta < -amp * 0.55 && shown) { i = (i + 1) % roles.length; wordL.textContent = roles[i].from; paint(lineL, roles[i].l); }
    }
    if (side) lastSide = side;
    setLink(theta < 0);
    shadow.style.width = shadow.style.height = `${tileSize * 1.1}px`;
    shadow.style.transform = `translate(${tx - tileSize * 0.27}px, ${ty - tileSize * 0.13}px) rotate(${theta}rad)`;
    grab.style.width = grab.style.height = `${tileSize * 1.3}px`;
    grab.style.transform = `translate(${tx - tileSize * 0.65}px, ${ty - tileSize * 0.65}px)`;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }

  paint(lineL, roles[0].l);
  layout(); el.classList.add('pd-on');
  const settle = () => el.classList.add('pd-set');
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { widest = null; layout(); settle(); });
  window.setTimeout(settle, 1600);
  raf = requestAnimationFrame(frame);
}
