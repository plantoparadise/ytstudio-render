// "Pizza 1s 1m 10m 1h": four frozen pizzas stand ready, the farmer bakes and tastes each one.
// Every step leaves its own mark, gone when the next one starts: swollen cheek -> dough on the chin -> a cheese string -> soot and a smoking hat.
// Last: Hussly puts the black disc on the old gramophone that stood there all along. It plays music.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, noise1, spring } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const set = H.kitchen({ wall: '#f6dfb4' });
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const TOP = 0.5, TZ = 0.86, PZ = 0.22; H.table({ x: 0, y: TOP, z: TZ, w: 1.75, d: 0.55 });

  // ---------- pizza ----------
  const R = 0.165;
  const rr = (i) => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };
  const C = (h) => new THREE.Color(h);
  const ramp = (cols, u) => { const x = clamp01(u) * (cols.length - 1), i = Math.min(cols.length - 2, Math.floor(x)); return C(cols[i]).lerp(C(cols[i + 1]), x - i).getStyle(); };
  const texCache = {};
  const topTex = (k) => texCache[k] || (texCache[k] = tex(512, 512, (g) => {
    const u = k / 24, c = 256;
    g.fillStyle = ramp(['#efd9ae', '#f4d79a', '#d9933f', '#1d1614'], u); g.fillRect(0, 0, 512, 512);
    g.fillStyle = ramp(['#c9574a', '#d8452c', '#b9331d', '#191211'], u); g.beginPath(); g.arc(c, c, 214, 0, 7); g.fill();
    const melt = clamp01((u - 0.15) / 0.45);
    for (let i = 0; i < 130; i++) { const a = rr(i) * 6.283, r = Math.sqrt(rr(i + 500)) * 196, x = c + Math.cos(a) * r, y = c + Math.sin(a) * r; g.strokeStyle = g.fillStyle = ramp(['#f6edd4', '#ffe489', '#ffc83a', '#231b17'], u);
      if (melt < 0.55) { g.lineWidth = 9 + melt * 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - Math.cos(i) * 22, y - Math.sin(i) * 22); g.lineTo(x + Math.cos(i) * 22, y + Math.sin(i) * 22); g.stroke(); }
      else { g.beginPath(); g.arc(x, y, 18 + rr(i + 9) * 20, 0, 7); g.fill(); } }
    if (u > 0.5 && u < 0.85) for (let i = 0; i < 34; i++) { const a = rr(i + 40) * 6.283, r = Math.sqrt(rr(i + 60)) * 190; g.fillStyle = 'rgba(176,92,24,.6)'; g.beginPath(); g.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, 7 + rr(i) * 13, 0, 7); g.fill(); }
    for (let i = 0; i < 7; i++) { const a = i / 6 * 6.283 + 0.3, r = i === 6 ? 0 : 135, x = c + Math.cos(a) * r, y = c + Math.sin(a) * r, q = i === 6 ? 62 : 44; g.fillStyle = ramp(['#a8262a', '#c9352a', '#a8231a', i === 6 ? '#8e1d16' : '#3a1f1b'], u); g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,10,5,.45)'; g.lineWidth = 6; g.stroke(); }
    if (u > 0.85) { g.strokeStyle = 'rgba(150,140,135,.28)'; g.lineWidth = 3; for (let r = 80; r < 245; r += 17) { g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); } }
    const frost = clamp01(1 - u / 0.2);
    if (frost > 0) { g.fillStyle = `rgba(170,215,255,${0.16 * frost})`; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 190; i++) { g.fillStyle = `rgba(255,255,255,${(0.35 + rr(i) * 0.6) * frost})`; g.beginPath(); g.arc(rr(i + 1) * 512, rr(i + 2) * 512, 2 + rr(i + 3) * 6, 0, 7); g.fill(); } }
  }));
  const disc = (bitten) => { const s = new THREE.Shape(), N = 56, gap = bitten ? 0.52 : 0; for (let i = 0; i <= N; i++) { const a = Math.PI / 2 + gap + (i / N) * (6.2832 - 2 * gap), x = Math.cos(a) * R, y = Math.sin(a) * R; i ? s.lineTo(x, y) : s.moveTo(x, y); }
    if (bitten) { const P = [[0.054, 0.128], [0.04, 0.092], [0.004, 0.104], [-0.034, 0.088], [-0.056, 0.125]]; let p = [Math.sin(gap) * R, Math.cos(gap) * R]; for (const q of P) { s.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.022, q[0], q[1]); p = q; } } s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.005 }), uv = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / (2 * R) + 0.5, p.getY(i) / (2 * R) + 0.5); geo.translate(0, 0, -0.011); return geo; };
  const G0 = disc(false), G1 = disc(true);
  const ringG = new THREE.TorusGeometry(R - 0.008, 0.02, 12, 72), ringB = new THREE.TorusGeometry(R - 0.008, 0.02, 12, 64, 6.2832 - 1.04); ringB.rotateZ(Math.PI / 2 + 0.52);
  const iceM = std('#e8f6ff', { roughness: 0.15, emissive: '#9ccfff', emissiveIntensity: 0.25 });
  const pizza = () => { const g = group(), top = std('#ffffff', { roughness: 0.55, emissive: '#ffffff', emissiveIntensity: 0.03 }), side = std('#e0b878'), crust = std('#e6c088', { roughness: 0.7 });
    const body = put(g, G0, [top, side]), ring = put(g, ringG, crust, 0, 0, 0.008);
    const ice = group(g); for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.26, c = put(ice, new THREE.ConeGeometry(0.009, 0.028 + rr(i) * 0.03, 6), iceM, Math.cos(a - 0.0) * R * 1.06, Math.sin(a) * R * 1.06 - 0.014, 0.01); c.rotation.x = Math.PI; }
    g.cook = (u) => { const k = Math.round(clamp01(u) * 24); ice.visible = u < 0.1; if (g.k === k) return; g.k = k; top.map = top.emissiveMap = topTex(k); top.needsUpdate = true; crust.color.set(ramp(['#e9d2a6', '#f0cf90', '#cf8c38', '#1b1412'], k / 24)); side.color.copy(crust.color); };
    g.bite = (b) => { body.geometry = b ? G1 : G0; ring.geometry = b ? ringB : ringG; };
    g.cook(0); return g; };

  const NAMES = ['1s', '1m', '10m', '1h'], X = [-0.54, -0.18, 0.18, 0.54];
  const rowPos = (i) => V(X[i], TOP + 0.175 + 0.02, TZ - 0.07);
  X.forEach((x, i) => { const g = group(); g.position.set(x, TOP, TZ + 0.1); put(g, box(0.24, 0.13, 0.12, 0.025), std('#2a2624', { roughness: 0.6 }), 0, 0.065, 0);
    const lt = tex(160, 96, (c, w, h) => { c.fillStyle = '#2a2624'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6e2'; c.font = '900 66px Fredoka, Baloo, Arial Rounded MT Bold, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(NAMES[i], w / 2, h / 2 + 4); });
    const l = put(g, new THREE.PlaneGeometry(0.2, 0.115), new THREE.MeshStandardMaterial({ map: lt, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0.4 }), 0, 0.065, 0.062); l.castShadow = false; });
  const pz = [0, 1, 2, 3].map(() => pizza());

  // ---------- oven with a glass door ----------
  const OX = -3.1, OZ = 0.3, OY = 0.66;
  const oven = group(); oven.position.set(OX, OY, OZ);
  { const red = std('#d9473a', { roughness: 0.35, metalness: 0.15 }), dark = std('#241712', { roughness: 0.9 }), chrome = H.mats.steel;
    put(oven, box(0.9, OY, 0.6, 0.03), H.mats.wood, 0, -OY / 2, 0);
    put(oven, box(0.82, 0.08, 0.5, 0.03), red, 0, 0.04, 0); put(oven, box(0.82, 0.2, 0.5, 0.05), red, 0, 0.66, 0); for (const s of [-1, 1]) put(oven, box(0.09, 0.56, 0.5, 0.03), red, s * 0.365, 0.33, 0);
    put(oven, box(0.66, 0.52, 0.04), dark, 0, 0.32, -0.23);
    for (const y of [0.11, 0.52]) put(oven, new THREE.CylinderGeometry(0.012, 0.012, 0.6, 8), std('#ff5a1a', { emissive: '#ff5a10', emissiveIntensity: 2.2 }), 0, y, -0.14).rotation.z = Math.PI / 2;
    for (let i = -3; i <= 3; i++) put(oven, new THREE.CylinderGeometry(0.005, 0.005, 0.42, 6), chrome, i * 0.09, 0.105, 0.0).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) put(oven, new THREE.CylinderGeometry(0.045, 0.045, 0.04, 20), chrome, s * 0.27, 0.66, 0.27).rotation.x = Math.PI / 2; }
  const dial = group(oven); dial.position.set(0, 0.66, 0.258);
  put(dial, new THREE.CylinderGeometry(0.085, 0.085, 0.02, 32), std('#fff8ea', { emissive: '#fff8ea', emissiveIntensity: 0.05 })).rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) put(dial, box(0.007, 0.018, 0.005, 0.002), H.mats.black, Math.sin(i / 12 * 6.283) * 0.068, Math.cos(i / 12 * 6.283) * 0.068, 0.013);
  const needle = group(dial); put(needle, box(0.012, 0.07, 0.008, 0.003), std('#d9261c'), 0, 0.03, 0.018);
  const door = group(oven); door.position.set(0, 0.08, 0.262);
  { const ch = H.mats.steel; put(door, box(0.66, 0.05, 0.03), ch, 0, 0.025, 0); put(door, box(0.66, 0.05, 0.03), ch, 0, 0.47, 0); for (const s of [-1, 1]) put(door, box(0.045, 0.48, 0.03), ch, s * 0.31, 0.248, 0); put(door, box(0.5, 0.028, 0.045), H.mats.black, 0, 0.47, 0.045);
    const glass = put(door, new THREE.PlaneGeometry(0.58, 0.4), new THREE.MeshBasicMaterial({ color: '#ffb46a', transparent: true, opacity: 0.07, depthWrite: false }), 0, 0.248, 0.005); glass.castShadow = false;
    for (const [x, w] of [[-0.19, 0.035], [-0.13, 0.014]]) { const s = put(door, new THREE.PlaneGeometry(w, 0.4), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.16, depthWrite: false }), x, 0.248, 0.012); s.rotation.z = -0.45; s.scale.y = 0.85; s.castShadow = false; } }
  const glow = new THREE.PointLight('#ff9a40', 0.6, 1.6, 1.5); glow.position.set(OX, OY + 0.42, OZ + 0.05); scene.add(glow);
  const bub = Array.from({ length: 9 }, (_, i) => put(scene, new THREE.SphereGeometry(0.014, 10, 8), std('#ffd45a', { roughness: 0.25, emissive: '#c98a10', emissiveIntensity: 0.4 })));

  // ---------- the old gramophone, there from the start ----------
  const GX = 0.55, GZ = 0.02, GY = 0.86;
  const gram = group(); gram.position.set(GX, 0, GZ);
  put(gram, box(0.46, GY - 0.14, 0.4, 0.03), H.mats.darkWood, 0, (GY - 0.14) / 2, 0);
  const deck = group(gram); deck.position.set(0, GY, 0.04); deck.rotation.x = 0.62; deck.scale.setScalar(1.15);
  put(deck, box(0.46, 0.13, 0.42, 0.03), H.mats.wood, 0, -0.075, 0);
  const plate = group(deck); plate.position.y = 0.0;
  put(plate, new THREE.CylinderGeometry(0.17, 0.17, 0.018, 40), std('#b8323a', { roughness: 0.8 }));
  put(plate, new THREE.CylinderGeometry(0.012, 0.012, 0.07, 10), H.mats.steel, 0, 0.03, 0);
  const brass = std('#f2b938', { metalness: 0.7, roughness: 0.28, side: THREE.DoubleSide, emissive: '#6b4a08', emissiveIntensity: 0.5 });
  const horn = group(gram); horn.position.set(-0.13, GY, -0.15);
  put(horn, new THREE.CylinderGeometry(0.025, 0.035, 0.34, 12), brass, 0, 0.14, 0);
  { const bell = put(horn, new THREE.LatheGeometry([[0.028, 0], [0.04, 0.1], [0.07, 0.19], [0.13, 0.26], [0.23, 0.3]].map(([x, y]) => new THREE.Vector2(x, y)), 40), brass, 0, 0.3, 0); bell.rotation.set(1.05, 0, -0.1); }
  const tone = group(deck); tone.position.set(0.19, 0.06, -0.13);
  put(tone, new THREE.CylinderGeometry(0.02, 0.024, 0.07, 14), H.mats.steel, 0, -0.03, 0);
  { const a = put(tone, new THREE.CylinderGeometry(0.008, 0.008, 0.2, 8), H.mats.steel, 0, 0.005, 0.095); a.rotation.x = Math.PI / 2; put(tone, box(0.03, 0.025, 0.045, 0.008), H.mats.black, 0, 0, 0.2); }
  const noteT = tex(128, 128, (g) => { g.fillStyle = g.strokeStyle = '#fff'; g.beginPath(); g.ellipse(46, 94, 24, 18, -0.4, 0, 7); g.fill(); g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(66, 90); g.lineTo(66, 20); g.quadraticCurveTo(100, 34, 100, 62); g.stroke(); });
  const notes = Array.from({ length: 9 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteT, color: ['#ff4f8b', '#2fb4ff', '#ffb000', '#4cc85a', '#9b5cff'][i % 5], transparent: true, depthWrite: false })); scene.add(s); return s; });

  // ---------- what stays on him ----------
  const onHead = (geo, m, x, y, z = 0.645) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); pal.parts.head.add(o); return o; };
  const sph = (r) => new THREE.SphereGeometry(r, 18, 12);
  const cheek = onHead(sph(0.19), std('#ef5a4c', { roughness: 0.6 }), -0.42, -0.3, 0.6); cheek.scale.z = 0.62;
  const frostM = std('#eaf7ff', { emissive: '#bfe2ff', emissiveIntensity: 0.3 });
  const frost = [[0.12, -0.5, 0.05], [-0.04, -0.54, 0.038], [0.25, -0.43, 0.032]].map(([x, y, r]) => { const o = onHead(sph(r), frostM, x, y); o.scale.z = 0.5; return o; });
  const doughM = std('#f6e3b6', { roughness: 0.4 });
  const dough = [[0.16, -0.5, 0.12], [0.27, -0.4, 0.07], [0.17, -0.66, 0.065], [0.17, -0.79, 0.05], [0.17, -0.89, 0.062]].map(([x, y, r], i) => { const o = onHead(sph(r), doughM, x, y, 0.65); o.scale.set(i > 1 && i < 4 ? 0.65 : 1, 1.15, 0.5); return o; });
  const cheeseM = std('#ffcf3f', { roughness: 0.3, emissive: '#a86f00', emissiveIntensity: 0.35 });
  const chz = [[-0.16, -0.47, 0.09], [-0.19, -0.6, 0.038], [-0.2, -0.7, 0.032], [-0.21, -0.8, 0.03], [-0.21, -0.92, 0.06]].map(([x, y, r], i) => { const o = onHead(sph(r), cheeseM, x, y, 0.66); o.scale.set(1, i && i < 4 ? 2 : 1, 0.55); return o; });
  const sootT = tex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); for (let i = 0; i < 26; i++) { const x = 64 + Math.cos(i * 2.4) * (i * 1.7), y = 64 + Math.sin(i * 2.4) * (i * 1.1), q = g.createRadialGradient(x, y, 0, x, y, 18); q.addColorStop(0, 'rgba(35,25,20,.3)'); q.addColorStop(1, 'rgba(15,10,8,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } });
  const soot = [[-0.3, 0.3, 0.8, 0.55], [0.36, -0.14, 0.62, 0.72], [-0.36, -0.14, 0.55, 0.5], [0.2, 0.36, 0.75, 0.45]].map(([x, y, w, h]) => onHead(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: sootT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 }), x, y));

  // stretchy strings from the mouth to the pizza
  const strand = (m, r) => { const list = Array.from({ length: 16 }, () => put(scene, new THREE.CylinderGeometry(r, r, 1, 8), m)), blobs = Array.from({ length: 17 }, () => put(scene, sph(r), m));
    return (on, a, b, sag, thick = 1) => { const at = (u) => a.clone().lerp(b, u).add(V((a.x <= b.x ? -1 : 1) * sag * 4 * u * (1 - u), 0, 0)); blobs.forEach((s, i) => { s.visible = on; if (on) { s.position.copy(at(i / 16)); s.scale.setScalar(thick * (1 + 0.5 * Math.pow(Math.abs(i / 8 - 1), 3))); } });
      list.forEach((c, i) => { c.visible = on; if (!on) return; const p = at(i / 16), q = at((i + 1) / 16), d = q.clone().sub(p); c.position.copy(p).add(q).multiplyScalar(0.5); c.scale.set(thick, d.length(), thick); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }); }; };
  const dStr = [strand(doughM, 0.03), strand(doughM, 0.018)], cStr = [strand(cheeseM, 0.012), strand(cheeseM, 0.008), strand(cheeseM, 0.006)];

  const smoke = H.puffs(22, '#4a4648'), hatSmoke = H.puffs(10, '#8d8a93'), cold = H.puffs(10, '#e6f6ff'), steam = H.puffs(12, '#ffffff'), stars = H.sparkles(9), crumbs = H.bits(16, '#e9c98d', 0.016), black = H.bits(30, '#1a1513', 0.024), shards = H.bits(14, '#dff4ff', 0.018);
  const face = new THREE.PointLight('#ffe0bc', 0, 6, 1.4); scene.add(face);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0009 };
  const cam = (t, p, l, fov, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); };
  const chew = (t, a, b) => (t > a && t < b ? Math.sin((t - a) * 19) * 0.035 : 0);
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const WIDE = [[0, 1.34, 4.85], [0, 1.14, 0]], MED = [[0, 1.33, 4.0], [0, 1.25, 0]], CLOSE = [[0, 1.37, 3.5], [0, 1.31, 0]];
  const T = [2.0, 9.0, 17.0, 25.8], CU = [[3.7, 5.2], [10.6, 12.7], [18.6, 21.0], [27.4, 29.9]], TE = 35.0;
  const BK = [0, 0.33, 0.68, 1];
  const hands = (p, w = 0.26) => { H.reach(pal, 'left', V(p.x + w, p.y - 0.04, p.z - 0.03)); H.reach(pal, 'right', V(p.x - w, p.y - 0.04, p.z - 0.03)); };
  const rest = (side) => H.reach(pal, side, V(side === 'left' ? 0.36 : -0.36, TOP + 0.06, 0.56));
  const place = (p, pos, s = 1, rx = 0, rz = 0) => { p.visible = true; p.position.copy(pos); p.scale.setScalar(s); p.rotation.set(rx, 0, rz); };
  const off = () => { dStr.forEach((f) => f(false)); cStr.forEach((f) => f(false)); };

  function update(t) {
    Object.assign(post, { flash: 0 });
    set.light.set(0.92); hero.root.visible = false; bub.forEach((b) => (b.visible = false)); off(); crumbs.burst(-1, 0, 0, 0); black.burst(-1, 0, 0, 0); shards.burst(-1, 0, 0, 0);
    let sm = 0, smP = V(0, 0, 0), cd = 0, cdP = V(0, 0, 0), st = 0, stP = V(0, 0, 0), star = 0;
    const step = t < T[0] ? -1 : t < T[1] ? 0 : t < T[2] ? 1 : t < T[3] ? 2 : t < TE ? 3 : 4;
    pz.forEach((p, i) => { p.visible = i > step; p.bite(0); p.cook(0); if (i > step) place(p, rowPos(i), 1, -0.22); });
    door.rotation.x = 0; needle.rotation.z = 0; glow.intensity = 0.2; plate.rotation.y = 0; tone.rotation.y = 0.15; horn.scale.setScalar(1);
    notes.forEach((n) => (n.visible = false));
    cheek.visible = t > 5.95 && t < T[1]; frost.forEach((o) => (o.visible = t > 5.95 && t < T[1]));
    dough.forEach((o) => (o.visible = t > 15.45 && t < T[2])); chz.forEach((o) => (o.visible = t > 23.9 && t < T[3])); soot.forEach((o) => (o.visible = t > 30.15));
    stand(pal, 0, PZ, 0); pal.applyIdleBreathing(t, 1); const J = pal.joints;
    face.position.set(0.4, 1.6, 2.1); face.intensity = 2.6;

    if (step < 0) { // ---- walks in, all four are ready
      if (t < 1.05) { pal.walkAlongPath(t, 0, 1.05, [-0.55, PZ], [0, PZ], { groundY: 0, endYaw: 0, amplitude: 0.55 }); J.head.rotation.y -= 0.9; mood(t, 'happy'); }
      else { const w = ease.inOut(seg(t, 1.05, 1.3)); J.head.rotation.x = 0.18 * w; J.head.rotation.y = lerp(-0.4, 0.4, ease.inOut(seg(t, 1.15, 1.9))) * w; rest('left'); rest('right'); pal.root.position.y += Math.abs(Math.sin((t - 1.05) * 9)) * 0.03; mood(t, 'joy'); }
      cam(t, mix([0, 1.33, 5.0], WIDE[0], ease.out(seg(t, 0, 2))), WIDE[1], 36);
    } else if (step < 4) {
      const s = t - T[step], p = pz[step], q = step < 2 ? -1 : 1, side = q < 0 ? 'right' : 'left', other = q < 0 ? 'left' : 'right', [ca, cb] = CU[step];
      if (t < ca) { // picks it up, shows it, says the time
        const grab = ease.inOut(seg(s, 0, 0.3)), lift = ease.back(seg(s, 0.3, 0.65), 1.2), at = rowPos(step);
        const show = V(q * 0.45, 1.2 + Math.sin(s * 5) * 0.008, 0.76), pos = at.clone().lerp(show, lift), sc = lerp(1, 1.35, clamp01(lift));
        place(p, pos, sc, -0.22 * (1 - clamp01(lift)));
        const home = V(q * 0.36, TOP + 0.06, 0.56), under = V(pos.x + q * 0.02, pos.y - R * sc - 0.01, pos.z - 0.09); H.reach(pal, side, home.lerp(under, grab)); rest(other);
        const f = [['joy', 'happy'], ['worried', 'neutral'], ['smug', 'smug'], ['deadpan', 'deadpan']][step]; mood(t, s < 0.55 ? f[1] : f[0]);
        J.head.rotation.y = q * lerp(0.3, 0.05, clamp01(lift)); J.head.rotation.z = q * -0.07 * clamp01(lift); if (step === 2) J.head.rotation.x = -0.09; if (step === 3) { J.torso.rotation.x = 0.07; J.head.rotation.x = 0.07; }
        const z = ease.inOut(seg(s, 0.3, 1.1)); cam(t, mix(WIDE[0], [q * 0.08, 1.33, 4.4], z), mix(WIDE[1], [q * 0.08, 1.17, 0], z), 36);
      } else if (t < cb) { // through the oven glass
        const u = seg(t, ca, cb), c = t - ca, inn = ease.out(seg(c, 0, 0.35));
        const k = step === 0 ? 0 : lerp(0, BK[step], ease.inOut(seg(u, 0.18, 0.85)));
        p.cook(k); const pos = V(OX, OY + 0.31 - (step === 1 ? 0.012 * u : 0), OZ + lerp(0.55, 0.04, inn));
        place(p, pos, 1.35, -0.55, step === 3 ? 0 : Math.sin(t * 1.3) * 0.04);
        door.rotation.x = 1.5 * (1 - ease.inOut(seg(c, 0.25, 0.55)));
        needle.rotation.z = -[0.55, 6.283 / 4, 6.283 * 1.6, 6.283 * 5][step] * ease.inOut(seg(c, 0.5, cb - ca - 0.2));
        glow.intensity = step === 0 ? 0.12 : 0.15 + 0.18 * u + noise1(t * 7) * 0.05; set.light.set(0.72);
        if (step === 0) { cd = 0.5; cdP = V(OX, OY + 0.2, OZ + 0.1); }
        if (step === 2) bub.forEach((b, i) => { const a = i * 2.4, r = 0.03 + (i % 4) * 0.034, w = Math.max(0, Math.sin(t * 7 + i * 1.7)); b.visible = u > 0.55; b.position.set(pos.x + Math.cos(a) * r * 1.35, pos.y + Math.sin(a) * r * 1.15, pos.z + 0.022 - Math.sin(a) * r * 0.7); b.scale.setScalar(0.4 + w * 0.9); });
        if (step === 3) { sm = 0.9 * seg(u, 0.45, 0.75); smP = V(OX, OY + 0.55, OZ + 0.2); }
        face.intensity = 0.8; face.position.set(OX + 0.6, 1.6, 2.0);
        cam(t, mix([OX, 1.14, 3.05], [OX, 1.1, 2.75], u), [OX, 1.02, OZ], 32);
      } else { // tastes it
        const c = t - cb, mo = H.mouthOf(pal), B = [0.6, 0.6, 0.7, 2.05][step], near = ease.inOut(seg(c, B - 0.3, B)), away = ease.inOut(seg(c, B + 0.22, B + 0.6)), bit = c > B;
        p.cook(BK[step]); p.bite(bit ? 1 : 0);
        const chest = V(0, 1.02, 0.7), atM = V(mo.x, mo.y - R * 1.4 + 0.02, mo.z + 0.07), pos = chest.clone().lerp(atM, near * (1 - away));
        const yaw = bit ? 0 : 0;
        place(p, pos, 1.4, -0.18, yaw); hands(pos);
        if (bit) { (step === 3 ? black : crumbs).burst(c - B, mo.x, mo.y - 0.03, mo.z + 0.08, 0.28); }
        const lip = V(mo.x, mo.y - 0.02, mo.z - 0.02);
        const z = ease.inOut(seg(c, B + 0.3, B + 0.7)); let kicks = [];
        if (step === 0) { // frozen like a plate
          if (bit) shards.burst(c - B, mo.x, mo.y - 0.04, mo.z + 0.1, 0.35);
          mood(t, c < 0.6 ? 'joy' : c < 0.95 ? 'shock' : c < 2.3 ? 'pain' : c < 3.0 ? 'teary' : 'sad');
          if (c > 0.62) { J.head.rotation.z = Math.sin((c - 0.62) * 22) * 0.1 * Math.exp(-(c - 0.62) * 1.3); J.head.rotation.x = -0.1 * Math.exp(-(c - 0.62) * 2); }
          cd = 0.35; cdP = V(pos.x, pos.y, pos.z + 0.05); kicks = [[cb + B, 0.07, 0.5]];
        } else if (step === 1) { // half raw: it stretches and stretches
          const out = ease.inOut(seg(c, B + 0.5, B + 1.7));
          if (bit) { pos.y -= 0.08 * out; pos.z += 0.04 * out; p.position.copy(pos); hands(pos); }
          if (bit && c < 2.85) { const nt = V(pos.x, pos.y + 0.138, pos.z + 0.02); dStr[0](true, lip, nt, 0.02 + 0.07 * out, 1 - 0.45 * out); dStr[1](true, V(lip.x + 0.06, lip.y, lip.z), V(nt.x + 0.05, nt.y, nt.z), 0.04 + 0.09 * out); }
          mood(t, c < 0.6 ? 'happy' : c < 1.1 ? 'sus' : c < 1.7 ? 'worried' : c < 3.4 ? 'cry' : 'sad');
          J.head.rotation.x = chew(c, 0.75, 1.5) * 1.4 - 0.1 * out * (1 - seg(c, 2.85, 3.1)); if (c > 1.8 && c < 3.4) J.head.rotation.y = Math.sin((c - 1.8) * 13) * 0.16;
        } else if (step === 2) { // perfect: the longest cheese pull
          const out = ease.inOut(seg(c, B + 0.45, B + 1.6));
          if (bit) { pos.y -= 0.13 * out; pos.z += 0.12 * out; p.position.copy(pos); hands(pos); }
          if (bit && c < 3.0) { const nt = V(pos.x, pos.y + 0.138, pos.z + 0.025); [-0.05, 0.01, 0.055].forEach((dx, i) => cStr[i](true, V(lip.x + dx * 0.8, lip.y, lip.z), V(nt.x + dx, nt.y, nt.z), 0.015 + i * 0.022 + 0.015 * out)); }
          mood(t, c < 0.7 ? 'joy' : c < 1.5 ? 'happy' : 'love');
          if (c > 2.0) { const w = c - 2.0; J.torso.rotation.z = Math.sin(w * 6.5) * 0.06; J.head.rotation.z = Math.sin(w * 6.5 + 0.5) * 0.1; hands(pos); star = 1; }
          st = 0.5; stP = V(pos.x, pos.y + 0.02, pos.z + 0.04);
        } else { // one hour: smoke in the face, two knocks, a deadpan pause, one bite
          const blast = seg(c, 0, 0.2) * (1 - seg(c, 0.45, 1.0));
          sm = blast > 0 ? blast * 1.5 : 0.25; smP = blast > 0 ? V(0, 1.2, 0.8) : V(pos.x, pos.y + 0.05, pos.z);
          const k1 = seg(c, 0.95, 1.06) * (1 - seg(c, 1.06, 1.2)), k2 = seg(c, 1.25, 1.36) * (1 - seg(c, 1.36, 1.5));
          if (c > 0.75 && c < 1.55) { const up = seg(c, 0.75, 0.95) * (1 - seg(c, 1.45, 1.55)), hit = Math.max(k1, k2); H.reach(pal, 'right', V(-0.26, pos.y - 0.04, pos.z - 0.03).lerp(V(-0.05, pos.y + 0.18 - 0.12 * hit, pos.z + 0.16 - 0.06 * hit), up)); }
          mood(t, c < 0.2 ? 'sleep' : c < 0.75 ? 'shock' : c < 1.5 ? 'worried' : c < 2.05 ? 'deadpan' : c < 2.6 ? 'pain' : c < 3.2 ? 'dizzy' : 'teary');
          if (c > 0.95 && c < 1.55) J.head.rotation.x = 0.12;
          if (c > 2.3 && c < 3.2) { J.torso.rotation.x = 0.09 * Math.abs(Math.sin((c - 2.3) * 8)); sm = 0.8; smP = V(mo.x + 0.1, mo.y - 0.05, mo.z + 0.15); }
          if (c > 3.4) { J.head.rotation.x = 0.16 * ease.inOut(seg(c, 3.4, 3.8)); }
          kicks = [[cb + B, 0.08, 0.5], [cb + 1.06, 0.015, 0.2], [cb + 1.36, 0.015, 0.2]];
        }
        cam(t, mix(MED[0], CLOSE[0], z), mix(MED[1], CLOSE[1], z), 36, kicks);
      }
    } else { // ---- Hussly: the black disc goes on the gramophone
      const s = t - TE, E = (a, b) => ease.inOut(seg(s, a, b)), p = pz[3];
      const PLAY = 3.5, playing = s > PLAY;
      p.cook(1); p.bite(1);
      stand(hero, lerp(1.85, 1.04, ease.out(seg(s, 0, 0.8))), lerp(0.1, -0.2, E(0.9, 1.7)), lerp(-0.3, -0.12, E(0.9, 1.7))); hero.applyIdleBreathing(t, 3);
      // the farmer moves over a little so both fit
      stand(pal, lerp(0, -0.3, E(1.2, 2.0)), PZ, 0); pal.applyIdleBreathing(t, 1);
      const chest = V(lerp(0, -0.3, E(1.2, 2.0)), 1.02, 0.7);
      deck.updateMatrixWorld(true); const on = plate.localToWorld(V(0, 0.028, 0));
      const move = E(1.15, 2.2); const pos = chest.clone().lerp(on, move); pos.y += Math.sin(move * Math.PI) * 0.34;
      place(p, pos, lerp(1.4, 1.3, move), lerp(-0.18, -Math.PI / 2 + 0.62, move));
      const spin = playing ? (s - PLAY) * 3.4 : 0; if (move >= 1) p.quaternion.setFromEuler(new THREE.Euler(0.62, 0, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), spin));
      plate.rotation.y = spin;
      // calm hands
      if (s > 0.8 && s < 2.45) H.reach(hero, 'right', V(pos.x + 0.19, pos.y + 0.02, pos.z - 0.02));
      else if (s >= 2.45) { const d = E(2.7, 3.45) * (1 - E(3.7, 4.2)); const tip = tone.localToWorld(V(0, 0.02, 0.19)); H.reach(hero, 'right', V(GX + 0.34, GY + 0.05, GZ + 0.2).lerp(tip, d)); }
      tone.rotation.y = lerp(0.15, -0.85, E(2.85, PLAY));
      if (s < 1.15) hands(chest); else { const let_ = E(1.15, 1.5); H.reach(pal, 'left', V(chest.x + 0.2, lerp(0.92, 0.75, let_), 0.55)); H.reach(pal, 'right', V(chest.x - 0.2, lerp(0.92, 0.75, let_), 0.55)); }
      hero.joints.head.rotation.y = -0.25 * E(0.7, 1.0) * (1 - E(5.5, 6.0)) - 0.1;
      if (playing) { const w = s - PLAY; hero.joints.head.rotation.z = Math.sin(w * 6.5) * 0.09 * seg(w, 1.6, 2.2); horn.scale.setScalar(1 + 0.05 * Math.abs(Math.sin(w * 8)));
        notes.forEach((n, i) => { const u = (w * 0.5 + i / 9) % 1, born = w - u * 2; n.visible = born > 0; n.position.set(GX - 0.1 - u * 0.55 + Math.sin(u * 7 + i) * 0.1, GY + 0.55 + u * 0.75, GZ + 0.35); n.scale.setScalar(0.19 * Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.04))); n.material.rotation = Math.sin(t * 4 + i) * 0.3; }); }
      const J2 = pal.joints;
      if (s < 1.15) { J2.head.rotation.x = 0.14 * (1 - E(0.3, 0.7)); J2.head.rotation.y = 0.45 * E(0.3, 0.7); }
      else if (s < 4.7) J2.head.rotation.y = 0.42 * (1 - E(4.0, 4.3));
      const dance = seg(s, 4.55, 4.9);
      if (dance > 0) { const w = s - 4.55, b = Math.sin(w * 7.6); J2.torso.rotation.z = b * 0.13 * dance; J2.head.rotation.z = Math.sin(w * 7.6 + 0.7) * 0.14 * dance; pal.root.position.y = Math.abs(Math.sin(w * 7.6)) * 0.07 * dance;
        H.reach(pal, 'left', V(chest.x + 0.4, 1.2 + b * 0.22 * dance, 0.5)); H.reach(pal, 'right', V(chest.x - 0.4, 1.2 - b * 0.22 * dance, 0.5)); }
      mood(t, s < 0.3 ? 'teary' : s < 1.2 ? 'sad' : s < 2.4 ? 'sus' : s < PLAY + 0.15 ? 'blank' : s < 4.55 ? 'shock' : 'joy');
      star = s > 5.2 ? 1 : 0;
      face.position.set(0.3, 1.7, 2.3); face.intensity = 3.2;
      const TWO = [[0.25, 1.58, 5.9], [0.25, 1.2, 0]], u1 = E(0.2, 1.1);
      cam(t, mix(mix(CLOSE[0], TWO[0], u1), [0.2, 1.55, 6.0], E(4.4, 8.5)), mix(mix(CLOSE[1], TWO[1], u1), [0.22, 1.2, 0], E(4.4, 8.5)), 36);
      if (s > 2.45 && s < 4.3) { const u = seg(s, 2.45, 4.3); pal.root.visible = false; cam(t, mix([GX + 0.75, 2.3, 2.0], [GX + 0.65, 2.15, 1.75], u), [GX - 0.02, 1.02, 0], 30); } // close-up: the needle lands on the pizza
    }
    smoke.update(t, smP.x, smP.y, smP.z, sm, 0.55, 0.14, 0.26); cold.update(t, cdP.x, cdP.y - 0.05, cdP.z, cd, -0.18, 0.18, 0.1); steam.update(t, stP.x, stP.y + 0.1, stP.z - 0.1, st, 0.3, 0.06, 0.1);
    { const h = pal.hat.getWorldPosition(V(0, 0, 0)); hatSmoke.update(t, h.x + 0.08, h.y + 0.14, h.z, t > 30.3 && !(t > CU[3][0] && t < CU[3][1]) ? 0.7 : 0, 0.32, 0.05, 0.12); const m = H.mouthOf(pal); stars.update(t, m.x, m.y + 0.15, m.z + 0.05, 0.42, star); }
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.18, 0.4, 1.02], exposure: 1.02 };
}
