// Themed 3D scenes for the FDE track pages and the homepage stage.
// Each <canvas class="fx-3d" data-scene="..."> gets one procedural scene:
// physically based materials lit by a small generated studio, so surfaces
// carry real reflections. Three.js loads only when WebGL is available,
// motion is allowed and a canvas is near the viewport. Without it the CSS
// backdrop stays in place.
let canvases = [];
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const lowPower = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.connection && navigator.connection.saveData);

function webgl() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (err) { return false; }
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
whenPresent('canvas.fx-3d', () => {
  canvases = [...document.querySelectorAll('canvas.fx-3d')];
  if (!canvases.length || calm || lowPower || !webgl()) return;
  const seen = new IntersectionObserver((entries) => {
    if (!entries.some((en) => en.isIntersecting)) return;
    seen.disconnect();
    import('./vendor/three.module.min.js').then(start).catch(() => {});
  }, {rootMargin: '300px'});
  canvases.forEach((c) => seen.observe(c));
});

function start(T) {
  const TAU = Math.PI * 2;
  const ease = (x) => x * x * (3 - 2 * x);
  const clamp01 = (x) => Math.min(1, Math.max(0, x));

  /* ---------- shared kit ---------- */
  const soft = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.22, 'rgba(255,255,255,.5)'); gr.addColorStop(0.55, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  })();
  const glow = (color, size, opacity = 0.55) => {
    const s = new T.Sprite(new T.SpriteMaterial({map: soft, color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false}));
    s.scale.setScalar(size); return s;
  };
  const neon = (color, o = {}) => new T.MeshBasicMaterial({color, toneMapped: false, ...o});
  const gloss = (color, o = {}) => new T.MeshPhysicalMaterial({color, roughness: 0.26, metalness: 0.12, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.25, ...o});
  const steel = (color = 0x2b2e3a, o = {}) => new T.MeshStandardMaterial({color, metalness: 0.95, roughness: 0.3, envMapIntensity: 1.3, ...o});
  // A box with rounded edges, w × h × d overall.
  const rbox = (w, h, d, r = 0.1) => {
    const bv = Math.min(r * 0.6, d * 0.3), W = w / 2 - bv, H = h / 2 - bv, R = Math.max(0.001, Math.min(r, W, H)), s = new T.Shape();
    s.moveTo(-W + R, -H); s.lineTo(W - R, -H); s.quadraticCurveTo(W, -H, W, -H + R); s.lineTo(W, H - R); s.quadraticCurveTo(W, H, W - R, H);
    s.lineTo(-W + R, H); s.quadraticCurveTo(-W, H, -W, H - R); s.lineTo(-W, -H + R); s.quadraticCurveTo(-W, -H, -W + R, -H);
    const geo = new T.ExtrudeGeometry(s, {depth: Math.max(0.001, d - bv * 2), bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 5, curveSegments: 10});
    geo.center(); return geo;
  };
  const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); return m; };
  const dust = (g, n, R, color, size = 0.07) => {
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = (i * 0.61803) % 1, v = (i * 0.754877) % 1, w = (i * 0.569840) % 1, th = u * TAU, ph = Math.acos(2 * v - 1), r = R * (0.45 + 0.55 * w); p[i * 3] = Math.sin(ph) * Math.cos(th) * r; p[i * 3 + 1] = Math.cos(ph) * r * 0.7; p[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * r; }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(p, 3));
    const pts = new T.Points(geo, new T.PointsMaterial({map: soft, color, size, transparent: true, opacity: 0.75, blending: T.AdditiveBlending, depthWrite: false, sizeAttenuation: true, toneMapped: false}));
    g.add(pts); return pts;
  };
  const lights = (g, a, b, key = 1.6) => {
    g.add(new T.HemisphereLight(0xffffff, 0x0b0b14, 0.5));
    const k = new T.DirectionalLight(0xffffff, key); k.position.set(3, 6, 5); g.add(k);
    const l1 = new T.PointLight(a, 90, 26); l1.position.set(-5, 2.5, 3); g.add(l1);
    const l2 = new T.PointLight(b, 90, 26); l2.position.set(5, -1, -4); g.add(l2);
  };
  // A round stage: dark gloss disc, a lit rim and a fading polar grid.
  const stage = (g, a, b, y, r = 2.6) => {
    const top = mesh(new T.CylinderGeometry(r, r * 1.04, 0.12, 72), new T.MeshStandardMaterial({color: 0x07080c, roughness: 0.62, metalness: 0.25, envMapIntensity: 0.3}), 0, y - 0.06, 0); g.add(top);
    const rim = mesh(new T.TorusGeometry(r * 1.01, 0.022, 10, 160), neon(a), 0, y + 0.005, 0); rim.rotation.x = Math.PI / 2; g.add(rim);
    const rim2 = mesh(new T.TorusGeometry(r * 0.62, 0.008, 8, 120), neon(b, {transparent: true, opacity: 0.7}), 0, y + 0.006, 0); rim2.rotation.x = Math.PI / 2; g.add(rim2);
    const grid = new T.PolarGridHelper(r * 2.6, 24, 9, 96, a, b); grid.position.y = y - 0.11; grid.material.transparent = true; grid.material.opacity = 0.16; g.add(grid);
    const pool = glow(a, r * 2.6, 0.1); pool.position.set(0, y + 0.2, 0); g.add(pool);
    return {rim, rim2};
  };

  const scenes = {
    /* Forward Deployed AI Engineer: a faceted core inside a live network of agents. */
    lattice(g, a, b) {
      lights(g, a, b);
      const n = 150, pts = [];
      for (let i = 0; i < n; i++) {
        const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996, rad = 2.55 * (0.74 + 0.26 * ((i * 37) % 11) / 10);
        pts.push(new T.Vector3(Math.cos(th) * r * rad, y * rad, Math.sin(th) * r * rad));
      }
      const nodes = new T.InstancedMesh(new T.SphereGeometry(0.055, 14, 10), gloss(0xffffff, {emissive: a, emissiveIntensity: 0.9}), n), m4 = new T.Matrix4();
      pts.forEach((p, i) => { const s = 0.7 + ((i * 13) % 7) / 7; m4.makeScale(s, s, s).setPosition(p); nodes.setMatrixAt(i, m4); });
      g.add(nodes);
      const seg = [], pairs = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (pts[i].distanceTo(pts[j]) < 0.86) { seg.push(pts[i], pts[j]); pairs.push([i, j]); }
      g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(seg), new T.LineBasicMaterial({color: b, transparent: true, opacity: 0.3, toneMapped: false})));
      const core = mesh(new T.IcosahedronGeometry(1.0, 0), gloss(0x14122a, {flatShading: true, roughness: 0.12, metalness: 0.6, envMapIntensity: 1.8})); g.add(core);
      const cage = new T.LineSegments(new T.EdgesGeometry(new T.IcosahedronGeometry(1.32, 1)), new T.LineBasicMaterial({color: a, transparent: true, opacity: 0.5, toneMapped: false})); g.add(cage);
      const heart = glow(a, 3.4, 0.5); g.add(heart);
      const pulses = [...Array(14)].map((_, i) => { const s = mesh(new T.SphereGeometry(0.05, 10, 8), neon(i % 2 ? b : 0xffffff)); s.add(glow(i % 2 ? b : a, 0.5, 0.8)); s.userData = {k: (i * 53) % pairs.length, off: i / 14, sp: 0.35 + (i % 5) * 0.06}; g.add(s); return s; });
      dust(g, 120, 4.6, b, 0.05);
      return (t) => {
        g.rotation.y = t * 0.12; g.rotation.x = Math.sin(t * 0.2) * 0.16;
        core.rotation.y = -t * 0.45; core.rotation.x = t * 0.21; cage.rotation.y = t * 0.3; cage.rotation.z = -t * 0.17;
        heart.material.opacity = 0.42 + Math.sin(t * 2.1) * 0.12;
        pulses.forEach((s) => { const u = s.userData, ph = (t * u.sp + u.off) % 1, hop = Math.floor(t * u.sp + u.off), pr = pairs[(u.k + hop * 17) % pairs.length]; s.position.lerpVectors(pts[pr[0]], pts[pr[1]], ease(ph)); });
      };
    },

    /* Salesforce: a soft cloud with agents in orbit around it. */
    cloud(g, a, b) {
      lights(g, a, b, 2.0);
      const mat = gloss(0xf4f9ff, {roughness: 0.42, clearcoat: 0.6, emissive: a, emissiveIntensity: 0.14, envMapIntensity: 0.9});
      const body = new T.Group(); g.add(body);
      const puffs = [[0, 0.05, 0, 1.3], [-1.3, -0.2, 0.1, 0.98], [1.36, -0.16, 0, 1.04], [-0.62, 0.62, -0.15, 0.96], [0.72, 0.66, 0.1, 0.92], [-2.15, -0.46, 0, 0.64], [2.2, -0.46, 0.1, 0.66], [0.1, -0.5, 0.55, 0.92], [-0.9, -0.45, 0.5, 0.8], [1.0, -0.48, 0.45, 0.8]].map((p, i) => { const m = mesh(new T.SphereGeometry(p[3], 48, 32), mat, p[0], p[1], p[2]); m.userData = {y: p[1], k: i}; body.add(m); return m; });
      const halo = glow(a, 9, 0.38); halo.position.z = -1.2; g.add(halo);
      const rings = [[3.05, 1.25, 0.2], [3.5, 1.42, -0.5]].map((r, i) => { const m = mesh(new T.TorusGeometry(r[0], 0.012, 8, 200), neon(i ? a : b, {transparent: true, opacity: 0.5})); m.rotation.set(r[1], 0, r[2]); g.add(m); return m; });
      const orbs = [...Array(10)].map((_, i) => {
        const o = new T.Group(), ball = mesh(new T.SphereGeometry(0.1 + (i % 3) * 0.035, 24, 16), gloss(i % 2 ? b : a, {emissive: i % 2 ? b : a, emissiveIntensity: 0.5}));
        o.add(ball, glow(i % 2 ? b : a, 0.7, 0.55)); o.userData = {ring: i % 2, s: 0.22 + i * 0.03, ph: i * 0.63}; g.add(o); return o;
      });
      dust(g, 110, 5, b, 0.05);
      const v = new T.Vector3(), eu = new T.Euler();
      return (t) => {
        puffs.forEach((m) => { m.position.y = m.userData.y + Math.sin(t * 0.8 + m.userData.k) * 0.06; });
        body.rotation.y = Math.sin(t * 0.25) * 0.25;
        orbs.forEach((o) => { const u = o.userData, r = rings[u.ring], an = t * u.s * (u.ring ? -1 : 1) + u.ph, R = r.geometry.parameters.radius; v.set(Math.cos(an) * R, Math.sin(an) * R, 0).applyEuler(eu.copy(r.rotation)); o.position.copy(v); });
        g.rotation.y = Math.sin(t * 0.15) * 0.3;
      };
    },

    /* ServiceNow: work moving through nested rings of workflow. */
    rings(g, a, b) {
      lights(g, a, b);
      const rs = [], nodes = [];
      [1.15, 1.75, 2.35, 2.95].forEach((r, i) => {
        const ring = mesh(new T.TorusGeometry(r, 0.038 - i * 0.004, 16, 200), steel(i % 2 ? 0x1b2a2a : 0x14201c, {emissive: i % 2 ? b : a, emissiveIntensity: 0.55, roughness: 0.22}));
        ring.userData = {ax: i * 0.7 + 0.3, sp: (i % 2 ? -1 : 1) * (0.3 - i * 0.045)}; g.add(ring); rs.push(ring);
        for (let k = 0; k < 2 + i; k++) { const nd = mesh(new T.SphereGeometry(0.085, 20, 14), gloss(0xffffff, {emissive: i % 2 ? b : a, emissiveIntensity: 0.7})); nd.add(glow(i % 2 ? b : a, 0.6, 0.6)); nd.userData = {r, off: (k / (2 + i)) * TAU, sp: 0.55 - i * 0.09}; ring.add(nd); nodes.push(nd); }
      });
      const core = mesh(new T.SphereGeometry(0.56, 48, 32), gloss(0x0a1512, {roughness: 0.1, metalness: 0.5, envMapIntensity: 2})); g.add(core);
      const band = mesh(new T.TorusGeometry(0.565, 0.03, 12, 90), neon(a)); band.rotation.x = Math.PI / 2; core.add(band);
      const heart = glow(a, 4.2, 0.42); g.add(heart);
      dust(g, 110, 4.8, b, 0.05);
      return (t) => {
        rs.forEach((r) => { r.rotation.x = Math.sin(t * r.userData.sp + r.userData.ax) * 1.1; r.rotation.y = t * r.userData.sp; });
        nodes.forEach((nd) => { const an = t * nd.userData.sp + nd.userData.off; nd.position.set(Math.cos(an) * nd.userData.r, Math.sin(an) * nd.userData.r, 0); });
        core.rotation.y = t * 0.5; core.rotation.z = 0.35; heart.material.opacity = 0.36 + Math.sin(t * 1.8) * 0.1;
      };
    },

    /* Workday: a day rising over a floor of people. */
    arc(g, a, b) {
      lights(g, a, b);
      const arcs = [2.75, 2.3, 1.85].map((r, i) => { const m = mesh(new T.TorusGeometry(r, 0.075 - i * 0.016, 20, 160, Math.PI), gloss(i === 1 ? b : a, {emissive: i === 1 ? b : a, emissiveIntensity: 0.35, roughness: 0.2}), 0, -1.1, 0); g.add(m); return m; });
      const sun = new T.Group(); sun.add(mesh(new T.SphereGeometry(0.6, 48, 32), gloss(a, {emissive: a, emissiveIntensity: 0.85, roughness: 0.35})), glow(a, 5.2, 0.5)); g.add(sun);
      const cols = 19, rows = 8, people = new T.InstancedMesh(new T.CapsuleGeometry(0.05, 0.13, 6, 12), gloss(0xffffff, {emissive: b, emissiveIntensity: 0.35}), cols * rows), m4 = new T.Matrix4(), spots = [];
      for (let x = 0; x < cols; x++) for (let z = 0; z < rows; z++) spots.push([(x - 9) * 0.42, (z - 5) * 0.42, x - 9, z - 5]);
      g.add(people);
      const floor = mesh(new T.CircleGeometry(4.6, 64), gloss(0x070b18, {roughness: 0.16, transparent: true, opacity: 0.6}), 0, -1.22, -0.6); floor.rotation.x = -Math.PI / 2; g.add(floor);
      dust(g, 90, 4.8, a, 0.05);
      return (t) => {
        arcs.forEach((m, i) => { m.rotation.z = Math.sin(t * 0.3 + i) * 0.05; m.scale.setScalar(1 + Math.sin(t * 0.7 + i * 1.3) * 0.018); });
        sun.position.y = -1.1 + (Math.sin(t * 0.35) * 0.5 + 0.5) * 0.95;
        spots.forEach((s, i) => { const lift = Math.max(0, Math.sin(t * 1.4 - Math.hypot(s[2], s[3]) * 0.55)) * 0.3; m4.makeTranslation(s[0], -1.1 + lift, s[1]); people.setMatrixAt(i, m4); });
        people.instanceMatrix.needsUpdate = true;
        g.rotation.y = Math.sin(t * 0.18) * 0.3; g.rotation.x = 0.12;
      };
    },

    /* SAP: a business process running as a closed loop around a clean core. */
    flow(g, a, b) {
      lights(g, a, b);
      const loop = new T.Group(); loop.rotation.x = -1.02; g.add(loop);
      const R = 2.2, track = mesh(new T.TorusGeometry(R, 0.02, 10, 200), neon(a, {transparent: true, opacity: 0.55})); loop.add(track);
      const inner = mesh(new T.TorusGeometry(R * 0.6, 0.008, 8, 160), neon(b, {transparent: true, opacity: 0.5})); loop.add(inner);
      const steps = [...Array(6)].map((_, i) => {
        const an = (i / 6) * TAU, grp = new T.Group(); grp.position.set(Math.cos(an) * R, Math.sin(an) * R, 0); grp.rotation.x = 1.02;
        const mat = gloss(0x0c1730, {roughness: 0.16, metalness: 0.35, emissive: a, emissiveIntensity: 0.05});
        grp.add(mesh(rbox(0.86, 0.6, 0.86, 0.16), mat));
        const cap = mesh(rbox(0.5, 0.05, 0.5, 0.02), neon(i % 3 === 0 ? b : a), 0, 0.33, 0); grp.add(cap);
        grp.userData = {an, mat, cap}; loop.add(grp); return grp;
      });
      const core = new T.Group(); g.add(core);
      [0.0, 0.26, 0.52].forEach((y, i) => core.add(mesh(new T.CylinderGeometry(0.95 - i * 0.2, 0.95 - i * 0.2, 0.16, 6), gloss(i === 2 ? 0xffffff : 0x10234a, {roughness: 0.14, metalness: 0.4, emissive: i === 2 ? b : a, emissiveIntensity: i === 2 ? 0.5 : 0.12}), 0, y - 0.3, 0)));
      core.add(glow(a, 4.4, 0.42));
      const pulses = [...Array(5)].map((_, i) => { const p = new T.Group(); p.add(mesh(new T.SphereGeometry(0.075, 16, 12), neon(i % 2 ? b : 0xffffff)), glow(i % 2 ? b : a, 0.9, 0.8)); p.userData = {off: i / 5}; loop.add(p); return p; });
      dust(g, 100, 4.8, a, 0.05);
      return (t) => {
        pulses.forEach((p) => { const an = (t * 0.22 + p.userData.off) * TAU; p.position.set(Math.cos(an) * R, Math.sin(an) * R, 0.04); });
        steps.forEach((s, i) => {
          let near = 0; pulses.forEach((p) => { let d = Math.abs((((t * 0.22 + p.userData.off) * TAU - s.userData.an) % TAU + TAU) % TAU); d = Math.min(d, TAU - d); near = Math.max(near, 1 - d / 0.5); });
          s.userData.mat.emissiveIntensity = 0.05 + clamp01(near) * 0.7; s.position.z = Math.sin(t * 1.1 + i) * 0.06 + clamp01(near) * 0.14;
        });
        core.rotation.y = t * 0.35; loop.rotation.z = t * 0.05; g.rotation.y = Math.sin(t * 0.2) * 0.28;
      };
    },

    /* Snowflake: a six-fold ice crystal with data drawn to its centre. */
    crystal(g, a, b) {
      lights(g, a, b, 2.2);
      const ice = gloss(0xe6f8ff, {flatShading: true, roughness: 0.06, metalness: 0.25, envMapIntensity: 2.1, emissive: a, emissiveIntensity: 0.16});
      const flake = new T.Group(); g.add(flake);
      const shaft = new T.CylinderGeometry(0.085, 0.11, 2.5, 6), twig = new T.CylinderGeometry(0.055, 0.075, 0.95, 6), twig2 = new T.CylinderGeometry(0.045, 0.06, 0.6, 6), tip = new T.OctahedronGeometry(0.17, 0);
      for (let k = 0; k < 6; k++) {
        const arm = new T.Group(); arm.rotation.z = (k / 6) * TAU; flake.add(arm);
        arm.add(mesh(shaft, ice, 0, 1.45, 0), mesh(tip, ice, 0, 2.78, 0));
        [[1.25, twig, 0.95], [1.95, twig2, 0.6]].forEach(([y, geo, len]) => [-1, 1].forEach((sd) => { const tw = new T.Group(); tw.position.y = y; tw.rotation.z = sd * 1.05; tw.add(mesh(geo, ice, 0, len / 2, 0), mesh(new T.OctahedronGeometry(0.09, 0), ice, 0, len + 0.06, 0)); arm.add(tw); }));
      }
      const hub = mesh(new T.CylinderGeometry(0.42, 0.42, 0.2, 6), ice); hub.rotation.x = Math.PI / 2; flake.add(hub);
      const gem = mesh(new T.OctahedronGeometry(0.26, 0), neon(b)); flake.add(gem);
      const halo = glow(a, 7.5, 0.4); halo.position.z = -0.6; g.add(halo);
      const shards = [...Array(26)].map((_, i) => { const s = mesh(new T.OctahedronGeometry(0.05 + (i % 4) * 0.02, 0), ice); s.userData = {r: 3.1 + (i % 5) * 0.28, sp: 0.1 + (i % 7) * 0.02, ph: i * 0.77, y: ((i * 31) % 17) / 17 * 3.4 - 1.7}; g.add(s); return s; });
      const motes = [...Array(12)].map((_, i) => { const m = new T.Group(); m.add(mesh(new T.SphereGeometry(0.04, 10, 8), neon(0xffffff)), glow(a, 0.5, 0.8)); m.userData = {arm: i % 6, off: i / 12}; flake.add(m); return m; });
      return (t) => {
        flake.rotation.z = t * 0.12; flake.rotation.y = Math.sin(t * 0.35) * 0.55; flake.rotation.x = Math.sin(t * 0.27) * 0.22;
        gem.rotation.y = t * 1.2; gem.scale.setScalar(1 + Math.sin(t * 2.4) * 0.12);
        shards.forEach((s) => { const u = s.userData, an = t * u.sp + u.ph; s.position.set(Math.cos(an) * u.r, u.y + Math.sin(t * 0.5 + u.ph) * 0.15, Math.sin(an) * u.r * 0.6); s.rotation.set(an * 2, an * 3, 0); });
        motes.forEach((m) => { const u = m.userData, ph = 1 - ((t * 0.18 + u.off) % 1), an = (u.arm / 6) * TAU + Math.PI / 2; m.position.set(Math.cos(an) * ph * 2.7, Math.sin(an) * ph * 2.7, 0.12); m.scale.setScalar(0.5 + ph); });
      };
    },

    /* Databricks: a lakehouse assembling itself, layer on layer. */
    bricks(g, a, b) {
      lights(g, a, b, 1.9);
      const wall = new T.Group(); wall.rotation.set(0.52, 0.72, 0); g.add(wall);
      const geo = rbox(0.62, 0.62, 0.62, 0.11), N = 4, L = 3, layers = [gloss(0x1a100e, {roughness: 0.2, metalness: 0.5}), gloss(b, {roughness: 0.22, emissive: b, emissiveIntensity: 0.12}), gloss(a, {roughness: 0.2, emissive: a, emissiveIntensity: 0.3})], cubes = [];
      for (let y = 0; y < L; y++) for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) {
        const c = mesh(geo, layers[y], (x - 1.5) * 0.7, (y - 1) * 0.7, (z - 1.5) * 0.7); c.userData = {x, y, z, p: c.position.clone(), k: (x * 7 + y * 13 + z * 5) % 11}; wall.add(c); cubes.push(c);
      }
      const halo = glow(a, 8, 0.36); halo.position.z = -1.4; g.add(halo);
      const rise = [...Array(16)].map((_, i) => { const s = new T.Group(); s.add(mesh(rbox(0.11, 0.11, 0.11, 0.03), neon(i % 2 ? b : a)), glow(a, 0.45, 0.6)); s.userData = {x: ((i * 37) % 9) / 9 * 2.6 - 1.3, z: ((i * 53) % 9) / 9 * 2.6 - 1.3, off: i / 16}; wall.add(s); return s; });
      const ring = mesh(new T.TorusGeometry(3.1, 0.01, 8, 180), neon(b, {transparent: true, opacity: 0.45})); ring.rotation.x = 1.3; g.add(ring);
      dust(g, 90, 4.8, b, 0.05);
      return (t) => {
        cubes.forEach((c) => { const u = c.userData, w = Math.sin(t * 1.1 - (u.x + u.z) * 0.6 - u.y * 0.9), pop = Math.max(0, Math.sin(t * 0.6 + u.k * 1.7) - 0.86) * 5; c.position.set(u.p.x, u.p.y + w * 0.05 + (u.y === L - 1 ? pop * 0.6 : 0), u.p.z); const s = 1 - Math.max(0, -w) * 0.04; c.scale.setScalar(s); });
        rise.forEach((s) => { const u = s.userData, ph = (t * 0.25 + u.off) % 1; s.position.set(u.x, -1.9 + ph * 4.4, u.z); s.scale.setScalar(Math.sin(ph * Math.PI)); });
        wall.rotation.y = 0.72 + t * 0.16; ring.rotation.z = t * 0.1;
      };
    },

    /* Physical AI: a humanoid robot on a commissioning stage. */
    robot(g, a, b, ptr) {
      g.add(new T.HemisphereLight(0xffffff, 0x05050a, 0.35));
      const key = new T.DirectionalLight(0xffffff, 1.2); key.position.set(2.5, 6, 6); g.add(key);
      const la = new T.PointLight(a, 60, 24); la.position.set(-4.5, 1.5, 1.5); g.add(la);
      const lb = new T.PointLight(b, 70, 24); lb.position.set(4.5, 3.5, -2.5); g.add(lb);
      const plate = gloss(0xaeb4c2, {roughness: 0.26, metalness: 0.15, envMapIntensity: 0.85}), shell = gloss(0x1c1f29, {roughness: 0.18, metalness: 0.75, envMapIntensity: 1.9}), dark = gloss(0x08090d, {roughness: 0.22, metalness: 0.6, envMapIntensity: 1.6}), joint = steel(0x30333f), nA = neon(a), nB = neon(b);
      const FLOOR = -2.2;
      stage(g, a, b, FLOOR, 2.35);
      const bot = new T.Group(); bot.position.y = FLOOR + 2.5; g.add(bot);

      // Pelvis and spine
      const hips = new T.Group(); bot.add(hips);
      hips.add(mesh(rbox(0.86, 0.4, 0.5, 0.16), dark));
      hips.add(mesh(rbox(0.46, 0.18, 0.52, 0.08), shell, 0, -0.02, 0.01));
      const spine = new T.Group(); spine.position.y = 0.2; hips.add(spine);
      [0.3, 0.27, 0.3].forEach((r, i) => spine.add(mesh(new T.CylinderGeometry(r, r * 0.97, 0.13, 32), i === 1 ? joint : dark, 0, 0.07 + i * 0.14, 0)));
      const chest = new T.Group(); chest.position.y = 0.86; spine.add(chest);
      chest.add(mesh(rbox(1.18, 0.8, 0.6, 0.26), plate));
      [-1, 1].forEach((sd) => chest.add(mesh(rbox(0.3, 0.5, 0.56, 0.12), shell, sd * 0.5, -0.2, 0.0)));
      chest.add(mesh(rbox(0.74, 0.5, 0.1, 0.05), dark, 0, 0.02, 0.3));
      const coreRing = mesh(new T.TorusGeometry(0.13, 0.026, 12, 48), nA, 0, 0.04, 0.36); chest.add(coreRing);
      const coreDot = mesh(new T.CircleGeometry(0.07, 32), nB, 0, 0.04, 0.362); chest.add(coreDot);
      const coreGlow = glow(a, 1.5, 0.6); coreGlow.position.set(0, 0.04, 0.5); chest.add(coreGlow);
      chest.add(mesh(rbox(0.5, 0.36, 0.22, 0.08), dark, 0, 0.02, -0.36)); // back pack
      [-1, 1].forEach((sd) => chest.add(mesh(rbox(0.05, 0.3, 0.02, 0.01), nB, sd * 0.3, 0.02, 0.352)));
      chest.add(mesh(new T.CylinderGeometry(0.15, 0.19, 0.2, 28), joint, 0, 0.5, 0));

      // Head
      const head = new T.Group(); head.position.y = 0.9; chest.add(head);
      const skull = mesh(new T.SphereGeometry(0.33, 48, 36), shell); skull.scale.set(0.94, 1.1, 1.04); head.add(skull);
      const visor = mesh(new T.SphereGeometry(0.338, 48, 24, Math.PI / 2 - 1.15, 2.3, 1.1, 0.62), gloss(0x030305, {roughness: 0.04, metalness: 0.8, envMapIntensity: 2.6})); visor.scale.set(0.94, 1.1, 1.04); head.add(visor);
      const strip = mesh(new T.TorusGeometry(0.33, 0.016, 10, 48, 1.5), nB, 0, 0.03, 0.03); strip.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 0.75); strip.scale.set(0.94, 1.04, 1); head.add(strip); const eyes = [strip];
      const eyeGlow = glow(b, 0.9, 0.45); eyeGlow.position.set(0, 0.03, 0.42); head.add(eyeGlow);
      [-1, 1].forEach((sd) => { const ear = mesh(new T.CylinderGeometry(0.1, 0.1, 0.06, 28), dark, sd * 0.32, 0, 0); ear.rotation.z = Math.PI / 2; head.add(ear); const er = mesh(new T.TorusGeometry(0.075, 0.012, 8, 32), nA, sd * 0.352, 0, 0); er.rotation.y = Math.PI / 2; head.add(er); });
      head.add(mesh(rbox(0.04, 0.12, 0.34, 0.02), nA, 0, 0.37, -0.04));

      // Arms
      const arm = (sd) => {
        const sh = new T.Group(); sh.position.set(sd * 0.74, 0.22, 0); chest.add(sh);
        sh.add(mesh(new T.SphereGeometry(0.2, 32, 24), joint));
        const pad = mesh(new T.SphereGeometry(0.27, 32, 20, 0, TAU, 0, Math.PI * 0.55), plate, sd * 0.03, 0.03, 0); pad.rotation.z = -sd * 0.35; sh.add(pad);
        sh.add(mesh(new T.CapsuleGeometry(0.125, 0.46, 8, 20), shell, 0, -0.44, 0));
        sh.add(mesh(new T.TorusGeometry(0.128, 0.012, 8, 32), sd > 0 ? nA : nB, 0, -0.3, 0).rotateX(Math.PI / 2));
        const el = new T.Group(); el.position.y = -0.84; sh.add(el);
        el.add(mesh(new T.SphereGeometry(0.135, 28, 20), joint));
        el.add(mesh(new T.CapsuleGeometry(0.11, 0.42, 8, 20), plate, 0, -0.37, 0));
        el.add(mesh(new T.CylinderGeometry(0.1, 0.085, 0.1, 24), dark, 0, -0.7, 0));
        const wr = new T.Group(); wr.position.y = -0.78; el.add(wr);
        wr.add(mesh(rbox(0.2, 0.2, 0.09, 0.04), dark, 0, -0.1, 0));
        const fingers = [-0.07, -0.023, 0.023, 0.07].map((x) => { const f = new T.Group(); f.position.set(x, -0.2, 0); f.add(mesh(new T.CapsuleGeometry(0.02, 0.11, 4, 10), joint, 0, -0.075, 0)); wr.add(f); return f; });
        const thumb = new T.Group(); thumb.position.set(sd * 0.11, -0.1, 0.02); thumb.rotation.z = sd * 0.9; thumb.add(mesh(new T.CapsuleGeometry(0.022, 0.08, 4, 10), joint, 0, -0.06, 0)); wr.add(thumb);
        const palm = new T.Object3D(); palm.position.set(0, -0.2, 0.12); wr.add(palm);
        return {sh, el, wr, fingers, palm};
      };
      const R = arm(1), Lf = arm(-1);

      // Legs
      const leg = (sd) => {
        const hip = new T.Group(); hip.position.set(sd * 0.25, -0.24, 0); hips.add(hip);
        hip.add(mesh(new T.SphereGeometry(0.18, 28, 20), joint));
        hip.add(mesh(new T.CapsuleGeometry(0.165, 0.56, 8, 22), shell, 0, -0.5, 0));
        hip.add(mesh(rbox(0.05, 0.36, 0.02, 0.01), sd > 0 ? nA : nB, sd * 0.155, -0.5, 0.06));
        const kn = new T.Group(); kn.position.y = -0.98; hip.add(kn);
        kn.add(mesh(new T.SphereGeometry(0.155, 28, 20), joint));
        kn.add(mesh(rbox(0.2, 0.2, 0.08, 0.04), plate, 0, 0, 0.14));
        kn.add(mesh(new T.CapsuleGeometry(0.135, 0.58, 8, 22), plate, 0, -0.5, 0));
        const an = new T.Group(); an.position.y = -1.0; kn.add(an);
        an.add(mesh(new T.SphereGeometry(0.11, 20, 14), joint));
        an.add(mesh(rbox(0.3, 0.17, 0.6, 0.07), dark, 0, -0.13, 0.11));
        an.add(mesh(rbox(0.26, 0.03, 0.04, 0.01), nA, 0, -0.1, 0.4));
        return {hip, kn, an};
      };
      const LR = leg(1), LL = leg(-1);

      // What it is working on: a part held in a hologram, and a scan ring.
      const holo = new T.Group(); g.add(holo);
      const part = mesh(rbox(0.36, 0.36, 0.36, 0.07), gloss(a, {emissive: a, emissiveIntensity: 0.55, roughness: 0.15})); holo.add(part);
      const cage = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(0.62, 0.62, 0.62)), new T.LineBasicMaterial({color: b, transparent: true, opacity: 0.85, toneMapped: false})); holo.add(cage);
      const orbit = mesh(new T.TorusGeometry(0.56, 0.007, 8, 80), neon(b, {transparent: true, opacity: 0.7})); holo.add(orbit);
      holo.add(glow(a, 1.7, 0.55));
      const scan = mesh(new T.TorusGeometry(1.25, 0.012, 8, 120), neon(b, {transparent: true, opacity: 0.0})); scan.rotation.x = Math.PI / 2; g.add(scan);
      const scanGlow = mesh(new T.CylinderGeometry(1.25, 1.25, 0.5, 64, 1, true), new T.MeshBasicMaterial({color: b, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false})); g.add(scanGlow);
      const back = glow(a, 9, 0.22); back.position.set(0, 0.2, -2.4); g.add(back);
      const back2 = glow(b, 6, 0.18); back2.position.set(1.4, 1.4, -2.2); g.add(back2);
      dust(g, 140, 5.2, b, 0.045);

      const v = new T.Vector3(); let hy = 0, hx = 0;
      return (t) => {
        const breath = Math.sin(t * 1.5);
        bot.position.y = FLOOR + 2.5 + breath * 0.012; hips.rotation.y = Math.sin(t * 0.4) * 0.07; hips.position.x = Math.sin(t * 0.5) * 0.025;
        spine.rotation.z = Math.sin(t * 0.5) * -0.02; chest.scale.setScalar(1 + breath * 0.006); chest.rotation.y = Math.sin(t * 0.4 + 0.6) * 0.09;
        // The head follows the visitor's pointer, then glances at the part.
        const look = Math.sin(t * 0.33) > 0.72 ? 1 : 0, ty = look ? 0.55 : ptr.x * 0.6, tx = look ? 0.05 : ptr.y * 0.3;
        hy += (ty - hy) * 0.06; hx += (tx - hx) * 0.06; head.rotation.y = hy; head.rotation.x = hx + breath * 0.008;
        const blink = (t % 4.2) < 0.12 ? 0.12 : 1; strip.scale.y = 1.04 * blink;
        // The right arm presents the part; the fingers work on it.
        const work = Math.sin(t * 0.9);
        R.sh.rotation.set(-0.72 + work * 0.05, 0, 0.3); R.el.rotation.set(-1.18 + Math.sin(t * 1.3) * 0.07, 0, -0.1); R.wr.rotation.set(-0.5, 0.25 + Math.sin(t * 1.1) * 0.12, 0);
        R.fingers.forEach((f, i) => { f.rotation.x = -0.35 - (Math.sin(t * 3.2 + i * 0.7) * 0.5 + 0.5) * 0.5; });
        Lf.sh.rotation.set(0.1 + Math.sin(t * 0.8) * 0.04, 0, -0.14); Lf.el.rotation.set(-0.32 + Math.sin(t * 0.8 + 1) * 0.05, 0, 0); Lf.fingers.forEach((f) => { f.rotation.x = -0.5; });
        LR.hip.rotation.z = 0.035; LL.hip.rotation.z = -0.035; LR.kn.rotation.x = 0.02 + breath * 0.004; LL.kn.rotation.x = 0.02 - breath * 0.004;
        g.updateMatrixWorld(true); R.palm.getWorldPosition(v); g.worldToLocal(v);
        holo.position.set(v.x + 0.05, v.y + 0.42 + Math.sin(t * 1.6) * 0.03, v.z + 0.16);
        part.rotation.set(t * 0.7, t * 0.9, 0); cage.rotation.set(-t * 0.3, t * 0.4, 0); orbit.rotation.set(1.2, t * 1.4, 0);
        coreRing.rotation.z = t * 1.2; coreGlow.material.opacity = 0.5 + breath * 0.12;
        // A scan passes over the robot every few seconds.
        const sc = (t % 6.5) / 2.6, on = sc < 1 ? Math.sin(sc * Math.PI) : 0, sy = FLOOR + 0.1 + clamp01(sc) * 4.5;
        scan.position.y = sy; scan.material.opacity = on * 0.9; scanGlow.position.y = sy - 0.25; scanGlow.material.opacity = on * 0.08;
      };
    },
  };

  // Where each scene sits: [x, y, scale] on wide and narrow canvases, camera height and target.
  const FRAME = {
    robot: {wide: [2.75, 0.25, 0.92], narrow: [0, 0.2, 0.8], cam: [0, 0.6, 9.5], at: [0, 0.2, 0]},
    crystal: {wide: [2.9, 0.15, 0.78], narrow: [0, 0.05, 0.6], cam: [0, 0.4, 9], at: [0, 0, 0]},
    bricks: {wide: [2.9, 0.1, 0.9], narrow: [0, 0.05, 0.74], cam: [0, 0.4, 9], at: [0, 0, 0]},
    flow: {wide: [2.8, 0.2, 0.84], narrow: [0, 0.1, 0.66], cam: [0, 0.4, 9], at: [0, 0, 0]},
    base: {wide: [2.7, 0.1, 0.8], narrow: [0, 0, 0.64], cam: [0, 0.4, 9], at: [0, 0, 0]},
  };

  canvases.forEach((canvas) => {
    let renderer;
    try { renderer = new T.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'}); } catch (err) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 0.1, 100), pmrem = new T.PMREMGenerator(renderer);
    const rig = new T.Group(); scene.add(rig);
    const ptr = {x: 0, y: 0};
    let g = null, tick = null, on = false, raf = 0, slow = 0, last = 0, envRT = null, name = 'lattice';
    // A small studio for the reflections: two soft boxes and a bounce in each tone.
    const studio = (a, b) => {
      const env = new T.Scene();
      env.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.MeshBasicMaterial({color: new T.Color(0x06060c), side: T.BackSide})));
      const box = (w, h, p, col, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(col).multiplyScalar(k), side: T.DoubleSide})); m.position.set(p[0], p[1], p[2]); m.lookAt(0, 0, 0); env.add(m); };
      box(34, 12, [-8, 24, 14], 0xffffff, 5.5); box(7, 30, [26, 2, 8], 0xffffff, 2.4); box(18, 26, [-28, 0, -6], a, 3.2); box(26, 14, [10, -22, 12], b, 1.8); box(16, 16, [14, 6, -26], b, 2.2);
      const rt = pmrem.fromScene(env, 0.035);
      env.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      return rt;
    };
    const build = () => {
      if (g) { rig.remove(g); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
      const cs = getComputedStyle(canvas), a = new T.Color((cs.getPropertyValue('--tone') || '#8E7BFF').trim()), b = new T.Color((cs.getPropertyValue('--tone2') || '#4F8BFF').trim());
      const next = studio(a, b); scene.environment = next.texture; if (envRT) envRT.dispose(); envRT = next;
      g = new T.Group(); rig.add(g);
      name = scenes[canvas.dataset.scene] ? canvas.dataset.scene : 'lattice';
      tick = scenes[name](g, a, b, ptr);
      const f = FRAME[name] || FRAME.base;
      cam.position.set(f.cam[0], f.cam[1], f.cam[2]); cam.lookAt(f.at[0], f.at[1], f.at[2]);
      canvas.classList.add('is-on');
    };
    const size = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); cam.aspect = w / h;
      // Keep the scene on the right on wide layouts and above the copy on narrow ones.
      const f = FRAME[name] || FRAME.base, stageFit = canvas.closest('.fx-show') && name === 'robot' && w > 1020, p0 = w > 1020 ? f.wide : f.narrow, p = stageFit ? [p0[0] * 0.98, p0[1] + 1.05, p0[2] * 0.74] : p0, fit = w > 1020 ? Math.min(1, Math.max(0.72, (w / h) / 1.9)) : 1;
      rig.position.set(p[0] * fit, p[1], 0); rig.scale.setScalar(p[2] * (w > 1020 ? Math.min(1, 0.55 + fit * 0.45) : 1));
      cam.updateProjectionMatrix();
    };
    const frame = (now) => {
      if (!on) return;
      if (last && now - last > 90) { slow += 1; if (slow > 45) { on = false; return; } } // give up on devices that cannot keep up; the last frame stays
      last = now;
      rig.rotation.y += (ptr.x * 0.32 - rig.rotation.y) * 0.05; rig.rotation.x += (ptr.y * 0.12 - rig.rotation.x) * 0.05;
      tick(now / 1000); renderer.render(scene, cam);
      raf = requestAnimationFrame(frame);
    };
    build(); size();
    new ResizeObserver(size).observe(canvas);
    new MutationObserver(() => { build(); size(); }).observe(canvas, {attributes: true, attributeFilter: ['data-scene']});
    new IntersectionObserver((en) => { const vis = en[0].isIntersecting && slow <= 45; if (vis && !on) { on = true; last = 0; raf = requestAnimationFrame(frame); } if (!vis) { on = false; cancelAnimationFrame(raf); } }).observe(canvas);
    window.addEventListener('pointermove', (ev) => { ptr.x = (ev.clientX / window.innerWidth) * 2 - 1; ptr.y = (ev.clientY / window.innerHeight) * 2 - 1; }, {passive: true});
  });
}
