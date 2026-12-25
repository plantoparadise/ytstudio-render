// "Chili 1 / 10 / 100 / 1000": four peppers from tiny to glowing on a snowy Christmas terrace.
// Tear -> sweat -> steam from the ears -> fire breath. Hussly eats the last one like a carrot, then finds his cocoa too hot (he blows on it since frame 0).
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, noise1 } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, put = H.put, std = H.std, box = H.box;
  let sd = 4242; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);

  // ================= the place: a sunny, snowy Christmas yard with a log cabin =================
  const set = H.group();
  { const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, map: H.tex(64, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h * 0.55); q.addColorStop(0, '#2f7fd6'); q.addColorStop(0.7, '#86c4f4'); q.addColorStop(1, '#ffe2c4'); g.fillStyle = q; g.fillRect(0, 0, w, h); }) })); set.add(sky); }
  const light = H.rig(set, { key: '#ffe8c4', k: 2.0, rim: '#bcd8ff', r: 1.4, fill: 0.62, top: '#dcecff', low: '#a9b7cf', at: [2.5, 4.5, 3.5], front: 0.85 });
  const snowT = H.tex(512, 512, (g, w) => { g.fillStyle = '#d5e2f2'; g.fillRect(0, 0, w, w); for (let i = 0; i < 1100; i++) { g.fillStyle = ['rgba(255,255,255,.5)', 'rgba(150,175,215,.22)', 'rgba(255,255,255,.3)'][i % 3]; g.beginPath(); g.arc(rnd() * w, rnd() * w, 1 + rnd() * 6, 0, 7); g.fill(); } }, [20, 20]);
  const snow = std('#ffffff', { map: snowT, roughness: 0.95 }), snowW = std('#eef4fd', { roughness: 0.9 });
  put(set, new THREE.PlaneGeometry(120, 120), snow).rotation.x = -Math.PI / 2;
  const lump = (x, z, sx, sy, sz, p = set, y = 0) => { const o = put(p, new THREE.SphereGeometry(1, 20, 14), snowW, x, y, z); o.scale.set(sx, sy, sz); return o; };
  for (const [x, z, a, b] of [[-1.7, -1.6, 0.6, 0.16], [1.9, -1.9, 0.7, 0.2], [-0.2, -3.3, 0.9, 0.18], [2.9, -3.8, 1.3, 0.4], [-3.4, -4.2, 1.5, 0.45]]) lump(x, z, a, b, a * 0.7);
  // log cabin on the left, with a lit window, red door, wreath and snowy roof
  { const c = H.group(set); c.position.set(-1.45, 0, -4.3); c.rotation.y = 0.18;
    const logM = std('#9a6134', { roughness: 0.9 }), logD = std('#7e4c29', { roughness: 0.9 }), end = std('#d9a86c');
    for (let i = 0; i < 11; i++) { const l = put(c, new THREE.CylinderGeometry(0.11, 0.11, 2.7, 14), [i % 2 ? logM : logD, end, end], 0, 0.11 + i * 0.19, 0); l.rotation.z = Math.PI / 2; }
    const gl = std('#ffd27a', { emissive: '#ffb33a', emissiveIntensity: 0.9 });
    const win = (x, y) => { put(c, box(0.6, 0.58, 0.05), std('#f4efe4'), x, y, 0.12); put(c, box(0.48, 0.46, 0.05), gl, x, y, 0.14); put(c, box(0.04, 0.48, 0.04), std('#f4efe4'), x, y, 0.17); put(c, box(0.5, 0.04, 0.04), std('#f4efe4'), x, y, 0.17); lump(x, 0.2, 0.34, 0.06, 0.1, c, y - 0.31); };
    win(0.55, 1.18);
    put(c, box(0.66, 1.35, 0.07), std('#c23a32', { roughness: 0.6 }), -0.55, 0.68, 0.13); put(c, new THREE.SphereGeometry(0.035, 10, 8), std('#f0c657', { metalness: 0.7, roughness: 0.3 }), -0.33, 0.65, 0.2);
    put(c, new THREE.TorusGeometry(0.17, 0.055, 10, 28), std('#2f7d45', { roughness: 1 }), -0.55, 1.08, 0.2); put(c, new THREE.SphereGeometry(0.05, 10, 8), std('#e0342c'), -0.55, 0.91, 0.25);
    const roofM = std('#8d3f34'); for (const s of [-1, 1]) { const r = put(c, box(1.75, 0.1, 0.9), roofM, s * 0.73, 2.5, 0.05); r.rotation.z = s * -0.52; const t = put(c, box(1.8, 0.13, 0.96, 0.06), snowW, s * 0.73, 2.61, 0.05); t.rotation.z = s * -0.52; for (let i = 0; i < 9; i++) put(c, new THREE.ConeGeometry(0.03, 0.12 + (i % 3) * 0.05, 8), std('#dff2ff', { roughness: 0.2 }), s * (0.12 + i * 0.17), 2.86 - (0.12 + i * 0.17) * 0.573 - 0.1, 0.5).rotation.x = Math.PI; }
    const gs = new THREE.Shape(); gs.moveTo(-1.3, 0); gs.lineTo(1.3, 0); gs.lineTo(0, 0.76); gs.closePath(); put(c, new THREE.ShapeGeometry(gs), logD, 0, 2.06, 0.03);
    put(c, box(0.3, 0.6, 0.3), std('#a5564a'), 0.8, 2.9, -0.1); lump(0.8, -0.1, 0.2, 0.08, 0.2, c, 3.2);
  }
  // pines with snow and coloured bulbs
  const BULB = ['#ff4040', '#ffd23c', '#3cc8ff', '#62e06a', '#ff7ad0'], bulbs = BULB.map((c) => std(c, { emissive: c, emissiveIntensity: 1.1 }));
  const pine = (x, z, k, lit) => { const t = H.group(set); t.position.set(x, 0, z); t.scale.setScalar(k); put(t, new THREE.CylinderGeometry(0.1, 0.14, 0.5, 10), std('#6d452a'), 0, 0.25, 0); const m = std('#2f7a52', { roughness: 1 }); for (let i = 0; i < 4; i++) { const r = 0.8 - i * 0.16, y = 0.75 + i * 0.45; put(t, new THREE.ConeGeometry(r, 0.75, 16), m, 0, y, 0); put(t, new THREE.ConeGeometry(r * 0.55, 0.36, 16), snowW, 0, y + 0.22, 0); if (lit) for (let n = 0; n < 7; n++) { const a = n * 0.9 + i; put(t, new THREE.SphereGeometry(0.05, 10, 8), bulbs[(n + i) % 5], Math.sin(a) * r * 0.82, y - 0.27, Math.cos(a) * r * 0.82); } } return t; };
  pine(1.15, -3.1, 1.05, true); pine(2.1, -4.6, 1.3, false); pine(0.45, -6.5, 1.5, false); pine(-3.6, -6, 1.7, false); pine(3.7, -7, 1.9, false); pine(-1.1, -9, 2.0, false); pine(2.2, -10, 2.2, false);
  // distant snowy hills, fence, presents
  for (const [x, z, sx, sy] of [[-9, -22, 9, 2.6], [6, -26, 12, 3.4], [18, -30, 10, 3]]) lump(x, z, sx, sy, 3);
  { const w = std('#a9713f'); for (let i = 0; i < 9; i++) { const x = 0.5 + i * 0.42; put(set, box(0.1, 0.72, 0.1), w, x, 0.36, -2.6); lump(x, -2.6, 0.08, 0.06, 0.08, set, 0.74); } for (const y of [0.32, 0.6]) put(set, box(3.5, 0.08, 0.05), w, 2.18, y, -2.6); }
  const present = (x, z, s, c, r) => { const p = H.group(set); p.position.set(x, 0, z); p.rotation.y = r; put(p, box(s, s, s, 0.02), std(c, { roughness: 0.5 }), 0, s / 2, 0); const rb = std('#ffd84a', { roughness: 0.4 }); put(p, box(s * 0.16, s * 1.02, s * 1.02, 0.005), rb, 0, s / 2, 0); put(p, box(s * 1.02, s * 1.02, s * 0.16, 0.005), rb, 0, s / 2, 0); for (const q of [-1, 1]) put(p, new THREE.TorusGeometry(s * 0.13, s * 0.04, 8, 16), rb, q * s * 0.12, s * 1.08, 0).rotation.set(0, 0, q * 0.6); };
  present(-1.15, -1.1, 0.34, '#d93a3a', 0.4); present(-0.85, -1.55, 0.26, '#2f9d6a', -0.3); present(1.35, -1.45, 0.4, '#3567c9', -0.5);
  // string of lights high up
  for (let i = 0; i < 17; i++) { const x = -2 + i * 0.25, y = 2.36 - Math.sin(((i % 8) / 8) * Math.PI) * 0.16; put(set, new THREE.SphereGeometry(0.038, 10, 8), bulbs[i % 5], x, y, -1.9).scale.y = 1.4; if (i < 16) { const nx = x + 0.25, ny = 2.36 - Math.sin((((i + 1) % 8) / 8) * Math.PI) * 0.16; const w = put(set, new THREE.CylinderGeometry(0.006, 0.006, Math.hypot(0.25, ny - y), 4), std('#26352c'), (x + nx) / 2, (y + ny) / 2 + 0.04, -1.9); w.rotation.z = Math.atan2(ny - y, 0.25) + Math.PI / 2; } }
  const flakes = Array.from({ length: 70 }, () => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.008 + rnd() * 0.008, 6, 5), new THREE.MeshBasicMaterial({ color: '#ffffff' })); o.k = [rnd(), rnd(), rnd()]; scene.add(o); return o; });

  // ================= table =================
  const TOP = 0.5, TZ = 0.86, PZ = 0.22;
  { const t = H.table({ x: 0.1, y: TOP - 0.012, z: TZ, w: 1.9, d: 0.6 });
    const ck = H.tex(256, 256, (g, w) => { g.fillStyle = '#c8332c'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(255,240,220,.3)'; for (let i = 0; i < 8; i += 2) { g.fillRect(i * 32, 0, 32, w); g.fillRect(0, i * 32, w, 32); } }, [3, 1]);
    const cloth = std('#ffffff', { map: ck, roughness: 0.95 }); put(t, box(1.94, 0.024, 0.64, 0.01), cloth, 0, TOP - 0.01, 0); put(t, box(1.94, 0.14, 0.012, 0.004), cloth, 0, TOP - 0.08, 0.325); }

  // ================= peppers: origin = where the hand holds the stem, the pod grows along +y =================
  const SPEC = [ { len: 0.13, r: 0.034, col: '#4cc43a', glow: 0.12 }, { len: 0.2, r: 0.045, col: '#ff8a14', glow: 0.18 }, { len: 0.29, r: 0.054, col: '#e81818', glow: 0.22 }, { len: 0.34, r: 0.072, col: '#ff2a08', glow: 1.0 } ];
  const softT = H.tex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.45, 'rgba(255,255,255,.4)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  const hardT = H.tex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.62, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  function podGeo(len, r, keep) { // curved tapering pod, cut after the fraction `keep`
    const N = 26, M = 20, pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const u = (i / N) * keep, rr = r * Math.min(1, 0.55 + u * 4) * Math.pow(Math.max(0, 1 - Math.pow(u, 2.3)), 0.75) + 0.001, cx = 0.3 * len * u * u, y = 0.05 + u * len;
      for (let j = 0; j <= M; j++) { const a = (j / M) * 6.2832; pos.push(cx + Math.cos(a) * rr, y, Math.sin(a) * rr); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function pepper(i) {
    const s = SPEC[i], g = H.group(); const m = std(s.col, { roughness: 0.22, emissive: s.col, emissiveIntensity: s.glow });
    const KEEP = [1, 0.7, 0.46, 0.22], pods = KEEP.map((k) => put(g, podGeo(s.len, s.r, k), m));
    const flesh = std('#ffd9a0', { emissive: '#ff9a30', emissiveIntensity: 0.35, roughness: 0.6, side: THREE.DoubleSide });
    const cuts = KEEP.map((k) => { const rr = s.r * Math.pow(Math.max(0, 1 - Math.pow(k, 2.3)), 0.75); const d = put(g, new THREE.CircleGeometry(Math.max(0.006, rr), 18), flesh, 0.3 * s.len * k * k, 0.05 + k * s.len, 0); d.rotation.x = -Math.PI / 2; return d; });
    const green = std('#2f7d2a', { roughness: 0.6 }); put(g, new THREE.CylinderGeometry(s.r * 0.2, s.r * 0.14, 0.085, 10), green, 0, 0.012, 0); put(g, new THREE.SphereGeometry(s.r * 0.72, 16, 10), green, 0, 0.055, 0).scale.y = 0.42;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softT, color: '#ff6a10', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); halo.position.set(0.02, 0.05 + s.len * 0.45, -0.05); g.add(halo); g.halo = halo;
    g.bite = (n) => { pods.forEach((p, k) => { p.visible = k === n; }); cuts.forEach((c, k) => { c.visible = k === n && n > 0; }); if (n > 3) { pods.forEach((p) => (p.visible = false)); cuts.forEach((c) => (c.visible = false)); } };
    g.glowAt = (t, u) => { m.emissiveIntensity = s.glow * (1 + 0.25 * Math.sin(t * 9)) + u * 0.3; const h = i === 3 ? 0.55 + 0.12 * Math.sin(t * 7) + u * 0.25 : u * 0.45; halo.material.opacity = h; halo.visible = h > 0.01; halo.scale.set(s.len * 1.25 + u * 0.1, s.len * 1.8 + u * 0.1, 1); };
    g.bite(0); return g;
  }
  const fist = H.group(); { const sk = std('#dba673', { roughness: 0.7 }); put(fist, box(0.105, 0.075, 0.1, 0.03), sk, 0, -0.012, 0); for (let i = 0; i < 3; i++) put(fist, box(0.03, 0.068, 0.03, 0.014), sk, -0.033 + i * 0.033, -0.014, 0.055); put(fist, new THREE.CapsuleGeometry(0.019, 0.045, 4, 10), sk, 0.045, 0.022, 0.045).rotation.z = 1.25; }
  const holdIt = (p) => { fist.visible = false; /* the farmer has plain Roblox block hands: no fingers */ fist.position.copy(p.position); fist.quaternion.copy(p.quaternion); };
  // blocks with the numbers
  const NAMES = ['1', '10', '100', '1000'], X = [-0.48, -0.16, 0.17, 0.52], BH = 0.14;
  X.forEach((x, i) => { const g = H.group(); g.position.set(x, TOP, TZ); put(g, box(0.27, BH, 0.18, 0.035), std('#8a5a32', { roughness: 0.6 }), 0, BH / 2, 0);
    const lt = H.tex(192, 112, (c, w, h) => { c.fillStyle = '#fff6e2'; c.fillRect(0, 0, w, h); c.fillStyle = i === 3 ? '#d5201c' : '#2a2018'; c.font = '900 78px Fredoka, Baloo, Arial Rounded MT Bold, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(NAMES[i], w / 2, h / 2 + 5); });
    const l = put(g, new THREE.PlaneGeometry(0.21, 0.115), std('#ffffff', { map: lt, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0.3 }), 0, BH / 2, 0.0915); l.castShadow = false; });
  const peps = X.map((x, i) => pepper(i));
  const onBlock = (i) => { const p = peps[i]; p.position.set(X[i] - 0.01, TOP + BH + 0.012, TZ); p.rotation.set(0, 0, i === 3 ? -0.12 : -0.18); };

  // ================= people =================
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const hatY = pal.hat.position.y;

  // Hussly's mug of cocoa
  const mug = H.group(); { const m = std('#1fb0a6', { roughness: 0.3 }), w = std('#fff8ec');
    put(mug, new THREE.CylinderGeometry(0.1, 0.09, 0.2, 28), m); put(mug, new THREE.CylinderGeometry(0.1015, 0.0985, 0.05, 28), w, 0, 0.02, 0); put(mug, new THREE.TorusGeometry(0.055, 0.019, 10, 24), m, 0.11, 0, 0);
    put(mug, new THREE.CylinderGeometry(0.09, 0.09, 0.012, 24), std('#6b3a1e', { roughness: 0.25 }), 0, 0.1, 0); for (let i = 0; i < 4; i++) put(mug, box(0.04, 0.035, 0.04, 0.012), w, Math.cos(i * 1.8) * 0.042, 0.112, Math.sin(i * 1.8) * 0.042).rotation.y = i; }
  const dotT = H.tex(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.6, 'rgba(255,255,255,.8)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
  const mugSteam = H.puffs(9, '#ffffff'), breath = H.puffs(10, '#eaf6ff');
  const gust = Array.from({ length: 10 }, () => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotT, color: '#ffffff', transparent: true, depthWrite: false })); scene.add(o); return o; });

  // ================= marks and effects =================
  const onHead = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); pal.parts.head.add(o); return o; };
  const water = std('#4fc3ff', { roughness: 0.08, emissive: '#2aa0ff', emissiveIntensity: 0.55 });
  const drop = () => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), water); g.add(a); const c = new THREE.Mesh(new THREE.ConeGeometry(0.86, 1.6, 16), water); c.position.y = 1.15; g.add(c); return g; };
  const tear = drop(); pal.parts.head.add(tear); const tearTrail = onHead(box(0.045, 1, 0.012, 0.005), water, 0.36, -0.2, 0.655);
  const sweat = [[-0.5, 0.2], [0.52, 0.24], [-0.28, 0.3], [0.3, 0.32], [-0.6, -0.12], [0.62, -0.08]].map(([x, y]) => { const d = drop(); d.k = [x, y]; pal.parts.head.add(d); return d; });
  const fly = Array.from({ length: 14 }, () => { const d = drop(); d.k = [rnd(), rnd(), rnd()]; scene.add(d); return d; });
  const jets = [-1, 1].map((s) => Array.from({ length: 16 }, () => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: softT, color: '#ffffff', transparent: true, depthWrite: false })); o.k = [rnd(), rnd()]; o.side = s; scene.add(o); return o; }));
  const sootT = H.tex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); for (let i = 0; i < 26; i++) { const x = 64 + Math.cos(i * 2.4) * (i * 1.7), y = 64 + Math.sin(i * 2.4) * (i * 1.1), q = g.createRadialGradient(x, y, 0, x, y, 18); q.addColorStop(0, 'rgba(15,10,8,.6)'); q.addColorStop(1, 'rgba(15,10,8,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } });
  const sootM = new THREE.MeshBasicMaterial({ map: sootT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 });
  const soot = [[-0.43, -0.22, 0.42, 0.34], [0.45, -0.2, 0.4, 0.42], [-0.3, -0.56, 0.4, 0.22]].map(([x, y, w, h]) => onHead(new THREE.PlaneGeometry(w, h), sootM, x, y, 0.648));
  const skins = []; pal.parts.head.traverse((o) => { if (o.isMesh && o.material?.color && !Array.isArray(o.material) && o.material.color.getHexString() === new THREE.Color('#dba673').getHexString()) { o.material = o.material.clone(); skins.push([o.material, o.material.color.clone()]); } });
  const HOT = new THREE.Color('#e23a24'), setHot = (u) => skins.forEach(([m, c]) => m.color.copy(c).lerp(HOT, u));
  // fire breath: a jet of flame balls, straight from the mouth
  const flames = Array.from({ length: 46 }, (_, i) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: hardT, color: '#ff8a10', transparent: true, depthWrite: false })); o.k = [rnd(), rnd(), rnd()]; o.renderOrder = 5 + (i % 3); scene.add(o); return o; });
  const fireL = new THREE.PointLight('#ff7a20', 0, 6, 1.5); scene.add(fireL);
  const flare = H.fire(0.34, { logs: false }), smoke = H.puffs(14, '#6a6a74'), hatSmoke = H.puffs(9, '#9a9aa4'), crumbs = H.bits(14, '#ff5a20', 0.016), stars = H.sparkles(8);

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0011 };
  const cam = (t, p, l, fov, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); };
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const WIDE = [[0.04, 1.3, 4.8], [0.04, 1.13, 0]], MED = [[-0.04, 1.34, 3.85], [-0.04, 1.29, 0]], CLOSE = [[-0.03, 1.38, 3.45], [-0.03, 1.34, 0]];

  // step times
  const T = [2.4, 9.4, 16.4, 23.8], CU = [[4.4, 5.4], [11.4, 12.4], [18.4, 19.5], [25.9, 28.3]], BITE = [6.0, 13.0, 20.1, 29.4], TE = 32.6;
  const holdAt = V(-0.54, 1.14, 0.52);
  const rest = (side) => H.reach(pal, side, V(side === 'left' ? 0.36 : -0.36, TOP + 0.08, 0.56));
  const UP = V(0, 1, 0), aim = (o, dir) => o.quaternion.setFromUnitVectors(UP, dir.clone().normalize());
  // pepper in his right hand (screen left), tip toward `tip`
  function grip(p, hand, tip, w = 0) { const h = H.reach(pal, 'right', hand); let goal = tip.clone(); aim(p, goal.clone().sub(h)); goal.sub(V(0.3 * (p.len - 0.05), 0, 0).applyQuaternion(p.quaternion).multiplyScalar(w)); const d = goal.clone().sub(h); p.position.copy(goal).addScaledVector(d.clone().normalize(), -p.len); aim(p, d); holdIt(p); return h; }
  peps.forEach((p, i) => { p.len = SPEC[i].len + 0.05; });

  // Hussly stands behind with his cocoa and blows on it now and then
  const BLOWS = [1.5, 8.3, 15.4, 22.7];
  function hussly(t, x, z, ry) {
    stand(hero, x, z, ry); hero.applyIdleBreathing(t, 3);
    let b = 0; for (const a of BLOWS) b = Math.max(b, seg(t, a, a + 0.2) * (1 - seg(t, a + 0.75, a + 0.95)));
    return b;
  }
  function mugAt(t, pos, b) {
    H.reach(hero, 'left', pos.clone().add(V(0.12, -0.04, -0.02))); const h = H.hand(hero, 'left'); mug.position.set(h.x - 0.1, h.y + 0.05, h.z + 0.06); mug.rotation.set(0, 0, b * 0.1);
    mugSteam.update(t, mug.position.x - b * 0.06, mug.position.y + 0.12, mug.position.z, 0.9, 0.3, 0.035, 0.11);
  }

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, aperture: 0.0011 });
    light.set(1); setHot(0); crumbs.list[0].material.color.set(t < 9.4 ? '#6fd648' : t < 16.4 ? '#ff9a20' : '#ff2a18'); fist.visible = false; crumbs.burst(-1, 0, 0, 0); flare.update(t, 0); flare.visible = false; fireL.intensity = 0;
    tear.visible = tearTrail.visible = false; sweat.forEach((d) => { d.visible = false; }); fly.forEach((d) => { d.visible = false; }); gust.forEach((o) => { o.visible = false; }); jets.flat().forEach((o) => { o.visible = false; }); flames.forEach((o) => { o.visible = false; });
    pal.hat.position.y = hatY; pal.hat.rotation.z = 0.05;
    flakes.forEach((f) => f.position.set(-2 + f.k[0] * 4 + Math.sin(t * 0.8 + f.k[2] * 9) * 0.08, 2.9 - ((f.k[1] * 2.9 + t * (0.16 + f.k[2] * 0.12)) % 2.9), -2.4 + f.k[2] * 2.2));
    const step = t < T[0] ? -1 : t < T[1] ? 0 : t < T[2] ? 1 : t < T[3] ? 2 : t < TE ? 3 : 4;
    peps.forEach((p, i) => { p.visible = step < 0 || i > step || (step === 4 && i === 3); if (p.visible) { p.bite(0); onBlock(i); } p.glowAt(t, 0); });
    const sooty = t > 30.0; soot.forEach((s) => { s.visible = sooty; });
    let sp = 0, sPos = V(0, 0, 0), star = 0, bl = 0;
    const breathOff = () => breath.update(t, 0, 0, 0, 0);
    breathOff();

    if (step < 4) {
      // Hussly, calm, behind
      bl = hussly(t, 0.76, -0.5, -0.3); hero.joints.head.rotation.x = 0.06 + bl * 0.24; hero.joints.head.rotation.y = -0.1 - bl * 0.05;
      H.reach(hero, 'right', V(0.4, 0.75, -0.45)); mugAt(t, V(0.66, 1.25 + bl * 0.05, -0.12), bl);
      if (bl > 0) breath.update(t * 2.4, mug.position.x + 0.01, mug.position.y + 0.17, mug.position.z + 0.02, bl * 0.8, 0.12, 0.1, 0.09);
    }

    if (step < 0) { // ---- frame 0: nose right at the glowing one; it spits a flame
      stand(pal, 0.14, PZ, 0); pal.applyIdleBreathing(t, 1); const J = pal.joints;
      const zap = seg(t, -0.14, 0.06) * (1 - seg(t, 0.55, 0.75)), back = ease.out(seg(t, 0.2, 0.48)), lean = 1 - back;
      J.torso.rotation.x = 0.17 * lean - 0.05 * back * (1 - seg(t, 0.8, 1.2)); J.head.rotation.x = -0.1 * lean; J.head.rotation.y = lerp(0.3, 0.05, ease.inOut(seg(t, 1.1, 1.7)));
      H.reach(pal, 'left', V(0.5, TOP + 0.12 + 0.35 * back * (1 - seg(t, 1.2, 1.7)), 0.62)); H.reach(pal, 'right', V(-0.36, TOP + 0.12 + 0.4 * back * (1 - seg(t, 1.2, 1.7)), 0.58));
      if (zap > 0) { const p = peps[3]; flare.visible = true; flare.position.set(p.position.x + 0.07, p.position.y + 0.31, p.position.z); flare.scale.setScalar(0.35 + zap * 0.3); flare.update(t * 1.6, zap * 0.85); fireL.position.set(0.3, 1.45, 1.0); fireL.intensity = 0.45 * zap; flare.light.intensity = 0; }
      peps[3].glowAt(t, zap);
      if (t > 1.2) { J.head.rotation.z = Math.sin((t - 1.2) * 9) * 0.05; J.head.rotation.y = lerp(0.05, -0.45, ease.inOut(seg(t, 1.35, 1.75))) + 0.75 * ease.inOut(seg(t, 1.85, 2.3)); }
      mood(t, t < 0.17 ? 'joy' : t < 1.15 ? 'shock' : 'joy');
      const u = ease.inOut(seg(t, 0.95, 1.9)); cam(t, mix([0.02, 1.3, 4.6], WIDE[0], u), mix([0.02, 1.17, 0.3], WIDE[1], u), 36, [[0.15, 0.04, 0.4]]);
    } else if (step < 4) {
      const s = t - T[step], p = peps[step], [ca, cb] = CU[step], B = BITE[step];
      p.visible = true;
      stand(pal, 0, PZ, 0); pal.applyIdleBreathing(t, 1); const J = pal.joints;
      const home = V(-0.36, TOP + 0.08, 0.56), upTip = holdAt.clone().add(V(-0.05, SPEC[step].len + 0.05, 0));
      const blockPos = V(X[step] - 0.01, TOP + BH + 0.012, TZ);
      if (t < cb) { // picks it up, shows it, says the number; then the close-up
        const grab = ease.inOut(seg(s, 0, 0.3)), lift = ease.inOut(seg(s, 0.3, 0.65));
        const hand = home.clone().lerp(blockPos, grab).lerp(holdAt, lift); H.reach(pal, 'right', hand); rest('left');
        if (lift > 0) { const h = H.hand(pal, 'right'); p.position.copy(blockPos).lerp(h.clone().add(V(0, 0.06, 0.05)), lift); p.rotation.set(0, 0, lerp(-0.15, 0.16, lift)); if (lift > 0.85) holdIt(p); }
        const f = ['joy', 'happy', 'smug', 'worried'][step]; mood(t, s < 0.45 ? ['happy', 'happy', 'happy', 'sus'][step] : f);
        J.head.rotation.y = lerp(-0.25, -0.1, lift); J.head.rotation.z = 0.07 * lift; J.torso.rotation.y = -0.08 * lift;
        if (step === 3) { J.head.rotation.x = 0.06; J.head.rotation.y += Math.sin(t * 23) * 0.012; p.position.x += Math.sin(t * 34) * 0.005 * lift; if (lift > 0.85) holdIt(p); }
        if (t < ca) {
          cam(t, mix(WIDE[0], [-0.07, 1.31, 4.35], ease.inOut(seg(s, 0.3, 1.1))), mix(WIDE[1], [-0.07, 1.18, 0], ease.inOut(seg(s, 0.3, 1.1))), 36);
          p.glowAt(t, 0);
        } else { // close-up: the pepper keeps changing
          const u = seg(t, ca, cb), c = t - ca, len = SPEC[step].len + 0.05, mid = p.position.clone().add(V(0.0, len * 0.55, 0));
          p.glowAt(t, (u * u) * [0.3, 0.6, 0.9, 0.4][step]);
          if (step === 0) { p.rotation.z = 0.16 + Math.sin(c * 11) * 0.12 * (1 - u * 0.5); stars.update(t, mid.x, mid.y, mid.z + 0.1, 0.13, 0.55); }
          if (step >= 1) p.position.x += Math.sin(t * 40) * 0.004 * u * step;
          if (step === 1 && u > 0.3) { sp = 0.5 * u; sPos = p.position.clone().add(V(0.03, len, 0)); }
          if (step === 2) { sp = 0.8 * u; sPos = p.position.clone().add(V(0.05, len, 0)); if (u > 0.4) { flare.visible = true; flare.position.set(sPos.x, sPos.y - 0.04, sPos.z); flare.scale.setScalar(0.3 + 0.1 * u); flare.update(t * 1.5, seg(u, 0.4, 0.8)); flare.light.intensity *= 0.3; } }
          if (step === 3) { // he blows to cool it: it flares up much bigger
            const blow = seg(c, 0.8, 0.95) * (1 - seg(c, 1.35, 1.5)), boom = seg(c, 1.4, 1.55) * (1 - seg(c, 2.15, 2.4));
            flare.visible = true; flare.position.set(p.position.x + 0.07, p.position.y + len - 0.06, p.position.z); flare.scale.setScalar(0.25 + 0.6 * boom); flare.update(t * 1.5, 0.45 + 0.4 * boom); flare.light.intensity *= 0.2; fireL.position.set(mid.x, mid.y + 0.2, mid.z + 0.5); fireL.intensity = 0.5 + 1.2 * boom;
            post.flash = 0.08 * seg(c, 1.4, 1.5) * (1 - seg(c, 1.5, 1.75));
            J.head.rotation.y = -0.1 - 0.4 * seg(c, 0.55, 0.8) * (1 - seg(c, 1.45, 1.6)); J.head.rotation.x = 0.06 + 0.1 * blow - 0.2 * boom; J.torso.rotation.x = -0.14 * boom; J.head.rotation.z = -0.06;
            mood(t, c < 1.4 ? 'worried' : c < 2.0 ? 'terror' : 'deadpan');
            if (blow > 0) { const m = H.mouthOf(pal); breath.update(t * 3, m.x - 0.12 * blow, m.y - 0.08, m.z + 0.06, blow, -0.06, 0.07, 0.11); }
            const z = ease.inOut(seg(c, 2.0, 2.3)); // then the deadpan pause
            cam(t, mix([-0.28, 1.4, 3.05], CLOSE[0], z), mix([-0.28, 1.38, 0.4], CLOSE[1], z), 35, [[ca + 1.45, 0.07, 0.6]]);
          } else cam(t, mix([-0.5, 1.34, 2.3], [-0.52, 1.33, 2.1], u), [mid.x, mid.y - 0.03, mid.z], 29);
        }
      } else if (step === 0) { // tiny: easy! ... one tear
        const c = t - B, toM = ease.inOut(seg(t, cb, B)) * (1 - seg(c, 0.12, 0.45)), bit = c > 0;
        p.bite(bit ? 2 : 0); const mo = H.mouthOf(pal);
        grip(p, holdAt.clone().lerp(V(-0.3, 1.08, 0.66), toM), upTip.clone().lerp(V(mo.x - 0.02, mo.y - 0.02, mo.z + 0.02), toM), toM); rest('left');
        if (bit) crumbs.burst(c, mo.x, mo.y, mo.z + 0.05, 0.25);
        if (c > 0.15 && c < 0.5) J.head.rotation.x = Math.sin(c * 30) * 0.05;
        const smug = seg(c, 0.45, 0.6) * (1 - seg(c, 1.6, 1.8)); J.head.rotation.z = 0.12 * smug; J.head.rotation.x += -0.08 * smug; if (smug > 0) H.reach(pal, 'left', V(0.42, 1.0 + 0.08 * smug, 0.55));
        mood(t, c < 0.15 ? 'joy' : c < 0.45 ? 'happy' : c < 1.65 ? 'smug' : c < 2.1 ? 'blank' : 'teary');
        const q = seg(c, 1.75, 2.3), d = seg(c, 2.5, 3.35);
        if (q > 0) { tear.visible = tearTrail.visible = true; const y = -0.1 - 0.48 * (d * d); tear.position.set(0.36, y, 0.69); tear.scale.setScalar(0.05 + 0.055 * q); tearTrail.scale.y = Math.max(0.01, -0.08 - y); tearTrail.position.y = (-0.08 + y) / 2; }
        const z = ease.inOut(seg(c, 1.6, 2.0)); cam(t, mix(MED[0], CLOSE[0], z), mix(MED[1], CLOSE[1], z), lerp(36, 32, z));
      } else if (step === 1) { // sweat
        const c = t - B, toM = ease.inOut(seg(t, cb, B)) * (1 - seg(c, 0.12, 0.45)), bit = c > 0;
        p.bite(bit ? 2 : 0); const mo = H.mouthOf(pal);
        grip(p, holdAt.clone().lerp(V(-0.3, 1.04, 0.68), toM), upTip.clone().lerp(V(mo.x - 0.02, mo.y - 0.02, mo.z + 0.02), toM), toM); rest('left');
        if (bit) crumbs.burst(c, mo.x, mo.y, mo.z + 0.05, 0.25);
        const hot = seg(c, 0.55, 0.95); setHot(hot * 0.8);
        if (c > 0.12 && c < 0.55) J.head.rotation.x = Math.sin(c * 30) * 0.05;
        if (hot > 0) {
          const fan = Math.sin(c * 30); H.reach(pal, 'left', V(0.34 + fan * 0.09, 1.1, 0.66)); H.reach(pal, 'right', V(-0.45 - fan * 0.05, 1.0, 0.62)); const h = H.hand(pal, 'right'); p.position.copy(h).add(V(0, 0.05, 0.05)); p.rotation.set(0, 0, 0.3 + fan * 0.1); holdIt(p);
          J.head.rotation.z = Math.sin(c * 13) * 0.09 * hot; J.head.rotation.x = -0.08 * hot; pal.root.position.y = Math.abs(Math.sin(c * 12)) * 0.035 * hot;
          sweat.forEach((d, i) => { const u = (c * 1.3 + i * 0.37) % 1; d.visible = c > 0.7 + i * 0.12; d.position.set(d.k[0], d.k[1] - 0.45 * u * u, 0.7); d.scale.setScalar(0.065 * (1 - u * 0.25)); });
          const hw = pal.parts.head.getWorldPosition(V(0, 0, 0));
          fly.forEach((d, i) => { const u = (c * 1.9 + d.k[0]) % 1, side = i % 2 ? 1 : -1; d.visible = c > 0.75; d.position.set(hw.x + side * (0.3 + u * 0.32), hw.y + 0.12 + (d.k[1] - 0.3) * 0.2 + u * 0.3 - u * u * 0.5, hw.z + 0.25); d.scale.setScalar(0.022); d.rotation.z = side * -1.2 * (1 - u); });
        }
        mood(t, c < 0.15 ? 'happy' : c < 0.5 ? 'blank' : c < 0.75 ? 'shock' : 'panic');
        const z = ease.inOut(seg(c, 0.4, 0.75)); cam(t, mix(MED[0], CLOSE[0], z), mix(MED[1], CLOSE[1], z), 36, [[B + 0.7, 0.03, 0.5]]);
      } else if (step === 2) { // steam from the ears, the hat takes off
        const c = t - B, toM = ease.inOut(seg(t, cb, B)) * (1 - seg(c, 0.12, 0.4)), bit = c > 0;
        p.bite(bit ? 2 : 0); const mo = H.mouthOf(pal);
        grip(p, holdAt.clone().lerp(V(-0.32, 1.0, 0.68), toM), upTip.clone().lerp(V(mo.x - 0.02, mo.y - 0.02, mo.z + 0.02), toM), toM); rest('left');
        if (bit) crumbs.burst(c, mo.x, mo.y, mo.z + 0.05, 0.25);
        if (c > 0.12 && c < 0.45) J.head.rotation.x = Math.sin(c * 30) * 0.05;
        const on = seg(c, 0.8, 0.95) * (1 - seg(c, 3.2, 3.6)); setHot(seg(c, 0.45, 1.0) * 0.95);
        if (on > 0) {
          J.head.rotation.z = Math.sin(t * 41) * 0.035 * on; pal.root.position.y = Math.abs(Math.sin(c * 15)) * 0.02 * on;
          H.reach(pal, 'left', V(0.56, 1.02 + Math.sin(c * 20) * 0.04, 0.5)); H.reach(pal, 'right', V(-0.56, 1.02 - Math.sin(c * 20) * 0.04, 0.5)); const h = H.hand(pal, 'right'); p.position.copy(h).add(V(0, 0.05, 0.05)); p.rotation.set(0, 0, 0.4); holdIt(p);
        }
        const up = ease.out(seg(c, 0.8, 1.05)) * (1 - Math.pow(seg(c, 3.2, 3.55), 3)); pal.hat.position.y = hatY + up * (0.5 + Math.sin(c * 14) * 0.07); pal.hat.rotation.z = 0.05 + Math.sin(c * 11) * 0.2 * up;
        pal.root.updateMatrixWorld(true);
        jets.forEach((set2) => set2.forEach((o, i) => { const s2 = o.side, from = pal.parts.head.localToWorld(V(s2 * 0.72, 0.0, 0.2)), u = (c * 2.4 + i / set2.length) % 1; o.visible = on > 0.02; o.position.set(from.x + s2 * u * 0.42, from.y + u * u * 0.3 + (o.k[0] - 0.5) * 0.07 * u, from.z + 0.04); o.scale.setScalar(0.07 + u * 0.24); o.material.opacity = on * 0.95 * (1 - u * u); }));
        if (up > 0.1) { const hw = pal.parts.head.localToWorld(V(0, 0.65, 0.1)); breath.update(t * 2.6, hw.x, hw.y, hw.z, up, 0.2, 0.08, 0.16); }
        mood(t, c < 0.15 ? 'sus' : c < 0.45 ? 'smug' : c < 0.85 ? 'blank' : c < 2.1 ? 'scream' : c < 3.3 ? 'terror' : 'dizzy');
        const z = ease.inOut(seg(c, 0.7, 0.95)); cam(t, mix(mix(MED[0], CLOSE[0], ease.inOut(seg(c, 0.3, 0.8))), [-0.03, 1.5, 4.0], z), mix(mix(MED[1], CLOSE[1], ease.inOut(seg(c, 0.3, 0.8))), [-0.03, 1.45, 0], z), 36, [[B + 0.82, 0.07, 0.8]]);
      } else { // one tiny lick of the 1000: fire
        const c = t - B, toM = ease.inOut(seg(t, cb, B - 0.15)) * (1 - seg(c, 0.12, 0.4)), sh = Math.sin(t * 36) * 0.006 * (1 - seg(c, -0.1, 0));
        const mo = H.mouthOf(pal);
        grip(p, holdAt.clone().lerp(V(-0.42, 0.98, 0.68), toM), upTip.clone().lerp(V(mo.x - 0.02 + sh, mo.y - 0.02, mo.z + 0.03), toM), toM); rest('left'); p.glowAt(t, 0);
        const fireOn = seg(c, 0.62, 0.74) * (1 - seg(c, 1.95, 2.2));
        const down = ease.inOut(seg(c, 0.38, 0.62));
        if (down > 0 && c <= 2.35) { const h = H.reach(pal, 'right', V(-0.42, 0.98, 0.68).lerp(V(-0.55, 0.62, 0.3), down)); p.position.copy(h).add(V(0, 0.05, 0.05)); p.rotation.set(0, 0, 0.45); holdIt(p); if (down > 0.5) p.halo.visible = false; }
        setHot(c < 0 ? 0 : seg(c, 0.2, 0.6) * 0.9 * (1 - seg(c, 2.1, 2.6)));
        if (c > 2.35) { // he tosses it back: a clear arc from the hand to its stand
          const low = V(-0.55, 0.62, 0.3), top = V(-0.34, 1.0, 0.66), home = V(-0.36, TOP + 0.08, 0.56), f = ease.inOut(seg(c, 2.35, 2.53)), r = ease.inOut(seg(c, 2.68, 3.0)), fly = seg(c, 2.5, 3.0);
          const h = H.reach(pal, 'right', low.clone().lerp(top, f).lerp(home, r));
          if (fly <= 0) { p.position.copy(h).add(V(0, 0.05, 0.05)); p.rotation.set(0, 0, 0.45); }
          else { const a = H.reach(pal, 'right', top).clone().add(V(0, 0.05, 0.05)); H.reach(pal, 'right', low.clone().lerp(top, f).lerp(home, r)); p.position.copy(a).lerp(V(X[3] - 0.01, TOP + BH + 0.012, TZ), fly); p.position.y += Math.sin(fly * Math.PI) * 0.42; p.rotation.set(0, 0, lerp(0.45, -0.12 - Math.PI * 2, fly)); }
          if (c > 3.0) { onBlock(3); rest('right'); }
        }
        const turn = ease.inOut(seg(c, 0.4, 0.62)) * (1 - ease.inOut(seg(c, 2.0, 2.3)));
        J.head.rotation.y = -0.55 * turn + Math.sin(c * 19) * 0.05 * fireOn; J.head.rotation.x = -0.08 * fireOn; J.torso.rotation.x = -0.1 * fireOn; J.torso.rotation.y = -0.12 * turn;
        if (fireOn > 0) {
          pal.root.position.y = Math.abs(Math.sin(c * 17)) * 0.02; H.reach(pal, 'left', V(0.55, 1.15 + Math.sin(c * 26) * 0.08, 0.45));
          const from = H.mouthOf(pal), dir = V(-0.68, -0.3 + Math.sin(c * 9) * 0.07, 0.68).normalize(); post.aperture = 0.0004;
          flames.forEach((o) => { const u = (c * 2.3 + o.k[0]) % 1, d = 0.05 + u * 0.82 * Math.min(1, (c - 0.62) * 5), sp2 = u * 0.2; o.visible = true; o.position.copy(from).addScaledVector(dir, d); o.position.x += (o.k[1] - 0.5) * sp2; o.position.y += (o.k[2] - 0.5) * sp2 * 2 + u * u * 0.12; const sz = 0.07 + u * 0.27; o.scale.set(sz * (1.9 - u * 0.6), sz * (0.75 + o.k[2] * 0.3), 1); o.material.rotation = 0.36 + (o.k[1] - 0.5) * 0.7 + Math.sin(c * 21 + o.k[0] * 30) * 0.18; o.material.color.set(u < 0.22 ? '#fff0a0' : u < 0.48 ? '#ffb000' : u < 0.76 ? '#ff5200' : '#d01400'); o.material.opacity = fireOn * (1 - u * u * u * 0.85); o.renderOrder = 20 - Math.floor(u * 10); });
          fireL.position.copy(from).addScaledVector(dir, 0.3).add(V(0, 0, 0.25)); fireL.intensity = 5 * fireOn * (1 + noise1(t * 13) * 0.2);
        }
        if (c > 2.0) { sp = clamp01(1 - (c - 2.0) / 2.5) * 0.8; const m2 = H.mouthOf(pal); sPos = m2.clone().add(V(0, -0.02, 0.08)); }
        post.flash = 0.22 * seg(c, 0.62, 0.7) * (1 - seg(c, 0.7, 0.95));
        mood(t, c < -0.45 ? 'worried' : c < 0.1 ? 'terror' : c < 0.4 ? 'blank' : c < 0.65 ? 'shock' : c < 2.0 ? 'scream' : c < 2.6 ? 'blank' : 'dizzy');
        const z = ease.inOut(seg(c, 0.4, 0.66)), back = ease.inOut(seg(c, 2.05, 2.45));
        cam(t, mix(mix(CLOSE[0], [-0.27, 1.34, 4.0], z), MED[0], back), mix(mix(CLOSE[1], [-0.27, 1.22, 0], z), MED[1], back), 36, [[B + 0.66, 0.08, 1.3]]);
      }
    } else { // ---- Hussly eats the 1000 like a carrot, then tries his cocoa
      const s = t - TE, E = (a, b) => ease.inOut(seg(s, a, b)), J = pal.joints;
      const move = E(0, 0.8);
      stand(pal, lerp(0, -0.42, move), PZ, 0.1 * move); pal.applyIdleBreathing(t, 1); pal.root.position.y = Math.abs(Math.sin(move * Math.PI * 2)) * 0.03;
      stand(hero, lerp(0.76, 0.4, move), lerp(-0.5, 0.24, move), lerp(-0.3, -0.12, move)); hero.applyIdleBreathing(t, 3); hero.root.position.y = Math.abs(Math.sin(move * Math.PI * 2)) * 0.04;
      // the 1000: off the block, up to the mask, three crunches
      const p = peps[3], take = E(0.8, 1.3), lift = E(1.3, 1.85);
      const biteT = [2.15, 2.85, 3.55], n = biteT.filter((b) => s > b).length;
      const mask = H.mouthOf(hero).add(V(-0.02, -0.03, 0.06));
      let near = 0; for (const b of biteT) near = Math.max(near, E(b - 0.28, b) * (1 - E(b + 0.12, b + 0.34)));
      const blockPos = V(X[3] - 0.01, TOP + BH + 0.012, TZ);
      const show = V(mask.x - 0.33, mask.y - 0.18, mask.z + 0.12);
      if (s < 4.0) {
        const len = p.len * [1, 0.72, 0.5, 0.26][n]; const feed = mask.clone().addScaledVector(mask.clone().sub(show).normalize(), -(len + 0.04));
        const hand = V(0.2, TOP + 0.2, 0.55).lerp(blockPos, take).lerp(show, lift).lerp(feed, near); H.reach(hero, 'right', hand); const h = H.hand(hero, 'right');
        p.visible = true; p.bite(n);
        if (s < 1.3) onBlock(3); else {
          const dir = mask.clone().sub(h).normalize(); const d0 = V(0.15, 1, 0).normalize(), d = d0.lerp(dir, near).normalize();
          p.position.copy(blockPos).lerp(h, lift); aim(p, d);
        }
        p.glowAt(t, 0); if (n >= 3) p.halo.visible = false;
      } else p.visible = false;
      for (const b of biteT) if (s > b && s < b + 0.55) crumbs.burst(s - b, mask.x, mask.y, mask.z + 0.04, 0.28, TOP);
      let chewH = 0; for (const b of biteT) if (s > b + 0.1 && s < b + 0.55) chewH = Math.sin((s - b) * 24) * 0.05;
      // cocoa: up to the mask, instantly away, then blow carefully. Twice.
      const up = E(5.3, 5.9) * (1 - E(6.3, 6.5));
      let bw = 0; for (const a of [7.0, 8.2, 9.4]) bw = Math.max(bw, seg(s, a, a + 0.2) * (1 - seg(s, a + 0.65, a + 0.85)));
      const jerk = seg(s, 6.3, 6.45) * (1 - seg(s, 6.8, 7.1)), held = E(4.2, 5.0);
      const home = V(0.66, 1.0, 0.45).lerp(V(0.34, mask.y - 0.47, 0.82), held), sip = V(mask.x + 0.03, mask.y - 0.1, mask.z + 0.13);
      mugAt(t, home.lerp(sip, up).add(V(0.03 * jerk, -0.05 * jerk, 0.07 * jerk)), bw);
      if (jerk > 0) mugSteam.update(t * 3, mug.position.x, mug.position.y + 0.12, mug.position.z + 0.05, 1, 0.24, 0.05, 0.11);
      if (s >= 4.0) H.reach(hero, 'right', mug.position.clone().add(V(-0.13, -0.07, 0)));
      hero.joints.head.rotation.x = chewH + 0.24 * bw - 0.34 * jerk + 0.14 * held * (1 - jerk) - 0.06 * up;
      hero.joints.torso.rotation.x = -0.12 * jerk; hero.joints.head.rotation.y = -0.1 * (1 - E(4.0, 4.4)) - 0.42 * E(4.0, 4.4) * (1 - E(4.9, 5.2)); // turns to the farmer, calm
      if (bw > 0) { // a stream of breath from the mask down to the mug; the steam is pushed away
        const from = H.mouthOf(hero).add(V(0, -0.05, 0.1)), to = mug.position.clone().add(V(0.02, 0.13, 0.04));
        gust.forEach((o, i) => { const u = (s * 2.6 + i / gust.length) % 1; o.visible = true; o.position.copy(from).lerp(to, u); o.position.x += Math.max(0, u - 0.6) * 0.45; o.position.y += Math.sin(u * 9 + i) * 0.012; o.scale.setScalar(0.06 + u * 0.11); o.material.opacity = bw * 0.95 * (1 - u * 0.5); });
        mugSteam.update(t * 2.5, mug.position.x + 0.14, mug.position.y + 0.1, mug.position.z, bw, 0.08, 0.1, 0.1);
      }
      if (up > 0.6) mugSteam.update(t, mug.position.x + 0.05, mug.position.y + 0.14, mug.position.z, 1, 0.22, 0.05, 0.1);
      // farmer: sooty, watches
      const sh = s > 2.2 ? 1 : 0;
      J.head.rotation.y = lerp(0.1, 0.42, E(0.4, 1.0)) - 0.42 * E(4.35, 4.6) * (1 - E(5.3, 5.6)) - 0.4 * E(7.6, 8.0) * (1 - E(8.9, 9.2)); J.torso.rotation.x = -0.1 * E(2.2, 2.5) * (1 - E(5.0, 5.4)) + 0.06 * E(6.8, 7.2);
      if (s > 2.2 && s < 2.5) pal.root.position.y = Math.sin(seg(s, 2.2, 2.5) * Math.PI) * 0.06;
      if ((s > 3.8 && s < 5.3) || s > 7.1) H.reach(pal, 'right', V(-0.86, 1.2 + Math.sin(s * 9) * 0.03, 0.45)); else H.reach(pal, 'right', V(-0.7, TOP + 0.08, 0.56));
      mood(t, s < 0.9 ? 'dizzy' : !sh ? 'sus' : s < 3.6 ? 'shock' : s < 4.35 ? 'blank' : s < 5.3 ? 'shock' : s < 6.3 ? 'sus' : s < 6.65 ? 'blank' : s < 8.3 ? 'shock' : 'deadpan');
      star = 0;
      const u1 = E(0, 0.8), z1 = E(1.5, 2.1) * (1 - E(3.7, 4.2)), z2 = E(5.2, 5.8) * (1 - E(6.8, 7.3));
      let cp = mix(MED[0], [0.0, 1.38, 4.6], u1), cl = mix(MED[1], [0.0, 1.27, 0], u1);
      cp = mix(cp, [0.04, 1.36, 4.2], z1); cl = mix(cl, [0.04, 1.27, 0.2], z1);
      cp = mix(cp, [0.06, 1.36, 4.15], z2); cl = mix(cl, [0.06, 1.26, 0.2], z2);
      cam(t, cp, cl, 36);
      const hw = pal.hat.getWorldPosition(V(0, 0, 0)); hatSmoke.update(t, hw.x + 0.06, hw.y + 0.16, hw.z, 0.45, 0.28, 0.05, 0.1);
    }
    if (step < 4) { if (step === 3 && t > 30.2) { const hw = pal.hat.getWorldPosition(V(0, 0, 0)); hatSmoke.update(t, hw.x + 0.06, hw.y + 0.16, hw.z, seg(t, 30.4, 31), 0.28, 0.05, 0.1); } else hatSmoke.update(t, 0, 0, 0, 0); }
    smoke.update(t, sPos.x, sPos.y, sPos.z, sp, 0.35, 0.04, 0.12);
    if (!(step === 0 && t > CU[0][0] && t < CU[0][1])) { const m = H.mouthOf(pal); stars.update(t, m.x, m.y, m.z, 0.3, star); }
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.24, 0.45, 0.93], exposure: 1.0 };
}
