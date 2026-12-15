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
  // A smooth body of revolution from a few [radius, height] points.
  const lathe = (pts, seg = 44) => new T.LatheGeometry(new T.SplineCurve(pts.map((q) => new T.Vector2(q[0], q[1]))).getPoints(28), seg);
  const edges = (m, color, opacity = 0.9) => { m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry, 30), new T.LineBasicMaterial({color, transparent: true, opacity, toneMapped: false}))); return m; };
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

  // A thin rod between two points, and a path that can be walked at constant speed.
  const UP = new T.Vector3(0, 1, 0);
  const tube = (p, q, r, mat) => {
    const d = new T.Vector3().subVectors(q, p), m = mesh(new T.CylinderGeometry(r, r, d.length(), 10), mat);
    m.position.copy(p).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.clone().normalize()); return m;
  };
  const route = (pts) => {
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const len = L[L.length - 1];
    return {len, at(d, out) { const x = Math.max(0, Math.min(len, d)); let i = 1; while (i < pts.length - 1 && L[i] < x) i++; return out.lerpVectors(pts[i - 1], pts[i], (x - L[i - 1]) / ((L[i] - L[i - 1]) || 1)); }};
  };

  const scenes = {
    /* Forward Deployed AI Engineer: a model that calls tools, then has to pass evaluation
       before its work ships. One run in three fails the gate and goes back. */
    lattice(g, a, b) {
      lights(g, a, b, 1.4);
      stage(g, a, b, -1.95, 2.2);
      const rig = new T.Group(); rig.position.set(-0.5, -0.25, 0); g.add(rig);
      const C = new T.Vector3(0, 0.15, 0), G = new T.Vector3(1.95, 0.15, 0), PR = new T.Vector3(3.05, 0.15, 0), red = new T.Color(0xff5a36);
      const glass = () => gloss(0x0b1024, {roughness: 0.14, metalness: 0.5, emissive: a, emissiveIntensity: 0.05, envMapIntensity: 1.6});
      const core = mesh(new T.IcosahedronGeometry(0.6, 0), gloss(0x14122a, {flatShading: true, roughness: 0.12, metalness: 0.6, envMapIntensity: 1.8, emissive: a, emissiveIntensity: 0.05}), C.x, C.y, C.z); rig.add(core);
      const cage = new T.LineSegments(new T.EdgesGeometry(new T.IcosahedronGeometry(0.84, 1)), new T.LineBasicMaterial({color: a, transparent: true, opacity: 0.5, toneMapped: false})); cage.position.copy(C); rig.add(cage);
      const heart = glow(a, 2.6, 0.42); heart.position.copy(C); rig.add(heart);
      // Four tools on the left: data, documents, search and an API.
      const bar = (w, x, y, rz = 0) => { const m = mesh(rbox(w, 0.055, 0.012, 0.01), neon(b), x, y, 0.08); m.rotation.z = rz; return m; };
      const icons = [
        (m) => m.add(bar(0.3, 0, 0.1), bar(0.3, 0, 0), bar(0.3, 0, -0.1)),
        (m) => m.add(bar(0.32, 0, 0.1), bar(0.2, -0.06, 0), bar(0.27, -0.025, -0.1)),
        (m) => m.add(mesh(new T.TorusGeometry(0.085, 0.02, 10, 40), neon(b), -0.03, 0.035, 0.08), bar(0.13, 0.085, -0.085, -0.78)),
        (m) => m.add(mesh(new T.SphereGeometry(0.05, 14, 10), neon(b), -0.1, -0.07, 0.08), mesh(new T.SphereGeometry(0.05, 14, 10), neon(b), 0.1, 0.07, 0.08), bar(0.2, 0, 0, 0.61)),
      ];
      const wire = neon(b, {transparent: true, opacity: 0.32});
      const tools = [128, 164, 196, 232].map((deg, i) => {
        const an = deg * Math.PI / 180, pos = new T.Vector3(C.x + Math.cos(an) * 2.0, C.y + Math.sin(an) * 1.75, 0), mat = glass();
        const m = edges(mesh(rbox(0.62, 0.62, 0.14, 0.12), mat, pos.x, pos.y, 0), a, 0.9); icons[i](m); m.userData = {mat, pos}; rig.add(m);
        rig.add(tube(new T.Vector3(C.x, C.y, -0.03), new T.Vector3(pos.x, pos.y, -0.03), 0.011, wire)); return m;
      });
      // The evaluation gate, and production beyond it.
      rig.add(tube(new T.Vector3(C.x, C.y, -0.03), new T.Vector3(PR.x, PR.y, -0.03), 0.011, wire));
      const gateM = gloss(0x0c1024, {emissive: b, emissiveIntensity: 0.45, roughness: 0.2, metalness: 0.5});
      const gate = mesh(new T.TorusGeometry(0.44, 0.05, 16, 72), gateM, G.x, G.y, 0); gate.rotation.y = 1.0; rig.add(gate);
      const prodM = glass(), prod = edges(mesh(rbox(0.7, 0.7, 0.14, 0.14), prodM, PR.x, PR.y, 0), b, 0.9); rig.add(prod);
      const k1 = mesh(rbox(0.15, 0.05, 0.02, 0.02), neon(0xffffff), -0.09, -0.03, 0.08); k1.rotation.z = -0.8; const k2 = mesh(rbox(0.28, 0.05, 0.02, 0.02), neon(0xffffff), 0.05, 0.02, 0.08); k2.rotation.z = 0.86; prod.add(k1, k2);
      const call = new T.Group(); call.add(mesh(new T.SphereGeometry(0.045, 12, 10), neon(0xffffff)), glow(b, 0.5, 0.8)); rig.add(call);
      const outM = neon(0xffffff), outG = glow(a, 0.6, 0.75), out = new T.Group(); out.add(mesh(rbox(0.26, 0.17, 0.035, 0.02), outM), outG); rig.add(out);
      dust(g, 60, 4.6, b, 0.04);
      const front = (v, out2) => out2.set(v.x, v.y, 0.16), p1 = new T.Vector3(), p2 = new T.Vector3(), white = new T.Color(0xffffff), RUN = 5.4;
      return (t) => {
        const n = Math.floor(t / RUN), ph = (t % RUN) / RUN, fail = n % 3 === 2, picks = [n % 4, (n + 2) % 4];
        core.rotation.y = -t * 0.45; core.rotation.x = t * 0.21; cage.rotation.y = t * 0.3; cage.rotation.z = -t * 0.17;
        // 1. Two tool calls, out and back.
        const leg = ph < 0.22 ? 0 : ph < 0.44 ? 1 : -1;
        if (leg >= 0) { const u = (ph - leg * 0.22) / 0.22, k = ease(u < 0.5 ? u * 2 : 2 - u * 2); call.position.lerpVectors(front(C, p1), front(tools[picks[leg]].userData.pos, p2), k); call.scale.setScalar(1); } else call.scale.setScalar(0.0001);
        tools.forEach((m) => { const k = leg >= 0 ? clamp01(1 - call.position.distanceTo(front(m.userData.pos, p2)) / 0.55) : 0; m.userData.mat.emissiveIntensity = 0.05 + k * 0.7; m.position.z = k * 0.07; });
        // 2. The result goes to the gate; it passes to production or comes back.
        const atGate = ph >= 0.68 && ph < 0.78 ? Math.sin(((ph - 0.68) / 0.1) * Math.PI) : 0;
        if (ph >= 0.46 && ph < 0.97) {
          if (ph < 0.7) out.position.lerpVectors(front(C, p1), front(G, p2), ease((ph - 0.46) / 0.24));
          else if (ph < 0.76) front(G, out.position);
          else out.position.lerpVectors(front(G, p1), front(fail ? C : PR, p2), ease((ph - 0.76) / 0.21));
          out.scale.setScalar(clamp01((ph - 0.46) * 30) * clamp01((0.97 - ph) * 30));
          const bad = fail && ph >= 0.7; outM.color.copy(bad ? red : white); outG.material.color.copy(bad ? red : a);
        } else out.scale.setScalar(0.0001);
        gateM.emissive.copy(fail ? red : b); gateM.emissiveIntensity = 0.45 + atGate * 1.8; gate.scale.setScalar(1 + atGate * 0.1);
        const shipped = !fail && ph > 0.9 ? Math.sin(((ph - 0.9) / 0.1) * Math.PI) : 0;
        prodM.emissive.copy(b); prodM.emissiveIntensity = 0.08 + shipped * 0.9; prod.scale.setScalar(1 + shipped * 0.1);
        heart.material.opacity = 0.36 + Math.sin(t * 2.1) * 0.08 + (fail && ph > 0.92 ? 0.3 : 0);
        g.rotation.y = Math.sin(t * 0.2) * 0.3;
      };
    },

    /* Salesforce: a customer asks, the agent looks it up on the platform, updates the
       record and answers. One customer at a time, three in rotation. */
    cloud(g, a, b) {
      lights(g, a, b, 1.3);
      stage(g, a, b, -1.95, 2.2);
      const rig = new T.Group(); rig.position.y = -0.3; g.add(rig);
      const glass = () => gloss(0x071a33, {roughness: 0.14, metalness: 0.5, emissive: a, emissiveIntensity: 0.05, envMapIntensity: 1.6});
      const Z = 0.16, A = new T.Vector3(0, -0.2, Z), CL = new T.Vector3(0, 1.15, Z);
      // The platform: a solid cloud above the agent.
      const cl = new T.Group(); cl.position.set(0, 1.6, -0.1); rig.add(cl);
      const cm = gloss(0xeaf6ff, {emissive: a, emissiveIntensity: 0.3, roughness: 0.22});
      [[0, 0.14, 0, 0.5], [-0.52, 0.02, 0, 0.38], [0.55, 0.04, 0, 0.4], [-0.95, -0.08, 0, 0.26], [1.0, -0.08, 0, 0.27], [0.22, 0.32, -0.05, 0.36], [-0.26, 0.3, 0.02, 0.34]].forEach((q) => cl.add(mesh(new T.SphereGeometry(q[3], 36, 26), cm, q[0], q[1], q[2])));
      cl.add(mesh(rbox(2.0, 0.3, 0.5, 0.14), cm, 0.02, -0.2, 0));
      const halo = glow(a, 4.2, 0.34); halo.position.z = -0.5; cl.add(halo);
      // The agent.
      const agent = new T.Group(); agent.position.set(A.x, A.y, 0); rig.add(agent);
      const orbM = gloss(0x0a2a55, {roughness: 0.1, metalness: 0.5, envMapIntensity: 2, emissive: a, emissiveIntensity: 0.25});
      agent.add(mesh(new T.SphereGeometry(0.32, 44, 30), orbM));
      const ring = mesh(new T.TorusGeometry(0.5, 0.016, 10, 80), neon(b)); ring.rotation.x = 1.25; agent.add(ring);
      const aura = glow(a, 2.2, 0.45); agent.add(aura);
      // Customers on the left, records on the right.
      const wire = neon(b, {transparent: true, opacity: 0.32});
      const line = (w, x, y, col, op = 0.85) => mesh(rbox(w, 0.04, 0.012, 0.01), neon(col, {transparent: true, opacity: op}), x, y, 0.076);
      const L = [[-2.15, 0.8], [-2.4, -0.2], [-2.15, -1.2]], R = [[2.15, 0.8], [2.4, -0.2], [2.15, -1.2]];
      const asks = L.map(([x, y]) => {
        const mat = glass(), m = edges(mesh(rbox(0.92, 0.52, 0.14, 0.2), mat, x, y, 0), a, 0.9);
        m.add(line(0.5, -0.06, 0.07, a), line(0.32, -0.15, -0.07, a, 0.5));
        const tail = mesh(new T.ConeGeometry(0.09, 0.18, 3), mat, -0.28, -0.3, 0); tail.rotation.z = Math.PI; m.add(tail);
        const ok = mesh(new T.SphereGeometry(0.075, 18, 12), neon(b), 0.4, 0.22, 0.08); ok.add(glow(b, 0.5, 0.8)); ok.scale.setScalar(0.0001); m.add(ok);
        m.userData = {mat, ok, v: 0, pos: new T.Vector3(x, y, Z)}; rig.add(m);
        rig.add(tube(new T.Vector3(A.x, A.y, -0.03), new T.Vector3(x, y, -0.03), 0.011, wire)); return m;
      });
      const recs = R.map(([x, y]) => {
        const mat = glass(), m = edges(mesh(rbox(0.92, 0.58, 0.1, 0.06), mat, x, y, 0), b, 0.9);
        m.add(mesh(rbox(0.8, 0.09, 0.012, 0.02), neon(a), 0, 0.19, 0.056), line(0.56, -0.12, 0.03, b), line(0.4, -0.2, -0.09, b, 0.5), line(0.3, -0.25, -0.2, b, 0.5));
        m.userData = {mat, pos: new T.Vector3(x, y, Z)}; rig.add(m);
        rig.add(tube(new T.Vector3(A.x, A.y, -0.03), new T.Vector3(x, y, -0.03), 0.011, wire)); return m;
      });
      rig.add(tube(new T.Vector3(A.x, A.y, -0.03), new T.Vector3(CL.x, CL.y + 0.1, -0.03), 0.011, wire));
      const trips = asks.map((q, i) => route([q.userData.pos, A, CL, A, recs[i].userData.pos, A, q.userData.pos]));
      const msg = new T.Group(); msg.add(mesh(new T.SphereGeometry(0.055, 14, 10), neon(0xffffff)), glow(b, 0.62, 0.85)); rig.add(msg);
      dust(g, 60, 4.8, b, 0.04);
      const TURN = 4.6;
      return (t) => {
        const n = Math.floor(t / TURN), i = n % 3, ph = (t % TURN) / TURN, trip = trips[i];
        trip.at(clamp01(ph / 0.94) * trip.len, msg.position); msg.scale.setScalar(clamp01(ph * 25) * clamp01((0.97 - ph) * 30));
        asks.forEach((q, k) => {
          const u = q.userData, near = clamp01(1 - msg.position.distanceTo(u.pos) / 0.6);
          u.mat.emissiveIntensity = 0.05 + near * 0.65; q.position.z = near * 0.07;
          if (k === i) u.v += ((ph > 0.9 ? 1 : 0) - u.v) * 0.18;
          u.ok.scale.setScalar(Math.max(0.0001, u.v));
        });
        recs.forEach((r) => { const near = clamp01(1 - msg.position.distanceTo(r.userData.pos) / 0.6); r.userData.mat.emissiveIntensity = 0.05 + near * 0.75; r.position.z = near * 0.07; });
        const atAgent = clamp01(1 - msg.position.distanceTo(A) / 0.7), atCloud = clamp01(1 - msg.position.distanceTo(CL) / 0.6);
        orbM.emissiveIntensity = 0.25 + atAgent * 0.7; aura.material.opacity = 0.4 + atAgent * 0.3; ring.rotation.z = t * 0.6;
        cm.emissiveIntensity = 0.3 + atCloud * 0.45; halo.material.opacity = 0.3 + atCloud * 0.25; cl.position.y = 1.6 + Math.sin(t * 0.7) * 0.04;
        g.rotation.y = Math.sin(t * 0.2) * 0.3;
      };
    },

    /* ServiceNow: requests moving through a workflow. An agent sits on the decision:
       most requests resolve straight away, the rest go through review and a fix. */
    rings(g, a, b) {
      lights(g, a, b, 1.3);
      stage(g, a, b, -1.95, 2.0);
      const board = new T.Group(); board.position.y = -0.8; g.add(board);
      const P = {start: [-2.25, 1.3], triage: [-0.75, 1.3], gate: [0.75, 1.3], done: [2.25, 1.3], review: [0.75, -0.2], fix: [2.25, -0.2]};
      const V = (k, z = 0) => new T.Vector3(P[k][0], P[k][1], z);
      const glass = () => gloss(0x0a1512, {roughness: 0.14, metalness: 0.5, emissive: a, emissiveIntensity: 0.05, envMapIntensity: 1.6});
      const tiles = [];
      const tile = (k, geo, edge, rz = 0, lines = 2) => {
        const mat = glass(), m = edges(mesh(geo, mat, P[k][0], P[k][1], 0), edge, 0.9); m.rotation.z = rz;
        for (let i = 0; i < lines; i++) m.add(mesh(rbox(i ? 0.3 : 0.5, 0.035, 0.012, 0.01), neon(edge, {transparent: true, opacity: i ? 0.45 : 0.85}), i ? -0.1 : 0, 0.07 - i * 0.14, 0.086));
        m.userData = {mat, k}; board.add(m); tiles.push(m); return m;
      };
      const card = rbox(0.95, 0.56, 0.16, 0.1);
      tile('start', rbox(0.95, 0.56, 0.16, 0.27), a, 0, 1); tile('triage', card, a); tile('review', card, a); tile('fix', card, a);
      const gate = tile('gate', rbox(0.64, 0.64, 0.16, 0.07), b, Math.PI / 4, 0);
      // Done: a ring with a tick.
      const done = new T.Group(); done.position.set(P.done[0], P.done[1], 0); board.add(done);
      const ringMat = gloss(0x0a1512, {emissive: b, emissiveIntensity: 0.5, roughness: 0.2, metalness: 0.5});
      done.add(mesh(new T.TorusGeometry(0.36, 0.055, 16, 64), ringMat));
      const t1 = mesh(rbox(0.16, 0.05, 0.03, 0.02), neon(0xffffff), -0.1, -0.03, 0.02); t1.rotation.z = -0.8; done.add(t1);
      const t2 = mesh(rbox(0.3, 0.05, 0.03, 0.02), neon(0xffffff), 0.05, 0.02, 0.02); t2.rotation.z = 0.86; done.add(t2);
      // Connectors, with an arrowhead where each one arrives.
      const wire = neon(b, {transparent: true, opacity: 0.5}), head = new T.ConeGeometry(0.06, 0.14, 12);
      [['start', 'triage', 0.56], ['triage', 'gate', 0.54], ['gate', 'done', 0.5], ['gate', 'review', 0.37], ['review', 'fix', 0.56], ['fix', 'done', 0.5]].forEach(([p, q, back]) => {
        const A = V(p, -0.02), B = V(q, -0.02), d = new T.Vector3().subVectors(B, A).normalize();
        board.add(tube(A, B, 0.013, wire));
        const c = mesh(head, neon(b)); c.position.copy(B).addScaledVector(d, -back); c.quaternion.setFromUnitVectors(UP, d); board.add(c);
      });
      // The agent: an orb above the decision, with a beam down to it.
      const agent = new T.Group(); agent.position.set(P.gate[0], P.gate[1] + 1.12, 0); board.add(agent);
      const orb = mesh(new T.SphereGeometry(0.27, 40, 28), gloss(0x0a1512, {roughness: 0.1, metalness: 0.5, envMapIntensity: 2})); agent.add(orb);
      const band = mesh(new T.TorusGeometry(0.275, 0.022, 12, 72), neon(a)); band.rotation.x = Math.PI / 2; orb.add(band);
      agent.add(glow(a, 1.7, 0.5));
      const beam = mesh(new T.CylinderGeometry(0.02, 0.1, 0.56, 20, 1, true), new T.MeshBasicMaterial({color: a, transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false}), 0, -0.55, 0); agent.add(beam);
      // Requests: three resolve straight away, two take the review path.
      const fast = route(['start', 'triage', 'gate', 'done'].map((k) => V(k, 0.14))), slow = route(['start', 'triage', 'gate', 'review', 'fix', 'done'].map((k) => V(k, 0.14)));
      const reqs = [...Array(5)].map((_, i) => {
        const r = new T.Group(); r.add(mesh(rbox(0.2, 0.13, 0.03, 0.02), neon(0xffffff)), glow(i % 2 ? b : a, 0.55, 0.75));
        r.userData = {path: i === 1 || i === 3 ? slow : fast, off: i / 5}; board.add(r); return r;
      });
      dust(g, 60, 4.6, b, 0.04);
      const v = new T.Vector3();
      return (t) => {
        let atGate = 0, atDone = 0;
        tiles.forEach((m) => { m.userData.near = 0; });
        reqs.forEach((r) => {
          const u = r.userData, pad = 0.9, d = (t * 0.62 + u.off * (u.path.len + pad)) % (u.path.len + pad);
          u.path.at(d, r.position); r.scale.setScalar(clamp01(d * 3) * clamp01((u.path.len + pad * 0.5 - d) * 4));
          tiles.forEach((m) => { const k = 1 - v.set(P[m.userData.k][0], P[m.userData.k][1], 0.14).distanceTo(r.position) / 0.6; if (k > m.userData.near) m.userData.near = k; });
          atGate = Math.max(atGate, 1 - v.set(P.gate[0], P.gate[1], 0.14).distanceTo(r.position) / 0.7);
          atDone = Math.max(atDone, 1 - v.set(P.done[0], P.done[1], 0.14).distanceTo(r.position) / 0.6);
        });
        tiles.forEach((m) => { const k = clamp01(m.userData.near); m.userData.mat.emissiveIntensity = 0.05 + k * 0.6; m.position.z = k * 0.07; });
        gate.rotation.z = Math.PI / 4;
        ringMat.emissiveIntensity = 0.5 + clamp01(atDone) * 1.4; done.scale.setScalar(1 + clamp01(atDone) * 0.14);
        agent.position.y = P.gate[1] + 1.12 + Math.sin(t * 1.3) * 0.04; orb.rotation.y = t * 0.7; orb.rotation.z = 0.35;
        beam.material.opacity = 0.14 + clamp01(atGate) * 0.5;
        g.rotation.y = Math.sin(t * 0.22) * 0.3; board.rotation.x = -0.06;
      };
    },

    /* Workday: an organisation, three levels deep. A new hire arrives at a seat, joins the
       reporting line, and three checks light up: people, pay and time. */
    arc(g, a, b) {
      lights(g, a, b, 1.4);
      stage(g, a, b, -1.95, 2.45);
      const org = new T.Group(); g.add(org);
      const bodyG = new T.CapsuleGeometry(0.1, 0.2, 6, 14), headG = new T.SphereGeometry(0.088, 22, 16), padG = new T.CylinderGeometry(0.25, 0.25, 0.03, 36);
      const staff = gloss(0xf2f4ff, {emissive: b, emissiveIntensity: 0.22, roughness: 0.3});
      const lead = gloss(0xffffff, {emissive: a, emissiveIntensity: 0.55, roughness: 0.28});
      const hire = gloss(0xffffff, {emissive: a, emissiveIntensity: 1.1, roughness: 0.25});
      const padM = gloss(0x0a1020, {roughness: 0.15, metalness: 0.5});
      const person = (x, y, z, mat, s, edge) => {
        const p = new T.Group(); p.position.set(x, y, z);
        const fig = new T.Group(); fig.scale.setScalar(s); fig.add(mesh(bodyG, mat, 0, 0.22, 0), mesh(headG, mat, 0, 0.53, 0));
        p.add(fig, edges(mesh(padG, padM), edge, 0.8)); p.userData = {fig, s}; org.add(p); return p;
      };
      const boss = person(0, 0.9, -0.5, lead, 1.2, a);
      const mgrs = [-1.7, 0, 1.7].map((x) => person(x, -0.2, 0, lead, 1, a));
      const team = []; mgrs.forEach((m) => [-0.5, 0, 0.5].forEach((dx) => team.push(person(m.position.x + dx, -1.35, 0.55, staff, 0.9, b))));
      // Reporting lines: down from the manager, along a bar, down to each report.
      const line = neon(b, {transparent: true, opacity: 0.45});
      const lines = (parent, kids) => {
        const k0 = kids[0].position, yb = k0.y + 0.86, top = new T.Vector3(parent.position.x, parent.position.y - 0.02, parent.position.z), j = new T.Vector3(parent.position.x, yb, k0.z);
        org.add(tube(top, j, 0.011, line));
        if (kids.length > 1) org.add(tube(new T.Vector3(kids[0].position.x, yb, k0.z), new T.Vector3(kids[kids.length - 1].position.x, yb, k0.z), 0.011, line));
        return kids.map((k) => { const c = new T.Vector3(k.position.x, yb, k0.z), e = new T.Vector3(k.position.x, k.position.y + 0.64 * k.userData.s, k0.z); org.add(tube(c, e, 0.011, line)); return [top, j, c, e]; });
      };
      const down = lines(boss, mgrs), paths = [];
      mgrs.forEach((m, i) => lines(m, team.slice(i * 3, i * 3 + 3)).forEach((leg) => paths.push(route(down[i].concat(leg)))));
      // The arc over the top of the organisation.
      const arcM = gloss(a, {emissive: a, emissiveIntensity: 0.6, roughness: 0.2});
      const arc = mesh(new T.TorusGeometry(0.56, 0.036, 14, 72, Math.PI), arcM, 0, 0.9 + 0.62, -0.5); org.add(arc);
      const sun = glow(a, 3.2, 0.32); sun.position.set(0, 1.5, -0.9); org.add(sun);
      // Signals running down the reporting lines.
      const sig = [...Array(5)].map((_, i) => { const s = new T.Group(); s.add(mesh(new T.SphereGeometry(0.032, 10, 8), neon(0xffffff)), glow(i % 2 ? b : a, 0.4, 0.75)); s.userData = {off: i / 5, k: i * 2}; org.add(s); return s; });
      // The new hire: a ripple on the seat and three checks above it.
      const ripple = mesh(new T.TorusGeometry(0.26, 0.012, 8, 64), neon(a, {transparent: true, opacity: 0})); ripple.rotation.x = Math.PI / 2; org.add(ripple);
      const checks = new T.Group(); org.add(checks);
      const dots = [a, b, 0xffffff].map((c, i) => { const d = mesh(new T.SphereGeometry(0.05, 16, 12), neon(c), (i - 1) * 0.15, 0, 0); d.add(glow(c, 0.42, 0.7)); checks.add(d); return d; });
      const seats = [7, 2, 4], CYCLE = 7;
      dust(g, 60, 4.8, a, 0.04);
      return (t) => {
        const turn = Math.floor(t / CYCLE), ph = (t % CYCLE) / CYCLE, seat = team[seats[turn % 3]], next = team[seats[(turn + 1) % 3]];
        team.forEach((p, i) => {
          const f = p.userData.fig, active = p === seat, mat = active && ph < 0.9 ? hire : staff;
          if (f.children[0].material !== mat) f.children.forEach((c) => { c.material = mat; });
          let s = p.userData.s, y = Math.sin(t * 1.2 + i) * 0.012;
          if (active) { const k = ease(clamp01(ph / 0.22)); s *= k; y += (1 - k) * 1.5; }
          else if (p === next) s *= 1 - ease(clamp01((ph - 0.9) / 0.1));
          f.scale.setScalar(Math.max(0.0001, s)); f.position.y = y;
        });
        const rp = clamp01((ph - 0.2) / 0.22);
        ripple.position.set(seat.position.x, seat.position.y + 0.03, seat.position.z); ripple.scale.setScalar(1 + rp * 1.9); ripple.material.opacity = rp > 0 && rp < 1 ? (1 - rp) * 0.9 : 0;
        checks.position.set(seat.position.x, seat.position.y + 0.86, seat.position.z);
        dots.forEach((d, i) => { const k = ease(clamp01((ph - 0.3 - i * 0.1) / 0.06)) * (1 - clamp01((ph - 0.86) / 0.06)); d.scale.setScalar(Math.max(0.0001, k)); });
        sig.forEach((s) => { const u = s.userData, pt = paths[(u.k + Math.floor(t * 0.3 + u.off) * 4) % paths.length], x = (t * 0.3 + u.off) % 1; pt.at(x * pt.len, s.position); s.scale.setScalar(Math.sin(x * Math.PI)); });
        mgrs.forEach((p, i) => { p.userData.fig.position.y = Math.sin(t * 1.1 + i * 2) * 0.012; });
        boss.userData.fig.position.y = Math.sin(t * 0.9) * 0.014;
        arcM.emissiveIntensity = 0.55 + Math.sin(t * 1.4) * 0.15; sun.material.opacity = 0.28 + Math.sin(t * 1.4) * 0.06;
        g.rotation.y = Math.sin(t * 0.2) * 0.32; org.rotation.x = 0.1;
      };
    },

    /* SAP: a business process running as a closed loop around a clean core. */
    flow(g, a, b) {
      lights(g, a, b, 1.3);
      const loop = new T.Group(); loop.rotation.x = -1.05; g.add(loop);
      const R = 2.3, glass = () => gloss(0x08132c, {roughness: 0.14, metalness: 0.5, emissive: a, emissiveIntensity: 0.04, envMapIntensity: 1.5});
      loop.add(mesh(new T.TorusGeometry(R, 0.008, 8, 220), neon(a, {transparent: true, opacity: 0.7})));
      loop.add(mesh(new T.TorusGeometry(R * 1.22, 0.004, 8, 220), neon(b, {transparent: true, opacity: 0.35})));
      const hex = new T.CylinderGeometry(0.52, 0.52, 0.1, 6);
      const steps = [...Array(6)].map((_, i) => {
        const an = (i / 6) * TAU, mat = glass(), tile = edges(mesh(hex, mat), i % 3 === 0 ? b : a, 0.85);
        tile.position.set(Math.cos(an) * R, Math.sin(an) * R, 0); tile.rotation.x = Math.PI / 2; tile.userData = {an, mat}; loop.add(tile); return tile;
      });
      const core = new T.Group(); g.add(core);
      [[1.0, -0.26], [0.78, -0.02], [0.56, 0.22]].forEach(([r, y], i) => core.add(edges(mesh(new T.CylinderGeometry(r, r, 0.14, 6), gloss(0x0a1836, {roughness: 0.12, metalness: 0.55, emissive: i === 2 ? b : a, emissiveIntensity: i === 2 ? 0.22 : 0.06, envMapIntensity: 1.6}), 0, y, 0), i === 2 ? b : a, 0.9)));
      core.add(glow(a, 3.6, 0.3));
      const pulses = [...Array(4)].map((_, i) => { const p = new T.Group(); p.add(mesh(new T.SphereGeometry(0.04, 14, 10), neon(0xffffff)), glow(i % 2 ? b : a, 0.55, 0.85)); p.userData = {off: i / 4}; loop.add(p); return p; });
      dust(g, 80, 4.8, a, 0.04);
      return (t) => {
        pulses.forEach((p) => { const an = (t * 0.2 + p.userData.off) * TAU; p.position.set(Math.cos(an) * R, Math.sin(an) * R, 0.09); });
        steps.forEach((s) => {
          let near = 0; pulses.forEach((p) => { let d = Math.abs((((t * 0.2 + p.userData.off) * TAU - s.userData.an) % TAU + TAU) % TAU); d = Math.min(d, TAU - d); near = Math.max(near, 1 - d / 0.45); });
          s.userData.mat.emissiveIntensity = 0.04 + clamp01(near) * 0.55; s.position.z = clamp01(near) * 0.1;
        });
        core.rotation.y = t * 0.3; loop.rotation.z = t * 0.04; g.rotation.y = Math.sin(t * 0.2) * 0.26;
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

    /* Databricks: a lakehouse in three layers, with data rising through them. */
    bricks(g, a, b) {
      lights(g, a, b, 1.3);
      const house = new T.Group(); house.rotation.set(0.5, 0.74, 0); g.add(house);
      const slab = rbox(3.3, 0.1, 3.3, 0.05), tints = [0x140a08, 0x1a0c08, 0x200d08];
      const layers = [-1.05, 0, 1.05].map((y, i) => {
        const m = edges(mesh(slab, gloss(tints[i], {roughness: 0.1, metalness: 0.6, envMapIntensity: 1.7, transparent: true, opacity: 0.92})), i === 2 ? a : b, 0.55 + i * 0.2); m.position.y = y; house.add(m); return m;
      });
      // Blocks of data on each layer: rough at the bottom, ordered at the top.
      const cube = rbox(0.3, 0.3, 0.3, 0.04), blocks = [];
      [[b, 0.18, 0x2a1712], [b, 0.35, 0x3a1a10], [a, 0.6, 0x4a1c0e]].forEach(([em, k, colr], L) => {
        const n = 5, mat = gloss(colr, {roughness: 0.22, metalness: 0.45, emissive: em, emissiveIntensity: k});
        for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) {
          const seed = (x * 7 + z * 13 + L * 5) % 11;
          if (L === 0 && seed % 3 === 0) continue; if (L === 1 && seed % 4 === 0) continue;
          const c = mesh(cube, mat, (x - 2) * 0.6 + (L === 0 ? ((seed % 5) - 2) * 0.05 : 0), layers[L].position.y + 0.21, (z - 2) * 0.6 + (L === 0 ? ((seed % 3) - 1) * 0.06 : 0));
          c.userData = {y: c.position.y, seed, L}; if (L === 0) c.rotation.y = seed * 0.3; house.add(c); blocks.push(c);
        }
      });
      const rise = [...Array(18)].map((_, i) => { const s = new T.Group(); s.add(mesh(new T.SphereGeometry(0.03, 10, 8), neon(0xffffff)), glow(i % 2 ? b : a, 0.4, 0.7)); s.userData = {x: ((i * 37) % 9) / 9 * 2.6 - 1.3, z: ((i * 53) % 9) / 9 * 2.6 - 1.3, off: i / 18}; house.add(s); return s; });
      const halo = glow(a, 7, 0.22); halo.position.z = -1.6; g.add(halo);
      dust(g, 70, 4.8, b, 0.04);
      return (t) => {
        blocks.forEach((c) => { const u = c.userData; c.position.y = u.y + Math.max(0, Math.sin(t * 0.9 + u.seed * 1.3 + u.L)) * (0.04 + u.L * 0.02); });
        rise.forEach((s) => { const u = s.userData, ph = (t * 0.22 + u.off) % 1; s.position.set(u.x, -1.5 + ph * 3.3, u.z); s.scale.setScalar(Math.sin(ph * Math.PI)); });
        house.rotation.y = 0.74 + Math.sin(t * 0.25) * 0.35;
      };
    },

    /* Physical AI: a humanoid on a commissioning stage, running its own checks. */
    robot(g, a, b, ptr) {
      g.add(new T.HemisphereLight(0xffffff, 0x05050a, 0.3));
      const key = new T.DirectionalLight(0xffffff, 1.5); key.position.set(2.2, 5.5, 6); g.add(key);
      const rimA = new T.PointLight(a, 130, 22); rimA.position.set(-3.2, 2.2, -3.2); g.add(rimA);
      const rimB = new T.PointLight(b, 130, 22); rimB.position.set(3.4, 1.2, -3); g.add(rimB);
      const shell = gloss(0xa9afba, {roughness: 0.36, metalness: 0.6, clearcoat: 0.35, clearcoatRoughness: 0.3, envMapIntensity: 1.15});
      const under = new T.MeshStandardMaterial({color: 0x0b0c10, roughness: 0.62, metalness: 0.35, envMapIntensity: 0.7});
      const joint = steel(0x1c1e25, {roughness: 0.36});
      const glassy = gloss(0x020203, {roughness: 0.04, metalness: 0.8, envMapIntensity: 2.4});
      const FLOOR = -2.25, SK = 2.48;
      stage(g, a, b, FLOOR, 2.3);
      const bot = new T.Group(); bot.position.y = FLOOR; bot.scale.setScalar(SK); g.add(bot);
      const oval = (m, sx, sz) => { m.scale.set(sx, 1, sz); return m; };

      // Pelvis, waist and chest: bodies of revolution, flattened front to back.
      const hips = new T.Group(); hips.position.y = 1.0; bot.add(hips);
      hips.add(oval(mesh(lathe([[0.001, -0.1], [0.08, -0.09], [0.128, -0.04], [0.138, 0.03], [0.118, 0.085], [0.001, 0.09]]), under), 1, 0.76));
      hips.add(oval(mesh(lathe([[0.09, -0.065], [0.132, -0.03], [0.142, 0.03], [0.12, 0.07]], 44), shell), 1.01, 0.5).translateZ(0.028));
      const spine = new T.Group(); spine.position.y = 0.085; hips.add(spine);
      spine.add(oval(mesh(lathe([[0.1, 0], [0.106, 0.045], [0.097, 0.1], [0.108, 0.16]]), under), 1, 0.78));
      [0.035, 0.075, 0.115].forEach((y) => spine.add(oval(mesh(new T.TorusGeometry(0.104, 0.006, 8, 48), joint, 0, y, 0), 1, 1).rotateX(Math.PI / 2)));
      const chest = new T.Group(); chest.position.y = 0.16; spine.add(chest);
      chest.add(oval(mesh(lathe([[0.104, 0], [0.142, 0.05], [0.17, 0.14], [0.174, 0.215], [0.152, 0.285], [0.092, 0.322], [0.05, 0.334]]), shell), 1, 0.7));
      chest.add(oval(mesh(lathe([[0.11, 0.004], [0.146, 0.055], [0.16, 0.12]]), under), 1.012, 0.712)); // the dark lower ribcage
      chest.add(mesh(rbox(0.19, 0.22, 0.06, 0.03), under, 0, 0.18, -0.118));
      const chestLine = mesh(rbox(0.11, 0.006, 0.004, 0.002), neon(b), 0, 0.232, 0.118); chest.add(chestLine);
      chest.add(mesh(new T.CylinderGeometry(0.043, 0.05, 0.075, 28), under, 0, 0.365, 0));
      chest.add(mesh(new T.TorusGeometry(0.047, 0.006, 8, 36), joint, 0, 0.345, 0).rotateX(Math.PI / 2));

      // Head: a smooth shell with a full glass face. No eyes: it reads as a machine, not a character.
      const head = new T.Group(); head.position.y = 0.468; chest.add(head);
      const skull = mesh(new T.SphereGeometry(0.1, 56, 40), shell); skull.scale.set(0.9, 1.14, 1.0); head.add(skull);
      const face = mesh(new T.SphereGeometry(0.1012, 56, 32, Math.PI / 2 - 1.22, 2.44, 0.72, 1.5), glassy); face.scale.set(0.9, 1.14, 1.0); head.add(face);
      const brow = mesh(new T.TorusGeometry(0.0925, 0.0022, 8, 40, 1.1), neon(b), 0, 0.03, 0); brow.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 0.55); head.add(brow);
      [-1, 1].forEach((sd) => head.add(mesh(new T.CylinderGeometry(0.026, 0.026, 0.012, 24), joint, sd * 0.09, 0, -0.005).rotateZ(Math.PI / 2)));

      // Arms
      const arm = (sd) => {
        const sh = new T.Group(); sh.position.set(sd * 0.205, 0.272, 0); chest.add(sh);
        sh.add(mesh(new T.SphereGeometry(0.056, 28, 20), joint));
        const cap = mesh(new T.SphereGeometry(0.07, 32, 20, 0, TAU, 0, Math.PI * 0.52), shell, sd * 0.012, 0.008, 0); cap.rotation.z = -sd * 0.45; sh.add(cap);
        sh.add(mesh(lathe([[0.038, -0.275], [0.046, -0.2], [0.051, -0.07], [0.044, 0.0]]), shell));
        const el = new T.Group(); el.position.y = -0.292; sh.add(el);
        el.add(mesh(new T.SphereGeometry(0.043, 24, 18), joint));
        el.add(mesh(lathe([[0.03, -0.25], [0.039, -0.17], [0.046, -0.07], [0.039, 0.0]]), shell));
        el.add(mesh(new T.TorusGeometry(0.041, 0.0025, 8, 36), neon(sd > 0 ? a : b), 0, -0.2, 0).rotateX(Math.PI / 2));
        const wr = new T.Group(); wr.position.y = -0.268; el.add(wr);
        wr.add(mesh(new T.CylinderGeometry(0.028, 0.026, 0.03, 20), under));
        wr.add(mesh(rbox(0.07, 0.085, 0.026, 0.012), under, 0, -0.06, 0));
        const fingers = [-0.026, -0.009, 0.009, 0.026].map((x, i) => {
          const f = new T.Group(); f.position.set(x, -0.105, 0); f.add(mesh(new T.CapsuleGeometry(0.0078, 0.034 - Math.abs(i - 1.5) * 0.004, 4, 10), joint, 0, -0.022, 0));
          const f2 = new T.Group(); f2.position.y = -0.045; f2.add(mesh(new T.CapsuleGeometry(0.007, 0.028, 4, 10), joint, 0, -0.018, 0)); f.add(f2); f.userData = {f2}; wr.add(f); return f;
        });
        const thumb = new T.Group(); thumb.position.set(sd * 0.038, -0.045, 0.012); thumb.rotation.z = sd * 0.75; thumb.add(mesh(new T.CapsuleGeometry(0.0085, 0.04, 4, 10), joint, 0, -0.024, 0)); wr.add(thumb);
        return {sh, el, wr, fingers};
      };
      const R = arm(1), Lf = arm(-1);

      // Legs
      const leg = (sd) => {
        const hip = new T.Group(); hip.position.set(sd * 0.094, -0.07, 0); hips.add(hip);
        hip.add(mesh(new T.SphereGeometry(0.068, 28, 20), joint));
        hip.add(oval(mesh(lathe([[0.056, -0.4], [0.068, -0.3], [0.083, -0.12], [0.074, 0.0]]), shell), 1, 0.96));
        const kn = new T.Group(); kn.position.y = -0.425; hip.add(kn);
        kn.add(mesh(new T.SphereGeometry(0.055, 24, 18), joint));
        kn.add(mesh(rbox(0.07, 0.085, 0.03, 0.014), shell, 0, 0.0, 0.05));
        kn.add(oval(mesh(lathe([[0.038, -0.4], [0.048, -0.3], [0.064, -0.14], [0.054, 0.0]]), shell), 0.95, 1.05));
        kn.add(mesh(rbox(0.006, 0.16, 0.004, 0.002), neon(sd > 0 ? a : b), sd * 0.058, -0.2, 0.012));
        const an = new T.Group(); an.position.y = -0.428; kn.add(an);
        an.add(mesh(new T.SphereGeometry(0.04, 20, 14), joint));
        an.add(mesh(rbox(0.092, 0.05, 0.235, 0.02), under, 0, -0.062, 0.05));
        an.add(mesh(rbox(0.09, 0.034, 0.085, 0.014), shell, 0, -0.058, 0.128));
        return {hip, kn, an};
      };
      const LR = leg(1), LL = leg(-1);

      // A scan ring that passes over the robot, and light from behind to cut its outline.
      const scan = mesh(new T.TorusGeometry(1.2, 0.008, 8, 140), neon(b, {transparent: true, opacity: 0})); scan.rotation.x = Math.PI / 2; g.add(scan);
      const scanGlow = mesh(new T.CylinderGeometry(1.2, 1.2, 0.4, 72, 1, true), new T.MeshBasicMaterial({color: b, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false})); g.add(scanGlow);
      const back = glow(a, 8.5, 0.2); back.position.set(-0.6, 0.3, -2.6); g.add(back);
      const back2 = glow(b, 6, 0.16); back2.position.set(1.3, 1.2, -2.4); g.add(back2);
      dust(g, 110, 5.2, b, 0.035);

      const mix = (x, y, k) => x + (y - x) * k; let hy = 0, hx = 0;
      return (t) => {
        const breath = Math.sin(t * 1.3);
        hips.position.set(Math.sin(t * 0.45) * 0.006 + 0.008, 1.0 + breath * 0.0018, 0); hips.rotation.set(0, Math.sin(t * 0.3) * 0.05, 0.022);
        spine.rotation.z = -0.03 + Math.sin(t * 0.45) * 0.008; chest.rotation.y = Math.sin(t * 0.3 + 0.7) * 0.06; chest.scale.setScalar(1 + breath * 0.004);
        // Every nine seconds it raises a hand, looks at it and runs the fingers: a self-check.
        const ph = (t % 9) / 9, k = ease(clamp01(ph < 0.12 ? ph / 0.12 : ph > 0.52 ? 1 - (ph - 0.52) / 0.14 : 1));
        const ty = mix(ptr.x * 0.5, 0.42, k), tx = mix(ptr.y * 0.22, 0.34, k);
        hy += (ty - hy) * 0.07; hx += (tx - hx) * 0.07; head.rotation.set(hx, hy, 0);
        R.sh.rotation.set(mix(0.05, -0.62, k), 0, mix(0.1, 0.16, k)); R.el.rotation.set(mix(-0.2, -1.55, k), mix(0, -0.3, k), 0); R.wr.rotation.set(mix(0, -0.25, k), mix(0, 1.2, k), 0);
        R.fingers.forEach((f, i) => { const c2 = k * (Math.sin(t * 4.2 - i * 0.8) * 0.5 + 0.5); f.rotation.x = -0.12 - c2 * 0.9; f.userData.f2.rotation.x = -0.15 - c2 * 1.0; });
        Lf.sh.rotation.set(0.04 + Math.sin(t * 0.7) * 0.02, 0, -0.1); Lf.el.rotation.set(-0.22 + Math.sin(t * 0.7 + 1) * 0.03, 0, 0); Lf.fingers.forEach((f) => { f.rotation.x = -0.25; f.userData.f2.rotation.x = -0.35; });
        LR.hip.rotation.set(-0.03, 0, 0.03); LL.hip.rotation.set(0.05, 0, -0.045); LR.kn.rotation.x = 0.06; LL.kn.rotation.x = 0.02; LR.an.rotation.x = -0.03; LL.an.rotation.x = -0.07;
        chestLine.material.opacity = 1; brow.visible = true;
        const sc = (t % 7) / 2.4, on = sc < 1 ? Math.sin(sc * Math.PI) : 0, sy = FLOOR + 0.1 + clamp01(sc) * 4.6;
        scan.position.y = sy; scan.material.opacity = on * 0.8; scanGlow.position.y = sy - 0.2; scanGlow.material.opacity = on * 0.06;
      };
    },
  };

  // Where each scene sits: [x, y, scale] on wide and narrow canvases, camera height and target.
  const FRAME = {
    robot: {wide: [2.8, 0.2, 0.92], narrow: [0, 0.15, 0.8], cam: [0, 0.5, 9.5], at: [0, 0.15, 0]},
    crystal: {wide: [2.9, 0.15, 0.78], narrow: [0, 0.05, 0.6], cam: [0, 0.4, 9], at: [0, 0, 0]},
    bricks: {wide: [2.9, 0.1, 0.9], narrow: [0, 0.05, 0.74], cam: [0, 0.4, 9], at: [0, 0, 0]},
    flow: {wide: [2.8, 0.2, 0.84], narrow: [0, 0.1, 0.66], cam: [0, 0.4, 9], at: [0, 0, 0]},
    lattice: {wide: [3.25, 0.2, 0.8], narrow: [0, 0.1, 0.58], cam: [0, 0.4, 9], at: [0, 0, 0]},
    cloud: {wide: [3.25, 0.2, 0.8], narrow: [0, 0.1, 0.6], cam: [0, 0.4, 9], at: [0, 0, 0]},
    rings: {wide: [3.2, 0.2, 0.82], narrow: [0, 0.1, 0.6], cam: [0, 0.4, 9], at: [0, 0, 0]},
    arc: {wide: [2.8, 0.15, 0.92], narrow: [0, 0.1, 0.66], cam: [0, 0.4, 9], at: [0, 0, 0]},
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
      const cs = getComputedStyle(canvas), a = new T.Color((cs.getPropertyValue('--tone') || '#5B8CFF').trim()), b = new T.Color((cs.getPropertyValue('--tone2') || '#4F8BFF').trim());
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
      const f = FRAME[name] || FRAME.base, inShow = canvas.closest('.fx-show') && w > 1020, p0 = w > 1020 ? f.wide : f.narrow, fit = w > 1020 ? Math.min(1, Math.max(0.72, (w / h) / 1.9)) : 1;
      // In the homepage stage the scene fills the height beside the card, centred in the space to its right.
      const SHOW = {robot: [0.1, 1.0], lattice: [0, 1.22], cloud: [-0.05, 1.2], rings: [0, 1.22], arc: [-0.15, 1.18]}[name];
      const half = Math.tan((cam.fov / 2) * Math.PI / 180) * cam.position.z * (w / h);
      const p = inShow && SHOW ? [half * 0.4 / fit, SHOW[0], Math.min(SHOW[1], (half * 0.55) / 3.0)] : canvas.closest('.fx-show') && w <= 1020 ? [0, name === 'robot' ? p0[1] + 0.2 : 0.1, p0[2] * (name === 'robot' ? 1.15 : 1.5)] : p0;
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
