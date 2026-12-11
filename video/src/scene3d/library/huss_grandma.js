// "You laughed at my 80 year old grandma" — Roblox R6 huss short (vhoo createScene contract).
// Segment order = queue/test_huss_grandma.json:
// 0 hook, 1 bingo, 2 not mine, 3 HUSS2 curls, 4 gym bros laugh, 5 day 30 bench, 6 HUSS1 press,
// 7 arm wrestling final / opponent, 8 "I'll go easy", 9 HUSS2 wrestle+slam, 10 next town, 11 subscribe, 12 HUSS1 flex
export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration, timings }) {
  const D = duration;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 260);

  // ---------- timing ----------
  const SEG = timings?.segments?.length >= 13 ? timings.segments : Array.from({ length: 13 }, (_, i) => ({ t0: i * 2.4, t1: i * 2.4 + 2.4, hits: [[i * 2.4 + 0.1, i * 2.4 + 0.3], [i * 2.4 + 0.5, i * 2.4 + 0.7], [i * 2.4 + 0.9, i * 2.4 + 1.1], [i * 2.4 + 1.3, i * 2.4 + 1.5], [i * 2.4 + 1.6, i * 2.4 + 1.8], [i * 2.4 + 1.9, i * 2.4 + 2.1]] }));
  const S = (i) => SEG[i];
  const segAt = (t) => { for (let i = SEG.length - 1; i >= 0; i--) if (t >= SEG[i].t0) return i; return 0; };
  const W = timings?.words || [], WT = timings?.times || [];
  const wordT = (re, after, fb) => { for (let i = 0; i < W.length; i++) if (WT[i][0] >= after && re.test(W[i])) return WT[i][0]; return fb; };
  const T_WHY = wordT(/^Why/i, S(0).t0, S(0).t0 + 2.2);
  const T_OPP = wordT(/^Her/i, S(7).t0, S(7).t0 + 2.4);
  const T_BIG = wordT(/^The/i, T_OPP + 0.1, S(7).t0 + 3.4);
  const speaking = (t) => { for (const [a, b] of WT) if (t >= a && t <= b + 0.04) return true; return false; };
  const hits = (i) => S(i).hits || [];

  // ---------- math ----------
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const seg = (t, a, b) => clamp01((t - a) / Math.max(1e-4, b - a));
  const eio = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const eob = (u, s = 1.7) => 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
  // 0..1..0 pulse starting at each huss hit
  const pulse = (t, list, len = 0.26) => { for (const [a] of list) if (t >= a && t < a + len) return Math.sin(((t - a) / len) * Math.PI); return 0; };
  const hitIndex = (t, list) => { let k = -1; for (let i = 0; i < list.length; i++) if (t >= list[i][0]) k = i; return k; };
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---------- materials ----------
  const mat = (hex, r = 0.8, m = 0, extra = {}) => new THREE.MeshStandardMaterial({ color: hex, roughness: r, metalness: m, ...extra });
  const glow = (hex, i = 1.5) => new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: i, roughness: 0.5 });
  const box = (w, h, d, m, r = 0.06) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m); o.castShadow = o.receiveShadow = true; return o; };
  const add = (o, x, y, z) => { o.position.set(x, y, z); scene.add(o); return o; };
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
  const sign = (text, w, h, bg, fg, border = '#111827', em = 0.3) => {
    const tex = canvasTex(1024, Math.round(1024 * h / w), (g, cw, ch) => {
      g.fillStyle = bg; g.fillRect(0, 0, cw, ch);
      g.strokeStyle = border; g.lineWidth = 26; g.strokeRect(13, 13, cw - 26, ch - 26);
      g.fillStyle = fg; g.font = `700 ${Math.round(ch * 0.5)}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(text, cw / 2, ch / 2 + 6, cw - 80);
    });
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: em, side: THREE.DoubleSide }));
  };

  // ---------- lights / moods ----------
  const hemi = new THREE.HemisphereLight('#f4fbff', '#58b368', 1.2); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff6e5', 1.5);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 70 });
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
  scene.fog = new THREE.Fog('#b8e4ff', 25, 80);
  scene.background = new THREE.Color('#7ec8ff');
  const MOODS = {
    night: { bg: '#16204a', fog: '#1e2a5a', near: 14, far: 55, sky: '#8ea2ff', gnd: '#20402e', hi: 0.8, sun: '#b9c6ff', si: 0.8, dir: [-6, 14, 8] },
    day: { bg: '#7ec8ff', fog: '#bfe6ff', near: 25, far: 95, sky: '#f4fbff', gnd: '#58b368', hi: 1.2, sun: '#fff6e5', si: 1.6, dir: [8, 16, 10] },
    dusk: { bg: '#f08a5d', fog: '#f4a77a', near: 22, far: 80, sky: '#ffd2b0', gnd: '#4a3a5a', hi: 1.0, sun: '#ffb27a', si: 1.4, dir: [-12, 9, 10] },
    hall: { bg: '#1a1208', fog: '#2a1d10', near: 10, far: 30, sky: '#ffe2b8', gnd: '#5a3a20', hi: 1.0, sun: '#ffe2b8', si: 0.5, dir: [2, 10, 8] },
  };
  const moodOf = (i) => (i === 1 ? 'hall' : i === 2 || i === 3 ? 'night' : i === 4 || i === 5 || i === 6 ? 'day' : i === 10 ? 'day' : i === 0 && 0 ? 'day' : 'dusk');
  const BX = -34, GX = -16, YX = 0, KX = 20, NX = 80; // bingo, garage, gym, arena, next town
  const areaOf = (i, t) => (i === 0 ? (t < T_WHY ? V(YX, 0, -1) : V(KX, 0, -1)) : i === 1 ? V(BX, 0, -1) : i <= 3 ? V(GX, 0, -1) : i <= 6 ? V(YX, 0, -1) : i === 10 ? V(NX, 0, -1) : V(KX, 0, -1));

  // ---------- world ----------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(320, 200), new THREE.MeshStandardMaterial({ map: studs('#4caf50', '#5cc062', [235, 147]), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.position.x = 20; scene.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(320, 3.4), new THREE.MeshStandardMaterial({
    map: canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#3b4252'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbbf24'; for (let x = 20; x < w; x += 128) g.fillRect(x, h / 2 - 6, 64, 12); }, [80, 1]), roughness: 0.9,
  }));
  road.rotation.x = -Math.PI / 2; road.position.set(20, 0.012, 5.2); road.receiveShadow = true; scene.add(road);
  // sky stuff
  const starGeo = new THREE.BufferGeometry(); const sp = [];
  for (let i = 0; i < 900; i++) { const a = rnd() * Math.PI * 2, e = 0.12 + rnd() * 1.2, r = 180; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 1.1, fog: false, sizeAttenuation: false })); scene.add(stars);
  const moon = add(new THREE.Mesh(new THREE.SphereGeometry(5, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff7d6', fog: false })), -50, 55, -130);
  const clouds = []; const cloudMat = mat('#ffffff', 0.95);
  for (let i = 0; i < 26; i++) {
    const g = new THREE.Group();
    for (const [x, y, z, r] of [[0, 0, 0, 1.3], [-1.1, -0.25, 0.2, 0.95], [1.2, -0.2, -0.1, 1.0], [0.4, 0.5, 0, 0.8]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), cloudMat); s.position.set(x, y, z); g.add(s); }
    add(g, -60 + i * 7, 11 + (i % 3) * 2.4, -24 - (i % 2) * 8); g.userData.x = g.position.x; clouds.push(g);
  }
  const leafMats = ['#2eb85c', '#22a04f', '#3fc46a'].map((c) => mat(c, 0.85));
  const tree = (x, z, s = 1) => {
    const g = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.22 * s, 1.4 * s, 10), mat('#8b5a2b')); tr.position.y = 0.7 * s; tr.castShadow = true; g.add(tr);
    for (const [cx, cy, cz, cr] of [[0, 1.75, 0, 0.85], [-0.45, 1.45, 0.15, 0.6], [0.47, 1.48, -0.1, 0.58], [0, 2.2, 0, 0.56]]) { const p = new THREE.Mesh(new THREE.SphereGeometry(cr * s, 14, 12), leafMats[Math.floor(rnd() * 3)]); p.position.set(cx * s, cy * s, cz * s); p.castShadow = true; g.add(p); }
    return add(g, x, 0, z);
  };
  for (const [x, z, s] of [[-7, -7, 1.2], [7, -7.5, 1.3], [-22, -8, 1.2], [-10, -10, 1.4], [12, -10, 1.2], [30, -9, 1.3], [27, -4, 1.1], [72, -7, 1.3], [88, -7.5, 1.2], [93, -3, 1.1], [66, -3.5, 1.0]]) tree(x, z, s);
  for (const [x, z, r] of [[-40, -55, 18], [0, -60, 22], [40, -55, 18], [85, -58, 20]]) { const h = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 14), mat('#3fa34d', 0.95)); h.position.set(x, -r * 0.45, z); h.scale.set(1.6, 0.8, 1); scene.add(h); }

  // gym props
  const iron = mat('#1f2937', 0.45, 0.6), chrome = mat('#cbd5e1', 0.25, 0.9);
  function dumbbell(scale = 1) {
    const g = new THREE.Group();
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * scale, 0.03 * scale, 0.34 * scale, 10), chrome); bar.rotation.z = Math.PI / 2; g.add(bar);
    for (const sx of [-1, 1]) { const p = box(0.08 * scale, 0.2 * scale, 0.2 * scale, iron, 0.03); p.position.x = sx * 0.17 * scale; g.add(p); }
    return g;
  }
  function benchPress() { // bench with a loaded barbell racked on it
    const g = new THREE.Group();
    const pad = box(1.2, 0.14, 0.34, mat('#dc2626', 0.6), 0.05); pad.position.y = 0.45; g.add(pad);
    for (const sx of [-0.45, 0.45]) { const l = box(0.08, 0.42, 0.3, iron, 0.02); l.position.set(sx, 0.2, 0); g.add(l); }
    for (const sz of [-0.32, 0.32]) { const u = box(0.06, 0.6, 0.06, iron, 0.02); u.position.set(-0.5, 0.72, sz); g.add(u); }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.7, 10), chrome); bar.rotation.x = Math.PI / 2; bar.position.set(-0.5, 1.02, 0); g.add(bar);
    for (const sz of [-0.68, 0.68]) for (const k of [0, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.26 - k * 0.05, 0.26 - k * 0.05, 0.07, 24), mat(k ? '#2563eb' : '#111827', 0.5)); p.rotation.x = Math.PI / 2; p.position.set(-0.5, 1.02, sz + Math.sign(sz) * k * 0.08); p.castShadow = true; g.add(p); }
    return g;
  }

  // ---------- 1. bingo hall ----------
  const hall = add(new THREE.Mesh(new THREE.BoxGeometry(14, 5.5, 14), new THREE.MeshStandardMaterial({ color: '#7c4a2a', roughness: 0.9, side: THREE.BackSide })), BX, 2.75, -2);
  const hallFloor = add(box(13.8, 0.06, 13.8, new THREE.MeshStandardMaterial({ map: studs('#a16207', '#b7791f', [10, 10]), roughness: 0.9 }), 0.02), BX, 0.03, -2);
  const bingoSign = add(sign('BINGO NIGHT', 4.2, 1.0, '#facc15', '#b91c1c', '#7f1d1d', 0.5), BX, 4.1, -8.85);
  const cage = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), new THREE.MeshStandardMaterial({ color: '#fbbf24', wireframe: true })), BX, 1.55, -5.2);
  add(box(1.4, 1.0, 0.8, mat('#92400e', 0.7), 0.05), BX, 0.5, -5.2);
  const hallLight = new THREE.PointLight('#ffd9a0', 0, 16, 1.1); add(hallLight, BX, 4.5, -1);
  for (const [tx, tz] of [[-0.9, -2.2], [0.9, -2.2], [-0.9, 0.0], [0.9, 0.0]]) {
    add(box(2.4, 0.08, 1.1, mat('#e5e7eb', 0.7), 0.03), BX + tx, 0.82, tz);
    for (const sx of [-1, 1]) add(box(0.08, 0.8, 0.9, mat('#6b7280', 0.6), 0.02), BX + tx + sx * 1.05, 0.4, tz);
    for (let c = 0; c < 2; c++) { const card = add(sign('B I N G O', 0.42, 0.42, '#ffffff', '#2563eb', '#2563eb', 0.2), BX + tx - 0.5 + c, 0.875, tz + 0.15); card.rotation.x = -Math.PI / 2; }
  }

  // ---------- 2-3. grandma garage gym (night) ----------
  const garage = new THREE.Group(); garage.position.set(GX, 0, -2.4); scene.add(garage);
  const gwM = mat('#94a3b8', 0.85);
  for (const [w, h, d, x, y, z] of [[6, 3.2, 0.2, 0, 1.6, -2.4], [0.2, 3.2, 5, -3, 1.6, 0], [0.2, 3.2, 5, 3, 1.6, 0], [6.4, 0.25, 5.2, 0, 3.25, 0]]) { const b = box(w, h, d, gwM, 0.05); b.position.set(x, y, z); garage.add(b); }
  const gFloor = box(5.8, 0.05, 4.8, mat('#475569', 0.9), 0.02); gFloor.position.y = 0.025; garage.add(gFloor);
  const gSign = sign("GRANNY'S GYM", 2.6, 0.7, '#fef3c7', '#be185d', '#78350f', 0.2); gSign.position.set(0, 2.5, -2.28); garage.add(gSign);
  const rack = box(1.6, 0.1, 0.5, iron, 0.02); rack.position.set(-1.9, 0.7, -1.9); garage.add(rack);
  for (let i = 0; i < 4; i++) { const d = dumbbell(1); d.position.set(-2.4 + i * 0.32, 0.86, -1.9); d.rotation.y = Math.PI / 2; garage.add(d); }
  const gBench = benchPress(); gBench.position.set(1.6, 0, -1.4); gBench.rotation.y = 0.3; garage.add(gBench);
  const bulb = box(0.25, 0.25, 0.25, glow('#fff2c6', 2.5), 0.08); bulb.position.set(0, 2.95, 0.4); garage.add(bulb);
  const garageLight = new THREE.PointLight('#ffe7b0', 0, 12, 1.0); garageLight.position.set(GX + 0.4, 2.3, 0.6); scene.add(garageLight);
  const rainGeo = new THREE.BufferGeometry(); const rp = [];
  for (let i = 0; i < 600; i++) { const x = GX - 5 + rnd() * 10, y = rnd() * 7, z = 0.3 + rnd() * 5; rp.push(x, y, z, x - 0.03, y - 0.35, z); }
  rainGeo.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3));
  const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#c7d7ff', transparent: true, opacity: 0.5 })); scene.add(rain);

  // ---------- 4-6. outdoor gym (day) ----------
  add(box(11, 0.1, 8, new THREE.MeshStandardMaterial({ map: studs('#374151', '#4b5563', [8, 6]), roughness: 0.9 }), 0.03), YX, 0.05, -2);
  const gymSign = add(sign('IRON GYM', 3.2, 0.9, '#111827', '#facc15', '#facc15', 0.5), YX, 3.6, -6.2);
  for (const sx of [-1.7, 1.7]) add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.6, 8), iron), YX + sx, 1.8, -6.25);
  for (const [x, z, r] of [[-3.8, -4.2, 0.4], [3.8, -4.4, -0.3]]) { const b = benchPress(); b.position.set(YX + x, 0.1, z); b.rotation.y = r; scene.add(b); }
  const dRack = add(box(2.2, 0.1, 0.5, iron, 0.02), YX - 4.2, 0.8, -1.2); dRack.rotation.y = Math.PI / 2;
  for (let i = 0; i < 5; i++) { const d = dumbbell(1.1); d.position.set(YX - 4.2, 0.95, -2.1 + i * 0.42); scene.add(d); }
  const liftBench = benchPress(); scene.add(liftBench); // the one grandma lifts
  const day30 = sign('DAY 30', 1.6, 0.6, '#facc15', '#111827', '#111827', 0.5); day30.visible = false; scene.add(day30);

  // ---------- 0,7-9,11-12. arena (dusk) ----------
  add(box(9, 0.35, 7, mat('#1e3a8a', 0.7), 0.05), KX, 0.175, -1.5);
  const ringM = mat('#f8fafc', 0.6);
  for (const [cx, cz] of [[-4.3, -4.8], [4.3, -4.8], [-4.3, 1.8], [4.3, 1.8]]) add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.4, 8), ringM), KX + cx, 1.05, cz);
  for (const [w, d, x, z] of [[8.6, 0.05, 0, -4.8], [0.05, 6.6, -4.3, -1.5], [0.05, 6.6, 4.3, -1.5]]) for (const y of [0.9, 1.3]) add(box(Math.max(w, 0.05), 0.05, Math.max(d, 0.05), mat('#ef4444', 0.5), 0.02), KX + x, y, z);
  const SY = 0.35; // stage top
  const table = new THREE.Group(); table.position.set(KX, SY, -1.4); scene.add(table);
  const top = box(1.3, 0.12, 0.8, mat('#78350f', 0.6), 0.04); top.position.y = 0.9; table.add(top);
  const leg = box(0.3, 0.9, 0.3, mat('#451a03', 0.7), 0.04); leg.position.y = 0.45; table.add(leg);
  for (const sx of [-0.5, 0.5]) { const pad = box(0.24, 0.04, 0.24, mat('#dc2626', 0.6), 0.02); pad.position.set(sx * 0.6, 0.97, 0); table.add(pad); }
  const banner = add(sign('ARM WRESTLING FINAL', 6.4, 1.1, '#facc15', '#b91c1c', '#111827', 0.5), KX, 4.3, -6.4);
  for (const sx of [-3.3, 3.3]) add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 4.6, 8), iron), KX + sx, 2.3, -6.45);
  const spots = [-1, 1].map((sx) => { const l = new THREE.SpotLight('#fff1d6', 0, 20, 0.5, 0.5, 1); l.position.set(KX + sx * 4, 7, 3); l.target.position.set(KX, 1, -1.4); scene.add(l, l.target); return l; });
  const confetti = [];
  const cCols = ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#ec4899', '#a855f7'];
  for (let i = 0; i < 150; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.11), new THREE.MeshBasicMaterial({ color: cCols[i % 6], side: THREE.DoubleSide })); c.userData = { x: KX - 3 + rnd() * 6, z: -3.5 + rnd() * 4.5, y0: 4 + rnd() * 3, sp: 0.8 + rnd() * 0.8, ph: rnd() * 6.28 }; c.visible = false; scene.add(c); confetti.push(c); }

  // ---------- 10. next town ----------
  const ntSign = add(sign('WELCOME TO NEXT TOWN', 4.6, 0.9, '#15803d', '#ffffff', '#ffffff', 0.3), NX - 2.6, 2.4, -2.6);
  for (const sx of [-2.1, 2.1]) add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.9, 8), mat('#78350f')), NX - 2.6 + sx, 1.45, -2.65);
  for (const [x, z, c, r] of [[NX + 3, -6.5, '#fde68a', '#b45309'], [NX - 6, -6.8, '#bfdbfe', '#1e40af'], [NX + 9, -7, '#fecaca', '#991b1b']]) {
    const b = add(box(4, 3, 3.4, mat(c, 0.82), 0.14), x, 1.5, z);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3, 1.6, 4), mat(r)); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.85); add(roof, x, 3.8, z);
    void b;
  }
  const crater = add(new THREE.Mesh(new THREE.CircleGeometry(1.1, 24), mat('#3f2d1d', 1)), NX, 0.02, 0); crater.rotation.x = -Math.PI / 2;
  const dust = []; for (let i = 0; i < 14; i++) { const s = add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), mat('#e7dcc8', 0.95)), 0, -5, 0); dust.push(s); }

  // ---------- cast ----------
  const A = (spec, name) => { const a = avatarKit.createAvatar(spec, { name }); scene.add(a.root); return a; };
  const widen = (a, k) => { a.rig.scale.x *= k; a.rig.scale.z *= 1 + (k - 1) * 0.5; return a; };
  const granny = A({ skin: '#f2c9a0', shirt: '#a855f7', accent: '#f0abfc', pants: '#7e22ce', shoe: '#f8fafc', shirtStyle: 'zip_hoodie', longSleeve: true, drawstrings: '#ffffff', hair: 'buns', hairColor: '#e5e7eb', glasses: '#334155', hat: 'headband', hatColor: '#ec4899', height: 0.9 }, 'granny');
  const dbL = dumbbell(3.2), dbR = dumbbell(3.2); // in stud units on hand mounts
  dbL.position.y = -0.25; dbR.position.y = -0.25; granny.hands.left.add(dbL); granny.hands.right.add(dbR);
  const bros = [
    widen(A({ skin: '#e5b887', shirt: '#ef4444', pants: '#1f2937', shoe: '#f8fafc', shirtStyle: 'tee', hair: 'spiky', hairColor: '#1f2937', height: 1.06 }, 'bro1'), 1.25),
    widen(A({ skin: '#8d5534', shirt: '#22c55e', pants: '#334155', shoe: '#f8fafc', shirtStyle: 'tee', hat: 'cap', hatColor: '#111827', height: 1.08 }, 'bro2'), 1.28),
    widen(A({ skin: '#f6d2aa', shirt: '#3b82f6', pants: '#1e293b', shoe: '#f8fafc', shirtStyle: 'tee', hair: 'short', hairColor: '#f3d18c', sunglasses: true, height: 1.05 }, 'bro3'), 1.22),
  ];
  const boss = widen(A({ skin: '#c68642', shirt: '#111827', accent: '#facc15', pants: '#7f1d1d', shoe: '#f8fafc', shirtStyle: 'tee', hair: 'short', hairColor: '#111827', sunglasses: true, height: 1.1 }, 'boss'), 1.32);
  const ladies = [
    { shirt: '#f9a8d4', hair: 'bob', hairColor: '#d1d5db', glasses: '#64748b' }, { shirt: '#93c5fd', hair: 'buns', hairColor: '#e5e7eb' },
    { shirt: '#fde68a', hair: 'bob', hairColor: '#9ca3af', glasses: '#475569' }, { shirt: '#86efac', hair: 'long', hairColor: '#e5e7eb' },
    { shirt: '#fca5a5', hair: 'buns', hairColor: '#cbd5e1', glasses: '#334155' }, { shirt: '#c4b5fd', hair: 'bob', hairColor: '#f3f4f6' },
  ].map((s, i) => A({ skin: i % 3 === 1 ? '#8d5534' : '#f2c9a0', pants: '#475569', shoe: '#e5e7eb', shirtStyle: 'sweater', longSleeve: true, height: 0.88, ...s }, 'lady' + i));
  const looks = [
    { shirt: '#ef4444', shirtStyle: 'hoodie', longSleeve: true, hair: 'spiky', hairColor: '#1f2937' }, { shirt: '#f472b6', shirtStyle: 'sweater', longSleeve: true, hair: 'pigtails', hairColor: '#7c2d12' },
    { shirt: '#22c55e', shirtStyle: 'zip_hoodie', longSleeve: true, hair: 'afro', hairColor: '#1c1917', skin: '#8d5534' }, { shirt: '#facc15', shirtStyle: 'stripes', accent: '#f97316', hair: 'bob', hairColor: '#111827', skin: '#e5b887' },
    { shirt: '#3b82f6', shirtStyle: 'hoodie', longSleeve: true, hat: 'cap', hatColor: '#dc2626' }, { shirt: '#a855f7', shirtStyle: 'tee', hair: 'ponytail', hairColor: '#e9c46a' },
    { shirt: '#14b8a6', shirtStyle: 'plaid', longSleeve: true, hair: 'short', hairColor: '#3f2a1d', skin: '#c68642' }, { shirt: '#f97316', shirtStyle: 'tee', hair: 'long', hairColor: '#5b3a29' },
    { shirt: '#64748b', shirtStyle: 'hoodie', longSleeve: true, hat: 'beanie', hatColor: '#22c55e', skin: '#8d5534' }, { shirt: '#e11d48', shirtStyle: 'sweater', longSleeve: true, hair: 'buns', hairColor: '#1c1917' },
  ];
  const crowd = [];
  for (let i = 0; i < 10; i++) {
    const a = A({ skin: '#f6d2aa', pants: '#334155', shoe: '#f8fafc', ...looks[i] }, 'cr' + i);
    const side = i < 5 ? -1 : 1, k = i % 5;
    crowd.push({ a, x: KX + side * (5.0 + (k % 2) * 0.9), z: -4.2 + k * 1.15, yaw: side < 0 ? Math.PI / 2 - 0.3 : -Math.PI / 2 + 0.3, s: i * 1.3 });
  }
  const locals = [0, 1].map((i) => A({ skin: '#f6d2aa', pants: '#334155', shoe: '#f8fafc', ...looks[i + 4] }, 'loc' + i));

  // ---------- acting ----------
  const laugh = (av, t, s) => {
    av.joints.torso.rotation.x = 0.16 + Math.abs(Math.sin(t * 9 + s)) * 0.14; av.joints.head.rotation.x = -0.12;
    av.joints.rightArm.rotation.set(-1.55, 0, -0.08); av.joints.leftArm.rotation.set(-0.5, 0, 0.6 + Math.sin(t * 9 + s) * 0.1);
    av.setFace(s % 2 ? 'joy' : 'grin');
  };
  const shocked = (av, t, s) => { av.joints.leftArm.rotation.set(-2.6, 0, -0.42); av.joints.rightArm.rotation.set(-2.6, 0, 0.42); av.joints.head.rotation.z = Math.sin(t * 3 + s) * 0.05; av.setFace(s % 3 ? 'shock' : 'panic'); };
  const cheer = (av, t, s) => { const b = Math.sin(t * 10 + s); av.joints.leftArm.rotation.set(-2.9 + b * 0.25, 0, 0.3); av.joints.rightArm.rotation.set(-2.9 - b * 0.25, 0, -0.3); av.joints.hips.position.y = 2.0 - Math.abs(b) * 0.1; av.setFace(s % 2 ? 'joy' : 'happy'); };
  const sit = (av) => { av.joints.hips.position.y = 1.15; av.joints.leftLeg.rotation.x = -1.5; av.joints.rightLeg.rotation.x = -1.5; };
  const flexBro = (av, t, s) => { const b = Math.sin(t * 6 + s); av.joints.leftArm.rotation.set(-0.2, 0, 1.45 + b * 0.12); av.joints.rightArm.rotation.set(-0.2, 0, -1.45 - b * 0.12); av.joints.torso.rotation.x = -0.08; };
  const _v = new THREE.Vector3(), _w = new THREE.Vector3();
  const handPos = (av, side, out) => { av.root.updateMatrixWorld(true); return av.hands[side].getWorldPosition(out); };

  // ---------- camera shots ----------
  const SHOTS = [];
  const shot = (t0, t1, pos, look, fov = 44) => SHOTS.push({ t0, t1, pos, look, fov });
  const L = (a, b) => (u, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)];
  const GZ = -1.3; // garage stand z
  // hook: bros laughing (gym) -> scared boss at the table (arena)
  shot(0, T_WHY, L([YX + 0.2, 1.75, 3.6], [YX + 0.1, 1.7, 3.0]), [YX + 0.3, 1.55, -1.6], 42);
  shot(T_WHY, S(1).t0, L([KX - 1.0, 2.05, 3.6], [KX - 0.85, 2.0, 3.1]), [KX + 0.7, 1.75, -1.4], 40);
  shot(S(1).t0, S(2).t0, L([BX + 1.2, 3.2, 6.2], [BX + 0.8, 2.7, 5.2]), [BX, 0.9, -1.0], 48);           // bingo
  shot(S(2).t0, S(3).t0, L([GX + 0.15, 1.35, GZ + 3.1], [GX + 0.1, 1.33, GZ + 2.7]), [GX, 1.15, GZ], 40); // not mine CU
  shot(S(3).t0, S(4).t0, [GX + 0.5, 1.0, GZ + 3.9], [GX, 0.85, GZ], 44);                                // HUSS curls steady
  shot(S(4).t0, S(5).t0, L([YX - 1.3, 1.2, 3.0], [YX - 1.1, 1.25, 2.6]), [YX + 0.6, 1.5, -1.6], 46);      // over granny: bros laugh
  shot(S(5).t0, S(6).t0, L([YX + 0.9, 1.6, 4.8], [YX + 0.7, 1.5, 4.0]), [YX - 0.3, 1.5, 0.2], 46);       // bench overhead, bros shocked
  shot(S(6).t0, S(7).t0, [YX + 0.2, 0.75, 3.9], [YX - 0.3, 1.45, 0.2], 50);                              // HUSS press low angle
  shot(S(7).t0, T_OPP, L([KX + 1.0, 4.6, 9.5], [KX + 0.6, 3.4, 7.6]), [KX, 1.6, -2.4], 48);             // arena wide
  shot(T_OPP, T_BIG, L([KX + 0.3, 1.55, 2.4], [KX + 0.2, 1.5, 1.9]), [KX - 0.6, 1.3, -1.4], 40);         // granny at the table
  shot(T_BIG, S(8).t0, L([KX + 0.1, 0.8, 3.2], [KX + 0.2, 0.9, 2.7]), [KX + 0.8, 1.75, -1.4], 48);        // boss low-angle flex
  shot(S(8).t0, S(9).t0, L([KX - 1.0, 2.05, 3.6], [KX - 0.85, 2.0, 3.1]), [KX + 0.7, 1.8, -1.4], 40);      // boss smug CU
  shot(S(9).t0, S(10).t0, [KX + 0.1, 1.8, 4.2], [KX + 0.1, 1.5, -1.4], 46);                           // HUSS wrestle wide
  shot(S(10).t0, S(11).t0, L([NX + 0.5, 2.2, 7.6], [NX + 0.3, 1.9, 6.6]), [NX - 0.6, 1.8, -1.2], 48);     // next town landing
  shot(S(11).t0, S(12).t0, L([KX - 0.55, 1.4, 2.9], [KX - 0.5, 1.38, 2.45]), [KX - 0.6, 1.2, -0.55], 40); // granny points at viewer
  shot(S(12).t0, D + 1, L([KX - 0.5, 1.25, 3.9], [KX - 0.5, 1.25, 3.5]), [KX - 0.6, 1.05, -0.55], 44);       // HUSS flex

  const applyMood = (name) => {
    const m = MOODS[name];
    scene.background.set(m.bg); scene.fog.color.set(m.fog); scene.fog.near = m.near; scene.fog.far = m.far;
    hemi.color.set(m.sky); hemi.groundColor.set(m.gnd); hemi.intensity = m.hi; sun.color.set(m.sun); sun.intensity = m.si;
    stars.visible = moon.visible = name === 'night'; for (const c of clouds) c.visible = name !== 'hall';
    return m;
  };

  const everyone = [granny, ...bros, boss, ...ladies, ...crowd.map((c) => c.a), ...locals];
  return {
    scene, camera,
    update(t) {
      const si = segAt(t);
      const mood = si === 0 ? (t < T_WHY ? 'day' : 'dusk') : moodOf(si);
      const m = applyMood(mood);
      const area = areaOf(si, t);
      sun.position.set(area.x + m.dir[0], m.dir[1], area.z + m.dir[2]); sun.target.position.copy(area);
      for (let i = 0; i < clouds.length; i++) clouds[i].position.x = clouds[i].userData.x + Math.sin(t * 0.15 + i) * 1.2;
      hallLight.intensity = mood === 'hall' ? 14 : 0;
      garageLight.intensity = si === 2 || si === 3 ? 22 : 0;
      rain.visible = si === 2 || si === 3; if (rain.visible) rain.position.y = -((t * 9) % 3.5);
      spots.forEach((l) => (l.intensity = mood === 'dusk' ? 60 : 0));
      cage.rotation.y = t * 3; cage.rotation.x = t * 1.3;

      everyone.forEach((a, i) => { a.resetPose(); a.applyIdleBreathing(t, i * 1.37); a.root.position.y = 0; a.root.rotation.set(0, 0, 0); a.root.visible = true; });
      day30.visible = false; confetti.forEach((c) => (c.visible = false)); dust.forEach((d) => (d.visible = false));
      dbL.visible = dbR.visible = si === 2 || si === 3 || si === 4;

      // bingo ladies, seated around tables
      const seats = [[-1.2, -2.85, 0], [0, -2.85, 0], [1.2, -2.85, 0], [-1.2, -0.65, 0], [0, -0.65, 0], [1.2, -0.65, 0]];
      ladies.forEach((a, i) => { const [x, z, r] = seats[i]; a.root.position.set(BX + x, 0.22, z); a.root.rotation.y = (i % 2 ? 0.25 : -0.25); sit(a); a.joints.rightArm.rotation.set(-1.2, 0, 0); a.joints.leftArm.rotation.set(-1.1, 0, 0); a.setFace(Math.floor(t * 1.5 + i) % 3 ? 'happy' : 'joy'); a.joints.head.rotation.y = Math.sin(t * 1.4 + i) * 0.25; });

      // gym bros (gym in 0a/4/5/6, then in the arena crowd edge for 7+)
      const broSpots = [[YX + 0.2, -1.8, 0.05], [YX + 1.4, -2.2, -0.35], [YX - 1.0, -2.3, 0.35]];
      bros.forEach((b, i) => {
        if (si <= 6) { const [x, z, r] = broSpots[i]; b.root.position.set(x, 0.1, z); b.root.rotation.y = r; }
        else { b.root.position.set(KX + 3.2 + (i % 2) * 0.6, SY, 0.6 + i * 0.5 - 1.6); b.root.rotation.y = -Math.PI / 2 + 0.4; }
        if (si === 0 || si === 4) laugh(b, t, i);
        else if (si === 5 || si === 6) shocked(b, t, i);
        else if (si >= 7 && si <= 9) { if (si === 9 && t > (hits(9)[5]?.[0] ?? S(9).t1)) shocked(b, t, i); else cheer(b, t, i); }
        else if (si >= 11) shocked(b, t, i);
        else flexBro(b, t, i);
      });

      // arena crowd
      crowd.forEach((c) => {
        c.a.root.position.set(c.x, 0, c.z); c.a.root.rotation.y = c.yaw;
        const slam = hits(9)[5]?.[0] ?? S(9).t1;
        if (si < 9 || (si === 9 && t < slam)) { if (si === 9) { c.a.setFace('worried'); c.a.joints.leftArm.rotation.set(-1.3, 0, 0.4); c.a.joints.rightArm.rotation.set(-1.3, 0, -0.4); } else cheer(c.a, t, c.s); }
        else cheer(c.a, t, c.s);
      });

      // ---------- granny ----------
      granny.root.visible = !(si === 1 || si === 10);
      if (si === 0 && t < T_WHY) { // small granny facing the laughing bros
        granny.root.position.set(YX - 0.6, 0.1, -0.2); granny.root.rotation.y = Math.PI - 0.5; granny.setFace('deadpan');
      } else if (si === 2 || si === 3) {
        granny.root.position.set(GX, 0.05, GZ); granny.root.rotation.y = 0;
        if (si === 2) { granny.joints.leftArm.rotation.set(-0.15, 0, 0.12); granny.joints.rightArm.rotation.set(-0.15, 0, -0.12); granny.setFace(speaking(t) ? 'deadpan' : 'deadpan'); }
        else {
          const h = hits(3); const k = hitIndex(t, h);
          for (const side of ['left', 'right']) {
            const own = h.filter((_, j) => (j % 2 === 0) === (side === 'right'));
            const p = pulse(t, own, 0.3);
            const arm = side === 'right' ? granny.joints.rightArm : granny.joints.leftArm;
            arm.rotation.set(-0.15 - p * 1.85, 0, side === 'right' ? -0.12 : 0.12);
          }
          granny.joints.torso.rotation.x = -0.05; granny.setFace(k >= 0 ? 'angry' : 'deadpan');
        }
      } else if (si === 4) {
        granny.root.position.set(YX - 0.5, 0.1, 0.0); granny.root.rotation.y = Math.PI - 0.35;
        granny.joints.leftArm.rotation.set(-0.15, 0, 0.12); granny.joints.rightArm.rotation.set(-0.15, 0, -0.12); granny.setFace('deadpan');
      } else if (si === 5 || si === 6) {
        granny.root.position.set(YX - 0.3, 0.1, 0.2); granny.root.rotation.y = 0.1;
        const p = si === 6 ? pulse(t, hits(6), 0.24) : 0.5 + 0.5 * Math.sin((t - S(5).t0) * 3.2);
        const armX = -2.55 - p * 0.45;
        granny.joints.leftArm.rotation.set(armX, 0, 0.28); granny.joints.rightArm.rotation.set(armX, 0, -0.28);
        granny.joints.hips.position.y = 2.0 - (1 - p) * 0.08;
        const l = handPos(granny, 'left', _v).clone(), r = handPos(granny, 'right', _w).clone();
        liftBench.position.set((l.x + r.x) / 2 + 0.05, (l.y + r.y) / 2 - 0.2, (l.z + r.z) / 2); liftBench.rotation.set(0, 0.1, 0);
        granny.setFace(si === 6 ? 'angry' : 'smug');
        const pu = seg(t, S(5).t0 + 0.05, S(5).t0 + 0.4);
        day30.visible = si === 5; day30.scale.setScalar(Math.max(0.01, eob(pu))); day30.position.set(YX - 0.3, 2.95, 0.2); day30.lookAt(camera.position);
      } else if (si === 0 || (si >= 7 && si <= 9) || si >= 11) {
        // at the arm-wrestling table: granny on the left (-x) facing +x
        granny.root.position.set(KX - 0.62, SY, -1.4); granny.root.rotation.y = Math.PI / 2 - 0.35;
        if (si >= 11) {
          granny.root.position.set(KX - 0.6, SY, -0.55); granny.root.rotation.y = 0;
          if (si === 11) { granny.joints.rightArm.rotation.set(-1.5, 0, -0.05); granny.setFace(speaking(t) ? 'smug' : 'smug'); granny.joints.head.rotation.z = 0.1; }
          else { const p = pulse(t, hits(12), 0.26); granny.joints.leftArm.rotation.set(-0.3 - p * 0.3, 0, 1.4 + p * 0.25); granny.joints.rightArm.rotation.set(-0.3 - p * 0.3, 0, -1.4 - p * 0.25); granny.joints.hips.position.y = 2.0 - p * 0.08; granny.setFace('grin'); }
        }
      }

      // liftBench parked in the gym when not lifted
      if (!(si === 5 || si === 6)) { liftBench.position.set(YX + 1.9, 0.1, -0.2); liftBench.rotation.set(0, -0.6, 0); }

      // ---------- boss ----------
      const slamT = hits(9)[5]?.[0] ?? S(9).t1 - 0.2;
      boss.root.visible = !(si >= 1 && si <= 6) || (si === 0);
      boss.root.position.set(KX + 0.78, SY, -1.4); boss.root.rotation.y = -Math.PI / 2 + 0.35;
      let lean = 0; // + = granny winning (toward boss side)
      const atTable = (si === 0 && t >= T_WHY) || si === 8 || si === 9 || (si === 7 && t >= T_OPP && t < T_BIG);
      if (si === 7 && t >= T_BIG) { boss.root.rotation.y = -Math.PI / 2 + 0.9; flexBro(boss, t, 0); boss.setFace('smug'); }
      else if (si === 7 && t < T_OPP) { boss.root.rotation.y = -Math.PI / 2 + 0.6; flexBro(boss, t, 1); boss.setFace('smug'); }
      if (atTable) {
        if (si === 9) {
          const h = hits(9); const k = hitIndex(t, h);
          lean = k < 0 ? 0 : Math.min(1, (k + 1) / 6 + pulse(t, h, 0.2) * 0.05);
          if (t >= slamT) lean = 1;
        }
        const tilt = (lean - 0.0) * 1.0;
        granny.joints.rightArm.rotation.set(-1.45, 0, -0.1 + tilt * -0.9); granny.joints.leftArm.rotation.set(-0.9, 0, 0.3);
        granny.joints.torso.rotation.x = 0.18; granny.setFace(si === 9 ? 'angry' : 'smug');
        boss.joints.torso.rotation.x = 0.42; boss.joints.hips.position.y = 1.86;
        boss.joints.rightArm.rotation.set(-1.25, 0, -0.1 + tilt * 0.9); boss.joints.leftArm.rotation.set(-0.7, 0, 0.35);
        boss.setFace(si === 0 ? 'panic' : si === 8 ? (speaking(t) ? 'talk' : 'smug') : lean < 0.34 ? 'smug' : lean < 0.84 ? 'worried' : 'scream');
        if (si === 0) { boss.joints.head.rotation.z = Math.sin(t * 20) * 0.04; }
      }
      // slam -> fling out of the arena
      if (si === 9 && t >= slamT) {
        const u = t - slamT;
        boss.root.position.set(KX + 0.78 + u * 9, SY + u * 9 - 4.9 * u * u * 0.4, -1.4 - u * 2);
        boss.root.rotation.set(u * 7, -Math.PI / 2, u * 4);
        boss.setFace('scream'); boss.joints.leftArm.rotation.set(-2.8, 0, 0.3); boss.joints.rightArm.rotation.set(-2.8, 0, -0.3);
        const cu = t - slamT; confetti.forEach((c) => { const d = c.userData; c.visible = true; c.position.set(d.x + Math.sin(cu * 2 + d.ph) * 0.3, Math.max(0.4, d.y0 - cu * d.sp), d.z + Math.cos(cu * 1.7 + d.ph) * 0.2); c.rotation.set(cu * 5 + d.ph, cu * 3, d.ph); });
        granny.joints.rightArm.rotation.set(-2.7, 0, -0.2); granny.setFace('grin');
      }
      if (si >= 11) { boss.root.visible = false; const cu = t - slamT; confetti.forEach((c) => { const d = c.userData; c.visible = true; c.position.set(d.x + Math.sin(cu * 2 + d.ph) * 0.3, Math.max(0.4, d.y0 - cu * d.sp), d.z + Math.cos(cu * 1.7 + d.ph) * 0.2); c.rotation.set(cu * 5 + d.ph, cu * 3, d.ph); }); }
      // next town: falls from the sky, stuck head-first
      locals.forEach((a, i) => { a.root.position.set(NX + (i ? 1.5 : -1.7), 0, 0.9); a.root.rotation.y = i ? -0.5 : 0.5; a.setFace('happy'); });
      if (si === 10) {
        const tl = S(10).t0 + 0.7; const u = seg(t, S(10).t0, tl);
        if (t < tl) { boss.root.position.set(NX - 5 + u * 5, 8 * (1 - u) + 1.55, -1 + u); boss.root.rotation.set(Math.PI + u * 6, -Math.PI / 2, 0); boss.setFace('scream'); }
        else { boss.root.position.set(NX, 1.55, 0); boss.root.rotation.set(Math.PI, 0.3, 0.08); boss.setFace('dizzy'); boss.joints.leftLeg.rotation.x = Math.sin(t * 14) * 0.35; boss.joints.rightLeg.rotation.x = -Math.sin(t * 14) * 0.35; locals.forEach((a, i) => shocked(a, t, i)); }
        const du = seg(t, tl - 0.02, tl + 0.8);
        if (du > 0 && du < 1) dust.forEach((s, i) => { const a = (i / dust.length) * Math.PI * 2; const r = 0.6 + du * 1.8; s.visible = true; s.position.set(NX + Math.cos(a) * r, 0.3 + Math.sin(du * Math.PI) * 0.6, Math.sin(a) * r); s.scale.setScalar(Math.max(0.05, 1.4 * (1 - du))); });
      }

      // ---------- camera ----------
      const sh = SHOTS.find((s) => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
      const u = seg(t, sh.t0, sh.t1), e = eio(u);
      const pos = typeof sh.pos === 'function' ? sh.pos(u, e) : sh.pos;
      let shx = 0, shy = 0;
      if (si === 10) { const dt = t - (S(10).t0 + 0.7); if (dt > 0) { const env = Math.exp(-dt * 6); shx = Math.sin(dt * 18) * 0.08 * env; shy = Math.cos(dt * 22) * 0.06 * env; } }
      camera.position.set(pos[0] + shx + Math.sin(t * 1.7) * 0.012, pos[1] + shy + Math.cos(t * 2.1) * 0.009, pos[2]);
      camera.fov = sh.fov; camera.updateProjectionMatrix();
      camera.lookAt(sh.look[0], sh.look[1], sh.look[2]);
    },
  };
}
