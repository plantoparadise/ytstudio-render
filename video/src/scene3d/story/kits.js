// Hussly story engine: location kits.
// STAGE RULE (keeps every shot clear): characters act inside x in [-3.5, 3.5], z in [-1.8, 1.8].
// Scenery only at z <= -3.5 or |x| >= 6.5 with z <= 1. Camera lives at z >= 2.5, which stays EMPTY.
// Each kit returns { group, light, focus:[x,y,z], indoor, seat?:[x,y,z], bed?:[x,y,z] } in set-local meters.

export function makeTools(THREE, RoundedBoxGeometry) {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const matCache = new Map();
  const mat = (hex, r = 0.8, m = 0, extra) => {
    if (extra) return new THREE.MeshStandardMaterial({ color: hex, roughness: r, metalness: m, ...extra });
    const k = `${hex}|${r}|${m}`;
    if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color: hex, roughness: r, metalness: m }));
    return matCache.get(k);
  };
  const glow = (hex, i = 1.2) => new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: i, roughness: 0.5 });
  const sh = (o) => { o.castShadow = true; o.receiveShadow = true; return o; };
  const box = (w, h, d, m, r = 0.05) => sh(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.max(0.001, Math.min(r, w / 2.1, h / 2.1, d / 2.1))), m));
  const cube = (w, h, d, m) => sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m));
  const cyl = (rt, rb, h, m, s = 16) => sh(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), m));
  const sph = (r, m, s = 16) => sh(new THREE.Mesh(new THREE.SphereGeometry(r, s, Math.max(8, s * 0.75)), m));
  const at = (o, x, y, z, parent) => { o.position.set(x, y, z); if (parent) parent.add(o); return o; };
  const canvasTex = (w, h, draw, rep) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    return t;
  };
  const studs = (base, hi, rep) => canvasTex(128, 128, (g, w) => {
    g.fillStyle = base; g.fillRect(0, 0, w, w);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const cx = x * 32 + 16, cy = y * 32 + 16;
      g.fillStyle = 'rgba(0,0,0,0.10)'; g.beginPath(); g.arc(cx + 1.5, cy + 2, 9, 0, 7); g.fill();
      g.fillStyle = hi; g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.fill();
    }
  }, rep);
  const fitText = (g, text, maxW, size, weight = 700) => {
    let s = size; g.font = `${weight} ${s}px Fredoka, sans-serif`;
    while (g.measureText(text).width > maxW && s > 10) { s -= 4; g.font = `${weight} ${s}px Fredoka, sans-serif`; }
  };
  const sign = (text, w, h, bg = '#111827', fg = '#facc15', border = '#facc15', em = 0.35) => {
    const tex = canvasTex(1024, Math.max(64, Math.round(1024 * h / w)), (g, cw, ch) => {
      g.fillStyle = bg; g.fillRect(0, 0, cw, ch);
      g.strokeStyle = border; g.lineWidth = Math.min(26, ch * 0.08); g.strokeRect(13, 13, cw - 26, ch - 26);
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      const lines = String(text).toUpperCase().split('\n');
      const size = Math.min(ch * 0.62 / lines.length, 220);
      lines.forEach((ln, i) => { fitText(g, ln, cw - 90, size); g.fillText(ln, cw / 2, ch / 2 + (i - (lines.length - 1) / 2) * size * 1.05 + 6); });
    });
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: em, side: THREE.DoubleSide }));
  };
  const windowsTex = (base, lit, cols = 4, rows = 8, litP = 0.6) => canvasTex(128, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const cw = w / cols, chh = h / rows;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      g.fillStyle = rnd() < litP ? lit : 'rgba(0,0,0,0.35)';
      g.fillRect(x * cw + cw * 0.2, y * chh + chh * 0.2, cw * 0.6, chh * 0.55);
    }
  });
  const ground = (g, hex, hi, size = 140, y = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: studs(hex, hi, [size / 1.4, size / 1.4]), roughness: 0.95 }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; g.add(m); return m;
  };
  const leafMats = ['#2eb85c', '#22a04f', '#3fc46a'].map((c) => mat(c, 0.85));
  const tree = (g, x, z, s = 1, leaves) => {
    const t = new THREE.Group();
    at(cyl(0.16 * s, 0.22 * s, 1.4 * s, mat('#8b5a2b')), 0, 0.7 * s, 0, t);
    for (const [cx, cy, cz, cr] of [[0, 1.75, 0, 0.85], [-0.45, 1.45, 0.15, 0.6], [0.47, 1.48, -0.1, 0.58], [0, 2.2, 0, 0.56]])
      at(sph(cr * s, leaves || leafMats[Math.floor(rnd() * 3)], 12), cx * s, cy * s, cz * s, t);
    return at(t, x, 0, z, g);
  };
  const pine = (g, x, z, s = 1, color = '#166534', snow = false) => {
    const t = new THREE.Group();
    at(cyl(0.12 * s, 0.16 * s, 0.8 * s, mat('#7c4a21')), 0, 0.4 * s, 0, t);
    for (let i = 0; i < 3; i++) {
      at(sh(new THREE.Mesh(new THREE.ConeGeometry((1.1 - i * 0.28) * s, 1.3 * s, 10), mat(color, 0.9))), 0, (1.1 + i * 0.75) * s, 0, t);
      if (snow) at(sh(new THREE.Mesh(new THREE.ConeGeometry((0.55 - i * 0.14) * s, 0.5 * s, 10), mat('#f8fafc'))), 0, (1.55 + i * 0.75) * s, 0, t);
    }
    return at(t, x, 0, z, g);
  };
  const house = (g, x, z, opts = {}) => {
    const { w = 3.2, h = 2.6, d = 3, wall = ['#fca5a5', '#fde68a', '#a5f3fc', '#c4b5fd', '#bbf7d0', '#fdba74'][Math.floor(rnd() * 6)],
      roof = ['#dc2626', '#2563eb', '#7c3aed', '#ea580c', '#0f766e'][Math.floor(rnd() * 5)], n = null, ry = 0, old = false, night = false } = opts;
    const hg = new THREE.Group();
    at(box(w, h, d, mat(old ? '#9ca3af' : wall, 0.85), 0.08), 0, h / 2, 0, hg);
    const r = sh(new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 1.5, 4), mat(old ? '#57534e' : roof, 0.8)));
    r.rotation.y = Math.PI / 4; at(r, 0, h + 0.74, 0, hg);
    at(box(0.8, 1.4, 0.1, mat(old ? '#44403c' : '#7c2d12'), 0.03), 0, 0.7, d / 2 + 0.02, hg);
    const wm = night ? glow('#fde68a', 0.9) : mat('#bfdbfe', 0.3, 0.1);
    for (const sx of [-w * 0.3, w * 0.3]) at(box(0.7, 0.6, 0.08, wm, 0.03), sx, h * 0.62, d / 2 + 0.02, hg);
    if (n != null) { const s = sign(String(n), 0.9, 0.42, '#ffffff', '#111827', '#111827', 0.15); at(s, 0, 1.62, d / 2 + 0.06, hg); }
    if (old) for (let i = 0; i < 6; i++) at(box(0.12, 0.8 + rnd() * 1.2, 0.12, mat('#3f6212', 0.95), 0.04), (rnd() - 0.5) * w, 0.6 + rnd(), d / 2 + 0.05, hg);
    hg.rotation.y = ry;
    return at(hg, x, 0, z, g);
  };
  const tower = (g, x, z, h, opts = {}) => {
    const { w = 4, y0 = 0, color = ['#93c5fd', '#a5b4fc', '#cbd5e1', '#99f6e4', '#fde68a'][Math.floor(rnd() * 5)], night = false, gold = false } = opts;
    const tex = windowsTex(gold ? '#ca8a04' : color, night ? '#fde68a' : '#e0f2fe', 4, 8, night ? 0.55 : 0.9);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(Math.max(1, w / 3), Math.max(1, h / 6));
    const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4, metalness: gold ? 0.6 : 0.15, emissive: night ? '#ffffff' : '#000000', emissiveMap: night ? tex : null, emissiveIntensity: night ? 0.35 : 0 });
    const t = at(cube(w, h, w, m), x, y0 + h / 2, z, g);
    at(cube(w * 0.6, 0.6, w * 0.6, mat('#475569')), x, y0 + h + 0.3, z, g);
    return t;
  };
  const lamp = (g, x, z, night) => {
    const l = new THREE.Group();
    at(cyl(0.06, 0.08, 3.2, mat('#334155', 0.5, 0.4), 8), 0, 1.6, 0, l);
    at(sph(0.22, night ? glow('#fde68a', 2.2) : mat('#fef9c3', 0.4), 10), 0, 3.3, 0, l);
    if (night) { const p = new THREE.PointLight('#fde68a', 6, 9, 1.6); at(p, 0, 3.1, 0.3, l); }
    return at(l, x, 0, z, g);
  };
  const car = (g, x, z, color = '#ef4444', ry = 0, rust = false) => {
    const c = new THREE.Group();
    at(box(2.2, 0.6, 1.1, mat(rust ? '#92400e' : color, rust ? 0.95 : 0.4, rust ? 0 : 0.2), 0.15), 0, 0.45, 0, c);
    at(box(1.2, 0.5, 1.0, mat(rust ? '#78350f' : color, 0.4), 0.12), -0.15, 0.95, 0, c);
    for (const [wx, wz] of [[-0.7, 0.55], [0.7, 0.55], [-0.7, -0.55], [0.7, -0.55]]) { const w = cyl(0.24, 0.24, 0.18, mat('#111827'), 12); w.rotation.x = Math.PI / 2; at(w, wx, 0.24, wz, c); }
    c.rotation.y = ry; return at(c, x, 0, z, g);
  };
  const road = (g, z, w = 140, night = false) => {
    at(box(w, 0.04, 3.2, mat(night ? '#1f2937' : '#374151', 0.9), 0.01), 0, 0.02, z, g);
    for (let x = -w / 2 + 2; x < w / 2; x += 4) at(box(1.6, 0.05, 0.16, mat('#facc15', 0.6), 0.01), x, 0.04, z, g);
  };
  const room = (g, wall, floorA, floorB, opts = {}) => {
    const { w = 13, d = 16, h = 4.4, back = -5 } = opts;
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: studs(floorA, floorB, [w / 1.2, d / 1.2]), roughness: 0.9 }));
    fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; at(fl, 0, 0.01, back + d / 2, g);
    const wm = mat(wall, 0.9);
    at(cube(w, h, 0.3, wm), 0, h / 2, back - 0.15, g);
    for (const sx of [-1, 1]) at(cube(0.3, h, d, wm), sx * (w / 2 + 0.15), h / 2, back + d / 2, g);
    at(cube(w + 0.6, 0.25, 0.32, mat('#ffffff', 0.7)), 0, 0.12, back + 0.02, g);
  };
  const crate = (g, x, z, s = 0.6, color = '#a16207') => at(box(s, s, s, mat(color, 0.9), 0.05), x, s / 2, z, g);
  return { rnd, mat, glow, box, cube, cyl, sph, at, sign, canvasTex, studs, windowsTex, ground, tree, pine, house, tower, lamp, car, road, room, crate, sh };
}

// light profiles
const DAY = { sky: '#7ec8ff', fog: ['#bfe6ff', 30, 110], hemi: ['#f4fbff', '#58b368', 1.15], sun: ['#fff6e5', 1.6] };
const DUSK = { sky: '#f59e7a', fog: ['#fbbf9a', 25, 95], hemi: ['#ffd7b5', '#5b4a6b', 0.9], sun: ['#ffb070', 1.4] };
const NIGHT = { sky: '#0b1640', fog: ['#0f1d4d', 18, 80], hemi: ['#9fb4ff', '#26306b', 1.05], sun: ['#b4c2ff', 1.15] };
const INDOOR = { sky: '#1f2937', fog: ['#1f2937', 40, 120], hemi: ['#ffffff', '#c9b79c', 1.0], sun: ['#fff6e5', 1.1] };
const DARK = { sky: '#05060f', fog: ['#05060f', 14, 60], hemi: ['#7d8ce6', '#161a3a', 0.85], sun: ['#a3b3ff', 0.95] };
const pick = (time) => (time === 'night' ? NIGHT : time === 'dusk' ? DUSK : DAY);

// ---------- kits ----------
export const KITS = {
  town(T, time) {
    const g = new T.THREE.Group(), night = time === 'night';
    T.ground(g, '#4caf50', '#5cc062'); T.road(g, -4.6, 140, night);
    for (let i = -6; i <= 6; i++) T.house(g, i * 4.6, -9.5 - (i % 2) * 0.8, { night, n: null });
    for (let i = -5; i <= 5; i++) T.tree(g, i * 4.6 + 2.3, -13.5, 1.2);
    for (const x of [-7, 7]) T.lamp(g, x, -3, night);
    T.car(g, -10, -4.6, '#3b82f6', 0); T.car(g, 12, -4.6, '#f97316', Math.PI);
    return { group: g, light: pick(time), focus: [0, 2, -9.5] };
  },
  suburb(T, time) {
    const g = new T.THREE.Group(), night = time === 'night';
    T.ground(g, '#65c466', '#74d175');
    for (let i = -5; i <= 5; i++) {
      T.house(g, i * 6, -9, { night, w: 3.6, h: 2.8 });
      for (let k = -1; k <= 1; k++) T.at(T.box(0.08, 0.7, 0.08, T.mat('#ffffff')), i * 6 + k * 1.2 + 1, 0.35, -5.2, g);
      T.at(T.box(2.8, 0.08, 0.06, T.mat('#ffffff')), i * 6 + 1, 0.55, -5.2, g);
      const mb = T.at(T.box(0.35, 0.3, 0.5, T.mat('#2563eb', 0.5)), i * 6 - 1.8, 1.0, -5.0, g);
      T.at(T.cyl(0.04, 0.04, 0.9, T.mat('#334155'), 6), i * 6 - 1.8, 0.45, -5.0, g); mb.castShadow = true;
    }
    for (let i = -4; i <= 4; i++) T.tree(g, i * 7 + 3, -14, 1.3);
    T.lamp(g, -6.8, -3.6, night); T.lamp(g, 6.8, -3.6, night);
    return { group: g, light: pick(time), focus: [0, 2, -9] };
  },
  city_towers(T, time) {
    const g = new T.THREE.Group(), night = time !== 'day';
    T.ground(g, '#64748b', '#748298'); T.road(g, -4.6, 160, night);
    for (let i = -7; i <= 7; i++) T.tower(g, i * 6, -13 - (i % 3) * 3, 14 + T.rnd() * 40 + (Math.abs(i) < 2 ? 30 : 0), { night, w: 4.4 });
    for (let i = -4; i <= 4; i++) T.tower(g, i * 9 + 4, -32, 60 + T.rnd() * 60, { night, w: 5 });
    for (const x of [-7, 7]) T.lamp(g, x, -3, night);
    T.car(g, -8, -4.6, '#facc15', 0); T.car(g, 9, -4.6, '#ef4444', Math.PI);
    return { group: g, light: pick(time), focus: [0, 16, -15] };
  },
  sky_city(T, time) {
    const g = new T.THREE.Group(), night = time === 'night';
    const cloud = T.mat('#ffffff', 0.95);
    T.ground(g, '#f8fafc', '#ffffff');
    for (let i = 0; i < 40; i++) T.at(T.sph(2 + T.rnd() * 3, cloud, 12), (T.rnd() - 0.5) * 120, -0.8 + T.rnd() * 0.8, -6 - T.rnd() * 60, g);
    for (let i = -5; i <= 5; i++) {
      const y = 6 + T.rnd() * 22, x = i * 8, z = -18 - T.rnd() * 20;
      T.at(T.cyl(3, 2.2, 1.2, T.mat('#e2e8f0', 0.6), 18), x, y, z, g);
      T.house(g, x, z, { night, w: 3.4 }).position.y = y + 0.6;
      T.at(T.cyl(0.25, 0.25, y, T.mat('#cbd5e1', 0.4, 0.3), 8), x, y / 2, z, g);
    }
    T.tower(g, 0, -40, 90, { night, w: 6, gold: true });
    return { group: g, light: night ? NIGHT : { ...DAY, sky: '#8fd3ff', fog: ['#e0f2fe', 30, 130] }, focus: [0, 18, -24] };
  },
  underground_floors(T) {
    const g = new T.THREE.Group();
    T.ground(g, '#57534e', '#655f59');
    const shaft = new T.THREE.Mesh(new T.THREE.CylinderGeometry(16, 16, 90, 32, 1, true), new T.THREE.MeshStandardMaterial({ map: T.windowsTex('#78716c', '#fcd34d', 12, 16, 0.5), roughness: 0.9, side: T.THREE.BackSide, emissive: '#ffffff', emissiveIntensity: 0.15 }));
    shaft.material.map.wrapS = shaft.material.map.wrapT = T.THREE.RepeatWrapping; shaft.material.map.repeat.set(6, 10); shaft.material.emissiveMap = shaft.material.map;
    T.at(shaft, 0, 44, -10, g);
    for (let k = 1; k < 18; k++) { const ring = new T.THREE.Mesh(new T.THREE.TorusGeometry(15.2, 0.35, 6, 40), T.mat('#a8a29e')); ring.rotation.x = Math.PI / 2; T.at(ring, 0, k * 5, -10, g); }
    for (let k = 0; k < 16; k++) { const s = T.box(3, 0.3, 1.4, T.mat('#d6d3d1'), 0.04); s.rotation.z = 0.5; T.at(s, -3 + (k % 2) * 6, 2 + k * 5, -16, g); }
    T.at(T.sign('FLOOR 60', 2.4, 0.7, '#1c1917', '#fcd34d', '#fcd34d'), 0, 3.4, -5.4, g);
    for (const x of [-4, 4]) { const p = new T.THREE.PointLight('#fcd34d', 8, 12, 1.5); T.at(p, x, 3.5, -2, g); }
    return { group: g, light: { ...INDOOR, sky: '#1c1917', hemi: ['#fff1d6', '#3f3a35', 0.8] }, focus: [0, 12, -10], indoor: true };
  },
  staircase(T) {
    const g = new T.THREE.Group();
    T.room(g, '#78716c', '#57534e', '#655f59', { h: 30 });
    for (let k = 0; k < 40; k++) T.at(T.box(2.4, 0.25, 0.8, T.mat('#d6d3d1'), 0.03), Math.sin(k * 0.4) * 3, 0.15 + k * 0.6, -4 + Math.cos(k * 0.4) * 0.3 - 0.0, g);
    for (let k = 0; k < 6; k++) { const p = new T.THREE.PointLight('#fde68a', 6, 10, 1.6); T.at(p, 0, 2 + k * 4, -3, g); T.at(T.sph(0.15, T.glow('#fde68a')), 0, 2 + k * 4, -4.6, g); }
    return { group: g, light: { ...INDOOR, sky: '#1c1917', hemi: ['#fff1d6', '#3f3a35', 0.7] }, focus: [0, 8, -4], indoor: true };
  },
  window_view(T, time) {
    const g = new T.THREE.Group();
    T.room(g, '#a8a29e', '#78716c', '#87807a');
    const view = T.canvasTex(512, 320, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9ca3af'); gr.addColorStop(1, '#4b5563'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#374151'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(i * 64, h, 70, 40 + (i % 3) * 20, 0, Math.PI, 0); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(w * 0.62, h * 0.3, 60, 22, 0, 0, 7); c.fill();
    });
    T.at(new T.THREE.Mesh(new T.THREE.PlaneGeometry(7, 3.2), new T.THREE.MeshStandardMaterial({ map: view, emissive: '#ffffff', emissiveMap: view, emissiveIntensity: 0.7 })), 0, 2.3, -4.98, g);
    T.at(T.cube(7.4, 0.2, 0.3, T.mat('#e7e5e4')), 0, 0.65, -4.85, g); T.at(T.cube(0.15, 3.2, 0.2, T.mat('#e7e5e4')), 0, 2.3, -4.9, g);
    return { group: g, light: INDOOR, focus: [0, 2.3, -5], indoor: true };
  },
  forest_night(T) {
    const g = new T.THREE.Group();
    T.ground(g, '#1e3a5f', '#25476f');
    const dark = [T.mat('#1e3a8a', 0.9), T.mat('#172554', 0.9), T.mat('#1d4e89', 0.9)];
    for (let i = 0; i < 70; i++) { const x = (T.rnd() - 0.5) * 70, z = -5 - T.rnd() * 40; if (Math.abs(x) < 6.5 && z > -6) continue; T.tree(g, x, z, 1.4 + T.rnd() * 1.4, dark[i % 3]); }
    for (const x of [-9, -7.5, 8, 10]) T.tree(g, x, -1.5 - T.rnd() * 2, 1.6, dark[0]);
    return { group: g, light: DARK, focus: [0, 3, -14] };
  },
  glowing_forest(T) {
    const r = KITS.forest_night(T);
    const g = r.group;
    const cols = ['#22d3ee', '#a78bfa', '#f472b6', '#4ade80'];
    for (let i = 0; i < 40; i++) {
      const x = (T.rnd() - 0.5) * 40, z = -4 - T.rnd() * 18; const c = cols[i % 4]; const s = 0.3 + T.rnd() * 0.7;
      T.at(T.cyl(0.08 * s, 0.12 * s, 0.5 * s, T.mat('#e2e8f0'), 8), x, 0.25 * s, z, g);
      const cap = T.sph(0.35 * s, T.glow(c, 1.6), 12); cap.scale.y = 0.55; T.at(cap, x, 0.55 * s, z, g);
    }
    for (let i = 0; i < 4; i++) { const p = new T.THREE.PointLight(cols[i], 10, 14, 1.4); T.at(p, -9 + i * 6, 1.2, -6, g); }
    const pts = new T.THREE.BufferGeometry(); const arr = [];
    for (let i = 0; i < 260; i++) arr.push((T.rnd() - 0.5) * 30, 0.4 + T.rnd() * 4, -1 - T.rnd() * 18);
    pts.setAttribute('position', new T.THREE.Float32BufferAttribute(arr, 3));
    const ff = new T.THREE.Points(pts, new T.THREE.PointsMaterial({ color: '#fef08a', size: 0.12, transparent: true, opacity: 0.95 }));
    g.add(ff); r.tick = (t) => { ff.position.y = Math.sin(t * 0.8) * 0.15; ff.rotation.y = Math.sin(t * 0.1) * 0.05; };
    r.light = { ...DARK, hemi: ['#7dd3fc', '#232a5e', 0.95] };
    return r;
  },
  abandoned_town(T, time) {
    const g = new T.THREE.Group();
    T.ground(g, '#6b7f52', '#788d5e'); T.road(g, -4.6, 140, true);
    for (let i = -6; i <= 6; i++) T.house(g, i * 4.8, -9.5 - (i % 2), { old: true });
    for (let i = -5; i <= 5; i += 2) T.car(g, i * 4, -4.6, '#000', (T.rnd() - 0.5) * 0.6, true);
    for (let i = 0; i < 50; i++) { const x = (T.rnd() - 0.5) * 50, z = -3.6 - T.rnd() * 14; T.at(T.box(0.15, 0.4 + T.rnd() * 0.5, 0.15, T.mat('#4d7c0f', 0.95), 0.05), x, 0.3, z, g); }
    return { group: g, light: time === 'night' ? DARK : { ...DUSK, sky: '#a8a29e', fog: ['#a8a29e', 20, 80], sun: ['#e7e5e4', 1.0] }, focus: [0, 2, -9.5] };
  },
  lab(T) {
    const g = new T.THREE.Group();
    T.room(g, '#e2e8f0', '#cbd5e1', '#d5dde7');
    for (const x of [-4.5, -2.2, 2.2, 4.5]) {
      T.at(T.box(1.6, 2.4, 1.2, T.mat('#94a3b8', 0.4, 0.5)), x, 1.2, -4.2, g);
      T.at(T.box(1.0, 0.5, 0.05, T.glow(['#22d3ee', '#4ade80', '#f472b6', '#facc15'][(x + 5) % 4 | 0], 1.3)), x, 1.7, -3.57, g);
    }
    for (const x of [-6, 6]) { const tb = T.cyl(0.5, 0.5, 2.6, new T.THREE.MeshStandardMaterial({ color: '#67e8f9', emissive: '#22d3ee', emissiveIntensity: 0.8, transparent: true, opacity: 0.75 }), 18); T.at(tb, x * 0.9, 1.3, -2.5, g); }
    return { group: g, light: { ...INDOOR, hemi: ['#ffffff', '#cbd5e1', 1.2] }, focus: [0, 1.8, -4], indoor: true };
  },
  control_room(T) {
    const g = new T.THREE.Group();
    T.room(g, '#1e293b', '#0f172a', '#1e293b');
    for (let r = 0; r < 3; r++) for (let c = -3; c <= 3; c++) {
      const tx = T.canvasTex(128, 80, (x, w, h) => { x.fillStyle = '#0b1220'; x.fillRect(0, 0, w, h); x.strokeStyle = ['#22d3ee', '#4ade80', '#f87171'][(r + c + 9) % 3]; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 12; i++) x.lineTo(i * 11, h / 2 + Math.sin(i + c) * 20 + (r - 1) * 8); x.stroke(); });
      T.at(new T.THREE.Mesh(new T.THREE.PlaneGeometry(1.6, 1.0), new T.THREE.MeshStandardMaterial({ map: tx, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.9 })), c * 1.75, 1.2 + r * 1.1, -4.98, g);
    }
    T.at(T.box(9, 0.9, 1.0, T.mat('#334155', 0.5, 0.4)), 0, 0.45, -3.8, g);
    return { group: g, light: { ...INDOOR, sky: '#0f172a', hemi: ['#93c5fd', '#0f172a', 0.7] }, focus: [0, 2.3, -5], indoor: true };
  },
  hangar(T, time) {
    const g = new T.THREE.Group(), night = time !== 'day';
    T.ground(g, '#6b7280', '#7b8290');
    const arch = new T.THREE.Mesh(new T.THREE.CylinderGeometry(9, 9, 22, 28, 1, false, 0, Math.PI), T.mat('#64748b', 0.6, 0.4));
    arch.rotation.z = Math.PI / 2; arch.rotation.y = Math.PI / 2; arch.castShadow = true; T.at(arch, 0, 0, -20, g);
    T.at(T.cube(10, 7, 0.3, T.mat('#0b0f19')), 0, 3.5, -8.9, g);
    T.at(T.sign('HANGAR 7', 4, 0.9, '#111827', '#f8fafc', '#f8fafc', 0.4), 0, 7.6, -8.8, g);
    for (const x of [-8, 8]) { T.lamp(g, x, -4, night); }
    return { group: g, light: pick(time), focus: [0, 4, -9] };
  },
  mansion(T, time) {
    const g = new T.THREE.Group(), night = time === 'night';
    T.ground(g, '#4caf50', '#5cc062');
    const gold = T.mat('#eab308', 0.35, 0.6);
    T.at(T.box(18, 7, 5, gold, 0.1), 0, 3.5, -13, g);
    T.at(T.box(8, 3, 4.6, gold, 0.1), 0, 8.5, -13, g);
    const dome = T.sph(2.4, gold, 20); dome.scale.y = 0.8; T.at(dome, 0, 10.6, -13, g);
    for (let i = -4; i <= 4; i++) T.at(T.cyl(0.35, 0.4, 6, T.mat('#fef9c3', 0.4), 14), i * 2, 3, -10.2, g);
    T.at(T.cyl(2.2, 2.4, 0.6, T.mat('#e2e8f0'), 24), 0, 0.3, -6, g);
    T.at(T.cyl(1.9, 1.9, 0.62, new T.THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 0.3 }), 24), 0, 0.33, -6, g);
    for (const x of [-7, 7]) T.lamp(g, x, -3.8, night);
    return { group: g, light: pick(time), focus: [0, 5, -13] };
  },
  school_class(T) {
    const g = new T.THREE.Group();
    T.room(g, '#fef3c7', '#d6b98c', '#e0c79e');
    T.at(T.box(6, 2.2, 0.1, T.mat('#14532d', 0.9)), 0, 2.2, -4.9, g);
    T.at(T.sign('TODAY: DO NOT ASK WHY', 5, 0.5, '#14532d', '#f8fafc', '#14532d', 0.1), 0, 2.5, -4.83, g);
    for (const x of [-5.4, -4.2, 4.2, 5.4]) for (const z of [-3, -1, 1]) { T.at(T.box(0.9, 0.08, 0.6, T.mat('#f59e0b', 0.6)), x, 0.75, z, g); T.at(T.box(0.08, 0.75, 0.5, T.mat('#475569')), x, 0.37, z, g); }
    return { group: g, light: INDOOR, focus: [0, 2.2, -5], indoor: true };
  },
  school_hall(T) {
    const g = new T.THREE.Group();
    T.room(g, '#e0f2fe', '#cbd5e1', '#d6dee8', { w: 10, d: 30, back: -20 });
    for (const sx of [-1, 1]) for (let z = -19; z < 6; z += 0.8) T.at(T.box(0.5, 1.9, 0.75, T.mat(['#2563eb', '#dc2626', '#16a34a'][Math.abs(Math.round(z)) % 3], 0.5, 0.3), 0.03), sx * 4.7, 0.95, z, g);
    for (let z = -18; z < 4; z += 4) { const p = new T.THREE.PointLight('#ffffff', 5, 9, 1.6); T.at(p, 0, 3.8, z, g); }
    return { group: g, light: INDOOR, focus: [0, 1.5, -20], indoor: true };
  },
  bedroom(T) {
    const g = new T.THREE.Group();
    T.room(g, '#bfdbfe', '#a16207', '#b7791f');
    T.at(T.box(1.5, 0.45, 2.4, T.mat('#78350f'), 0.06), -3.6, 0.22, -3.2, g);
    T.at(T.box(1.4, 0.2, 2.3, T.mat('#f8fafc'), 0.06), -3.6, 0.55, -3.2, g);
    T.at(T.box(1.4, 0.14, 1.3, T.mat('#dc2626', 0.9), 0.05), -3.6, 0.72, -2.7, g);
    T.at(T.box(0.8, 0.16, 0.4, T.mat('#ffffff'), 0.08), -3.6, 0.72, -4.0, g);
    T.at(T.box(1.6, 0.08, 0.8, T.mat('#f59e0b')), 3.6, 0.8, -4.3, g); T.at(T.box(0.5, 0.35, 0.05, T.glow('#60a5fa', 0.8)), 3.6, 1.05, -4.6, g);
    T.at(T.sign('HUSSLY', 1.2, 0.5, '#dc2626', '#ffffff', '#ffffff', 0.2), 0, 2.8, -4.82, g);
    return { group: g, light: INDOOR, focus: [0, 1.5, -5], indoor: true, bed: [-3.6, 0.7, -3.9] };
  },
  living_room(T) {
    const g = new T.THREE.Group();
    T.room(g, '#e0e7ff', '#a16207', '#b7791f');
    const cm = T.mat('#7c3aed', 0.85);
    T.at(T.box(3, 0.45, 1, cm, 0.12), 0, 0.35, -4.2, g); T.at(T.box(3, 0.85, 0.3, cm, 0.12), 0, 0.8, -4.7, g);
    T.at(T.box(1.8, 1.0, 0.1, T.mat('#111827', 0.4)), 4.8, 1.4, -4.7, g); T.at(T.box(1.6, 0.85, 0.02, T.glow('#60a5fa', 0.8)), 4.8, 1.4, -4.63, g);
    const rug = new T.THREE.Mesh(new T.THREE.CircleGeometry(2.6, 32), T.mat('#f472b6', 0.95)); rug.rotation.x = -Math.PI / 2; T.at(rug, 0, 0.02, -0.5, g);
    return { group: g, light: INDOOR, focus: [0, 1.2, -4.5], indoor: true, seat: [0, 0.6, -4.1] };
  },
  kitchen(T) {
    const g = new T.THREE.Group();
    T.room(g, '#ecfccb', '#e5e7eb', '#f3f4f6');
    T.at(T.box(9, 0.95, 0.9, T.mat('#f8fafc', 0.5)), 0, 0.47, -4.4, g);
    T.at(T.box(9, 0.06, 0.95, T.mat('#94a3b8', 0.3, 0.4)), 0, 0.97, -4.4, g);
    T.at(T.box(1.1, 2.2, 0.9, T.mat('#e5e7eb', 0.3, 0.4)), 5.2, 1.1, -4.3, g);
    for (let i = -3; i <= 3; i++) T.at(T.box(1.1, 0.8, 0.5, T.mat('#84cc16', 0.6)), i * 1.25, 2.6, -4.7, g);
    return { group: g, light: INDOOR, focus: [0, 1.2, -4.5], indoor: true };
  },
  gym(T) {
    const g = new T.THREE.Group();
    T.room(g, '#475569', '#374151', '#4b5563');
    T.at(T.sign('IRON GYM', 3.2, 0.85, '#111827', '#facc15', '#facc15', 0.5), 0, 3.0, -4.82, g);
    for (const x of [-4.5, 4.5]) { T.at(T.box(2.2, 0.1, 0.5, T.mat('#b45309')), x, 0.5, -3.6, g); T.at(T.cyl(0.03, 0.03, 2.4, T.mat('#9ca3af', 0.3, 0.8), 8), x, 1.2, -4.2, g).rotation.z = Math.PI / 2; }
    T.at(T.box(2.4, 0.05, 1.1, T.mat('#ef4444', 0.8), 0.02), 0, 0.03, 0.4, g);
    return { group: g, light: INDOOR, focus: [0, 2.5, -5], indoor: true };
  },
  field(T, time) {
    const g = new T.THREE.Group();
    T.ground(g, '#45b955', '#50c560');
    for (const sx of [-1, 1]) T.at(T.box(0.12, 0.04, 20, T.mat('#ffffff')), sx * 10, 0.03, -6, g);
    T.at(T.box(20, 0.04, 0.12, T.mat('#ffffff')), 0, 0.03, -15, g);
    const goal = new T.THREE.Group(); for (const sx of [-1.6, 1.6]) T.at(T.cyl(0.06, 0.06, 1.8, T.mat('#ffffff'), 8), sx, 0.9, 0, goal);
    const bar = T.cyl(0.06, 0.06, 3.3, T.mat('#ffffff'), 8); bar.rotation.z = Math.PI / 2; T.at(bar, 0, 1.8, 0, goal); T.at(goal, 0, 0, -14, g);
    for (let i = -6; i <= 6; i++) T.tree(g, i * 5, -20, 1.3);
    return { group: g, light: pick(time), focus: [0, 1.2, -14] };
  },
  park(T, time) {
    const g = new T.THREE.Group(), night = time === 'night';
    T.ground(g, '#4caf50', '#5cc062');
    const pond = new T.THREE.Mesh(new T.THREE.CircleGeometry(4, 32), new T.THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.2, metalness: 0.1 })); pond.rotation.x = -Math.PI / 2; T.at(pond, 6, 0.03, -9, g);
    for (let i = 0; i < 16; i++) T.tree(g, -24 + i * 3.2, -13 - (i % 3) * 2, 1.2 + T.rnd() * 0.5);
    T.at(T.box(2, 0.1, 0.5, T.mat('#b45309')), -5, 0.5, -5, g);
    const slide = T.box(0.6, 0.08, 3, T.mat('#f43f5e', 0.5)); slide.rotation.x = 0.6; T.at(slide, -9, 1.1, -7, g);
    T.lamp(g, -7, -3.8, night); T.lamp(g, 7, -3.8, night);
    return { group: g, light: pick(time), focus: [0, 2, -10] };
  },
  beach(T, time) {
    const g = new T.THREE.Group(); let r;
    T.ground(g, '#fde68a', '#fcd77a');
    const waves = T.canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#0b8fd6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.strokeStyle = i % 3 ? 'rgba(255,255,255,0.10)' : 'rgba(186,230,253,0.35)'; c.lineWidth = 2 + (i % 4); const y = T.rnd() * h, x = T.rnd() * w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y - 5, x + 30, y); c.stroke(); } }, [60, 30]);
    const sea = new T.THREE.Mesh(new T.THREE.PlaneGeometry(900, 420), new T.THREE.MeshStandardMaterial({ map: waves, roughness: 0.25, metalness: 0.15 })); sea.rotation.x = -Math.PI / 2; T.at(sea, 0, 0.05, -218, g);
    const foam = T.box(900, 0.03, 0.9, T.mat('#f0f9ff', 0.6), 0.01); T.at(foam, 0, 0.06, -8.4, g);
    const wet = T.box(900, 0.02, 3.5, T.mat('#d9b866', 0.7), 0.01); T.at(wet, 0, 0.04, -6.5, g);
    for (const [x, z] of [[-8, -5], [8, -6], [-12, -9], [13, -4]]) {
      const tr = T.cyl(0.18, 0.25, 4.5, T.mat('#a16207'), 8); tr.rotation.z = 0.15; T.at(tr, x, 2.2, z, g);
      for (let k = 0; k < 6; k++) { const lf = T.box(2.2, 0.05, 0.5, T.mat('#16a34a', 0.8), 0.02); lf.rotation.set(0.3, k, -0.4); T.at(lf, x + 0.3, 4.4, z, g); }
    }
    const um = new T.THREE.Mesh(new T.THREE.ConeGeometry(1.6, 0.7, 12), T.mat('#ef4444', 0.6)); T.at(um, 5, 2.4, -3.8, g); T.at(T.cyl(0.04, 0.04, 2.4, T.mat('#f8fafc'), 6), 5, 1.2, -3.8, g);
    r = { group: g, light: pick(time), focus: [0, 1, -30] }; r.tick = (t) => { waves.offset.set(t * 0.01, t * 0.02); }; return r;
  },
  desert(T, time) {
    const g = new T.THREE.Group();
    T.ground(g, '#f2c47c', '#f6cd8c');
    for (let i = 0; i < 14; i++) { const d = T.sph(6 + T.rnd() * 6, T.mat('#e9b467', 0.95), 18); d.scale.y = 0.35; T.at(d, (T.rnd() - 0.5) * 120, 0, -16 - T.rnd() * 40, g); }
    for (const [x, z] of [[-7.5, -5], [9, -7], [-13, -10]]) { const c = new T.THREE.Group(); T.at(T.cyl(0.35, 0.38, 3, T.mat('#15803d'), 10), 0, 1.5, 0, c); const a = T.cyl(0.22, 0.22, 1.2, T.mat('#15803d'), 8); T.at(a, 0.6, 2, 0, c); T.at(c, x, 0, z, g); }
    return { group: g, light: { ...pick(time), sky: time === 'day' ? '#93c5fd' : pick(time).sky }, focus: [0, 3, -25] };
  },
  snow(T, time) {
    const g = new T.THREE.Group();
    T.ground(g, '#f1f5f9', '#ffffff');
    for (let i = 0; i < 40; i++) { const x = (T.rnd() - 0.5) * 70, z = -6 - T.rnd() * 30; if (Math.abs(x) < 7 && z > -7) continue; T.pine(g, x, z, 1.2 + T.rnd(), '#166534', true); }
    const sm = new T.THREE.Group(); T.at(T.sph(0.7, T.mat('#ffffff')), 0, 0.6, 0, sm); T.at(T.sph(0.5, T.mat('#ffffff')), 0, 1.5, 0, sm); T.at(T.sph(0.35, T.mat('#ffffff')), 0, 2.2, 0, sm);
    const nose = new T.THREE.Mesh(new T.THREE.ConeGeometry(0.07, 0.35, 8), T.mat('#f97316')); nose.rotation.x = Math.PI / 2; T.at(nose, 0, 2.2, 0.4, sm); T.at(sm, -7.5, 0, -4.5, g);
    return { group: g, light: time === 'night' ? NIGHT : { ...DAY, sky: '#cbd5e1', fog: ['#e2e8f0', 20, 90] }, focus: [0, 2, -15] };
  },
  space(T) {
    const g = new T.THREE.Group();
    const plat = T.cyl(7, 7.5, 0.6, T.mat('#475569', 0.4, 0.6), 32); T.at(plat, 0, -0.3, -1, g);
    T.at(new T.THREE.Mesh(new T.THREE.TorusGeometry(7.1, 0.12, 8, 48), T.glow('#38bdf8', 1.2)), 0, 0.02, -1, g).rotation.x = Math.PI / 2;
    const planet = T.sph(22, new T.THREE.MeshStandardMaterial({ color: '#3b82f6', roughness: 0.8, emissive: '#1e3a8a', emissiveIntensity: 0.25 }), 40); T.at(planet, 25, -12, -70, g);
    const ringP = new T.THREE.Mesh(new T.THREE.TorusGeometry(32, 1.4, 6, 64), T.mat('#fcd34d', 0.6)); ringP.rotation.x = 1.3; T.at(ringP, 25, -12, -70, g);
    return { group: g, light: { ...DARK, sky: '#02030a', fog: ['#02030a', 120, 400] }, focus: [25, -5, -70], stars: true };
  },
  moon(T) {
    const g = new T.THREE.Group();
    T.ground(g, '#9ca3af', '#a8afb9');
    for (let i = 0; i < 30; i++) { const c = new T.THREE.Mesh(new T.THREE.TorusGeometry(0.8 + T.rnd() * 2, 0.25, 6, 20), T.mat('#6b7280', 0.95)); c.rotation.x = Math.PI / 2; const x = (T.rnd() - 0.5) * 60, z = -4 - T.rnd() * 40; T.at(c, x, 0.05, z, g); }
    const earth = T.sph(6, new T.THREE.MeshStandardMaterial({ color: '#2563eb', emissive: '#1d4ed8', emissiveIntensity: 0.5 }), 32); T.at(earth, -14, 18, -60, g);
    return { group: g, light: { ...DARK, sky: '#02030a', hemi: ['#e5e7eb', '#111827', 0.6], sun: ['#ffffff', 1.4], fog: ['#02030a', 80, 300] }, focus: [-14, 18, -60], stars: true };
  },
  dump(T, time) {
    const g = new T.THREE.Group();
    T.ground(g, '#78716c', '#857e78');
    const cols = ['#57534e', '#a16207', '#4d7c0f', '#64748b', '#7c2d12'];
    for (let i = 0; i < 90; i++) { const x = (T.rnd() - 0.5) * 50, z = -5 - T.rnd() * 22; if (Math.abs(x) < 6 && z > -6) continue; const b = T.box(0.4 + T.rnd(), 0.3 + T.rnd() * 0.8, 0.4 + T.rnd(), T.mat(cols[i % 5], 0.95), 0.05); b.rotation.y = T.rnd() * 3; T.at(b, x, 0.3 + T.rnd() * 1.6, z, g); }
    const shack = new T.THREE.Group(); T.at(T.box(2.2, 1.8, 2, T.mat('#92400e', 0.95), 0.04), 0, 0.9, 0, shack); T.at(T.box(2.6, 0.12, 2.4, T.mat('#57534e', 0.6, 0.4), 0.02), 0, 1.86, 0, shack);
    T.at(shack, -5, 0, -5, g);
    T.car(g, 7.5, -5, '#000', 0.4, true);
    return { group: g, light: time === 'night' ? DARK : { ...DUSK, sky: '#d6d3d1', fog: ['#d6d3d1', 22, 80] }, focus: [0, 2, -12] };
  },
  rooftop(T, time) {
    const g = new T.THREE.Group(), night = time !== 'day';
    const roof = T.box(26, 0.4, 14, T.mat('#9ca3af', 0.9), 0.05); T.at(roof, 0, -0.2, -1, g);
    for (const z of [-7.8]) T.at(T.box(26, 0.9, 0.3, T.mat('#6b7280')), 0, 0.45, z, g);
    const tank = T.cyl(1.3, 1.3, 2.4, T.mat('#7c2d12', 0.8), 16); T.at(tank, 8, 1.6, -5.5, g);
    T.at(T.cyl(0.05, 0.05, 6, T.mat('#9ca3af', 0.3, 0.7), 6), -8, 3, -6, g);
    for (let i = -8; i <= 8; i++) T.tower(g, i * 6, -26 - T.rnd() * 20, 8 + T.rnd() * 30, { night, w: 5, y0: -20 });
    T.ground(g, '#475569', '#52607a', 300, -20);
    return { group: g, light: pick(time), focus: [0, 0, -30] };
  },
  tunnel(T) {
    const g = new T.THREE.Group();
    const tube = new T.THREE.Mesh(new T.THREE.CylinderGeometry(4.6, 4.6, 80, 28, 1, true), new T.THREE.MeshStandardMaterial({ map: T.studs('#57534e', '#625b55', [10, 40]), roughness: 0.95, side: T.THREE.BackSide }));
    tube.rotation.x = Math.PI / 2; T.at(tube, 0, 2.4, -30, g);
    T.at(T.box(9, 0.05, 70, T.mat('#44403c', 0.95), 0.01), 0, 0.01, -32, g);
    for (let z = -2; z > -64; z -= 6) { T.at(T.sph(0.15, T.glow('#fde68a', 2)), -3.8, 3, z, g); if (z > -40) { const p = new T.THREE.PointLight('#fde68a', 5, 8, 1.6); T.at(p, -3, 2.8, z, g); } }
    return { group: g, light: { ...DARK, sky: '#0c0a09', hemi: ['#fde68a', '#1c1917', 0.5] }, focus: [0, 1.6, -60], indoor: true };
  },
  door_room(T) {
    const g = new T.THREE.Group();
    T.room(g, '#3f3f46', '#27272a', '#323238');
    T.at(T.box(3.2, 4.2, 0.3, T.mat('#52525b', 0.4, 0.7), 0.06), 0, 2.1, -4.85, g);
    T.at(T.cyl(0.6, 0.6, 0.12, T.mat('#a1a1aa', 0.3, 0.8), 18), 0.9, 2.1, -4.65, g).rotation.x = Math.PI / 2;
    const sp = new T.THREE.SpotLight('#fef3c7', 60, 14, 0.5, 0.5, 1.2); T.at(sp, 0, 4.2, -1, g); sp.target.position.set(0, 2, -5); g.add(sp.target);
    return { group: g, light: { ...DARK, hemi: ['#a1a1aa', '#09090b', 0.35] }, focus: [0, 2.1, -4.9], indoor: true };
  },
  border(T, time) {
    const g = new T.THREE.Group();
    const L = new T.THREE.Mesh(new T.THREE.PlaneGeometry(70, 140), new T.THREE.MeshStandardMaterial({ map: T.studs('#4caf50', '#5cc062', [50, 100]), roughness: 0.95 }));
    L.rotation.x = -Math.PI / 2; L.receiveShadow = true; T.at(L, -35, 0, 0, g);
    const R = new T.THREE.Mesh(new T.THREE.PlaneGeometry(70, 140), new T.THREE.MeshStandardMaterial({ map: T.studs('#172554', '#1e3a8a', [50, 100]), roughness: 0.95 }));
    R.rotation.x = -Math.PI / 2; R.receiveShadow = true; T.at(R, 35, 0, 0, g);
    for (let z = -60; z < -2; z += 1.4) T.at(T.box(0.8, 0.5 + T.rnd() * 0.4, 0.8, T.mat('#78716c', 0.95), 0.2), 0, 0.3, z, g);
    for (let i = 0; i < 30; i++) T.tree(g, -8 - T.rnd() * 40, -6 - T.rnd() * 40, 1.2 + T.rnd());
    for (let i = 0; i < 30; i++) T.tree(g, 8 + T.rnd() * 40, -6 - T.rnd() * 40, 1.6 + T.rnd(), T.mat('#0b1640', 0.9));
    const dark = new T.THREE.Mesh(new T.THREE.PlaneGeometry(80, 60), new T.THREE.MeshBasicMaterial({ color: '#030712', transparent: true, opacity: 0.85, side: T.THREE.DoubleSide }));
    dark.rotation.y = 0; T.at(dark, 40.05, 30, -40, g);
    return { group: g, light: { ...DAY, sky: '#7ec8ff' }, focus: [0, 2, -20], split: true };
  },
};
