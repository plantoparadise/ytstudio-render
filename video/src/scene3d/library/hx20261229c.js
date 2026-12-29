// "How toast is made": inside a see-through toaster two tiny workers with flamethrowers fight about the colour.
// It comes out charcoal. Hussly, who sat beside an empty canvas since frame 0, draws the farmer's portrait with it.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.02, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const set = H.kitchen({ wall: '#ffe0a8', cab: '#2f8f9a' });
  set.group.traverse((o) => { if (o.isMesh && o.geometry.type === 'PlaneGeometry' && o.material.map && Math.abs(o.rotation.x + Math.PI / 2) < 0.01) { o.material.roughness = 0.95; } });
  const TOP = 0.52; H.table({ x: 0.1, y: TOP, z: 0.7, w: 2.5, d: 0.86 });
  { const clothT = tex(512, 128, (g, w, h) => { g.fillStyle = '#4f9fe0'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.45)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 16, h); for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 16); g.fillStyle = '#ffffff'; g.fillRect(0, 6, w, 5); });
    put(scene, box(2.52, TOP - 0.03, 0.02, 0.008), std('#ffffff', { map: clothT, roughness: 0.95 }), 0.1, (TOP - 0.03) / 2, 1.14); }
  const h01 = (i, n) => { const v = Math.sin(i * 91.7 + n * 47.3) * 43758.5453; return v - Math.floor(v); };
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const mixV = (a, b, u) => a.clone().lerp(b, u);

  // ---------- the toaster (open front with a chrome frame) ----------
  const TX = -0.14, W = 0.9, Y0 = TOP + 0.08, Y1 = Y0 + 0.57, ZB = 0.46, ZF = 1.04, ZM = (ZB + ZF) / 2;
  const red = std('#e8352c', { roughness: 0.22, metalness: 0.15 }), chrome = std('#e6ebf2', { metalness: 0.85, roughness: 0.22 }), dk = std('#262a36', { roughness: 0.5 });
  const tg = group(); tg.position.x = TX;
  put(tg, box(W, 0.085, ZF - ZB, 0.035), red, 0, TOP + 0.05, ZM);
  put(tg, box(W + 0.02, 0.13, ZF - ZB + 0.02, 0.064), red, 0, Y1 + 0.06, ZM);
  for (const s of [-1, 1]) { put(tg, box(0.09, 0.62, ZF - ZB, 0.042), red, s * (W / 2 - 0.04), Y0 + 0.28, ZM); for (const z of [ZB + 0.07, ZF - 0.07]) put(tg, new THREE.CylinderGeometry(0.035, 0.04, 0.03, 16), dk, s * 0.36, TOP + 0.012, z); put(tg, box(0.022, 0.56, 0.03, 0.008), chrome, s * (W / 2 - 0.09), Y0 + 0.28, ZF); }
  put(tg, box(W - 0.16, 0.022, 0.03, 0.008), chrome, 0, Y1 - 0.004, ZF); put(tg, box(W - 0.16, 0.022, 0.03, 0.008), chrome, 0, Y0 - 0.005, ZF);
  put(tg, box(0.46, 0.012, 0.13, 0.004), dk, 0, Y1 + 0.124, ZM); put(tg, box(0.5, 0.008, 0.17, 0.004), chrome, 0, Y1 + 0.12, ZM);
  const wallT = tex(256, 160, (g, w, h) => { g.fillStyle = '#ffe2b0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d99a62'; g.lineWidth = 3; for (let x = 16; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } });
  put(tg, box(W - 0.14, 0.6, 0.03, 0.01), std('#ffffff', { map: wallT, emissive: '#ffffff', emissiveMap: wallT, emissiveIntensity: 0.05 }), 0, Y0 + 0.28, ZB + 0.015);
  const coil = std('#ff7a2a', { emissive: '#ff4a00', emissiveIntensity: 0.4, roughness: 0.4 });
  for (let i = 0; i < 4; i++) put(tg, new THREE.CylinderGeometry(0.006, 0.006, W - 0.2, 8), coil, 0, Y0 + 0.09 + i * 0.13, ZB + 0.042).rotation.z = Math.PI / 2;
  put(tg, box(W - 0.14, 0.012, ZF - ZB - 0.05, 0.004), chrome, 0, Y0 + 0.004, ZM);
  put(tg, box(0.02, 0.26, 0.03, 0.006), dk, W / 2 + 0.008, Y0 + 0.3, ZF - 0.16);
  const lever = put(tg, box(0.11, 0.055, 0.09, 0.022), dk, W / 2 + 0.055, Y0 + 0.42, ZF - 0.14);
  const dial = put(tg, new THREE.CylinderGeometry(0.045, 0.045, 0.035, 24), chrome, W / 2 + 0.012, Y0 + 0.08, ZF - 0.15); dial.rotation.z = Math.PI / 2;
  const inLight = new THREE.PointLight('#fff0d0', 0.4, 1.5, 1.3); inLight.position.set(TX, Y1 - 0.06, 1.0); scene.add(inLight);

  // ---------- bread ----------
  const outline = (bite) => { const s = new THREE.Shape(); s.moveTo(-0.15, -0.17); s.lineTo(0.15, -0.17); s.lineTo(0.16, 0.06); s.bezierCurveTo(0.23, 0.19, 0.1, 0.21, 0, 0.2); if (bite) { s.lineTo(-0.02, 0.19); s.quadraticCurveTo(-0.01, 0.11, -0.07, 0.11); s.quadraticCurveTo(-0.07, 0.04, -0.13, 0.055); s.lineTo(-0.16, 0.055); } else s.bezierCurveTo(-0.1, 0.21, -0.23, 0.19, -0.16, 0.06); s.closePath(); return s; };
  const crumbT = tex(256, 256, (g, w) => { g.fillStyle = '#f3e2bd'; g.fillRect(0, 0, w, w); for (let i = 0; i < 420; i++) { g.fillStyle = i % 3 ? 'rgba(190,140,80,.28)' : 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(h01(i, 1) * w, h01(i, 2) * w, 2 + h01(i, 3) * 6, 2 + h01(i, 4) * 4, h01(i, 5) * 3, 0, 7); g.fill(); } });
  const bGeo = [0, 1].map((b) => { const g = new THREE.ExtrudeGeometry(outline(b), { depth: 0.042, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.012 }); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2.2 + 0.5, uv.getY(i) * 2.2 + 0.5); g.translate(0, 0, -0.021); return g; });
  const bread = (col = 0) => { const face = std('#ffffff', { map: crumbT, roughness: 0.85 }), crust = std('#c47a32', { roughness: 0.7 }); const o = new THREE.Mesh(bGeo[0], [face, crust]); o.castShadow = o.receiveShadow = true; scene.add(o); o.tint = (u) => { const ramp = (c) => { const K = [new THREE.Color(c[0]), new THREE.Color(c[1]), new THREE.Color(c[2]), new THREE.Color(c[3])], x = clamp01(u) * 3, i = Math.min(2, Math.floor(x)); return K[i].lerp(K[i + 1], x - i); }; face.color.copy(ramp(['#ffffff', '#ffbf52', '#a8581f', '#171210'])); crust.color.copy(ramp(['#c47a32', '#b0621f', '#6a3311', '#0f0b0a'])); }; o.tint(col); return o; };
  const slice = bread(), toast = bread(1);
  const stack = group(); for (let i = 0; i < 6; i++) { const s = bread(); stack.add(s); s.rotation.set(-Math.PI / 2, 0, (h01(i, 8) - 0.5) * 0.25); s.position.set(0, i * 0.047, 0); s.scale.setScalar(0.72); }

  // ---------- the canvas on its little easel (planted) ----------
  const strokes = []; const L = (pts, w = 7) => strokes.push({ pts, w }); const arc = (cx, cy, rx, ry, a0, a1, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  L(arc(200, 160, 165, 34, 0, 6.283), 10); L([[108, 146], [118, 78], [160, 54], [240, 54], [282, 78], [292, 146]], 10); L([[112, 122], [200, 136], [288, 122]], 16);
  L([[108, 192], [104, 300], [128, 338], [200, 348], [272, 338], [296, 300], [292, 192]], 9);
  for (const x of [158, 242]) { L(arc(x, 232, 17, 22, 0, 6.283), 8); L(arc(x, 236, 8, 12, 0, 6.283), 14); L(arc(x, 206, 26, 12, 3.5, 5.9), 7); }
  L(arc(200, 272, 62, 46, 0.15, 2.99), 10); L([[140, 280], [260, 280]], 7);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) L([[200 + s * (62 + i * 11), 268], [200 + s * (50 + i * 11), 292]], 4);
  L([[140, 348], [70, 388], [56, 480]], 10); L([[260, 348], [330, 388], [344, 480]], 10); L([[138, 350], [146, 480]], 8); L([[262, 350], [254, 480]], 8);
  for (let i = 0; i < 9; i++) L([[112 + i * 4, 80 + i * 6], [142 + i * 6, 62 + i * 2]], 4);
  L([[36, 70], [48, 92], [70, 70], [92, 92], [70, 118]].map(([x, y]) => [x - 8, y - 22]), 6); L(arc(358, 250, 16, 16, 0, 6.283), 6); L([[358, 215], [358, 228]], 6); L([[358, 272], [358, 285]], 6); L([[323, 250], [336, 250]], 6); L([[380, 250], [393, 250]], 6);
  const total = strokes.reduce((n, s) => n + s.pts.length - 1, 0);
  const drawP = (p) => tex(400, 480, (g, w, h) => { g.fillStyle = '#fbf8ee'; g.fillRect(0, 0, w, h);
    const fill = (from, alpha, pts) => { const a = clamp01((p - from) * 4); if (a <= 0) return; g.fillStyle = `rgba(45,36,32,${alpha * a})`; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.fill(); };
    const oval = (from, alpha, x, y, rx, ry) => fill(from, alpha, arc(x, y, rx, ry, 0, 6.283, 30));
    oval(0.1, 0.22, 200, 160, 165, 34); fill(0.15, 0.42, [[110, 146], [120, 80], [162, 56], [238, 56], [280, 80], [290, 146]]); fill(0.2, 0.75, [[112, 114], [288, 114], [292, 138], [108, 138]]);
    fill(0.3, 0.14, [[108, 192], [104, 300], [128, 338], [200, 348], [272, 338], [296, 300], [292, 192]]); fill(0.3, 0.22, [[108, 178], [292, 178], [292, 214], [108, 204]]);
    fill(0.7, 0.3, [[140, 348], [70, 388], [56, 480], [344, 480], [330, 388], [260, 348]]); fill(0.75, 0.45, [[146, 400], [254, 400], [254, 480], [146, 480]]);
    for (const x of [132, 268]) oval(0.6, 0.2, x, 278, 24, 15);
    if (p > 0.8) { g.strokeStyle = 'rgba(30,22,20,.45)'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { const x = 80 + i * 48; g.beginPath(); g.moveTo(x, 390); g.lineTo(x - 8, 480); g.stroke(); } for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(66, 420 + i * 34); g.lineTo(336, 420 + i * 34); g.stroke(); } for (let i = 0; i < 16; i++) { const x = 118 + i * 11; g.beginPath(); g.moveTo(x, 60 + Math.abs(i - 7.5) * 3); g.lineTo(x + (i - 7.5) * 1.5, 106); g.stroke(); } }
    let left = p * total; g.lineCap = g.lineJoin = 'round';
    if (p >= 1) { g.fillStyle = '#ffffff'; for (const x of [164, 248]) { g.beginPath(); g.arc(x, 228, 6, 0, 7); g.fill(); } g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(148, 284); g.quadraticCurveTo(200, 330, 252, 284); g.fill(); }
    for (const s of strokes) { const n = Math.min(s.pts.length - 1, left); if (n <= 0) break; left -= n; for (const [o, a, k] of [[0, 0.95, 1], [2.6, 0.45, 0.6]]) { g.strokeStyle = `rgba(28,22,20,${a})`; g.lineWidth = s.w * k; g.beginPath(); g.moveTo(s.pts[0][0] + o, s.pts[0][1] - o); for (let i = 1; i <= Math.ceil(n); i++) { const f = Math.min(1, n - i + 1), A = s.pts[i - 1], B = s.pts[i]; g.lineTo(lerp(A[0], B[0], f) + o, lerp(A[1], B[1], f) - o); } g.stroke(); } } });
  const N = 40, arts = Array.from({ length: N + 1 }, (_, i) => drawP(i / N));
  const tipAt = (p) => { let left = p * total; for (const s of strokes) { const n = s.pts.length - 1; if (left <= n) { const i = Math.min(n - 1, Math.floor(left)), f = left - i; return [lerp(s.pts[i][0], s.pts[i + 1][0], f), lerp(s.pts[i][1], s.pts[i + 1][1], f)]; } left -= n; } return [393, 250]; };
  const CW = 0.4, CH = 0.5, CX = 0.53, CY = TOP + 0.34, CZ = 0.36;
  const artM = new THREE.MeshStandardMaterial({ map: arts[0], emissive: '#ffffff', emissiveMap: arts[0], emissiveIntensity: 0.12, roughness: 0.9 });
  const easel = group(); const board = group(easel); put(board, box(CW + 0.05, CH + 0.05, 0.025, 0.008), H.mats.darkWood, CX, CY, CZ - 0.016);
  const art = put(board, new THREE.PlaneGeometry(CW, CH), artM, CX, CY, CZ); art.castShadow = false;
  put(easel, box(CW + 0.09, 0.035, 0.07, 0.01), H.mats.wood, CX, TOP + 0.05, CZ);
  for (const s of [-1, 1]) put(easel, box(0.03, 0.04, 0.16, 0.008), H.mats.wood, CX + s * 0.18, TOP + 0.02, CZ);

  // ---------- people ----------
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
  const blob = (part, col, x, y, z, r, sy = 0.75, em = 0) => { const g = group(part); g.position.set(x, y, z); const m = std(col, { roughness: 1, emissive: col, emissiveIntensity: em }); for (const [a, b, k] of [[0, 0, 1], [0.9, 0.3, 0.45], [-0.7, -0.5, 0.5], [0.2, -0.9, 0.35], [-0.6, 0.7, 0.3]]) { const s = put(g, new THREE.SphereGeometry(r * k, 14, 10), m, a * r, b * r * sy, 0); s.scale.set(1.1, sy, 0.14); s.castShadow = false; } return g; };
  const soot = [blob(pal.parts.head, '#231b18', -0.68, -0.22, 0.63, 0.12), blob(pal.parts.head, '#231b18', 0.68, -0.14, 0.63, 0.1), blob(pal.parts.head, '#231b18', 0.55, 0.22, 0.64, 0.05)];

  const mkWorker = (shirt, hat, skin, hair) => { const a = avatarKit.createAvatar({ skin, shirt, pants: '#3a3d4a', shoe: '#2a1d16', shirtStyle: 'tee', longSleeve: false, hair: 'short', hairColor: hair, height: 1.0 }, { name: 'worker' + hat, contactShadow: false }); scene.add(a.root); a.root.scale.setScalar(0.27); const hm = std(hat, { roughness: 0.3, emissive: hat, emissiveIntensity: 0.18 }), head = a.parts.head; const d = put(head, new THREE.SphereGeometry(0.8, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2), hm, 0, 0.42, 0); d.scale.y = 0.82; put(head, new THREE.CylinderGeometry(0.92, 0.92, 0.09, 36), hm, 0, 0.44, 0.04); put(head, box(0.2, 0.12, 1.4, 0.05), hm, 0, 1.06, 0); a.soot = [blob(head, '#231b18', -0.45, -0.25, 0.63, 0.2), blob(head, '#231b18', 0.46, -0.1, 0.63, 0.16)]; return a; };
  const yel = mkWorker('#2f7fe0', '#ffd21a', '#e0ac80', '#24140e'), rd = mkWorker('#2b2b33', '#ff2f20', '#a86b45', '#15100c');
  const flameM = ['#ff4a12', '#ff9a1a', '#ffe14a'].map((c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.93, toneMapped: false }));
  const tongue = new THREE.LatheGeometry([[0.001, 0], [0.55, 0.1], [0.8, 0.28], [0.62, 0.55], [0.3, 0.8], [0.001, 1]].map(([x, y]) => new THREE.Vector2(x, y)), 14);
  const mkFlame = (len, rad) => { const f = group(); const parts = [[1, 1], [0.66, 0.75], [0.36, 0.5]].map(([r, l], i) => { const m = new THREE.Mesh(tongue, flameM[i]); m.position.set(0, 0, i * rad * 0.45); m.renderOrder = i; f.add(m); m.k = [r * rad, l * len]; return m; }); f.light = new THREE.PointLight('#ff8a3a', 0, 1.6, 1.5); f.light.position.y = len * 0.5; f.add(f.light); f.update = (t, p) => { f.visible = p > 0.04; parts.forEach((m, i) => { const w = 1 + Math.sin(t * (37 + i * 11) + i) * 0.14; m.scale.set(m.k[0] * Math.min(1, p * 1.4) * (2 - w), m.k[1] * p * w, m.k[0] * Math.min(1, p * 1.4) * 0.6); m.rotation.z = Math.sin(t * 29 + i * 2) * 0.07; }); f.light.intensity = 0; }; f.update(0, 0); return f; };
  const mkGun = (col) => { const g = group(); put(g, new THREE.CylinderGeometry(0.026, 0.026, 0.15, 18), std(col, { roughness: 0.3, metalness: 0.3 }), 0, 0.075, 0); put(g, new THREE.CylinderGeometry(0.018, 0.018, 0.07, 14), chrome, 0, 0.18, 0); put(g, new THREE.CylinderGeometry(0.028, 0.02, 0.028, 16), dk, 0, 0.222, 0); put(g, new THREE.SphereGeometry(0.036, 16, 12), std(col, { roughness: 0.3 }), 0, 0, 0); g.flame = mkFlame(0.17, 0.048); return g; };
  const gunY = mkGun('#3aa8ff'), gunR = mkGun('#ff5a2a'), gunR2 = mkGun('#ff5a2a');
  const up = V(0, 1, 0);
  // place a flamethrower at 'from' pointing to 'to'; flame power p, length k
  const aim = (g, t, from, to, p, k = 1) => { const d = to.clone().sub(from).normalize(); g.visible = true; g.position.copy(from); g.quaternion.setFromUnitVectors(up, d); const f = g.flame; f.position.copy(from).addScaledVector(d, 0.235); f.quaternion.setFromUnitVectors(up, d); f.scale.setScalar(k); f.update(t, p); f.light.intensity = p * 0.3 * k; };
  const big = [-0.28, -0.1, 0.1, 0.28].map((x, i) => { const f = mkFlame(0.34 + (i % 2) * 0.1, 0.085); f.position.set(TX + x, Y0, 0.98 - (i % 2) * 0.36); return f; });
  const smoke = H.puffs(26, '#77716e'), smoke2 = H.puffs(10, '#8a8480'), smoke3 = H.puffs(14, '#77716e'), sp = H.sparkles(9), crumbs = H.bits(26, '#1a1412', 0.018), sweat = H.sparkles(6);

  const face = new THREE.PointLight('#ffd9b0', 0.7, 5, 1.4); scene.add(face); face.position.set(0.2, 1.75, 1.9);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0009 };
  const cam = (t, p, l, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

  const lips = callMouth(timings);
  const YEL = [[4.6, 6.4], [9.0, 11.2]], RED = [[6.5, 8.0], [11.4, 13.2]];
  const inside_ = (R, t) => R.some(([a, b]) => t >= a && t < b);
  const set_ = (a, t, f, mine) => a.setFace(talkFace(f, mine ? lips(t) : -1));
  const farmerTalks = (t) => !inside_(YEL, t) && !inside_(RED, t);

  // ---------- timeline ----------
  const DROP = 2.3, DING = 16.2, BITE = 17.8, THROW = 19.15, CATCH = 19.7, DRAW = [20.55, 22.65], GRAB = 24.55, CHEER = 26.75;
  const FX = -0.14, HX = 0.78;

  const stand = (a, x, z, ry) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, Y0 + 0.012, z); a.root.rotation.set(0, ry, 0); };
  const seat = (g, h, back) => { const d = up.clone().applyQuaternion(g.quaternion); g.position.copy(h).addScaledVector(d, -back); g.position.z += 0.04; g.flame.position.copy(g.position).addScaledVector(d, 0.235); };
  const hold = (a, g, t, side) => { // both hands on the flamethrower: it moves into the block hands
    const d = up.clone().applyQuaternion(g.quaternion); const h1 = H.reach(a, side === 1 ? 'right' : 'left', g.position.clone().addScaledVector(d, 0.02)); const h2 = H.reach(a, side === 1 ? 'left' : 'right', g.position.clone().addScaledVector(d, 0.11)); seat(g, h1.add(h2).multiplyScalar(0.5), 0.07); };

  function workers(t) {
    [gunY, gunR, gunR2].forEach((g) => { g.visible = false; g.flame.update(t, 0); }); big.forEach((f) => f.update(t, 0));
    [...yel.soot, ...rd.soot].forEach((m) => { m.visible = t >= 14 && t < 20.2; });
    let yx = TX - 0.29, rx = TX + 0.29, yz = 0.86, rz = 0.86;
    const argue = E(t, 9.0, 9.3) * (1 - E(t, 11.2, 11.45));
    yx += argue * 0.09; rx -= argue * 0.05; yz += argue * 0.1; rz += argue * 0.06;
    stand(yel, yx, yz, 0.75 - argue * 0.2); stand(rd, rx, rz, -0.75 + argue * 0.2); yel.applyIdleBreathing(t, 2); rd.applyIdleBreathing(t, 4);
    const J = yel.joints, K = rd.joints;
    let yFace = 'happy', rFace = 'deadpan';
    const breadL = V(TX - 0.11, Y0 + 0.2, 0.8), breadR = V(TX + 0.11, Y0 + 0.2, 0.8);
    let yFrom = V(yx + 0.05, Y0 + 0.17, yz + 0.08), rFrom = V(rx - 0.05, Y0 + 0.17, rz + 0.08), yTo = breadL.clone(), rTo = breadR.clone(), yP = 0, rP = 0, yk = 1, rk = 1;
    if (t < DROP + 0.5) { // testing the flamethrower
      yTo = V(TX + 0.1, Y0 + 0.38, 0.95); yP = Math.max(t < 0.7 ? 1 - seg(t, 0.45, 0.7) : 0, E(t, 1.25, 1.4) * (1 - E(t, 1.7, 1.85))); rTo = V(TX + 0.14, Y0 + 0.02, 1.0); yFace = 'grin'; rFace = 'sus';
      if (t > DROP - 0.1) { J.head.rotation.x = -0.35; K.head.rotation.x = -0.35; yFace = rFace = 'shock'; }
    } else if (t < 4.6) { const a = E(t, 2.8, 3.1); yTo = mixV(V(TX, Y0 + 0.35, 0.95), breadL.clone().add(V(0.06, Math.sin(t * 5) * 0.09, 0.02)), a); yP = E(t, 3.05, 3.25) * 0.65; yk = 0.75; yFace = 'smug'; rTo = V(TX + 0.14, Y0 + 0.02, 1.0); rFace = 'sus'; J.head.rotation.z = Math.sin(t * 4) * 0.08; }
    else if (t < 6.4) { yTo = V(yx + 0.08, Y1, yz + 0.05); yFace = 'joy'; yel.root.position.y += Math.abs(Math.sin((t - 4.6) * 8)) * 0.025 * (1 - seg(t, 5.4, 5.8)); rTo = V(TX + 0.14, Y0 + 0.02, 1.0); rFace = t < 5.6 ? 'sus' : 'deadpan'; K.head.rotation.z = -0.1; }
    else if (t < 9.0) { const fire = E(t, 6.9, 7.1); rTo = mixV(V(TX + 0.14, Y0 + 0.02, 1.0), breadR.clone().add(V(-0.05, Math.sin(t * 9) * 0.07, 0)), E(t, 6.65, 6.9)); rP = fire; rk = 1.15; rFace = t < 7.4 ? 'angry' : 'evil'; yTo = V(TX - 0.16, Y0 + 0.02, 1.02); yFace = t < 7.0 ? 'sus' : 'shock'; K.torso.rotation.x = 0.1 * fire; J.head.rotation.y = 0.25 * E(t, 7.0, 7.2); }
    else if (t < 11.4) { yTo = V(TX - 0.1, Y0 + 0.04, 1.06); rTo = V(TX + 0.1, Y0 + 0.04, 1.06); yFace = 'angry'; rFace = t < 10.3 ? 'smug' : 'angry'; yel.root.position.y += Math.abs(Math.sin((t - 9.0) * 11)) * 0.03 * (1 - seg(t, 10.0, 10.3)); J.head.rotation.z = Math.sin(t * 9) * 0.07; K.head.rotation.z = -0.12; }
    else if (t < 14.0) { const r = E(t, 11.9, 12.05), y = E(t, 12.6, 12.75);
      rTo = mixV(V(TX + 0.1, Y1, 0.95), breadR.clone().add(V(-0.04, Math.sin(t * 13) * 0.08, 0)), E(t, 11.7, 11.95)); rP = r; rk = 1.35; rFace = 'evil';
      yTo = mixV(V(TX - 0.16, Y0 + 0.02, 1.02), breadL.clone().add(V(0.04, Math.cos(t * 11) * 0.08, 0)), E(t, 12.3, 12.6)); yP = y; yk = 1.35; yFace = t < 11.9 ? 'shock' : 'angry';
      rd.root.position.y += r * Math.abs(Math.sin(t * 23)) * 0.01; yel.root.position.y += y * Math.abs(Math.cos(t * 21)) * 0.01; }
    else if (t < CHEER) { yTo = V(TX - 0.16, Y0, 1.0); rTo = V(TX + 0.16, Y0, 1.0); yFace = t < DING ? 'shock' : 'dizzy'; rFace = t < DING ? 'shock' : 'deadpan';
      if (t < DING) { yP = 0.55 - seg(t, 15.6, DING) * 0.55; rP = yP; yTo = breadL; rTo = breadR; } else { J.torso.rotation.z = Math.sin(t * 3) * 0.06; K.head.rotation.x = 0.1; } }
    else { // the red one cheers, the yellow one faints
      const c = E(t, CHEER, CHEER + 0.25), f = ease.in(seg(t, CHEER + 0.2, CHEER + 0.65));
      rTo = mixV(V(TX + 0.16, Y0, 1.0), V(rx - 0.32, Y1 + 0.08, 0.95), c); rP = E(t, CHEER + 0.15, CHEER + 0.3) * (1 - E(t, 28.0, 28.35)); rFace = 'joy'; rd.root.position.y += Math.abs(Math.sin((t - CHEER) * 9)) * 0.05 * c;
      yTo = V(TX - 0.1, Y0, 1.04); yFace = f < 0.5 ? 'shock' : 'dizzy'; yel.root.rotation.z = -f * 1.4; yel.root.position.x -= 0.05 * f; yel.root.position.y += 0.08 * f; }
    aim(gunY, t, yFrom, yTo, yP, yk); aim(gunR, t, rFrom, rTo, rP, rk);
    hold(yel, gunY, t, 1); if (t >= CHEER + 0.2) { const u = ease.in(seg(t, CHEER + 0.2, CHEER + 0.45)); gunY.position.lerp(V(TX - 0.3, Y0 + 0.035, 1.02), u); gunY.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(up, V(1, 0, 0.1).normalize()), u); gunY.flame.update(t, 0); J.leftArm.quaternion.identity(); J.rightArm.quaternion.identity(); J.leftArm.rotation.z = 0.7 * u; J.rightArm.rotation.z = -0.7 * u; }
    hold(rd, gunR, t, -1);
    if (t >= 11.4 && t < 14.0) { const p = E(t, 12.0, 12.2); aim(gunR2, t, V(rx - 0.07, Y0 + 0.27, rz - 0.01), V(TX - 0.02, Y0 + 0.36 + Math.sin(t * 10) * 0.05, 0.8), p, 1.2);
      for (const [g, side] of [[gunR2, 'right'], [gunR, 'left']]) seat(g, H.reach(rd, side, g.position.clone().addScaledVector(up.clone().applyQuaternion(g.quaternion), 0.04)), 0.05); } // one flamethrower in each hand
    const all = E(t, 12.7, 13.8) * (1 - E(t, 15.4, DING)); big.forEach((f, i) => f.update(t + i, all * (0.8 + (i % 2) * 0.2)));
    big.forEach((f) => { f.light.intensity = all * 0.12; });
    set_(yel, t, yFace, inside_(YEL, t)); set_(rd, t, rFace, inside_(RED, t));
  }

  function food(t) {
    // the bread inside
    const cook = E(t, 3.1, 4.5) * 0.333 + E(t, 7.0, 8.8) * 0.333 + E(t, 12.0, 13.9) * 0.334;
    slice.tint(cook); toast.tint(1); toast.geometry = bGeo[t >= BITE ? 1 : 0];
    sp.update(t, TX, Y0 + 0.22, 0.86, 0.2, t > 4.6 && t < 6.3 ? 0.8 : 0);
    crumbs.burst(t - BITE, FX - 0.08, 1.45, 0.75, 0.3, TOP);
  }

  const throwFrom = V(0, 0, 0);
  function farmer(t) {
    pal.resetPose(); pal.root.visible = true; pal.root.position.set(FX, 0.2, 0.1); pal.applyIdleBreathing(t, 1); const J = pal.joints;
    soot.forEach((m) => { m.visible = t >= BITE && t < 20.2; });
    const restR = V(FX - 0.34, 1.06, 0.42), restL = V(FX + 0.34, 1.06, 0.42), show = V(FX - 0.39, 1.55, 0.62);
    let R = restR.clone(), L_ = restL.clone(), f = 'grin';
    slice.visible = false; toast.visible = false; slice.scale.setScalar(1);
    const slot = V(TX, Y1 + 0.34, ZM);
    if (t < DROP + 0.4) { // show the bread, drop it in
      const go = E(t, 1.6, 2.05); R = mixV(show, V(FX - 0.3, 1.66, 0.72), go).lerp(restR, E(t, DROP, DROP + 0.4));
      const h = H.reach(pal, 'right', R);
      if (t < DROP) { slice.visible = true; const held = h.clone().add(V(0, 0.14, 0.1)); slice.position.copy(mixV(held, slot, go)); slice.position.y += Math.sin(go * Math.PI) * 0.12; slice.position.y -= ease.in(seg(t, 2.1, DROP)) * 0.3; slice.rotation.set(0, 0.1 * (1 - go), 0.06 * (1 - go)); slice.scale.setScalar(lerp(1.05, 0.95, go)); if (t > 2.1) slice.scale.y *= 1 - seg(t, 2.18, DROP) * 0.9; }
      J.head.rotation.z = 0.07 * (1 - go); J.head.rotation.x = 0.18 * go; f = t < 1.55 ? 'grin' : 'happy';
      const p = E(t, DROP - 0.15, DROP + 0.05) * (1 - E(t, DROP + 0.2, DROP + 0.4)); L_ = mixV(restL, V(TX + W / 2 + 0.08, lever.position.y + 0.04, ZF - 0.14), p); H.reach(pal, 'left', L_);
    } else if (t < DING) { // waiting, smoke
      const w = E(t, 14.0, 14.4), lean = E(t, 14.4, 15.0); f = t < 14.2 ? 'happy' : t < 15.6 ? 'worried' : 'sus'; J.torso.rotation.x = 0.1 * lean; J.head.rotation.x = 0.16 * lean; J.head.rotation.z = -0.08 * w;
      H.reach(pal, 'right', R); H.reach(pal, 'left', L_);
    } else if (t < 19.7) {
      const fly = seg(t, DING, DING + 0.6), from = V(TX, Y1 + 0.1, ZM);
      const catchP = V(FX - 0.44, 1.46, 0.62), h0 = mixV(restR, catchP, E(t, DING, DING + 0.45));
      const mo = H.mouthOf(pal), bite = E(t, 17.55, BITE) * (1 - E(t, BITE + 0.04, BITE + 0.24));
      R = mixV(h0, V(mo.x - 0.24, mo.y - 0.3, mo.z), bite);
      const wind = E(t, THROW - 0.35, THROW - 0.1), thr = E(t, THROW - 0.1, THROW); R.lerp(V(FX - 0.55, 1.35, 0.4), wind).lerp(V(FX - 0.52, 1.82, 0.62), thr).lerp(restR, E(t, THROW + 0.15, THROW + 0.5));
      throwFrom.copy(H.reach(pal, 'right', V(FX - 0.52, 1.82, 0.62))).add(V(0.02, 0.13, 0.1));
      const h = H.reach(pal, 'right', R); toast.visible = true;
      const held = h.clone().add(V(0.02, 0.13, 0.1)); held.lerp(V(mo.x - 0.13, mo.y - 0.13, mo.z + 0.07), bite);
      if (fly < 1) { toast.position.copy(mixV(from, held, fly)); toast.position.y += Math.sin(fly * Math.PI) * 0.6; toast.rotation.set(0, 0, fly * 6.283); } else { toast.position.copy(held); toast.rotation.set(0, 0, 0.05); }
      f = t < DING + 0.6 ? 'shock' : t < 17.45 ? 'deadpan' : t < BITE + 0.05 ? 'blank' : t < 18.25 ? 'blank' : t < 19.0 ? 'pain' : 'angry';
      if (t > 18.25 && t < 19.0) J.head.rotation.y = Math.sin(t * 17) * 0.13;
      if (t > BITE + 0.4) H.reach(pal, 'left', mixV(restL, V(FX + 0.42, 1.4, 0.55), E(t, 18.2, 18.45) * (1 - E(t, 19.0, 19.3)))); else H.reach(pal, 'left', L_);
    } else if (t < GRAB) { const w = E(t, 23.2, 23.55); f = t < 23.15 ? 'sus' : t < 23.35 ? 'shock' : 'love'; J.head.rotation.y = 0.28 * E(t, 20.2, 20.6) * (1 - E(t, 23.9, 24.2)); J.head.rotation.z = -0.08 * w;
      H.reach(pal, 'right', mixV(restR, V(FX - 0.42, 1.52, 0.55), w)); H.reach(pal, 'left', mixV(restL, V(FX + 0.2, 1.3, 0.5), w));
    } else { const lift = ease.back(seg(t, GRAB + 0.1, GRAB + 0.55), 1.05); f = t < 24.85 ? 'grin' : t < 26.3 ? 'joy' : 'grin';
      const a = E(t, GRAB, GRAB + 0.25); R = mixV(V(FX - 0.42, 1.52, 0.55), V(FX - 0.17, 1.2, 0.8), a).lerp(V(FX - 0.34, 1.47, 0.72), lift); L_ = mixV(V(FX + 0.2, 1.3, 0.5), V(FX + 0.3, 1.2, 0.8), a).lerp(V(FX - 0.22, 1.4, 0.88), lift);
      H.reach(pal, 'right', R); H.reach(pal, 'left', L_); J.head.rotation.z = -0.06 * lift; }
    // the loaf waits on the table from frame 0, then flies up into his hands
    const rest = V(0.51, TOP + 0.02, 1.0);
    if (t < GRAB + 0.1) { stack.position.copy(rest); stack.rotation.set(0, -0.25, 0); }
    else { const u = E(t, GRAB + 0.1, GRAB + 0.55); const h = H.hand(pal, 'right'); stack.position.copy(mixV(rest, V(h.x, h.y + 0.09, h.z + 0.1), u)); stack.position.y += Math.sin(u * Math.PI) * 0.22; stack.rotation.set(0.3 * u, -0.25 * (1 - u), 0.06 * u); }
    pal.setFace(talkFace(f, farmerTalks(t) ? lips(t) : -1));
  }

  function hussly(t) {
    hero.resetPose(); hero.root.visible = true; hero.root.position.set(HX + (t >= 23.15 && t < CHEER ? 0.15 : 0), 0.2, 0.08); hero.root.rotation.set(0, -0.22, 0); hero.applyIdleBreathing(t, 3); const J = hero.joints;
    const idle = V(HX + 0.2, 0.95, 0.3), catchP = V(HX - 0.24, 1.14, 0.5);
    let face_ = 'neutral';
    if (t < THROW - 0.3) { J.head.rotation.y = -0.2 - 0.1 * E(t, 14.2, 14.6); }
    else if (t < 20.2) { const up_ = E(t, THROW - 0.3, THROW + 0.2); const h = H.reach(hero, 'right', mixV(V(HX - 0.3, 1.0, 0.25), catchP, up_)); J.head.rotation.y = 0.12;
      if (t >= THROW) { const u = seg(t, THROW, CATCH), from = throwFrom, to = h.clone().add(V(0, 0.09, 0.09)); toast.visible = true; toast.position.copy(mixV(from, to, u)); toast.position.y += Math.sin(u * Math.PI) * 0.5; toast.rotation.set(0, 0, -u * 6.283); } }
    else if (t < 23.15) { // draws with the charcoal toast
      const p = seg(t, DRAW[0], DRAW[1]), [px, py] = tipAt(p), tip = V(CX + (px / 400 - 0.5) * CW, CY + (0.5 - py / 480) * CH, CZ + 0.035);
      const go = E(t, 20.2, DRAW[0]), away = E(t, DRAW[1], DRAW[1] + 0.25); const pos = mixV(V(HX - 0.26, 1.04, 0.55), tip.clone().add(V(0.03, -0.03, 0.01)), go).lerp(V(CX + 0.66, CY - 0.1, CZ + 0.1), away);
      const grip = pos.clone().add(V(0.075, -0.045, -0.01)); const h = H.reach(hero, 'right', grip), S = J.rightArm.getWorldPosition(V(0, 0, 0)), len = S.distanceTo(h), dy = grip.y - S.y, dz = grip.z - S.z; // he steps sideways so the hand really is at the toast (never up: no floating feet)
      const side = Math.sqrt(Math.max(0, len * len - dy * dy - dz * dz)); hero.root.position.x += grip.x + side - S.x; hero.root.position.y += Math.min(0, len - Math.hypot(dy, dz)) * -Math.sign(dy); H.reach(hero, 'right', grip);
      toast.visible = true; toast.position.copy(pos); toast.scale.setScalar(0.42); toast.rotation.set(0, -0.15, -0.6 + Math.sin(t * 17) * 0.12 * (1 - away)); J.head.rotation.y = -0.45; J.head.rotation.x = 0.15; }
    else { const u = E(t, 23.15, 23.55); const h = H.reach(hero, 'right', mixV(V(HX - 0.26, 1.1, 0.45), V(CX + 0.22, CY + 0.2, CZ + 0.3), u)); board.position.copy(h).sub(V(CX + 0.13, CY - 0.19, CZ + 0.05)).multiplyScalar(u); J.head.rotation.y = -0.1 - 0.3 * E(t, 23.5, 23.8) * (1 - E(t, 24.6, 24.9)); }
    if (t < 20.2) toast.scale.setScalar(1);
    if (t < 23.15) board.position.set(0, 0, 0);
    hero.setFace(face_);
    const p = t >= DRAW[1] ? 1 : t < DRAW[0] ? 0 : seg(t, DRAW[0], DRAW[1]); const m = arts[Math.round(p * N)]; if (artM.map !== m) { artM.map = artM.emissiveMap = m; }
  }

  // ---------- camera ----------
  const WIDE = [[0.02, 1.52, 5.0], [0.02, 1.3, 0.7]];
  const IW = [[TX, 1.02, 3.2], [TX, 0.93, 0.8]];
  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, aperture: 0.0009 });
    set.light.set(0.72); face.intensity = 0.7;
    workers(t); food(t); farmer(t); hussly(t);
    const inShot = (t >= 2.65 && t < 14.0) || t >= CHEER;
    const sm = E(t, 13.2, 14.0) * (1 - E(t, DING + 0.1, 17.4));
    smoke.update(t, TX - 0.46, Y1 + 0.12, ZM - 0.1, inShot ? 0 : sm, 0.75, 0.07, 0.2); smoke3.update(t + 0.37, TX + 0.44, Y1 + 0.12, ZM - 0.1, inShot ? 0 : sm, 0.75, 0.07, 0.2); smoke2.update(t, toast.position.x, toast.position.y + 0.12, toast.position.z, t > DING + 0.5 && t < 17.45 ? 0.8 : 0, 0.4, 0.04, 0.12);
    easel.visible = pal.root.visible = hero.root.visible = stack.visible = !inShot;
    if (t >= 20.2 && t < 23.15) pal.root.visible = stack.visible = false;
    crumbs.list.forEach((c) => { if (t >= 20.2) c.visible = false; });
    if (inShot) { toast.visible = false; soot.forEach((m) => { m.visible = false; }); }
    // the bread inside the toaster
    if (t >= DROP && t < DING) { slice.visible = true; const u = ease.in(seg(t, 2.65, 2.95)); slice.position.set(TX, lerp(Y1 + 0.16, Y0 + 0.21, u), 0.78); slice.rotation.set(0, 0, 0); slice.scale.setScalar(1.12); if (t < 2.65) slice.visible = false; }
    inLight.intensity = inShot ? 0.35 : 0.2; lever.position.y = Y0 + 0.42 - (t >= DROP && t < DING ? 0.2 * E(t, DROP - 0.05, DROP + 0.08) : 0);
    tg.position.x = TX + (t > 14.0 && t < DING ? Math.sin(t * 61) * 0.008 * E(t, 14.0, 16.0) : 0);

    if (t >= CHEER) cam(t, mix(IW[0], [TX, 1.0, 3.0], E(t, CHEER, 28.6)), IW[1]);
    else if (inShot) {
      if (t < 4.6) cam(t, mix(IW[0], [TX, 1.0, 3.0], E(t, 2.65, 4.6)), IW[1]);
      else if (t < 6.45) cam(t, [TX - 0.06, 0.98, 2.55], [TX - 0.13, 0.88, 0.8]);
      else if (t < 7.05) cam(t, [TX + 0.06, 0.98, 2.5], [TX + 0.13, 0.88, 0.8]);
      else if (t < 9.0) cam(t, IW[0], IW[1], [[7.0, 0.012, 0.5]]);
      else if (t < 11.4) cam(t, mix([TX, 1.0, 2.8], [TX, 0.97, 2.55], E(t, 9.0, 11.4)), [TX, 0.88, 0.8]);
      else if (t < 12.45) cam(t, [TX + 0.06, 0.98, 2.55], [TX + 0.12, 0.9, 0.8]);
      else cam(t, mix(IW[0], [TX, 1.0, 2.85], E(t, 12.45, 14.0)), IW[1], [[12.65, 0.025, 1.3]]);
    } else if (t < 14.0) cam(t, mix(WIDE[0], [0.02, 1.52, 4.8], E(t, 0, 2.6)), WIDE[1]);
    else if (t < DING) cam(t, mix([0.02, 1.52, 4.7], [-0.04, 1.52, 4.2], E(t, 14.0, DING)), [-0.04, 1.32, 0.7], [[15.2, 0.012, 1.0]]);
    else if (t < 17.0) cam(t, [-0.02, 1.55, 4.6], [-0.06, 1.38, 0.65], [[DING, 0.03, 0.4]]);
    else if (t < 19.0) cam(t, mix([-0.22, 1.62, 3.75], [-0.25, 1.62, 3.55], E(t, 17.0, 19.0)), [-0.3, 1.47, 0.6]);
    else if (t < 20.2) cam(t, [0.04, 1.55, 4.85], [0.04, 1.34, 0.65]);
    else if (t < 23.15) cam(t, mix([0.58, 0.92, 2.25], [0.57, 0.88, 2.1], E(t, 20.2, 23.15)), [0.59, 0.82, 0.36]);
    else if (t < GRAB) cam(t, mix([0.25, 1.44, 4.5], [0.24, 1.42, 4.3], E(t, 23.15, GRAB)), [0.24, 1.31, 0.6]);
    else cam(t, mix([0.08, 1.5, 4.95], [0.06, 1.5, 4.75], E(t, GRAB, CHEER)), [0.06, 1.3, 0.7]);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.1, 0.35, 0.98], exposure: 0.98 };
}
