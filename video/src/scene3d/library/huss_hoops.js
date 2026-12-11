// "Everybody partied. I hussed." Roblox-style R6 huss short (vhoo createScene contract).
// Segment order must match queue/test_huss_hoops.json:
// 0 party, 1 except me, 2 HUSS2, 3 pool party, 4 but not me, 5 HUSS2, 6 grandma club,
// 7 day by day, 8 HUSS1, 9 tournament/laughed, 10 HUSS2 (the shot), 11 while you were partying, 12 HUSS1
export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration, timings }) {
  const D = duration;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 220);

  // ---------- timing ----------
  const SEG = timings?.segments?.length >= 13 ? timings.segments : Array.from({ length: 13 }, (_, i) => ({ t0: i * 2, t1: i * 2 + 2, hits: [[i * 2 + 0.1, i * 2 + 0.3], [i * 2 + 0.5, i * 2 + 0.7], [i * 2 + 0.9, i * 2 + 1.1]] }));
  const S = (i) => SEG[i];
  const segAt = (t) => { for (let i = SEG.length - 1; i >= 0; i--) if (t >= SEG[i].t0) return i; return 0; };
  const W = timings?.words || [], WT = timings?.times || [];
  const wordT = (re, after, fb) => { for (let i = 0; i < W.length; i++) if (WT[i][0] >= after && re.test(W[i])) return WT[i][0]; return fb; };
  const T_LAUGH = wordT(/^Everybody/i, S(9).t0, (S(9).t0 + S(9).t1) / 2);
  const T_MID11 = (S(11).t0 + S(11).t1) / 2;
  const speaking = (t) => { for (const [a, b] of WT) if (t >= a && t <= b + 0.04) return true; return false; };

  // ---------- math ----------
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const seg = (t, a, b) => clamp01((t - a) / Math.max(1e-4, b - a));
  const eio = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const eob = (u, s = 1.7) => 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---------- materials / textures ----------
  const mat = (hex, r = 0.8, m = 0, extra = {}) => new THREE.MeshStandardMaterial({ color: hex, roughness: r, metalness: m, ...extra });
  const glow = (hex, i = 1.5) => new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: i, roughness: 0.5 });
  const box = (w, h, d, m, r = 0.06) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m); o.castShadow = o.receiveShadow = true; return o; };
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
    g.strokeStyle = 'rgba(0,0,0,0.07)'; g.lineWidth = 2; g.strokeRect(0, 0, w, w);
  }, rep);
  const sign = (text, w, h, bg, fg, border = '#111827') => {
    const tex = canvasTex(1024, Math.round(1024 * h / w), (g, cw, ch) => {
      g.fillStyle = bg; g.fillRect(0, 0, cw, ch);
      g.strokeStyle = border; g.lineWidth = 26; g.strokeRect(13, 13, cw - 26, ch - 26);
      g.fillStyle = fg; g.font = `700 ${Math.round(ch * 0.5)}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(text, cw / 2, ch / 2 + 6, cw - 80);
    });
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.25 }));
  };

  // ---------- lights ----------
  const hemi = new THREE.HemisphereLight('#f4fbff', '#58b368', 1.2); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff6e5', 1.5);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 60 });
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
  scene.fog = new THREE.Fog('#b8e4ff', 25, 80);
  scene.background = new THREE.Color('#7ec8ff');
  const MOODS = {
    night: { bg: '#16204a', fog: '#1e2a5a', near: 14, far: 55, sky: '#8ea2ff', gnd: '#20402e', hi: 0.75, sun: '#b9c6ff', si: 0.9, dir: [-6, 14, 8] },
    day: { bg: '#7ec8ff', fog: '#bfe6ff', near: 25, far: 85, sky: '#f4fbff', gnd: '#58b368', hi: 1.2, sun: '#fff6e5', si: 1.6, dir: [8, 16, 10] },
    dawn: { bg: '#ffae7a', fog: '#ffc99a', near: 18, far: 70, sky: '#ffd9b8', gnd: '#5a7a40', hi: 0.95, sun: '#ffb070', si: 1.7, dir: [14, 5, 6] },
    club: { bg: '#07030f', fog: '#120724', near: 8, far: 30, sky: '#8b5cf6', gnd: '#1e0b3b', hi: 0.45, sun: '#c4b5fd', si: 0.15, dir: [0, 10, 6] },
  };
  const moodOf = (i) => (i === 3 ? 'day' : i === 6 ? 'club' : i === 7 || i === 8 ? 'dawn' : i >= 9 ? 'day' : 'night');
  const AREA = { street: V(-1, 0, -1), hero: V(4.4, 0, 0), pool: V(-22, 0, -2), club: V(-44, 0, 0), court: V(20, 0, -2) };
  const areaOf = (i) => (i === 0 ? AREA.street : i === 3 ? AREA.pool : i === 6 ? AREA.club : i >= 9 ? AREA.court : AREA.hero);

  // ---------- world: studded baseplate + road ----------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: studs('#4caf50', '#5cc062', [147, 147]), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(200, 3.4), new THREE.MeshStandardMaterial({
    map: canvasTex(512, 128, (g, w, h) => {
      g.fillStyle = '#3b4252'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbbf24';
      for (let x = 20; x < w; x += 128) g.fillRect(x, h / 2 - 6, 64, 12);
      g.fillStyle = '#cbd5e1'; g.fillRect(0, 4, w, 6); g.fillRect(0, h - 10, w, 6);
    }, [50, 1]), roughness: 0.9,
  }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.012, 3.4); road.receiveShadow = true; scene.add(road);
  const walk = box(200, 0.12, 1.6, new THREE.MeshStandardMaterial({ map: studs('#d7dde6', '#e6ebf2', [147, 1.2]), roughness: 0.9 }), 0.03);
  walk.position.set(0, 0.06, 1.8); scene.add(walk);
  const GY = 0.12; // sidewalk top

  // stars (night only)
  const starGeo = new THREE.BufferGeometry(); const sp = [];
  for (let i = 0; i < 900; i++) { const a = rnd() * Math.PI * 2, e = 0.12 + rnd() * 1.2, r = 150; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 1.1, fog: false, sizeAttenuation: false }));
  scene.add(stars);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff7d6', fog: false }));
  moon.position.set(-40, 55, -120); scene.add(moon);
  const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(7, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffe08a', fog: false }));
  scene.add(sunDisc);

  // clouds
  const clouds = [];
  const cloudMat = mat('#ffffff', 0.95);
  for (let i = 0; i < 16; i++) {
    const g = new THREE.Group();
    for (const [x, y, z, r] of [[0, 0, 0, 1.3], [-1.1, -0.25, 0.2, 0.95], [1.2, -0.2, -0.1, 1.0], [0.4, 0.5, 0, 0.8]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), cloudMat); s.position.set(x, y, z); g.add(s); }
    g.position.set(-60 + i * 8.5, 11 + (i % 3) * 2.2, -22 - (i % 2) * 8); g.userData.x = g.position.x; scene.add(g); clouds.push(g);
  }

  // trees
  const leafMats = ['#2eb85c', '#22a04f', '#3fc46a'].map((c) => mat(c, 0.85));
  const tree = (x, z, s = 1) => {
    const g = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.22 * s, 1.4 * s, 10), mat('#8b5a2b')); tr.position.y = 0.7 * s; tr.castShadow = true; g.add(tr);
    for (const [cx, cy, cz, cr] of [[0, 1.75, 0, 0.85], [-0.45, 1.45, 0.15, 0.6], [0.47, 1.48, -0.1, 0.58], [0, 2.2, 0, 0.56]]) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(cr * s, 14, 12), leafMats[Math.floor(rnd() * 3)]); p.position.set(cx * s, cy * s, cz * s); p.castShadow = true; g.add(p);
    }
    g.position.set(x, 0, z); scene.add(g); return g;
  };
  for (const [x, z, s] of [[-11.5, -6, 1.2], [-1.5, -7, 1.1], [9, -6.5, 1.25], [12, -9, 1.3], [-15, -9, 1.2], [-29, -7, 1.3], [-16.5, -4.5, 1.0], [26.5, -8, 1.3], [13.5, -9, 1.1], [27, -3, 1.0], [-3, -10, 1.4], [6, -11, 1.3]]) tree(x, z, s);
  // distant hills
  for (const [x, z, r] of [[-40, -45, 16], [-8, -50, 20], [25, -46, 16], [50, -48, 18]]) { const h = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 14), mat('#3fa34d', 0.95)); h.position.set(x, -r * 0.45, z); h.scale.set(1.6, 0.8, 1); scene.add(h); }

  // ---------- houses ----------
  const houseWin = [];
  function house(x, z, w, h, d, wall, roofC, opts = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const b = box(w, h, d, mat(wall, 0.82), 0.16); b.position.y = h / 2; g.add(b);
    const band = box(w + 0.16, 0.2, d + 0.16, mat('#f8fafc', 0.75), 0.05); band.position.y = h; g.add(band);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.55, 4), mat(roofC, 0.8)); roof.rotation.y = Math.PI / 4; roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); roof.position.y = h + h * 0.27; roof.castShadow = true; g.add(roof);
    const door = box(0.9, 1.7, 0.14, mat('#7c3f1d', 0.8)); door.position.set(opts.doorX ?? 0, 0.85, d / 2 + 0.02); g.add(door);
    const frameM = mat('#ffffff', 0.7);
    const rows = h > 3.5 ? [1.45, 3.35] : [1.45];
    for (const wy of rows) for (const wx of [-w * 0.3, w * 0.3, ...(wy > 2 ? [0] : [])]) {
      const f = box(0.95, 0.95, 0.12, frameM, 0.04); f.position.set(wx, wy, d / 2 + 0.02); g.add(f);
      const pm = new THREE.MeshStandardMaterial({ color: '#1e293b', emissive: opts.win || '#fcd34d', emissiveIntensity: opts.lit ?? 0.9, roughness: 0.3 });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), pm); p.position.set(wx, wy, d / 2 + 0.09); g.add(p);
      houseWin.push({ m: pm, party: !!opts.party, k: houseWin.length });
    }
    return g;
  }
  // party house (street) + hero house next door
  const partyHouse = house(-6.2, -5, 5.4, 4.6, 4.2, '#f9a8d4', '#7e22ce', { party: true });
  const heroHouse = house(5.2, -5.4, 4.2, 3.2, 3.6, '#a5b4c8', '#334155', { lit: 0.35, doorX: -1 });
  house(-14, -5.5, 4.4, 3.2, 3.8, '#fde68a', '#b45309', { lit: 0.5 });
  house(13, -5.2, 4.2, 3.2, 3.6, '#bbf7d0', '#15803d', { lit: 0.4 });
  // party lights: string of bulbs + colored point lights + speakers + balloons
  const bulbCols = ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#ec4899', '#a855f7'];
  const bulbs = [];
  for (let i = 0; i < 22; i++) {
    const u = i / 21, x = lerp(-9.2, -3.2, u), y = 4.75 - Math.sin(u * Math.PI * 3) ** 2 * 0.35;
    const m = glow(bulbCols[i % 6], 2.2); const s = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), m); s.position.set(x, y, -2.75); scene.add(s); bulbs.push(m);
  }
  const partyLights = bulbCols.slice(0, 3).map((c, i) => { const l = new THREE.PointLight(c, 0, 12, 1.2); l.position.set(-8 + i * 2.4, 2.8, -1.2); scene.add(l); return l; });
  for (const sx of [-9.3, -3.1]) {
    const sp = box(0.8, 1.4, 0.7, mat('#111827', 0.5)); sp.position.set(sx, 0.7, -2.3); scene.add(sp);
    for (const [cy, r] of [[0.95, 0.24], [0.42, 0.18]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 20), mat('#374151', 0.4)); c.rotation.x = Math.PI / 2; c.position.set(sx, cy, -1.93); scene.add(c); }
  }
  const balloons = [];
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), mat(bulbCols[i], 0.35)); b.scale.y = 1.2;
    b.position.set(-9 + (i % 3) * 0.35 + (i > 2 ? 5.6 : 0), 2.4 + (i % 3) * 0.35, -2.4); b.castShadow = true; scene.add(b); balloons.push(b);
  }
  const partySign = sign('PARTY!!', 2.6, 0.9, '#a855f7', '#ffffff', '#fde047'); partySign.position.set(-6.2, 4.15, -2.66); scene.add(partySign);

  // ---------- basketball hoops + ball ----------
  function hoop(x, z, yaw = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; scene.add(g);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.6, 12), mat('#475569', 0.5, 0.4)); pole.position.set(0, 1.8, -0.35); pole.castShadow = true; g.add(pole);
    const arm = box(0.12, 0.12, 0.5, mat('#475569', 0.5, 0.4)); arm.position.set(0, 3.3, -0.12); g.add(arm);
    const board = box(1.3, 0.85, 0.07, new THREE.MeshStandardMaterial({ map: canvasTex(256, 168, (c, w, h) => { c.fillStyle = '#f8fafc'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ef4444'; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12); c.strokeRect(w / 2 - 38, h / 2 - 8, 76, 60); }), roughness: 0.5 }), 0.03);
    board.position.set(0, 3.38, 0.12); g.add(board);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 28), mat('#f97316', 0.4, 0.3)); rim.rotation.x = Math.PI / 2; rim.position.set(0, 3.05, 0.42); g.add(rim);
    const net = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.15, 0.4, 14, 3, true), new THREE.MeshStandardMaterial({ color: '#ffffff', wireframe: true })); net.position.set(0, 2.84, 0.42); g.add(net);
    g.updateMatrixWorld(true);
    return { g, rim: rim.getWorldPosition(new THREE.Vector3()), net };
  }
  const homeHoop = hoop(4.4, -2.6);
  const ballTex = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#ea6a1a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1f1308'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    for (const x of [w / 4, (3 * w) / 4]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.14, h * 0.5, 0, 0, 7); g.stroke();
  });
  const BR = 0.15;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(BR, 24, 16), new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.75 }));
  ball.castShadow = true; scene.add(ball);

  // ---------- pool yard ----------
  const PX = AREA.pool.x, PZ = -2.6;
  house(PX, -8.4, 6, 3.4, 3.6, '#fbcfe8', '#be185d', { lit: 0.2 });
  const deck = box(10, 0.1, 7.5, new THREE.MeshStandardMaterial({ map: studs('#e7d3b0', '#f1e2c6', [7, 5]), roughness: 0.9 }), 0.03); deck.position.set(PX, 0.05, PZ); scene.add(deck);
  const rimM = mat('#f8fafc', 0.6);
  for (const [w, d, x, z] of [[6.6, 0.3, 0, -1.75], [6.6, 0.3, 0, 1.75], [0.3, 3.8, -3.15, 0], [0.3, 3.8, 3.15, 0]]) { const r = box(w, 0.45, d, rimM, 0.05); r.position.set(PX + x, 0.22, PZ + z); scene.add(r); }
  const waterTex = canvasTex(256, 256, (g, w) => { g.fillStyle = '#22b8f0'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 5; for (let i = 0; i < 9; i++) { g.beginPath(); const y = i * 30 + 10; g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x / 18 + i) * 6); g.stroke(); } }, [2, 1.2]);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.2), new THREE.MeshStandardMaterial({ map: waterTex, roughness: 0.15, metalness: 0.1, emissive: '#0ea5e9', emissiveIntensity: 0.25 }));
  water.rotation.x = -Math.PI / 2; water.position.set(PX, 0.36, PZ); scene.add(water);
  const floaties = ['#f472b6', '#facc15'].map((c, i) => { const f = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.13, 12, 24), mat(c, 0.4)); f.rotation.x = Math.PI / 2; f.position.set(PX - 1.6 + i * 3.2, 0.4, PZ + 0.5 - i); scene.add(f); return f; });
  const umb = new THREE.Group(); const up = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 8), mat('#e5e7eb')); up.position.y = 1.2; umb.add(up);
  const ut = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.55, 8), mat('#f43f5e', 0.7)); ut.position.y = 2.45; ut.castShadow = true; umb.add(ut); umb.position.set(PX + 4.3, 0, PZ - 2.6); scene.add(umb);
  const poolSign = sign('POOL PARTY', 2.4, 0.7, '#0ea5e9', '#ffffff', '#ffffff'); poolSign.position.set(PX, 2.9, -6.5); scene.add(poolSign);
  const splash = [];
  const splashM = mat('#e0f7ff', 0.3, 0, { transparent: true, opacity: 0.9 });
  for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), splashM); s.visible = false; scene.add(s); splash.push(s); }

  // ---------- club (grandma) ----------
  const CX = AREA.club.x;
  const room = new THREE.Mesh(new THREE.BoxGeometry(14, 6, 14), new THREE.MeshStandardMaterial({ color: '#1a0b33', roughness: 0.9, side: THREE.BackSide }));
  room.position.set(CX, 3, -2); scene.add(room);
  const tiles = [];
  const tileCols = ['#ec4899', '#8b5cf6', '#06b6d4', '#facc15', '#22c55e'];
  for (let ix = -4; ix < 4; ix++) for (let iz = -4; iz < 3; iz++) {
    const m = glow(tileCols[(ix + iz + 20) % 5], 0.7); const tl = box(0.96, 0.08, 0.96, m, 0.02); tl.position.set(CX + ix + 0.5, 0.04, iz + 0.5); tl.castShadow = false; scene.add(tl); tiles.push({ m, k: ix * 7 + iz * 3 });
  }
  const disco = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 2), new THREE.MeshStandardMaterial({ color: '#e5e7eb', metalness: 0.9, roughness: 0.12, flatShading: true, emissive: '#a5b4fc', emissiveIntensity: 0.25 }));
  disco.position.set(CX, 4.3, -1.2); scene.add(disco);
  const clubLights = ['#ec4899', '#06b6d4', '#a855f7'].map((c) => { const l = new THREE.PointLight(c, 0, 14, 1); scene.add(l); return l; });
  const beams = ['#ec4899', '#22d3ee', '#facc15', '#a78bfa'].map((c) => {
    const b = new THREE.Mesh(new THREE.ConeGeometry(0.7, 5, 16, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    b.geometry.translate(0, -2.5, 0); b.position.copy(disco.position); scene.add(b); return b;
  });
  const clubSign = sign('CLUB 3000', 2.6, 0.75, '#111827', '#f472b6', '#f472b6'); clubSign.position.set(CX, 4.6, -8.9); scene.add(clubSign);

  // ---------- court (tournament) ----------
  const KX = AREA.court.x;
  const courtTex = canvasTex(512, 768, (g, w, h) => {
    g.fillStyle = '#c2410c'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d4ed8'; g.fillRect(w * 0.3, 0, w * 0.4, h * 0.3);
    g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
    g.beginPath(); g.arc(w / 2, 0, w * 0.4, 0, Math.PI); g.stroke(); g.beginPath(); g.arc(w / 2, h * 0.3, w * 0.12, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(0, h * 0.98); g.lineTo(w, h * 0.98); g.stroke();
  });
  const court = new THREE.Mesh(new THREE.PlaneGeometry(9, 13.5), new THREE.MeshStandardMaterial({ map: courtTex, roughness: 0.7 }));
  court.rotation.x = -Math.PI / 2; court.position.set(KX, 0.02, -0.4); court.receiveShadow = true; scene.add(court);
  const courtHoop = hoop(KX, -6.9);
  const steps = [];
  for (let r = 0; r < 3; r++) { const s = box(1.2, 0.5 * (r + 1), 8.5, mat(r % 2 ? '#94a3b8' : '#cbd5e1', 0.7), 0.04); s.position.set(KX - 5.3 - r * 1.1, 0.25 * (r + 1), -2); scene.add(s); steps.push(s); }
  const banner = sign('TOWN TOURNAMENT', 5.5, 1.0, '#facc15', '#b91c1c', '#111827'); banner.position.set(KX - 7.3, 3.6, -2); banner.rotation.y = Math.PI / 2; scene.add(banner);
  const bpost = (z) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4, 8), mat('#475569')); p.position.set(KX - 7.3, 2, z); scene.add(p); };
  bpost(-4.8); bpost(0.8);
  // trophy
  const trophy = new THREE.Group();
  const gold = mat('#facc15', 0.25, 0.85, { emissive: '#a16207', emissiveIntensity: 0.25 });
  const tb = box(0.36, 0.12, 0.36, mat('#3f2a1d', 0.6), 0.03); tb.position.y = 0.06; trophy.add(tb);
  const ts = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.25, 12), gold); ts.position.y = 0.25; trophy.add(ts);
  const tc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.1, 0.36, 20), gold); tc.position.y = 0.55; trophy.add(tc);
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 16, Math.PI), gold); h.rotation.z = sx * -Math.PI / 2; h.position.set(sx * 0.25, 0.55, 0); trophy.add(h); }
  trophy.scale.setScalar(1.1); trophy.visible = false; scene.add(trophy);
  // confetti
  const confetti = [];
  for (let i = 0; i < 160; i++) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.11), new THREE.MeshBasicMaterial({ color: bulbCols[i % 6], side: THREE.DoubleSide }));
    c.userData = { x: KX - 3 + rnd() * 6, z: -3.5 + rnd() * 4.5, y0: 4.5 + rnd() * 3, sp: 0.8 + rnd() * 0.8, ph: rnd() * 6.28 };
    c.visible = false; scene.add(c); confetti.push(c);
  }
  // rain (hero driveway, segments 4-5)
  const rainGeo = new THREE.BufferGeometry(); const rp = [];
  for (let i = 0; i < 700; i++) { const x = 1 + rnd() * 7, y = rnd() * 7, z = -3 + rnd() * 7; rp.push(x, y, z, x - 0.03, y - 0.35, z); }
  rainGeo.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3));
  const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#c7d7ff', transparent: true, opacity: 0.55 }));
  scene.add(rain);
  const streetLamp = new THREE.PointLight('#ffd58a', 0, 10, 1.3); streetLamp.position.set(5.6, 3.6, 1.6); scene.add(streetLamp);
  const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.8, 10), mat('#334155', 0.5, 0.4)); lampPost.position.set(6.4, 1.9, 2.2); scene.add(lampPost);
  const lampHead = box(0.5, 0.18, 0.3, glow('#fff3c4', 1.8), 0.05); lampHead.position.set(6.15, 3.8, 2.2); scene.add(lampHead);

  // ---------- cast ----------
  const A = (spec, name) => { const a = avatarKit.createAvatar(spec, { name }); scene.add(a.root); return a; };
  const hero = A({ skin: '#f6d2aa', shirt: '#1f2937', accent: '#f97316', pants: '#334155', shoe: '#f8fafc', shirtStyle: 'hoodie', longSleeve: true, drawstrings: '#f97316', hair: 'messy', hairColor: '#3b2414', hat: 'headband', hatColor: '#f97316' }, 'hero');
  const looks = [
    { shirt: '#ef4444', shirtStyle: 'tee', hair: 'spiky', hairColor: '#1f2937', pants: '#1e3a8a' },
    { shirt: '#f472b6', shirtStyle: 'sweater', longSleeve: true, hair: 'pigtails', hairColor: '#7c2d12', pants: '#c4b5fd', shorts: true },
    { shirt: '#22c55e', shirtStyle: 'zip_hoodie', longSleeve: true, drawstrings: '#fff', hair: 'afro', hairColor: '#1c1917', skin: '#8d5534' },
    { shirt: '#facc15', shirtStyle: 'stripes', accent: '#f97316', hair: 'bob', hairColor: '#111827', pants: '#60a5fa', shorts: true, skin: '#e5b887' },
    { shirt: '#3b82f6', shirtStyle: 'hoodie', longSleeve: true, drawstrings: '#e2e8f0', hat: 'cap', hatColor: '#dc2626', pants: '#1e293b' },
    { shirt: '#a855f7', shirtStyle: 'tee', hair: 'ponytail', hairColor: '#e9c46a', sunglasses: true, pants: '#334155' },
    { shirt: '#14b8a6', shirtStyle: 'plaid', longSleeve: true, hair: 'short', hairColor: '#3f2a1d', skin: '#c68642' },
    { shirt: '#f97316', shirtStyle: 'tee', hair: 'long', hairColor: '#5b3a29', pants: '#1e293b' },
    { shirt: '#64748b', shirtStyle: 'hoodie', longSleeve: true, drawstrings: '#fff', hat: 'beanie', hatColor: '#22c55e', skin: '#8d5534' },
    { shirt: '#e11d48', shirtStyle: 'sweater', longSleeve: true, hair: 'buns', hairColor: '#1c1917' },
  ];
  const spec = (i, extra = {}) => ({ skin: '#f6d2aa', pants: '#334155', shoe: '#f8fafc', ...looks[i % looks.length], ...extra });
  // street: 4 dancers on the lawn + 3 walkers heading to the party
  const dancers = [[-8.4, -1.4], [-6.9, -0.9], [-5.3, -1.5], [-4.2, -0.6]].map(([x, z], i) => ({ a: A(spec(i, { hat: i === 1 ? 'crown' : undefined, hatColor: '#facc15' }), 'd' + i), x, z, s: i * 1.3 }));
  const walkers = [0, 1, 2].map((i) => ({ a: A(spec(i + 4), 'w' + i), i }));
  // pool
  const swimmers = [[-1.4, -0.6], [0.9, 0.4], [2.1, -0.7]].map(([x, z], i) => ({ a: A(spec(i + 2), 'sw' + i), x: PX + x, z: PZ + z, s: i * 2.1 }));
  const jumper = A(spec(5), 'jumper');
  const host = A(spec(4, { hat: 'cap', hatColor: '#facc15', shirt: '#0ea5e9' }), 'host');
  // club
  const grandma = A({ skin: '#f2c9a0', shirt: '#ec4899', shirtStyle: 'sweater', longSleeve: true, pants: '#6b21a8', shoe: '#f8fafc', hair: 'buns', hairColor: '#e5e7eb', glasses: '#475569', height: 0.92 }, 'grandma');
  const clubbers = [[-1.4, -2.2], [1.3, -2.0], [-0.6, -3.5], [0.9, -3.6]].map(([x, z], i) => ({ a: A(spec(i + 6), 'c' + i), x: CX + x, z, s: i * 1.7 }));
  // court crowd on the bleachers (face +x toward the court)
  const crowd = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const a = A(spec(r * 4 + c + 1), `cr${r}${c}`);
    crowd.push({ a, x: KX - 5.3 - r * 1.1, y: 0.5 * (r + 1), z: -4.9 + c * 1.0 + (r % 2) * 0.45, s: r * 4 + c });
  }

  // ---------- acting helpers ----------
  const dance = (av, t, s, wild = 1) => {
    const b = Math.sin(t * 8 + s);
    av.joints.hips.position.y = 2.0 - Math.abs(b) * 0.12 * wild;
    av.joints.torso.rotation.y = Math.sin(t * 4 + s) * 0.3 * wild;
    av.joints.torso.rotation.z = Math.sin(t * 4 + s) * 0.08;
    av.joints.head.rotation.x = Math.abs(b) * 0.15;
    av.joints.head.rotation.z = Math.sin(t * 4 + s + 1) * 0.15;
    av.joints.leftArm.rotation.set(-2.6 + Math.sin(t * 8 + s) * 0.5, 0, 0.35);
    av.joints.rightArm.rotation.set(-2.6 - Math.sin(t * 8 + s) * 0.5, 0, -0.35);
    av.joints.leftLeg.rotation.x = Math.max(0, b) * 0.25; av.joints.rightLeg.rotation.x = Math.max(0, -b) * 0.25;
  };
  const laugh = (av, t, s) => {
    av.joints.torso.rotation.x = 0.18 + Math.abs(Math.sin(t * 9 + s)) * 0.14;
    av.joints.head.rotation.x = -0.15;
    av.joints.rightArm.rotation.set(-1.55, 0, -0.1);
    av.joints.leftArm.rotation.set(-0.6, 0, 0.5 + Math.sin(t * 9 + s) * 0.1);
    av.setFace(s % 2 ? 'joy' : 'grin');
  };
  const shocked = (av, t, s) => {
    av.joints.leftArm.rotation.set(-2.6, 0, -0.42); av.joints.rightArm.rotation.set(-2.6, 0, 0.42);
    av.joints.head.rotation.z = Math.sin(t * 3 + s) * 0.06; av.setFace(s % 3 ? 'shock' : 'panic');
  };
  const cheer = (av, t, s) => {
    const b = Math.sin(t * 10 + s);
    av.joints.leftArm.rotation.set(-2.9 + b * 0.25, 0, 0.3); av.joints.rightArm.rotation.set(-2.9 - b * 0.25, 0, -0.3);
    av.joints.hips.position.y = 2.0 - Math.abs(b) * 0.1; av.setFace(s % 2 ? 'joy' : 'happy');
  };
  const _v = new THREE.Vector3(), _w = new THREE.Vector3();
  const handPos = (av, side, out) => { av.root.updateMatrixWorld(true); return av.hands[side].getWorldPosition(out); };

  // ball dribble: contacts = ground hits; returns height frac (0 floor .. 1 hand) and contact index
  function dribble(t, contacts, pre = 0.16) {
    if (!contacts.length || t < contacts[0] - pre) return { f: 1, k: 0, u: 0 };
    if (t < contacts[0]) { const u = (t - (contacts[0] - pre)) / pre; return { f: 1 - u * u, k: 0, u: 0 }; }
    for (let k = 0; k < contacts.length; k++) {
      const a = contacts[k], b = contacts[k + 1] ?? a + 0.36;
      if (t < b) {
        const u = (t - a) / (b - a);
        if (k === contacts.length - 1) { const v = Math.min(1, (t - a) / 0.2); return { f: Math.sin(v * Math.PI / 2), k, u }; }
        return { f: Math.sin(u * Math.PI), k, u };
      }
    }
    return { f: 1, k: contacts.length - 1, u: 1 };
  }
  const hitStarts = (i) => (S(i).hits || []).map((h) => h[0] + 0.02);

  // pose hero dribbling at a spot; mode 'right' | 'cross'
  function heroDribble(t, x, z, yaw, contacts, mode) {
    hero.root.position.set(x, 0, z); hero.root.rotation.y = yaw;
    const d = dribble(t, contacts);
    const crouch = 0.1;
    hero.joints.hips.position.y = 2.0 - crouch - (1 - d.f) * 0.06;
    hero.joints.leftLeg.rotation.x = -0.25; hero.joints.rightLeg.rotation.x = 0.2;
    hero.joints.torso.rotation.x = 0.22;
    hero.joints.head.rotation.x = -0.12;
    const side = mode === 'cross' ? (d.k % 2 ? 'left' : 'right') : 'right';
    const next = mode === 'cross' ? (d.k % 2 ? 'right' : 'left') : 'right';
    const armOf = (s) => (s === 'right' ? hero.joints.rightArm : hero.joints.leftArm);
    armOf('right').rotation.set(-0.55, 0, -0.22); armOf('left').rotation.set(-0.55, 0, 0.22);
    armOf(side).rotation.x = -0.45 - d.f * 0.35;
    const p0 = handPos(hero, side, _v).clone(), p1 = handPos(hero, next, _w).clone();
    const blend = mode === 'cross' && d.u > 0 && d.u < 1 ? d.u : 0;
    ball.position.set(lerp(p0.x, p1.x, blend), lerp(BR, p0.y - BR * 0.9, d.f), lerp(p0.z, p1.z, blend) + 0.05);
    ball.rotation.x = t * 9;
  }
  // shooting: release at tr, swish at ts into rim
  function heroShoot(t, x, z, yaw, rim, tLift, tr, ts) {
    hero.root.position.set(x, 0, z); hero.root.rotation.y = yaw;
    const lift = seg(t, tLift, tr);
    const air = seg(t, tr - 0.05, tr + 0.45);
    hero.root.position.y = Math.sin(air * Math.PI) * 0.32;
    hero.joints.hips.position.y = 2.0 - (1 - lift) * 0.1;
    const armX = lerp(-0.9, -2.9, eio(lift));
    hero.joints.rightArm.rotation.set(armX, 0, -0.05); hero.joints.leftArm.rotation.set(armX + 0.15, 0, 0.12);
    hero.joints.head.rotation.x = -0.25 * lift;
    if (t < tr) {
      const p = handPos(hero, 'right', _v); ball.position.set(p.x, p.y + 0.12, p.z + (yaw === Math.PI ? -0.08 : 0.08));
    } else if (t < ts) {
      const p = handPos(hero, 'right', _v);
      if (!ball.userData.rel || ball.userData.rel.t !== tr) ball.userData.rel = { t: tr };
      const u = (t - tr) / (ts - tr);
      const from = V(x + (yaw === Math.PI ? 0.18 : -0.18), 2.55, z + (yaw === Math.PI ? -0.35 : 0.35));
      const to = V(rim.x, rim.y + 0.18, rim.z);
      ball.position.set(lerp(from.x, to.x, u), lerp(from.y, to.y, u) + Math.sin(u * Math.PI) * 1.5, lerp(from.z, to.z, u));
      void p;
    } else {
      const u = t - ts; const fall = Math.min(rim.y + 0.18 - BR, 0.5 * 9.8 * u * u);
      let y = rim.y + 0.18 - fall;
      if (y <= BR) { const tb = Math.sqrt((2 * (rim.y + 0.18 - BR)) / 9.8); const ub = u - tb; y = BR + Math.max(0, 2.2 * ub - 4.9 * ub * ub); }
      ball.position.set(rim.x, y, rim.z + Math.min(0.6, u * 0.4));
    }
    ball.rotation.x = -t * 7;
  }

  // ---------- camera ----------
  const SHOTS = [];
  const shot = (t0, t1, pos, look, fov = 44) => SHOTS.push({ t0, t1, pos, look, fov });
  const L = (a, b) => (u, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)];
  const HX = AREA.hero.x, HZ = 0.9;
  shot(0, S(1).t0, L([-2.2, 4.6, 9.6], [-3.4, 2.8, 7.6]), [-6.2, 1.6, -2.2], 46);                  // party street
  shot(S(1).t0, S(2).t0, L([HX - 0.2, 1.5, HZ + 3.6], [HX - 0.15, 1.5, HZ + 3.1]), [HX, 1.3, HZ], 40); // except me CU
  shot(S(2).t0, S(3).t0, [HX + 0.35, 1.15, HZ + 4.6], [HX - 0.1, 0.95, HZ], 44);                             // HUSS dribble (steady)
  shot(S(3).t0, S(4).t0, L([PX + 4.2, 3.0, PZ + 7.4], [PX + 3.0, 2.3, PZ + 6.0]), [PX, 0.8, PZ], 46);   // pool party
  shot(S(4).t0, S(5).t0, L([HX + 0.3, 1.5, HZ + 3.6], [HX + 0.25, 1.5, HZ + 3.1]), [HX, 1.3, HZ], 40);  // but not me (rain)
  shot(S(5).t0, S(6).t0, [HX - 0.3, 1.05, HZ + 4.6], [HX, 0.95, HZ], 44);                              // HUSS crossover
  shot(S(6).t0, S(7).t0, L([CX + 0.6, 1.7, 5.2], [CX + 0.3, 1.6, 4.2]), [CX, 1.15, -0.6], 46);          // grandma club
  shot(S(7).t0, S(8).t0, L([HX + 8.6, 2.3, 0.3], [HX + 8.0, 2.1, 0.2]), [HX, 1.9, 0.1], 52);    // day by day (shooting)
  shot(S(8).t0, S(9).t0, [HX + 0.3, 0.62, HZ + 3.2], [HX, 1.0, HZ], 48);                              // HUSS low angle
  shot(S(9).t0, T_LAUGH, L([KX + 5.5, 3.4, 6.5], [KX + 4.2, 2.8, 5.2]), [KX - 1.5, 1.5, -2.5], 48);     // tournament wide
  shot(T_LAUGH, S(10).t0, L([KX - 0.6, 2.2, -0.6], [KX - 1.0, 2.15, -0.9]), [KX - 5.6, 1.95, -2.6], 46); // crowd laughs
  shot(S(10).t0, S(11).t0, [KX + 1.1, 1.75, 3.8], [KX - 0.25, 2.1, -3.6], 50);                           // HUSS the shot
  shot(S(11).t0, T_MID11, L([KX - 0.8, 2.2, -0.4], [KX - 1.3, 2.1, -0.8]), [KX - 5.6, 1.95, -2.6], 46);  // crowd shocked
  shot(T_MID11, S(12).t0, L([KX + 3.4, 1.5, -0.5], [KX + 3.0, 1.5, -0.5]), [KX, 1.35, -0.5], 40);   // hero deadpan CU
  shot(S(12).t0, D + 1, L([KX + 4.6, 1.5, 0.6], [KX + 4.2, 1.45, 0.4]), [KX, 1.25, -0.6], 44);         // trophy huss

  const applyMood = (name) => {
    const m = MOODS[name];
    scene.background.set(m.bg); scene.fog.color.set(m.fog); scene.fog.near = m.near; scene.fog.far = m.far;
    hemi.color.set(m.sky); hemi.groundColor.set(m.gnd); hemi.intensity = m.hi;
    sun.color.set(m.sun); sun.intensity = m.si;
    stars.visible = name === 'night'; moon.visible = name === 'night';
    sunDisc.visible = name === 'dawn' || name === 'day';
    for (const c of clouds) c.visible = name !== 'club';
    return m;
  };

  return {
    scene, camera,
    update(t) {
      const si = segAt(t);
      const m = applyMood(moodOf(si));
      const area = areaOf(si);
      sun.position.set(area.x + m.dir[0], m.dir[1], area.z + m.dir[2]); sun.target.position.copy(area);
      if (moodOf(si) === 'dawn') { const u = seg(t, S(7).t0, S(8).t1); sunDisc.position.set(70, lerp(2, 18, u), -110); scene.background.lerpColors(new THREE.Color('#ff9a6a'), new THREE.Color('#9fd3ff'), u * 0.55); sun.position.y = lerp(4, 9, u); }
      else sunDisc.position.set(60, 60, -120);
      for (let i = 0; i < clouds.length; i++) clouds[i].position.x = clouds[i].userData.x + Math.sin(t * 0.15 + i) * 1.2;

      // party lights pulse on the beat
      const beat = Math.floor(t * 4);
      houseWin.forEach((w) => { if (w.party) { w.m.emissive.set(bulbCols[(w.k + beat) % 6]); w.m.emissiveIntensity = 1.6; } });
      bulbs.forEach((b, i) => { b.emissiveIntensity = (i + beat) % 3 === 0 ? 3 : 1.2; });
      partyLights.forEach((l, i) => { l.intensity = si <= 2 || si === 4 || si === 5 ? 6 + 4 * Math.sin(t * 8 + i * 2) : 0; });
      balloons.forEach((b, i) => { b.position.y = 2.4 + (i % 3) * 0.35 + Math.sin(t * 1.6 + i) * 0.08; });
      streetLamp.intensity = moodOf(si) === 'night' ? 7 : 0;
      rain.visible = si === 4 || si === 5;
      if (rain.visible) rain.position.y = -((t * 9) % 3.5);

      // ---- reset every rig ----
      const all = [hero, jumper, host, grandma, ...dancers.map((d) => d.a), ...walkers.map((w) => w.a), ...swimmers.map((s) => s.a), ...clubbers.map((c) => c.a), ...crowd.map((c) => c.a)];
      all.forEach((a, i) => { a.resetPose(); a.applyIdleBreathing(t, i * 1.37); a.root.position.y = 0; });
      trophy.visible = false; confetti.forEach((c) => (c.visible = false)); splash.forEach((s) => (s.visible = false));
      ball.visible = true; hero.root.visible = true;

      // street dancers + walkers
      dancers.forEach((d) => { d.a.root.position.set(d.x, 0, d.z); d.a.root.rotation.y = Math.sin(t * 0.7 + d.s) * 0.4; dance(d.a, t, d.s); d.a.setFace(['joy', 'grin', 'happy', 'love'][Math.floor(d.s) % 4]); });
      walkers.forEach((w) => {
        const t0 = 0.1 + w.i * 0.35;
        const r = w.a.walkAlongPath(t, t0, t0 + 2.5, [0.8 + w.i * 0.9, 1.9 - w.i * 0.25], [-3.4 + w.i * 0.6, -0.5 - w.i * 0.3], { groundY: 0, endYaw: -1.2, amplitude: 0.55 });
        if (!r.moving && t > t0 + 2.5) dance(w.a, t, w.i * 2.2, 0.8);
        w.a.setFace(w.i === 1 ? 'grin' : 'happy');
      });

      // pool party
      swimmers.forEach((s) => { s.a.root.position.set(s.x, -0.78 + Math.sin(t * 2 + s.s) * 0.04, s.z); s.a.root.rotation.y = 0.3 * Math.sin(s.s); s.a.joints.leftArm.rotation.set(-2.4 + Math.sin(t * 6 + s.s) * 0.4, 0, 0.5); s.a.joints.rightArm.rotation.set(-1.2, 0, -0.6); s.a.setFace('joy'); });
      floaties.forEach((f, i) => { f.position.y = 0.4 + Math.sin(t * 2.2 + i * 2) * 0.03; f.rotation.z = t * 0.3 * (i ? 1 : -1); });
      host.root.position.set(PX - 2.8, 0.1, PZ + 2.6); host.root.rotation.y = 0.35; cheer(host, t, 1);
      {
        const tj = S(3).t0 + 0.9, tl = tj + 0.75;
        const u = seg(t, tj, tl);
        const sx = PX + 3.6, sz = PZ + 0.3, ex = PX + 1.2, ez = PZ + 0.1;
        if (t < tl) {
          jumper.root.position.set(lerp(sx, ex, u), 0.1 + (t > tj ? Math.sin(u * Math.PI) * 1.4 - u * 0.75 : 0), lerp(sz, ez, u));
          jumper.root.rotation.y = -Math.PI / 2 + 0.6;
          if (t > tj) { jumper.joints.hips.position.y = 1.75; jumper.joints.leftLeg.rotation.x = -1.4; jumper.joints.rightLeg.rotation.x = -1.4; jumper.joints.leftArm.rotation.set(-1.0, 0, -0.5); jumper.joints.rightArm.rotation.set(-1.0, 0, 0.5); jumper.setFace('scream'); }
          else { jumper.joints.leftArm.rotation.set(-2.9, 0, 0.2); jumper.joints.rightArm.rotation.set(-2.9, 0, -0.2); jumper.setFace('grin'); }
        } else { jumper.root.position.set(ex, -0.8 + Math.sin(t * 2) * 0.04, ez); jumper.root.rotation.y = 0.2; jumper.joints.leftArm.rotation.set(-2.8, 0, 0.3); jumper.joints.rightArm.rotation.set(-2.8, 0, -0.3); jumper.setFace('joy'); }
        const su = seg(t, tl - 0.05, tl + 0.8);
        if (su > 0 && su < 1) splash.forEach((s, i) => { const a = (i / splash.length) * Math.PI * 2; const r = 0.3 + su * 1.1; s.visible = true; s.position.set(ex + Math.cos(a) * r, 0.4 + Math.sin(su * Math.PI) * (0.9 + (i % 3) * 0.3), ez + Math.sin(a) * r); s.scale.setScalar(Math.max(0.05, 1.3 * (1 - su))); });
      }

      // club
      tiles.forEach((tl) => { tl.m.emissiveIntensity = (tl.k + beat) % 4 === 0 ? 1.6 : 0.35; });
      disco.rotation.y = t * 1.2;
      clubLights.forEach((l, i) => { l.intensity = si === 6 ? 9 : 0; const a = t * 2 + i * 2.1; l.position.set(CX + Math.cos(a) * 3, 3.2, -1 + Math.sin(a) * 3); });
      beams.forEach((b, i) => { b.rotation.set(0.5 + Math.sin(t * 1.3 + i) * 0.35, 0, Math.cos(t * 1.1 + i * 1.6) * 0.6); b.rotation.y = t * 0.8 + i * 1.57; });
      grandma.root.position.set(CX, 0.08, -0.2); grandma.root.rotation.y = Math.sin(t * 2.2) * 0.35; dance(grandma, t * 1.15, 0, 1.4); grandma.setFace(Math.floor(t * 2) % 2 ? 'joy' : 'love');
      clubbers.forEach((c) => { c.a.root.position.set(c.x, 0.08, c.z); c.a.root.rotation.y = Math.sin(c.s) * 0.5; if (si === 6 && t > S(6).t0 + 1.2) shocked(c.a, t, c.s); else dance(c.a, t, c.s); if (!(si === 6 && t > S(6).t0 + 1.2)) c.a.setFace('happy'); });

      // court crowd
      crowd.forEach((c) => {
        c.a.root.position.set(c.x, c.y, c.z); c.a.root.rotation.y = Math.PI / 2 - 0.15 + (c.s % 3) * 0.08;
        if (t < (S(10).hits?.[5]?.[0] ?? S(10).t1)) { if (t >= T_LAUGH - 0.3) laugh(c.a, t, c.s); else c.a.setFace('smug'); }
        else if (t < S(12).t0) shocked(c.a, t, c.s);
        else cheer(c.a, t, c.s);
      });

      // ---- hero by segment ----
      const homeYaw = -0.28;
      if (si <= 1) {
        heroDribble(t, HX, HZ, homeYaw, [], 'right');
        hero.joints.torso.rotation.x = 0.05; hero.joints.hips.position.y = 2.0; hero.joints.leftLeg.rotation.x = 0; hero.joints.rightLeg.rotation.x = 0;
        hero.joints.rightArm.rotation.set(-0.5, 0, -0.18);
        const p = handPos(hero, 'right', _v); ball.position.set(p.x, p.y - BR * 0.9, p.z + 0.05);
        hero.setFace(si === 1 && speaking(t) ? 'talk' : 'deadpan');
        hero.joints.head.rotation.y = si === 0 ? 0.6 : 0;
      } else if (si === 2) { heroDribble(t, HX, HZ, homeYaw, hitStarts(2), 'right'); hero.setFace('angry'); }
      else if (si === 4) { heroDribble(t, HX, HZ, 0.2, [], 'right'); hero.joints.torso.rotation.x = 0.1; hero.joints.hips.position.y = 2.0; hero.joints.leftLeg.rotation.x = 0; hero.joints.rightLeg.rotation.x = 0; hero.joints.rightArm.rotation.set(-0.5, 0, -0.18); const p = handPos(hero, 'right', _v); ball.position.set(p.x, p.y - BR * 0.9, p.z + 0.05); hero.setFace(speaking(t) ? 'talk' : 'sad'); }
      else if (si === 5) { heroDribble(t, HX, HZ, 0.15, hitStarts(5), 'cross'); hero.setFace('angry'); }
      else if (si === 3 || si === 6) { hero.root.visible = false; ball.visible = false; }
      else if (si === 7) {
        // two practice shots at sunrise
        const a = S(7).t0, b = S(7).t1, mid = (a + b) / 2;
        const rim = homeHoop.rim;
        if (t < mid) heroShoot(t, HX + 0.1, HZ + 0.4, Math.PI, rim, a, a + 0.4, a + 1.0);
        else heroShoot(t, HX - 0.2, HZ + 0.6, Math.PI, rim, mid, mid + 0.35, mid + 0.9);
        hero.setFace('angry');
      } else if (si === 8) { heroDribble(t, HX, HZ, 0, hitStarts(8), 'right'); hero.setFace('angry'); }
      else if (si === 9) {
        const r = hero.walkAlongPath(t, S(9).t0, S(9).t0 + 1.6, [KX + 2.5, 2.2], [KX, -0.4], { groundY: 0, endYaw: Math.PI, amplitude: 0.5 });
        if (r.moving) { const p = handPos(hero, 'right', _v); ball.position.set(p.x, p.y - BR * 0.9, p.z); }
        else { hero.joints.rightArm.rotation.set(-0.5, 0, -0.18); const p = handPos(hero, 'right', _v); ball.position.set(p.x, p.y - BR * 0.9, p.z); }
        hero.setFace('deadpan');
      } else if (si === 10) {
        const h = S(10).hits || [];
        const tLift = h[2] ? h[2][1] : S(10).t0 + 0.5, tr = h[3] ? h[3][0] : S(10).t0 + 0.8, ts = h[5] ? h[5][0] + 0.02 : S(10).t1 - 0.2;
        if (t < tLift) heroDribble(t, KX, -0.4, Math.PI, h.slice(0, 3).map((x) => x[0] + 0.02), 'right');
        else heroShoot(t, KX, -0.4, Math.PI, courtHoop.rim, tLift, tr, ts);
        hero.setFace('angry');
        courtHoop.net.scale.y = t > ts && t < ts + 0.3 ? 1.25 : 1;
      } else {
        // 11-12: trophy
        ball.visible = false;
        hero.root.position.set(KX, 0, -0.5); hero.root.rotation.y = Math.PI / 2;
        let lift = 0;
        if (si === 12) { const d = dribble(t, hitStarts(12)); lift = 1 - d.f; }
        const armX = si === 12 ? -2.95 + lift * 0.4 : -0.55;
        hero.joints.leftArm.rotation.set(armX, 0, 0.32); hero.joints.rightArm.rotation.set(armX, 0, -0.32);
        hero.root.updateMatrixWorld(true);
        const l = handPos(hero, 'left', _v).clone(), r = handPos(hero, 'right', _w).clone();
        trophy.visible = true; trophy.position.set((l.x + r.x) / 2, (l.y + r.y) / 2 + (si === 12 ? 0.02 : -0.05), (l.z + r.z) / 2); trophy.rotation.y = Math.PI / 2;
        hero.setFace(si === 12 ? 'grin' : speaking(t) ? 'talk' : 'smug');
        const t0c = (S(10).hits?.[5]?.[0]) ?? S(11).t0;
        confetti.forEach((c) => { const u = t - t0c; if (u < 0) return; const d = c.userData; c.visible = true; c.position.set(d.x + Math.sin(u * 2 + d.ph) * 0.3, Math.max(0.05, d.y0 - u * d.sp), d.z + Math.cos(u * 1.7 + d.ph) * 0.2); c.rotation.set(u * 5 + d.ph, u * 3, d.ph); });
      }
      if (si === 10) {
        const t0c = (S(10).hits?.[5]?.[0]) ?? S(11).t0;
        confetti.forEach((c) => { const u = t - t0c; if (u < 0) return; const d = c.userData; c.visible = true; c.position.set(d.x + Math.sin(u * 2 + d.ph) * 0.3, Math.max(0.05, d.y0 - u * d.sp), d.z + Math.cos(u * 1.7 + d.ph) * 0.2); c.rotation.set(u * 5 + d.ph, u * 3, d.ph); });
      }

      // ---- camera ----
      const sh = SHOTS.find((s) => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
      const u = seg(t, sh.t0, sh.t1), e = eio(u);
      const pos = typeof sh.pos === 'function' ? sh.pos(u, e) : sh.pos;
      camera.position.set(pos[0] + Math.sin(t * 1.7) * 0.012, pos[1] + Math.cos(t * 2.1) * 0.009, pos[2]);
      camera.fov = sh.fov; camera.updateProjectionMatrix();
      camera.lookAt(sh.look[0], sh.look[1], sh.look[2]);
    },
  };
}
