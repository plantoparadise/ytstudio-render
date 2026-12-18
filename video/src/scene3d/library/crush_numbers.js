// "In this town, everyone can see their crush count" — Roblox R6 story short (vhoo createScene contract).
// Segments = queue/test_crush_numbers.json:
// 0 intro, 1 mine zero, 2 chad 47, 3 teacher 3, 4 dog 12, 5 new girl (zero), 6 only two zeros,
// 7 walked over + hi, 8 her -> 1, 9 mine -> 1, 10 chad -> 45, 11 subscribe
export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration, timings }) {
  const D = duration;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 220);

  const SEG = timings?.segments?.length >= 12 ? timings.segments : Array.from({ length: 12 }, (_, i) => ({ t0: i * 2.3, t1: i * 2.3 + 2.3 }));
  const S = (i) => SEG[i];
  const segAt = (t) => { for (let i = SEG.length - 1; i >= 0; i--) if (t >= SEG[i].t0) return i; return 0; };
  const W = timings?.words || [], WT = timings?.times || [];
  const wordT = (re, after, fb) => { for (let i = 0; i < W.length; i++) if (WT[i][0] >= after && re.test(W[i])) return WT[i][0]; return fb; };
  const T_HER = wordT(/^Her/i, S(5).t0, (S(5).t0 + S(5).t1) / 2);
  const T_HI = wordT(/^hi/i, S(7).t0, S(7).t1 - 0.6);
  const speaking = (t) => { for (const [a, b] of WT) if (t >= a && t <= b + 0.04) return true; return false; };

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const seg = (t, a, b) => clamp01((t - a) / Math.max(1e-4, b - a));
  const eio = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const eob = (u, s = 1.7) => 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
  let seed = 5;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  const mat = (hex, r = 0.8, m = 0, extra = {}) => new THREE.MeshStandardMaterial({ color: hex, roughness: r, metalness: m, ...extra });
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
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = x * 32 + 16, cy = y * 32 + 16; g.fillStyle = 'rgba(0,0,0,0.10)'; g.beginPath(); g.arc(cx + 1.5, cy + 2, 9, 0, 7); g.fill(); g.fillStyle = hi; g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.fill(); }
  }, rep);
  const sign = (text, w, h, bg, fg, border = '#111827', em = 0.3) => {
    const tex = canvasTex(1024, Math.round(1024 * h / w), (g, cw, ch) => { g.fillStyle = bg; g.fillRect(0, 0, cw, ch); g.strokeStyle = border; g.lineWidth = 26; g.strokeRect(13, 13, cw - 26, ch - 26); g.fillStyle = fg; g.font = `700 ${Math.round(ch * 0.5)}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cw / 2, ch / 2 + 6, cw - 80); });
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: em }));
  };
  const heartPath = (g, x, y, s) => { g.beginPath(); g.moveTo(x, y + s * 0.3); g.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3); g.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.75, x, y + s); g.bezierCurveTo(x, y + s * 0.75, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3); g.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3); g.fill(); };

  // ---------- crush-count badge (heart + number), cached per value ----------
  const numCache = new Map();
  const numTex = (n, hot) => {
    const key = n + (hot ? 'h' : '');
    if (!numCache.has(key)) numCache.set(key, canvasTex(512, 256, (g, w, h) => {
      g.fillStyle = 'rgba(17,24,39,0.82)'; const r = 110; g.beginPath(); g.roundRect(8, 18, w - 16, h - 36, r); g.fill();
      g.lineWidth = 12; g.strokeStyle = hot ? '#f472b6' : '#ffffff'; g.stroke();
      g.fillStyle = n === 0 ? '#94a3b8' : '#ec4899'; heartPath(g, 140, 62, 130);
      g.fillStyle = '#ffffff'; g.font = '700 150px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 340, 136);
    }));
    return numCache.get(key);
  };
  const badges = [];
  const badge = (av, hOff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), new THREE.MeshBasicMaterial({ map: numTex(0), transparent: true, depthWrite: false })); m.renderOrder = 5; scene.add(m); const b = { av, m, hOff, n: -1, pop: -9 }; badges.push(b); return b; };
  const setNum = (b, n, t, hot = false) => { if (b.n !== n) { b.m.material.map = numTex(n, hot); b.m.material.needsUpdate = true; b.n = n; } };

  // ---------- lights ----------
  const hemi = new THREE.HemisphereLight('#f4fbff', '#58b368', 1.2); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff6e5', 1.6); sun.position.set(8, 16, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
  scene.background = new THREE.Color('#7ec8ff'); scene.fog = new THREE.Fog('#bfe6ff', 28, 95);
  const DAY = { bg: new THREE.Color('#7ec8ff'), fog: new THREE.Color('#bfe6ff'), sun: new THREE.Color('#fff6e5'), sky: new THREE.Color('#f4fbff') };
  const GOLD = { bg: new THREE.Color('#ffb38a'), fog: new THREE.Color('#ffd0a8'), sun: new THREE.Color('#ffc27a'), sky: new THREE.Color('#ffe3c8') };

  // ---------- schoolyard ----------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: studs('#4caf50', '#5cc062', [147, 147]), roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  add(box(18, 0.08, 11, new THREE.MeshStandardMaterial({ map: studs('#cbd5e1', '#dbe3ec', [13, 8]), roughness: 0.9 }), 0.02), 0, 0.04, -1.2);
  const school = new THREE.Group(); school.position.set(0, 0, -9); scene.add(school);
  const sb = box(16, 5.6, 4.5, mat('#e07a5f', 0.85), 0.2); sb.position.y = 2.8; school.add(sb);
  const band = box(16.3, 0.3, 4.8, mat('#f8fafc', 0.7), 0.05); band.position.y = 5.6; school.add(band);
  for (const wy of [1.6, 3.9]) for (let i = -3; i <= 3; i++) { if (i === 0 && wy < 2) continue; const f = box(1.3, 1.2, 0.12, mat('#ffffff', 0.7), 0.04); f.position.set(i * 2.1, wy, 2.27); school.add(f); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.95), mat('#9fd7ff', 0.2, 0, { emissive: '#5ab6ff', emissiveIntensity: 0.25 })); p.position.set(i * 2.1, wy, 2.34); school.add(p); }
  const door = box(1.8, 2.3, 0.14, mat('#1d4ed8', 0.6), 0.05); door.position.set(0, 1.15, 2.28); school.add(door);
  const ss = sign('TOWN SCHOOL', 4.2, 0.85, '#facc15', '#1e3a8a', '#1e3a8a', 0.35); ss.position.set(0, 2.9, 2.32); school.add(ss);
  const pole = add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 7, 10), mat('#cbd5e1', 0.3, 0.8)), -7, 3.5, -5.6);
  const flag = add(new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.8, 8, 1), mat('#ef4444', 0.7, 0, { side: THREE.DoubleSide })), -6.33, 6.5, -5.6);
  // benches, lockers, basketball hoop, trees, clouds
  for (const [x, z, r] of [[-5.5, 0.8, 0.4], [5.8, 1.2, -0.4]]) { const g = new THREE.Group(); const seatB = box(1.8, 0.1, 0.45, mat('#b45309'), 0.03); seatB.position.y = 0.45; g.add(seatB); for (const sx of [-0.75, 0.75]) { const l = box(0.08, 0.45, 0.4, mat('#334155'), 0.02); l.position.set(sx, 0.22, 0); g.add(l); } g.rotation.y = r; add(g, x, 0, z); }
  const lockerCols = ['#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ef4444', '#06b6d4'];
  for (let i = 0; i < 8; i++) add(box(0.6, 1.9, 0.5, mat(lockerCols[i % 6], 0.6), 0.03), -4.6 + i * 0.62, 0.95, -6.35);
  const leafMats = ['#2eb85c', '#22a04f', '#3fc46a'].map((c) => mat(c, 0.85));
  const tree = (x, z, s = 1) => { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.22 * s, 1.4 * s, 10), mat('#8b5a2b')); tr.position.y = 0.7 * s; tr.castShadow = true; g.add(tr); for (const [cx, cy, cz, cr] of [[0, 1.75, 0, 0.85], [-0.45, 1.45, 0.15, 0.6], [0.47, 1.48, -0.1, 0.58], [0, 2.2, 0, 0.56]]) { const p = new THREE.Mesh(new THREE.SphereGeometry(cr * s, 14, 12), leafMats[Math.floor(rnd() * 3)]); p.position.set(cx * s, cy * s, cz * s); p.castShadow = true; g.add(p); } return add(g, x, 0, z); };
  for (const [x, z, s] of [[-10, -5, 1.3], [10, -5.5, 1.4], [-11, 2, 1.2], [11, 2.5, 1.2], [-13, -9, 1.5], [13, -10, 1.5]]) tree(x, z, s);
  const clouds = []; const cloudMat = mat('#ffffff', 0.95);
  for (let i = 0; i < 12; i++) { const g = new THREE.Group(); for (const [x, y, z, r] of [[0, 0, 0, 1.3], [-1.1, -0.25, 0.2, 0.95], [1.2, -0.2, -0.1, 1.0], [0.4, 0.5, 0, 0.8]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), cloudMat); s.position.set(x, y, z); g.add(s); } add(g, -40 + i * 7, 12 + (i % 3) * 2.2, -26 - (i % 2) * 8); g.userData.x = g.position.x; clouds.push(g); }
  for (const [x, z, r] of [[-35, -55, 18], [0, -60, 22], [35, -55, 18]]) { const h = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 14), mat('#3fa34d', 0.95)); h.position.set(x, -r * 0.45, z); h.scale.set(1.6, 0.8, 1); scene.add(h); }
  // hearts particles
  const heartTex = canvasTex(128, 128, (g) => { g.fillStyle = '#ff4fa3'; heartPath(g, 64, 14, 100); });
  const hearts = []; for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false })); s.userData = { ox: (rnd() - 0.5) * 2.4, oz: -0.4 - rnd() * 0.8, sp: 0.5 + rnd() * 0.6, ph: rnd() * 6.28, d: rnd() * 1.6, sc: 0.12 + rnd() * 0.12 }; s.visible = false; scene.add(s); hearts.push(s); }

  // blocky school dog
  const dog = new THREE.Group(); const fur = mat('#d6a46b', 0.85), dark = mat('#7c4a24', 0.85);
  const db = box(0.75, 0.38, 0.36, fur, 0.1); db.position.y = 0.45; dog.add(db);
  const dhd = box(0.36, 0.34, 0.34, fur, 0.1); dhd.position.set(0.48, 0.68, 0); dog.add(dhd);
  const snout = box(0.16, 0.14, 0.2, mat('#f1d3a8'), 0.05); snout.position.set(0.7, 0.62, 0); dog.add(snout);
  const nose = box(0.06, 0.06, 0.08, mat('#111827'), 0.02); nose.position.set(0.79, 0.66, 0); dog.add(nose);
  for (const sz of [-0.11, 0.11]) { const e = box(0.04, 0.06, 0.06, mat('#111827'), 0.02); e.position.set(0.66, 0.76, sz); dog.add(e); const ear = box(0.1, 0.18, 0.06, dark, 0.03); ear.position.set(0.42, 0.86, sz * 1.5); dog.add(ear); }
  const legs = []; for (const [lx, lz] of [[-0.25, -0.12], [-0.25, 0.12], [0.25, -0.12], [0.25, 0.12]]) { const l = box(0.11, 0.3, 0.11, fur, 0.03); l.position.set(lx, 0.15, lz); dog.add(l); legs.push(l); }
  const tail = box(0.22, 0.07, 0.07, dark, 0.03); tail.position.set(-0.44, 0.6, 0); dog.add(tail);
  dog.rotation.y = -Math.PI / 2 + 0.5; add(dog, -1.5, 0.08, 1.2);

  // ---------- cast ----------
  const A = (spec, name) => { const a = avatarKit.createAvatar({ skin: '#f6d2aa', pants: '#334155', shoe: '#f8fafc', ...spec }, { name }); scene.add(a.root); return a; };
  const me = A({ shirt: '#64748b', shirtStyle: 'hoodie', longSleeve: true, drawstrings: '#e2e8f0', hair: 'messy', hairColor: '#3b2414', pants: '#1e293b', height: 0.95 }, 'me');
  const chad = A({ shirt: '#dc2626', accent: '#ffffff', shirtStyle: 'zip_hoodie', longSleeve: true, drawstrings: '#fff', hair: 'spiky', hairColor: '#f3d18c', sunglasses: true, height: 1.08, skin: '#e5b887' }, 'chad');
  chad.rig.scale.x *= 1.15;
  const teacher = A({ shirt: '#0f766e', shirtStyle: 'sweater', longSleeve: true, hair: 'bob', hairColor: '#7c2d12', glasses: '#334155', pants: '#475569', height: 1.0 }, 'teacher');
  const girl = A({ shirt: '#facc15', accent: '#f97316', shirtStyle: 'sweater', longSleeve: true, hair: 'long', hairColor: '#5b3a29', pants: '#60a5fa', height: 0.94, skin: '#f8d9b8' }, 'girl');
  const fans = [
    { shirt: '#f472b6', shirtStyle: 'tee', hair: 'pigtails', hairColor: '#7c2d12' }, { shirt: '#a855f7', shirtStyle: 'stripes', accent: '#f0abfc', hair: 'ponytail', hairColor: '#111827', skin: '#8d5534' },
    { shirt: '#fb7185', shirtStyle: 'sweater', longSleeve: true, hair: 'bob', hairColor: '#e9c46a' }, { shirt: '#38bdf8', shirtStyle: 'tee', hair: 'buns', hairColor: '#1c1917', skin: '#c68642' },
  ].map((s, i) => A({ ...s, height: 0.93 }, 'fan' + i));
  const kids = [
    { shirt: '#22c55e', shirtStyle: 'hoodie', longSleeve: true, hat: 'cap', hatColor: '#1d4ed8' }, { shirt: '#f97316', shirtStyle: 'tee', hair: 'afro', hairColor: '#1c1917', skin: '#8d5534' },
    { shirt: '#3b82f6', shirtStyle: 'plaid', longSleeve: true, hair: 'short', hairColor: '#3f2a1d' }, { shirt: '#e11d48', shirtStyle: 'tee', hair: 'spiky', hairColor: '#111827', skin: '#c68642' },
    { shirt: '#14b8a6', shirtStyle: 'hoodie', longSleeve: true, hat: 'beanie', hatColor: '#facc15' }, { shirt: '#8b5cf6', shirtStyle: 'sweater', longSleeve: true, hair: 'bob', hairColor: '#111827' },
  ].map((s, i) => A({ ...s, height: 0.9 + (i % 3) * 0.03 }, 'kid' + i));
  const POS = {
    me: [0, 0.08, 0.2], chad: [3.6, 0.08, -1.6], teacher: [-3.4, 0.08, -1.8],
    fans: [[2.7, -0.7], [4.5, -0.8], [2.9, -2.6], [4.4, -2.7]],
    kids: [[-2.3, 0.45], [-0.75, 0.35], [-6.5, -2.5], [6.6, -3.2], [-5.8, -4.6], [1.2, -4.4]],
  };
  const kidNums = [2, 5, 1, 8, 4, 3];
  const bMe = badge(me, 0.42), bChad = badge(chad, 0.42), bTeach = badge(teacher, 0.42), bGirl = badge(girl, 0.42);
  const bDog = { av: null, m: new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), new THREE.MeshBasicMaterial({ map: numTex(12), transparent: true, depthWrite: false })), n: 12 };
  bDog.m.renderOrder = 5; scene.add(bDog.m);
  const bKids = kids.map((k, i) => { const b = badge(k, 0.42); setNum(b, kidNums[i]); return b; });
  const bFans = fans.map((f, i) => { const b = badge(f, 0.42); setNum(b, [6, 2, 9, 4][i]); return b; });

  // ---------- shots ----------
  const SHOTS = [];
  const shot = (t0, t1, pos, look, fov = 44) => SHOTS.push({ t0, t1, pos, look, fov });
  const L = (a, b) => (u, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)];
  const GX = 2.1, GZ = 1.0; // girl's spot
  const MEX = 1.0, MEZ = 0.75; // where I walk to
  shot(0, S(1).t0, L([0.4, 6.2, 12.5], [0.2, 3.9, 9.6]), [0.3, 1.3, -1.4], 50);
  shot(S(1).t0, S(2).t0, L([0.2, 1.75, 3.7], [0.15, 1.72, 3.2]), [0, 1.62, 0.2], 40);
  shot(S(2).t0, S(3).t0, L([3.9, 0.95, 3.1], [3.8, 1.0, 2.6]), [3.6, 1.85, -1.6], 48);
  shot(S(3).t0, S(4).t0, L([-3.1, 1.75, 1.8], [-3.15, 1.72, 1.4]), [-3.4, 1.7, -1.8], 40);
  shot(S(4).t0, S(5).t0, L([-1.0, 1.05, 4.6], [-1.1, 1.0, 4.0]), [-1.4, 0.9, 1.4], 44);
  shot(S(5).t0, T_HER, (u, e) => [lerp(7.2, 4.2, e), 1.6, lerp(6.8, 5.6, e)], [3.2, 1.2, 1.4], 46);
  shot(T_HER, S(6).t0, L([GX + 0.3, 1.72, GZ + 3.4], [GX + 0.25, 1.7, GZ + 2.9]), [GX, 1.6, GZ], 40);
  shot(S(6).t0, S(7).t0, L([1.05, 1.7, 7.2], [1.05, 1.6, 6.4]), [1.05, 1.35, 0.6], 44);
  shot(S(7).t0, S(8).t0, L([1.6, 1.5, 5.0], [1.55, 1.5, 4.4]), [1.5, 1.3, 0.9], 42);
  shot(S(8).t0, S(9).t0, L([GX - 0.9, 1.75, GZ + 2.9], [GX - 0.8, 1.72, GZ + 2.5]), [GX, 1.6, GZ], 40);
  shot(S(9).t0, S(10).t0, L([MEX + 0.9, 1.78, MEZ + 2.9], [MEX + 0.8, 1.75, MEZ + 2.5]), [MEX, 1.62, MEZ], 40);
  shot(S(10).t0, S(11).t0, L([3.9, 1.6, 2.2], [3.85, 1.65, 1.8]), [3.6, 1.8, -1.6], 42);
  shot(S(11).t0, D + 1, L([1.55, 1.6, 5.8], [1.55, 1.55, 5.1]), [1.55, 1.4, 0.85], 42);

  const all = [me, chad, teacher, girl, ...fans, ...kids];
  return {
    scene, camera,
    update(t) {
      const si = segAt(t);
      // golden hour from the first "hi"
      const g = seg(t, S(7).t0, S(9).t1);
      scene.background.lerpColors(DAY.bg, GOLD.bg, g); scene.fog.color.lerpColors(DAY.fog, GOLD.fog, g);
      sun.color.lerpColors(DAY.sun, GOLD.sun, g); hemi.color.lerpColors(DAY.sky, GOLD.sky, g);
      sun.position.set(lerp(8, -10, g), lerp(16, 7, g), 10);
      for (let i = 0; i < clouds.length; i++) clouds[i].position.x = clouds[i].userData.x + Math.sin(t * 0.15 + i) * 1.2;
      flag.rotation.y = Math.sin(t * 3) * 0.15;

      all.forEach((a, i) => { a.resetPose(); a.applyIdleBreathing(t, i * 1.37); a.root.rotation.set(0, 0, 0); });
      // background kids chatting
      kids.forEach((k, i) => { const [x, z] = POS.kids[i]; k.root.position.set(x, 0.08, z); k.root.rotation.y = Math.atan2(-x * 0.2, 1) + (i % 2 ? 0.6 : -0.6); k.setFace(['happy', 'grin', 'neutral', 'happy', 'joy', 'neutral'][i]); if (i < 2) { k.joints.rightArm.rotation.set(-0.9, 0, -0.1); k.joints.torso.rotation.x = 0.3; k.root.rotation.y = Math.atan2(-1.5 - x, 1.2 - z); } });
      // dog wags, kids pet it
      tail.rotation.y = Math.sin(t * 14) * 0.6; dhd.rotation.z = Math.sin(t * 3) * 0.08;
      // chad + fans
      chad.root.position.set(...POS.chad); chad.root.rotation.y = -0.15;
      chad.joints.leftArm.rotation.set(-0.2, 0, 1.4 + Math.sin(t * 5) * 0.08); chad.joints.rightArm.rotation.set(-0.2, 0, -1.4 - Math.sin(t * 5) * 0.08);
      chad.setFace(si >= 10 ? 'shock' : 'smug');
      fans.forEach((f, i) => {
        const [x, z] = POS.fans[i]; f.root.position.set(x, 0.08, z); f.root.rotation.y = Math.atan2(POS.chad[0] - x, POS.chad[2] - z);
        f.joints.leftArm.rotation.set(-2.5 + Math.sin(t * 7 + i) * 0.3, 0, 0.3); f.joints.rightArm.rotation.set(-2.5 - Math.sin(t * 7 + i) * 0.3, 0, -0.3);
        f.setFace('love');
        if (si >= 10 && i < 2) { // two fans turn toward the new couple
          const u = seg(t, S(10).t0 + 0.4, S(10).t0 + 0.9); f.root.rotation.y = lerp(f.root.rotation.y, Math.atan2(1.5 - x, 0.9 - z), u);
          f.joints.leftArm.rotation.set(-0.3, 0, 0.1); f.joints.rightArm.rotation.set(-0.3, 0, -0.1); f.setFace('blushing');
        }
      });
      // teacher
      teacher.root.position.set(...POS.teacher); teacher.root.rotation.y = 0.35;
      teacher.joints.rightArm.rotation.set(-1.2, 0, -0.2); teacher.setFace(si === 3 ? 'smug' : 'neutral');
      // girl: walks in, stands; turns to me after "hi"
      const gw = girl.walkAlongPath(t, S(5).t0 + 0.1, T_HER - 0.05, [7.5, 2.6], [GX, GZ], { groundY: 0.08, endYaw: 0.1, amplitude: 0.5 });
      if (t < S(5).t0) girl.root.position.set(30, 0, 0);
      if (!gw.moving && t >= T_HER) {
        girl.setFace(si === 5 || si === 6 ? 'sad' : si >= 8 ? 'blushing' : 'neutral');
        if (si >= 7) { const u = seg(t, T_HI, T_HI + 0.4); girl.root.rotation.y = lerp(0.1, -1.0, u); }
        if (si >= 8) { girl.joints.rightArm.rotation.set(-0.6, 0, -0.5); girl.joints.leftArm.rotation.set(-0.6, 0, 0.5); }
      } else girl.setFace('neutral');
      // me: alone, then walk over and say hi
      if (si < 7) { me.root.position.set(...POS.me); me.root.rotation.y = si === 6 ? 0.6 : 0; me.setFace(si === 1 ? 'deadpan' : si === 6 ? 'worried' : 'neutral'); me.joints.head.rotation.x = si === 1 ? 0.18 : 0; }
      else {
        const w = me.walkAlongPath(t, S(7).t0, T_HI - 0.15, [POS.me[0], POS.me[2]], [MEX, MEZ], { groundY: 0.08, endYaw: 1.05, amplitude: 0.45 });
        if (!w.moving && t >= T_HI - 0.15) {
          me.root.rotation.y = 1.05;
          if (si === 7) { me.joints.rightArm.rotation.set(-2.6, 0, -0.35 + Math.sin(t * 12) * 0.25); me.setFace(speaking(t) ? 'talk' : 'happy'); }
          else me.setFace(si >= 9 ? 'love' : 'happy');
          if (si >= 11) { me.root.rotation.y = 0.55; girl.root.rotation.y = -0.55; }
        } else me.setFace('worried');
      }

      // badges: numbers + pops
      const popAt = (b, tn) => (t >= tn ? eob(seg(t, tn, tn + 0.35)) : 1);
      setNum(bMe, t >= S(9).t0 + 0.25 ? 1 : 0, t, t >= S(9).t0 + 0.25);
      setNum(bGirl, t >= S(8).t0 + 0.45 ? 1 : 0, t, t >= S(8).t0 + 0.45);
      setNum(bChad, t >= S(10).t0 + 0.55 ? (t >= S(10).t0 + 0.8 ? 45 : 46) : 47);
      setNum(bTeach, 3);
      for (const b of [bMe, bGirl, bChad, bTeach, ...bKids, ...bFans]) {
        const p = b.av.root.position; const h = b.av.height || 1.8;
        b.m.position.set(p.x, p.y + h + b.hOff, p.z); b.m.quaternion.copy(camera.quaternion); b.m.visible = p.x < 20;
        b.m.scale.setScalar(1);
      }
      bMe.m.scale.setScalar(Math.max(0.01, popAt(bMe, S(9).t0 + 0.25)) * (si === 1 ? 1.15 : 1));
      bGirl.m.scale.setScalar(Math.max(0.01, popAt(bGirl, S(8).t0 + 0.45)));
      bChad.m.scale.setScalar(si === 2 ? 1.2 : 1);
      bDog.m.position.set(dog.position.x + 0.2, 1.35, dog.position.z); bDog.m.quaternion.copy(camera.quaternion); bDog.m.scale.setScalar(si === 4 ? 1.1 : 1);
      // hearts around the couple
      const h0 = S(8).t0 + 0.45;
      hearts.forEach((s) => { const d = s.userData; const u = t - h0 - d.d; s.visible = u > 0; if (!s.visible) return; const y = 0.9 + ((u * d.sp) % 2.2); s.position.set(1.55 + d.ox + Math.sin(u * 2 + d.ph) * 0.1, y, 0.9 + d.oz); s.scale.setScalar(d.sc * (1 - ((u * d.sp) % 2.2) / 2.6) * 1.3); });

      // camera
      const sh = SHOTS.find((s) => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
      const u = seg(t, sh.t0, sh.t1), e = eio(u);
      const pos = typeof sh.pos === 'function' ? sh.pos(u, e) : sh.pos;
      camera.position.set(pos[0] + Math.sin(t * 1.7) * 0.012, pos[1] + Math.cos(t * 2.1) * 0.009, pos[2]);
      camera.fov = sh.fov; camera.updateProjectionMatrix(); camera.lookAt(sh.look[0], sh.look[1], sh.look[2]);
      // re-face badges after the camera moved
      for (const b of [bMe, bGirl, bChad, bTeach, ...bKids, ...bFans]) b.m.quaternion.copy(camera.quaternion);
      bDog.m.quaternion.copy(camera.quaternion);
    },
  };
}
