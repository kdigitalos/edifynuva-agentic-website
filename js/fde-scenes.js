// Themed 3D scenes for the FDE track pages and the homepage showcase.
// Each <canvas class="fx-3d" data-scene="..."> gets one procedural scene.
// Three.js loads only when WebGL is available, motion is allowed and a
// canvas is near the viewport. Without it the CSS backdrop stays in place.
const canvases = [...document.querySelectorAll('canvas.fx-3d')];
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const lowPower = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.connection && navigator.connection.saveData);

function webgl() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (err) { return false; }
}

if (canvases.length && !calm && !lowPower && webgl()) {
  const seen = new IntersectionObserver((entries) => {
    if (!entries.some((en) => en.isIntersecting)) return;
    seen.disconnect();
    import('./vendor/three.module.min.js').then(start).catch(() => {});
  }, {rootMargin: '300px'});
  canvases.forEach((c) => seen.observe(c));
}

function start(T) {
  const ease = (x) => x * x * (3 - 2 * x);
  const lights = (g, a, b) => {
    g.add(new T.AmbientLight(0xffffff, 0.55));
    const l1 = new T.PointLight(a, 60, 30); l1.position.set(4, 5, 6); g.add(l1);
    const l2 = new T.PointLight(b, 50, 30); l2.position.set(-5, 2, -3); g.add(l2);
  };
  const edged = (geo, fill, line) => {
    const m = new T.Mesh(geo, fill);
    m.add(new T.LineSegments(new T.EdgesGeometry(geo), line));
    return m;
  };

  const scenes = {
    // Forward Deployed AI Engineer: a lattice of connected nodes around a core.
    lattice(g, a, b) {
      const n = 240, pts = [];
      for (let i = 0; i < n; i++) {
        const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996;
        const rad = 2.5 * (0.72 + 0.28 * ((i * 37) % 11) / 10);
        pts.push(new T.Vector3(Math.cos(th) * r * rad, y * rad, Math.sin(th) * r * rad));
      }
      const pg = new T.BufferGeometry().setFromPoints(pts);
      g.add(new T.Points(pg, new T.PointsMaterial({color: a, size: 0.075, transparent: true, opacity: 0.95})));
      const seg = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (pts[i].distanceTo(pts[j]) < 0.74) seg.push(pts[i], pts[j]);
      g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(seg), new T.LineBasicMaterial({color: b, transparent: true, opacity: 0.34})));
      const core = new T.Mesh(new T.IcosahedronGeometry(1.05, 1), new T.MeshBasicMaterial({color: a, wireframe: true, transparent: true, opacity: 0.55}));
      const heart = new T.Mesh(new T.IcosahedronGeometry(0.42, 2), new T.MeshBasicMaterial({color: b}));
      g.add(core, heart);
      return (t) => { g.rotation.y = t * 0.14; g.rotation.x = Math.sin(t * 0.2) * 0.18; core.rotation.y = -t * 0.5; core.rotation.z = t * 0.2; heart.scale.setScalar(1 + Math.sin(t * 2.2) * 0.12); };
    },
    // Salesforce: a soft cloud with agents in orbit.
    cloud(g, a, b) {
      lights(g, a, b);
      const mat = new T.MeshStandardMaterial({color: 0xffffff, emissive: a, emissiveIntensity: 0.42, roughness: 0.3, metalness: 0.05});
      const puffs = [[0, 0, 0, 1.25], [-1.35, -0.25, 0.1, 0.95], [1.4, -0.2, 0, 1.0], [-0.6, 0.55, -0.2, 0.95], [0.7, 0.6, 0.1, 0.9], [-2.2, -0.5, 0, 0.6], [2.25, -0.5, 0.1, 0.62], [0.1, -0.55, 0.5, 0.9]].map((p, i) => {
        const m = new T.Mesh(new T.SphereGeometry(p[3], 40, 28), mat); m.position.set(p[0], p[1], p[2]); m.userData = {y: p[1], k: i}; g.add(m); return m;
      });
      const orbs = [];
      for (let i = 0; i < 9; i++) {
        const o = new T.Mesh(new T.SphereGeometry(0.09 + (i % 3) * 0.03, 16, 12), new T.MeshBasicMaterial({color: i % 2 ? b : a}));
        o.userData = {r: 2.7 + (i % 4) * 0.35, s: 0.25 + i * 0.045, tilt: (i - 4) * 0.22, ph: i * 0.9}; g.add(o); orbs.push(o);
      }
      const ring = new T.Mesh(new T.TorusGeometry(3.05, 0.008, 8, 160), new T.MeshBasicMaterial({color: b, transparent: true, opacity: 0.35})); ring.rotation.x = 1.25; g.add(ring);
      return (t) => {
        puffs.forEach((m) => { m.position.y = m.userData.y + Math.sin(t * 0.8 + m.userData.k) * 0.07; });
        orbs.forEach((o) => { const u = o.userData, an = t * u.s + u.ph; o.position.set(Math.cos(an) * u.r, Math.sin(an) * u.r * Math.sin(u.tilt), Math.sin(an) * u.r * Math.cos(u.tilt)); });
        g.rotation.y = Math.sin(t * 0.15) * 0.35;
      };
    },
    // ServiceNow: rings of workflow with work moving along them.
    rings(g, a, b) {
      const rs = [], nodes = [];
      [1.05, 1.65, 2.25, 2.85].forEach((r, i) => {
        const ring = new T.Mesh(new T.TorusGeometry(r, 0.022, 10, 180), new T.MeshBasicMaterial({color: i % 2 ? b : a, transparent: true, opacity: 0.9 - i * 0.12}));
        ring.userData = {ax: i * 0.7 + 0.3, sp: (i % 2 ? -1 : 1) * (0.32 - i * 0.05)}; g.add(ring); rs.push(ring);
        for (let k = 0; k < 2 + i; k++) { const nd = new T.Mesh(new T.SphereGeometry(0.085, 14, 10), new T.MeshBasicMaterial({color: 0xffffff})); nd.userData = {r, off: (k / (2 + i)) * Math.PI * 2, sp: 0.6 - i * 0.1}; ring.add(nd); nodes.push(nd); }
      });
      const core = new T.Mesh(new T.TorusGeometry(0.46, 0.15, 20, 60), new T.MeshBasicMaterial({color: a})); g.add(core);
      return (t) => {
        rs.forEach((r) => { r.rotation.x = Math.sin(t * r.userData.sp + r.userData.ax) * 1.1; r.rotation.y = t * r.userData.sp; });
        nodes.forEach((nd) => { const an = t * nd.userData.sp + nd.userData.off; nd.position.set(Math.cos(an) * nd.userData.r, Math.sin(an) * nd.userData.r, 0); });
        core.rotation.y = t * 0.6; core.rotation.x = 0.4;
      };
    },
    // Workday: a rising arc over a floor of people.
    arc(g, a, b) {
      const arcs = [2.7, 2.25, 1.8].map((r, i) => { const m = new T.Mesh(new T.TorusGeometry(r, 0.07 - i * 0.015, 14, 140, Math.PI), new T.MeshBasicMaterial({color: i === 1 ? b : a, transparent: true, opacity: 1 - i * 0.22})); m.position.y = -1.1; g.add(m); return m; });
      const sun = new T.Mesh(new T.SphereGeometry(0.62, 40, 28), new T.MeshBasicMaterial({color: a})); sun.position.y = -1.1; g.add(sun);
      const geo = new T.SphereGeometry(0.055, 10, 8), dots = [];
      for (let x = -9; x <= 9; x++) for (let z = -5; z <= 2; z++) { const d = new T.Mesh(geo, new T.MeshBasicMaterial({color: (x + z) % 3 ? b : a, transparent: true, opacity: 0.85})); d.position.set(x * 0.42, -1.1, z * 0.42); d.userData = {x, z}; g.add(d); dots.push(d); }
      return (t) => {
        arcs.forEach((m, i) => { m.rotation.z = Math.sin(t * 0.3 + i) * 0.06; m.scale.setScalar(1 + Math.sin(t * 0.7 + i * 1.3) * 0.02); });
        sun.position.y = -1.1 + (Math.sin(t * 0.35) * 0.5 + 0.5) * 0.9;
        dots.forEach((d) => { d.position.y = -1.1 + Math.max(0, Math.sin(t * 1.4 - Math.hypot(d.userData.x, d.userData.z) * 0.55)) * 0.28; });
        g.rotation.y = Math.sin(t * 0.18) * 0.3; g.rotation.x = 0.12;
      };
    },
    // Physical AI: a six-part arm running pick and place over a grid floor.
    robot(g, a, b) {
      lights(g, a, b);
      const fill = new T.MeshStandardMaterial({color: 0x101016, metalness: 0.85, roughness: 0.32});
      const lineA = new T.LineBasicMaterial({color: a}), lineB = new T.LineBasicMaterial({color: b});
      const floor = new T.GridHelper(14, 28, a, 0x2a2a3a); floor.position.y = -1.6; floor.material.transparent = true; floor.material.opacity = 0.55; g.add(floor);
      const base = edged(new T.CylinderGeometry(0.62, 0.78, 0.34, 8), fill, lineA); base.position.y = -1.43; g.add(base);
      const yaw = new T.Group(); yaw.position.y = -1.26; g.add(yaw);
      const col = edged(new T.CylinderGeometry(0.34, 0.4, 0.5, 8), fill, lineB); col.position.y = 0.25; yaw.add(col);
      const shoulder = new T.Group(); shoulder.position.y = 0.55; yaw.add(shoulder);
      const upper = edged(new T.BoxGeometry(0.3, 1.5, 0.34), fill, lineA); upper.position.y = 0.75; shoulder.add(upper);
      const elbow = new T.Group(); elbow.position.y = 1.5; shoulder.add(elbow);
      const fore = edged(new T.BoxGeometry(0.24, 1.25, 0.28), fill, lineB); fore.position.y = 0.62; elbow.add(fore);
      const wrist = new T.Group(); wrist.position.y = 1.25; elbow.add(wrist);
      const hand = edged(new T.BoxGeometry(0.42, 0.14, 0.3), fill, lineA); wrist.add(hand);
      const f1 = edged(new T.BoxGeometry(0.06, 0.3, 0.2), fill, lineB), f2 = f1.clone(); f1.position.set(-0.17, 0.2, 0); f2.position.set(0.17, 0.2, 0); wrist.add(f1, f2);
      const tip = new T.Object3D(); tip.position.y = 0.3; wrist.add(tip);
      [shoulder, elbow, wrist].forEach((j) => { const s = new T.Mesh(new T.SphereGeometry(0.2, 18, 12), new T.MeshBasicMaterial({color: b})); j.add(s); });
      const cube = edged(new T.BoxGeometry(0.3, 0.3, 0.3), new T.MeshStandardMaterial({color: a, emissive: a, emissiveIntensity: 0.7, metalness: 0.3, roughness: 0.4}), new T.LineBasicMaterial({color: 0xffffff})); g.add(cube);
      // Poses: [yaw, shoulder, elbow, wrist]
      const P = {home: [0, 0.25, 1.1, 0.6], overPick: [0.85, 0.75, 1.25, 1.1], pick: [0.85, 1.0, 1.38, 0.78], overPlace: [-0.85, 0.75, 1.25, 1.1], place: [-0.85, 1.0, 1.38, 0.78]};
      const set = (p) => { yaw.rotation.y = p[0]; shoulder.rotation.z = -p[1]; elbow.rotation.z = -p[2]; wrist.rotation.z = -p[3]; };
      const at = (p) => { set(p); g.updateMatrixWorld(true); return g.worldToLocal(tip.getWorldPosition(new T.Vector3())); };
      const pickAt = at(P.pick), placeAt = at(P.place);
      [pickAt, placeAt].forEach((p, i) => { const pad = edged(new T.BoxGeometry(0.9, 0.06, 0.9), fill, i ? lineB : lineA); pad.position.set(p.x, p.y - 0.2, p.z); g.add(pad); });
      const keys = [[0, P.home], [0.12, P.overPick], [0.2, P.pick], [0.3, P.overPick], [0.52, P.overPlace], [0.62, P.place], [0.72, P.overPlace], [0.9, P.home], [1, P.home]];
      const v = new T.Vector3();
      return (t) => {
        const ph = (t / 7) % 1; let k = 0; while (k < keys.length - 2 && ph > keys[k + 1][0]) k++;
        const u = ease(Math.min(1, Math.max(0, (ph - keys[k][0]) / (keys[k + 1][0] - keys[k][0])))), A = keys[k][1], B = keys[k + 1][1];
        set(A.map((x, i) => x + (B[i] - x) * u));
        const grip = ph > 0.2 && ph < 0.62; f1.position.x = grip ? -0.13 : -0.19; f2.position.x = grip ? 0.13 : 0.19;
        if (grip) { g.updateMatrixWorld(true); cube.position.copy(g.worldToLocal(tip.getWorldPosition(v))); cube.material.opacity = 1; }
        else if (ph >= 0.62) { cube.position.set(placeAt.x + (ph - 0.62) * 12, placeAt.y, placeAt.z); }
        else cube.position.copy(pickAt);
        cube.rotation.y = grip ? yaw.rotation.y : 0;
      };
    },
  };

  canvases.forEach((canvas) => {
    let renderer;
    try { renderer = new T.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'}); } catch (err) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 0.1, 100);
    const rig = new T.Group(); scene.add(rig);
    let g = null, tick = null, on = false, raf = 0, mx = 0, my = 0, slow = 0, last = 0;
    const build = () => {
      if (g) { rig.remove(g); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
      const cs = getComputedStyle(canvas), a = new T.Color((cs.getPropertyValue('--tone') || '#8E7BFF').trim()), b = new T.Color((cs.getPropertyValue('--tone2') || '#4F8BFF').trim());
      g = new T.Group(); rig.add(g);
      const name = scenes[canvas.dataset.scene] ? canvas.dataset.scene : 'lattice';
      tick = scenes[name](g, a, b);
      cam.position.set(0, name === 'robot' ? 1.1 : 0.4, name === 'robot' ? 9.5 : 9);
      cam.lookAt(0, name === 'robot' ? 0.1 : 0, 0);
      canvas.classList.add('is-on');
    };
    const size = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); cam.aspect = w / h;
      // Keep the scene on the right on wide layouts and centred on narrow ones.
      const robot = canvas.dataset.scene === 'robot', wide = w > 1020;
      rig.position.x = wide ? (robot ? 1.7 : 2.7) : (robot ? -0.6 : 0); rig.position.y = wide ? (robot ? 1.0 : 0.1) : (robot ? 2.7 : 1.7); rig.scale.setScalar(wide ? (robot ? 0.95 : 0.8) : (robot ? 0.5 : 0.54));
      cam.updateProjectionMatrix();
    };
    const frame = (now) => {
      if (!on) return;
      if (last && now - last > 80) { slow += 1; if (slow > 40) { on = false; return; } } // give up on devices that cannot keep up; the last frame stays
      last = now;
      rig.rotation.y += (mx * 0.45 - rig.rotation.y) * 0.05; rig.rotation.x += (my * 0.18 - rig.rotation.x) * 0.05;
      tick(now / 1000); renderer.render(scene, cam);
      raf = requestAnimationFrame(frame);
    };
    build(); size();
    new ResizeObserver(size).observe(canvas);
    new MutationObserver(() => { build(); size(); }).observe(canvas, {attributes: true, attributeFilter: ['data-scene']});
    new IntersectionObserver((en) => { const vis = en[0].isIntersecting && slow <= 40; if (vis && !on) { on = true; last = 0; raf = requestAnimationFrame(frame); } if (!vis) { on = false; cancelAnimationFrame(raf); } }).observe(canvas);
    window.addEventListener('pointermove', (ev) => { mx = (ev.clientX / window.innerWidth) * 2 - 1; my = (ev.clientY / window.innerHeight) * 2 - 1; }, {passive: true});
  });
}
