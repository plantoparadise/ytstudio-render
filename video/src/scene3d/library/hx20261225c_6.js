// "When I was a kid": lollipop = microphone, bottle cap = tiny cup, stick = sword, crackers = building blocks.
// Last beat: Hussly plays building blocks with the farmer's REAL house (behind him since frame 0) and puts the little farmer on top like a toy figure.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, spring } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { put, box, std, group, tex } = H;
  const set = H.yard();
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
  const K = 0.84, TOP = 0.42, TZ = 0.86, PZ = 0.2;
  H.table({ y: TOP, z: TZ, w: 1.5, d: 0.6 });
  const cyl = (p, r1, r2, h, m, x = 0, y = 0, z = 0, n = 28) => put(p, new THREE.CylinderGeometry(r1, r2, h, n), m, x, y, z);
  const ball = (p, r, m, x = 0, y = 0, z = 0) => put(p, new THREE.SphereGeometry(r, 18, 12), m, x, y, z);

  // ---------- garden dressing: flowers, bunting, a fruit tree ----------
  const petals = ['#ff5f7e', '#ffd23f', '#ffffff', '#a66bff', '#ff8c3a'];
  for (let i = 0; i < 70; i++) { const x = Math.sin(i * 12.7) * 3.2, z = -3.7 + ((i * 0.618) % 1) * 3.4; if (Math.abs(x) < 0.5 && z > -1) continue; const f = group(set.group); f.position.set(x, 0, z); cyl(f, 0.008, 0.008, 0.12, std('#3f8f46'), 0, 0.06, 0, 6); ball(f, 0.04, std(petals[i % 5]), 0, 0.13, 0).scale.y = 0.6; ball(f, 0.017, std('#ffb000'), 0, 0.155, 0); }
  for (let i = 0; i < 25; i++) { const x = -3 + i * 0.25, y = 2.75 + Math.pow((x % 1.5) / 1.5, 2) * 0.12; const f = put(set.group, new THREE.ConeGeometry(0.1, 0.2, 3), std(petals[[0, 1, 3, 4][i % 4]]), x, y, -4.1); f.rotation.x = Math.PI; }
  for (const x of [-2.4, 2.5]) { const g = group(set.group); g.position.set(x, 0, -3.3); cyl(g, 0.12, 0.18, 1.3, std('#7a5234'), 0, 0.65, 0); for (let i = 0; i < 6; i++) ball(g, 0.5, std(i % 2 ? '#4f9a3c' : '#62ad45'), Math.cos(i * 1.3) * 0.34, 1.6 + Math.sin(i * 2.1) * 0.28, Math.sin(i * 1.3) * 0.25); for (let i = 0; i < 9; i++) ball(g, 0.07, std('#e8362c', { roughness: 0.35 }), Math.cos(i * 2.4) * 0.62, 1.6 + Math.sin(i * 1.7) * 0.4, 0.55); }

  // ---------- the real house and the shed: life-size building blocks ----------
  const win = (p, x, y, z, w = 0.22) => { put(p, box(w + 0.07, w + 0.07, 0.04), std('#ffffff'), x, y, z); put(p, box(w, w, 0.03), std('#8fd4ff', { emissive: '#3a8ac0', emissiveIntensity: 0.35, roughness: 0.2 }), x, y, z + 0.015); put(p, box(0.025, w, 0.02), std('#fff'), x, y, z + 0.032); put(p, box(w, 0.025, 0.02), std('#fff'), x, y, z + 0.032); };
  const house = group(); put(house, box(1.0, 0.72, 0.8, 0.03), std('#ffe6b0'), 0, 0.36, 0);
  { const s = new THREE.Shape(); s.moveTo(-0.62, 0); s.lineTo(0.62, 0); s.lineTo(0, 0.52); s.closePath(); put(house, new THREE.ExtrudeGeometry(s, { depth: 0.92, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025 }), std('#e2483a', { roughness: 0.6 }), 0, 0.72, -0.46); }
  put(house, box(0.14, 0.3, 0.14), std('#a8563c'), 0.3, 1.12, -0.1); put(house, box(0.25, 0.44, 0.04), std('#3f7f86'), 0, 0.22, 0.41); ball(house, 0.022, std('#ffd23f', { metalness: 0.6 }), 0.07, 0.22, 0.44); win(house, -0.31, 0.44, 0.41); win(house, 0.31, 0.44, 0.41); win(house, 0, 0.91, 0.485, 0.15);
  const shed = group(set.group); put(shed, box(1.08, 0.78, 0.8, 0.03), std('#4a9bd8'), 0, 0.39, 0); put(shed, box(1.18, 0.07, 0.9, 0.02), std('#2f5f8f'), 0, 0.8, 0); put(shed, box(0.34, 0.54, 0.04), std('#f4f1ea'), 0.2, 0.27, 0.41); win(shed, -0.26, 0.45, 0.41);
  const HOUSE0 = V(-1.0, 0, -2.5), SHED = V(0.86, 0, -2.75), ROOF = SHED.clone().setY(0.835); shed.position.copy(SHED);

  // ---------- the four toys ----------
  const X = [-0.39, -0.13, 0.13, 0.39], NAMES = ['MIC', 'CUP', 'SWORD', 'HOUSE'];
  X.forEach((x, i) => { const g = group(); g.position.set(x, TOP, TZ + 0.21); put(g, box(0.235, 0.1, 0.1, 0.025), std('#2a2624'), 0, 0.05, 0);
    const lt = tex(200, 80, (c, w, h) => { c.fillStyle = '#2a2624'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6e2'; c.font = `900 ${i > 1 ? 50 : 56}px Fredoka, Baloo, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(NAMES[i], w / 2, h / 2 + 3); });
    put(g, new THREE.PlaneGeometry(0.22, 0.088), new THREE.MeshBasicMaterial({ map: lt }), 0, 0.05, 0.052).castShadow = false; });
  const swirl = tex(256, 256, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256); const cols = ['#ff3d78', '#ffd23f', '#35c6ff', '#7ee04f']; for (let a = 0; a < 16; a++) { c.fillStyle = cols[a % 4]; c.beginPath(); c.moveTo(128, 128); for (let r = 0; r <= 180; r += 12) { const q = a / 16 * 6.283 + r * 0.022; c.lineTo(128 + Math.cos(q) * r, 128 + Math.sin(q) * r); } for (let r = 180; r >= 0; r -= 12) { const q = (a + 1) / 16 * 6.283 + r * 0.022; c.lineTo(128 + Math.cos(q) * r, 128 + Math.sin(q) * r); } c.fill(); } });
  const lolly = () => { const g = group(); cyl(g, 0.018, 0.018, 0.3, std('#ffffff'), 0, 0.07, 0, 10); const d = group(g); d.position.y = 0.31; const face = new THREE.MeshBasicMaterial({ map: swirl, color: '#d8d8d8' }); const c = cyl(d, 0.135, 0.135, 0.06, [std('#ff3d78', { roughness: 0.25 }), face, face], 0, 0, 0, 40); c.rotation.x = Math.PI / 2; return g; };
  const cap = () => { const g = group(); const m = std('#e0342c', { metalness: 0.35, roughness: 0.3 }); cyl(g, 0.085, 0.08, 0.075, new THREE.MeshStandardMaterial({ color: '#e0342c', metalness: 0.35, roughness: 0.3, side: THREE.DoubleSide }), 0, 0.037, 0, 32); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; cyl(g, 0.007, 0.007, 0.07, m, Math.cos(a) * 0.085, 0.035, Math.sin(a) * 0.085, 6); } put(g, new THREE.TorusGeometry(0.08, 0.009, 8, 32), std('#ffd9d0'), 0, 0.076, 0).rotation.x = Math.PI / 2; g.juice = cyl(g, 0.072, 0.072, 0.012, std('#ff9a14', { emissive: '#ff7a00', emissiveIntensity: 0.35, roughness: 0.15 }), 0, 0.074, 0, 28); return g; };
  const stick = () => { const g = group(); const bark = std('#8a5a32', { roughness: 1 }); cyl(g, 0.022, 0.03, 0.62, bark, 0, 0.24, 0, 9); const tw = cyl(g, 0.01, 0.016, 0.14, bark, 0.045, 0.3, 0, 7); tw.rotation.z = -0.8; ball(g, 0.035, std('#62ad45'), 0.1, 0.355, 0).scale.set(1.3, 0.5, 0.8);
    g.glow = put(g, new THREE.CapsuleGeometry(0.06, 0.52, 6, 16), new THREE.MeshBasicMaterial({ color: '#ffb000', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0.3, 0); g.glow.castShadow = false; g.glow.visible = false; return g; };
  const bottle = group(); { const gl = std('#ff9a14', { roughness: 0.15, emissive: '#c85a00', emissiveIntensity: 0.3 }); cyl(bottle, 0.085, 0.085, 0.24, gl, 0, 0, 0); cyl(bottle, 0.035, 0.085, 0.08, gl, 0, 0.16, 0); cyl(bottle, 0.035, 0.035, 0.06, gl, 0, 0.23, 0); cyl(bottle, 0.087, 0.087, 0.09, std('#fff6e2'), 0, -0.01, 0); ball(bottle, 0.035, std('#ff8c1a'), 0, -0.01, 0.075); }
  const cracker = tex(128, 128, (c) => { c.fillStyle = '#e8b055'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#b9772c'; c.lineWidth = 10; c.strokeRect(5, 5, 118, 118); c.fillStyle = '#9c5f20'; for (let y = 32; y < 128; y += 32) for (let x = 32; x < 128; x += 32) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); } });
  const crM = std('#ffffff', { map: cracker, roughness: 0.7 });
  const slab = (p, w, h, x, y, z) => put(p, box(w, h, 0.028, 0.012), crM, x, y, z);
  // the snack house: parts[] appear one after another
  const snack = () => { const g = group(), parts = []; const part = (f) => { const q = group(g); f(q); q.home = q.position.clone(); parts.push(q); };
    part((q) => slab(q, 0.24, 0.17, 0, 0.085, 0.07));
    part((q) => { const a = slab(q, 0.14, 0.17, -0.11, 0.085, 0); a.rotation.y = Math.PI / 2; const b = slab(q, 0.14, 0.17, 0.11, 0.085, 0); b.rotation.y = Math.PI / 2; });
    part((q) => { const sh = new THREE.Shape(); sh.moveTo(-0.125, 0); sh.lineTo(0.125, 0); sh.lineTo(0, 0.11); sh.closePath(); put(q, new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: false }), std('#f0c878'), 0, 0.17, -0.06); for (const s of [-1, 1]) { const a = put(q, box(0.19, 0.035, 0.18, 0.012), std('#b96a2a'), s * 0.068, 0.232, 0.01); a.rotation.z = -s * 0.72; } });
    part((q) => { put(q, box(0.06, 0.09, 0.012), std('#6a3a1c'), 0, 0.045, 0.09); for (const x of [-0.07, 0.07]) ball(q, 0.02, std('#ff3d78'), x, 0.11, 0.092); cyl(q, 0.008, 0.008, 0.12, std('#c98b45'), 0, 0.33, 0.03, 6); put(q, box(0.08, 0.05, 0.008), std('#35c6ff'), 0.045, 0.37, 0.03); });
    g.parts = parts; return g; };
  const tl = lolly(), tc = cap(), ts = stick(), th = snack();
  const hl = lolly(), hc = cap(), hs = stick(), hh = snack(); // the ones in his hands / close-ups
  const jar = group(); cyl(jar, 0.07, 0.06, 0.13, std('#35a0d8', { roughness: 0.25 }), 0, 0.065, 0);
  const jar2 = group(); cyl(jar2, 0.07, 0.06, 0.13, std('#7ac043', { roughness: 0.25 }), 0, 0.065, 0);
  const plate = group(); cyl(plate, 0.14, 0.12, 0.025, std('#f4f1ea'), 0, 0.012, 0);
  jar.position.set(X[0], TOP, TZ); jar2.position.set(X[2], TOP, TZ); plate.position.set(X[3], TOP, TZ);
  const pile = group(); for (let i = 0; i < 5; i++) { const s = slab(pile, 0.15, 0.13, Math.sin(i * 2.4) * 0.02, 0.04 + i * 0.026, Math.cos(i * 2.4) * 0.02); s.rotation.set(-Math.PI / 2, 0, i * 0.5); } pile.position.set(X[3], TOP, TZ);

  // ---------- imagination ----------
  const glowT = tex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  const backdrop = (cols, rays) => { const t = tex(512, 1024, (c, w, h) => { const q = c.createRadialGradient(w / 2, h * 0.52, 40, w / 2, h * 0.52, h * 0.55); q.addColorStop(0, cols[0]); q.addColorStop(1, cols[1]); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = rays; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; c.beginPath(); c.moveTo(w / 2, h * 0.52); c.lineTo(w / 2 + Math.cos(a) * 900, h * 0.52 + Math.sin(a) * 900); c.lineTo(w / 2 + Math.cos(a + 0.2) * 900, h * 0.52 + Math.sin(a + 0.2) * 900); c.fill(); } for (let i = 0; i < 70; i++) { c.fillStyle = ['#fff', '#ffd23f', '#ff7fb5', '#8fe8ff'][i % 4]; c.beginPath(); c.arc((Math.sin(i * 91.7) * 0.5 + 0.5) * w, (Math.sin(i * 37.3) * 0.5 + 0.5) * h, 2 + (i % 5), 0, 7); c.fill(); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 6.4), new THREE.MeshBasicMaterial({ map: t, fog: false, transparent: true, depthWrite: false })); m.position.set(0, 1.0, -1.1); m.visible = false; scene.add(m); return m; };
  const stage = backdrop(['#b23ad0', '#1c0c4a'], 'rgba(255,200,255,.14)'), gold = backdrop(['#ffd75a', '#d8481c'], 'rgba(255,255,210,.22)'), tea = backdrop(['#ffd9ea', '#e86aa6'], 'rgba(255,255,255,.2)'), sunny = backdrop(['#fff4b8', '#3fa6e8'], 'rgba(255,255,255,.2)');
  const notes = Array.from({ length: 10 }, (_, i) => { const t = tex(128, 128, (c) => { c.font = '900 108px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = '#2a124a'; const ch = i % 2 ? '♪' : '♫'; c.strokeText(ch, 64, 64); c.fillStyle = ['#ffd23f', '#8fe8ff', '#ff7fb5', '#a8ff6a'][i % 4]; c.fillText(ch, 64, 64); }); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.setScalar(0.18); s.visible = false; scene.add(s); return s; });
  const beams = [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.6, 24, 1, true), new THREE.MeshBasicMaterial({ color: s < 0 ? '#ff6ad8' : '#5ad8ff', transparent: true, opacity: 0.17, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.visible = false; scene.add(m); return m; });
  const stars = H.sparkles(12), crumbs = H.bits(16, '#e8b055', 0.014), splash = H.bits(22, '#ff9a14', 0.016), dust = H.puffs(18, '#e8d9b8'), bonk = H.sparkles(6, '#fff2b0');
  const stream = Array.from({ length: 14 }, () => ball(scene, 0.02, std('#ff9a14', { emissive: '#ff7a00', emissiveIntensity: 0.5 })));

  // ---------- marks on the face, one per step ----------
  const onHead = (x, y, rx, ry, col, z = 0.645) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), std(col, { roughness: 0.3 })); o.scale.set(rx, ry, 0.025); o.position.set(x, y, z); pal.parts.head.add(o); return o; };
  const sticky = [onHead(0.39, -0.27, 0.12, 0.1, '#ff3d8c'), onHead(0.3, -0.38, 0.05, 0.045, '#ff3d8c'), onHead(0.47, -0.19, 0.035, 0.035, '#ff7fb5')];
  const stache = [onHead(-0.13, -0.21, 0.14, 0.055, '#ff9a14'), onHead(0.13, -0.21, 0.14, 0.055, '#ff9a14'), onHead(-0.27, -0.25, 0.05, 0.04, '#ff9a14'), onHead(0.27, -0.25, 0.05, 0.04, '#ff9a14')];
  const nose = ball(pal.parts.head, 0.13, std('#ff3a2a', { emissive: '#8a0c00', emissiveIntensity: 0.35, roughness: 0.35 }), 0, -0.1, 0.66);

  const face = new THREE.PointLight('#ffe0bc', 0, 6, 1.4); scene.add(face);
  const lips = callMouth(timings), mood = (t, e) => pal.setFace(talkFace(e, lips(t)));
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0009 };
  const cam = (t, p, l, fov = 36, kicks = []) => { const s = shake(t, kicks), up = t < 24.8 ? 0.11 : 0; p = [p[0], p[1] + up * 0.6, p[2]]; l = [l[0], l[1] + up, l[2]]; camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const kid = (x, z, ry = 0) => { pal.resetPose(); pal.root.visible = true; pal.root.scale.setScalar(K); pal.root.position.set(x, 0, z); pal.root.rotation.order = 'XYZ'; pal.root.rotation.set(0, ry, 0); };
  const R = (v) => H.reach(pal, 'right', v), L = (v) => H.reach(pal, 'left', v);
  const held = (o, side, off = [0, 0, 0.1]) => { const h = H.hand(pal, side); o.visible = true; o.position.set(h.x + off[0], h.y + off[1], h.z + off[2]); return o; };

  const WIDE = [[0, 1.25, 4.4], [0, 0.95, 0.3]], BUST = [[0, 1.12, 3.2], [0, 0.98, 0.2]];
  const HS = V(-1.0, 0, -2.5);

  function update(t) {
    for (const o of [hl, hc, hs, hh, bottle, stage, gold, tea, sunny, ...notes, ...beams, ...stream]) o.visible = false;
    const step = t < 7 ? 0 : t < 13 ? 1 : t < 18.85 ? 2 : t < 24.8 ? 3 : 4;
    tl.visible = step < 0; tc.visible = step < 1; ts.visible = step < 2; pile.visible = step < 3; th.visible = false;
    tl.position.set(X[0], TOP + 0.1, TZ); tc.position.set(X[1], TOP, TZ); ts.position.set(X[2], TOP + 0.07, TZ); ts.scale.setScalar(0.6); ts.rotation.set(0, 0, 0.12); ts.glow.visible = false;
    for (const o of sticky) o.visible = step === 0 && t > 4.75; for (const o of stache) o.visible = step === 1 && t > 10.75; nose.visible = step === 2 && t > 16.75;
    if (nose.visible) nose.scale.setScalar(1 + 0.5 * Math.exp(-(t - 16.75) * 4) * Math.abs(Math.sin((t - 16.75) * 18)));
    hh.scale.setScalar(1); hs.glow.visible = false; hc.juice.visible = false; hl.rotation.set(0, 0, 0); hc.rotation.set(0, 0, 0); hs.rotation.set(0, 0, 0);
    let star = 0, starAt = V(0, 0, 0), starR = 0.4, crumbT = -9, splashT = -9, splashAt = V(0, 0, 0), bonkP = 0, dustP = 0, dustT = 0; const dustAt = V(0, 0, 0);
    face.position.set(0.25, 1.25, 1.9); face.intensity = 2.6;

    // Hussly: calm in the garden, watching; the real house waits beside him
    hero.resetPose(); hero.root.visible = true; hero.root.position.set(0.8, 0, -1.9); hero.root.rotation.set(0, -0.2, 0); hero.applyIdleBreathing(t, 3); hero.joints.head.rotation.y = -0.18 + 0.08 * Math.sin(t * 0.7);
    house.position.copy(HS); house.rotation.set(0, 0, 0);

    kid(0, PZ); pal.applyIdleBreathing(t, 1); const J = pal.joints;

    if (step === 0) { // ---------------- microphone
      const sing = t > 1.6 && t < 4.3, lick = t >= 4.3;
      if (t < 1.6) { // shows it, big and bright, right from frame 0
        R(V(-0.42, 0.9 + 0.05 * Math.sin(t * 7), 0.7)); L(V(0.42, 0.5, 0.4)); held(hl, 'right'); hl.rotation.z = 0.1 + 0.07 * Math.sin(t * 6);
        J.head.rotation.z = 0.08 + 0.04 * Math.sin(t * 6); J.head.rotation.y = -0.12; mood(t, 'joy'); star = t < 0.9 ? 0.6 * (1 - seg(t, 0.5, 0.9)) : 0; starAt = V(hl.position.x, hl.position.y + 0.32, hl.position.z + 0.1); starR = 0.2;
        cam(t, mix([0, 1.23, 3.95], [-0.04, 1.23, 4.1], seg(t, 0, 1.6)), WIDE[1]);
      } else if (sing) {
        const c = t - 1.6, sway = Math.sin(c * 4.6); stage.visible = true; stage.material.opacity = E(t, 1.6, 1.85);
        J.torso.rotation.z = sway * 0.09; J.head.rotation.z = sway * 0.12; J.head.rotation.x = -0.12;
        const mo = H.mouthOf(pal); const tip = V(mo.x - 0.07, mo.y - 0.2, mo.z + 0.14);
        R(V(mo.x - 0.24, mo.y - 0.5, mo.z + 0.1)); const h = H.hand(pal, 'right').add(V(0.02, 0, 0.1)); hl.visible = true; hl.position.copy(h); const d = tip.clone().sub(h); hl.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); hl.scale.setScalar(Math.max(0.7, Math.min(1.15, d.length() / 0.31)));
        L(V(0.75, 1.05 + 0.2 * Math.sin(c * 4.6), 0.45));
        mood(t, t < 3.6 ? 'joy' : 'love');
        notes.forEach((n, i) => { const u = (c * 0.55 + i * 0.1) % 1, s = i % 2 ? 1 : -1; n.visible = c > i * 0.08; n.position.set(s * (0.34 + 0.18 * u + 0.04 * Math.sin(u * 9 + i)), 0.65 + u * 0.95, 0.35); n.material.opacity = 1 - seg(u, 0.75, 1); });
        beams.forEach((b, i) => { const s = i ? 1 : -1; b.visible = true; b.position.set(s * 0.6, 1.35, -0.5); b.rotation.z = s * (0.32 + 0.12 * Math.sin(c * 3 + i * 2)); });
        face.position.set(-0.8, 1.5, 1.8); face.color.set('#ffd6f0'); face.intensity = 3.2;
        cam(t, mix(BUST[0], [0.05, 1.08, 2.95], seg(t, 1.6, 4.3)), BUST[1]);
      } else { // licks it: sticky cheek
        const c = t - 4.3, near = E(c, 0.1, 0.4) * (1 - E(c, 0.7, 1.0));
        const mo = H.mouthOf(pal); R(V(-0.45, 0.86, 0.6).lerp(V(mo.x - 0.14, mo.y - 0.32, mo.z + 0.14), near)); L(V(0.42, 0.5, 0.4));
        const h = H.hand(pal, 'right').add(V(0, 0, 0.1)); hl.visible = true; hl.position.copy(h); const d = V(mo.x + 0.04, mo.y - 0.06, mo.z + 0.1).sub(h).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d); hl.quaternion.identity().slerp(q, near);
        J.head.rotation.z = c > 1.0 ? Math.sin((c - 1) * 5) * 0.1 : 0; mood(t, c < 0.45 ? 'joy' : c < 0.85 ? 'happy' : 'love');
        cam(t, [0.05, 1.1, 3.1], [0, 0.98, 0.2]);
      }
      face.color.set(sing ? '#ffd6f0' : '#ffe0bc');
    } else if (step === 1) { // ---------------- tiny cup
      face.color.set('#ffe0bc');
      const s = t - 7;
      if (s < 1.0) { // picks the cap up, shows it
        const grab = E(s, 0, 0.3), lift = E(s, 0.3, 0.65), at = V(X[1], TOP, TZ);
        R(V(-0.42, 0.5, 0.45).lerp(V(X[1] - 0.02, TOP + 0.08, TZ - 0.08), grab).lerp(V(-0.5, 0.98, 0.62), lift)); L(V(0.42, 0.5, 0.4));
        const h = H.hand(pal, 'right').add(V(0, 0.02, 0.12)); tc.visible = false; hc.visible = true; hc.position.copy(at.lerp(h, E(s, 0.28, 0.45))); hc.rotation.x = 0.35 * lift; hc.scale.setScalar(1.25);
        J.head.rotation.z = 0.1 * lift; J.head.rotation.y = -0.15 * lift; mood(t, s < 0.4 ? 'happy' : 'joy'); cam(t, WIDE[0], WIDE[1]);
      } else if (s < 3.5) { // close-up: juice pours until it overflows
        const c = s - 1.0; tc.visible = false; tea.visible = true; tea.material.opacity = 1;
        const C = V(-0.14, 0.82, 0.78); L(V(0.22, 1.12, 0.85)); R(V(-0.18, 0.7, 0.85));
        const hR = H.hand(pal, 'right'); C.set(hR.x + 0.02, hR.y + 0.03, hR.z + 0.14); hc.visible = true; hc.position.copy(C); hc.scale.setScalar(1.35); hc.rotation.x = 0.3;
        const tilt = E(c, 0.15, 0.5) * (1 - E(c, 2.0, 2.3)); const hL = H.hand(pal, 'left'); bottle.visible = true; bottle.position.set(hL.x - 0.04, hL.y + 0.02, hL.z + 0.12); bottle.rotation.set(0, 0, 0.3 + 1.6 * tilt);
        const mouth = V(0, 0.26, 0).applyEuler(bottle.rotation).add(bottle.position), rim = V(C.x + 0.02, C.y + 0.1, C.z + 0.02);
        if (c > 0.45 && c < 1.95) { stream.forEach((o, i) => { const u = (i / stream.length + c * 2.6) % 1; o.visible = true; o.position.set(lerp(mouth.x, rim.x, u), lerp(mouth.y, rim.y, u * u), lerp(mouth.z, rim.z, u)); }); }
        hc.juice.visible = c > 0.7; hc.juice.scale.setScalar(E(c, 0.7, 1.2) * (1 + 0.35 * E(c, 1.3, 1.7)));
        if (c > 1.35) { splashT = t - (7 + 1.0 + 1.35 + Math.floor((c - 1.35) / 0.3) * 0.3); splashAt = rim.clone(); }
        J.head.rotation.x = 0.16; J.head.rotation.y = -0.1; mood(t, c < 1.35 ? 'smug' : c < 2.0 ? 'shock' : 'happy');
        cam(t, mix([-0.05, 1.3, 3.25], [-0.05, 1.25, 3.0], seg(c, 0, 2.5)), [0.02, 0.98, 0.3]);
      } else { // sips, very fancy
        const c = s - 3.5; tc.visible = false; tea.visible = true; tea.material.opacity = 1;
        const mo0 = H.mouthOf(pal), near = E(c, 0.05, 0.4) * (1 - E(c, 0.85, 1.15));
        J.head.rotation.x = -0.2 * near; J.head.rotation.z = c > 1.2 ? -0.1 * E(c, 1.2, 1.5) : 0;
        const mo = H.mouthOf(pal); R(V(-0.45, 0.84, 0.62).lerp(V(mo.x - 0.05, mo.y - 0.17, mo.z - 0.02), near)); L(V(0.75, 0.9, 0.4));
        const h = H.hand(pal, 'right').add(V(0, 0.03, 0.12)); hc.visible = true; hc.scale.setScalar(1.25); hc.position.copy(h); hc.rotation.x = 0.3 - 0.9 * near; hc.juice.visible = c < 0.7;
        mood(t, c < 0.5 ? 'happy' : c < 0.95 ? 'blank' : c < 1.3 ? 'joy' : 'smug');
        cam(t, [0, 1.1, 3.05], [0, 0.99, 0.2]);
      }
    } else if (step === 2) { // ---------------- sword
      const s = t - 13;
      if (s < 1.15) { // picks the stick up, shows it
        const grab = E(s, 0, 0.3), lift = E(s, 0.3, 0.65);
        R(V(-0.42, 0.5, 0.45).lerp(V(X[2] - 0.1, TOP + 0.3, TZ - 0.12), grab).lerp(V(-0.62, 0.9, 0.62), lift)); L(V(0.42, 0.5, 0.4));
        const h = H.hand(pal, 'right').add(V(0, 0, 0.11)), at = V(X[2], TOP + 0.07, TZ); hs.scale.setScalar(lerp(0.6, 1, E(s, 0.28, 0.65))); ts.visible = false; hs.visible = true; hs.position.copy(at.lerp(h, E(s, 0.28, 0.45))); hs.rotation.z = lerp(0.12, 0.2, lift);
        J.head.rotation.y = -0.12 * lift; J.head.rotation.z = 0.08 * lift; mood(t, s < 0.4 ? 'happy' : 'grin'); cam(t, WIDE[0], WIDE[1]);
      } else { // hero swings, then the sword swings back
        const c = s - 1.15; ts.visible = false; const bonkAt = 2.6; // 16.75
        const hero1 = c < 2.15; gold.visible = hero1; gold.material.opacity = 1;
        const P0 = V(-0.62, 0.9, 0.62), UP = V(-0.2, 1.3, 0.72), SL = V(0.05, 0.72, 0.85);
        const a = E(c, 0.0, 0.4), b = E(c, 0.75, 1.0), d = E(c, 1.35, 1.6), e = E(c, 1.75, 2.05);
        const hp = P0.clone().lerp(UP, a).lerp(SL, b).lerp(UP, d).lerp(SL, e);
        const back = E(c, 2.15, 2.45); hp.lerp(V(-0.3, 0.66, 0.76), back);
        R(hp); L(V(0.6, 0.75 + 0.3 * b * (1 - d), 0.45));
        const h = H.hand(pal, 'right').add(V(0, 0, 0.11)); hs.visible = true; hs.position.copy(h);
        let rz = lerp(0.2, -0.1, a); rz = lerp(rz, -1.6, b); rz = lerp(rz, 0.15, d); rz = lerp(rz, -1.6, e); hs.rotation.z = rz;
        if (back > 0) { // flips the wrong way: towards his own nose
          const mo = H.mouthOf(pal), dir = V(mo.x, mo.y + 0.09, mo.z + 0.06).sub(h), len = dir.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.normalize());
          const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -1.6)), k = c < bonkAt ? ease.in(seg(c, 2.2, bonkAt)) : 1 - E(c, bonkAt + 0.12, bonkAt + 0.45);
          if (c > bonkAt + 0.12) q0.setFromEuler(new THREE.Euler(0, 0, 0.02)); hs.quaternion.copy(q0).slerp(q, k); hs.scale.setScalar(lerp(1, Math.max(0.6, Math.min(1.25, len / 0.55)), k));
        } else hs.scale.setScalar(1);
        hs.glow.visible = hero1; star = hero1 ? 0.8 : 0; const tip = V(0, 0.55, 0).applyQuaternion(hs.quaternion).add(hs.position); starAt = tip; starR = 0.22;
        J.torso.rotation.y = hero1 ? lerp(0, -0.25, a) + 0.5 * b - 0.5 * d + 0.5 * e : 0;
        if (c > bonkAt) { const w = c - bonkAt, k = Math.exp(-w * 2.5); J.head.rotation.x = -0.3 * k * Math.cos(w * 9); J.head.rotation.z = Math.sin(w * 14) * 0.1 * k; bonkP = w < 0.6 ? 1 - w / 0.6 : 0; }
        mood(t, c < 0.6 ? 'angry' : c < 2.15 ? 'grin' : c < 2.4 ? 'smug' : c < bonkAt ? 'shock' : c < 3.3 ? 'pain' : 'teary');
        post.flash = c > bonkAt && c < bonkAt + 0.1 ? 0.07 : 0;
        cam(t, mix([-0.09, 1.22, 4.15], [0, 1.12, 3.05], E(c, 2.1, 2.5)), mix([-0.08, 1.04, 0.3], [0, 0.99, 0.2], E(c, 2.1, 2.5)), 36, [[16.75, 0.05, 0.4]]);
      }
    } else if (step === 3) { // ---------------- building blocks
      const s = t - 18.85;
      if (s < 1.25) { // shows a cracker
        const grab = E(s, 0, 0.3), lift = E(s, 0.3, 0.65);
        R(V(-0.42, 0.5, 0.45).lerp(V(X[3] * -1, TOP + 0.2, TZ - 0.1), grab).lerp(V(-0.52, 0.95, 0.62), lift)); L(V(0.42, 0.5, 0.4).lerp(V(0.4, TOP + 0.2, TZ - 0.1), grab).lerp(V(0.52, 0.95, 0.62), lift));
        for (const [o, side] of [[hh.parts[0], 'right'], [hh.parts[1], 'left']]) { o.visible = false; }
        if (!pal.cr) { pal.cr = [-1, 1].map(() => { const g = group(); slab(g, 0.19, 0.17, 0, 0, 0); return g; }); }
        ['right', 'left'].forEach((side, i) => { const g = pal.cr[i]; g.visible = s > 0.3; const h = H.hand(pal, side).add(V(0, 0.05, 0.13)); g.position.copy(h); });
        J.head.rotation.z = Math.sin(s * 5) * 0.06 * lift; mood(t, s < 0.4 ? 'happy' : 'joy'); cam(t, WIDE[0], WIDE[1]);
      } else { // close-up: the house grows piece by piece, then "My house!"
        const c = s - 1.25; const show = c >= 2.85; sunny.visible = !show; sunny.material.opacity = 0.0;
        sunny.visible = false; pile.visible = true; pile.position.set(0.45, TOP, TZ);
        const at = [0.1, 0.7, 1.3, 1.9];
        if (!show) { hh.visible = true; hh.position.set(0, TOP, TZ); hh.scale.setScalar(1.45);
          hh.parts.forEach((q, i) => { const u = seg(c, at[i] - 0.05, at[i] + 0.3); q.visible = u > 0; const k = 1 - ease.out(u); q.position.set(q.home.x, q.home.y + k * 0.14, q.home.z); });
          R(V(-0.38, TOP + 0.25 + 0.12 * Math.abs(Math.sin(c * 5.2)), TZ - 0.08)); L(V(0.38, TOP + 0.25 + 0.12 * Math.abs(Math.cos(c * 5.2)), TZ - 0.08));
          J.head.rotation.x = 0.2; J.head.rotation.y = Math.sin(c * 2.6) * 0.12; mood(t, c < 1.8 ? 'sus' : 'happy'); crumbT = c > 2.2 ? c - 2.2 : -9; starAt = V(0, TOP + 0.45, TZ); star = c > 2.2 ? 0.8 : 0; starR = 0.3;
          cam(t, mix([0.02, 1.35, 3.3], [0, 1.28, 3.05], seg(c, 0, 2.85)), [0, 0.86, 0.5]);
        } else { // proud
          const d = c - 2.85, u = E(d, 0, 0.35); R(V(-0.26, lerp(TOP + 0.2, 0.68, u), lerp(TZ - 0.08, 0.72, u))); L(V(0.26, lerp(TOP + 0.2, 0.68, u), lerp(TZ - 0.08, 0.72, u)));
          hh.visible = true; hh.position.set(0, lerp(TOP, 0.62, u), TZ); hh.scale.setScalar(1.25); hh.parts.forEach((q) => { q.visible = true; q.position.copy(q.home); });
          J.head.rotation.z = -0.08 * u; mood(t, t < 24.55 ? 'smug' : 'sus'); starAt = V(0, 1.0, TZ + 0.1); star = t < 24.4 ? 0.7 : 0; starR = 0.35;
          if (t > 24.55) J.head.rotation.y = 0.35 * E(t, 24.55, 24.8);
          cam(t, [0, 1.14, 3.45], [0, 0.95, 0.3], 36, [[24.6, 0.03, 0.4]]);
        }
      }
      // Hussly walks over to the real house while the farmer is busy
      if (t > 23.0) { hero.resetPose(); if (t < 24.2) hero.walkAlongPath(t, 23.0, 24.2, [0.8, -1.9], [-0.1, -2.05], { groundY: 0, endYaw: 0, amplitude: 0.5 }); else { hero.root.position.set(-0.1, 0, -2.05); hero.root.rotation.set(0, 0, 0); const u = E(t, 24.3, 24.75); H.reach(hero, 'right', V(lerp(-0.6, -0.9, u), lerp(0.4, 0.45, u), -2.1)); } }
    } else { // ---------------- Hussly's turn
      pile.visible = true; pile.position.set(0.45, TOP, TZ); th.visible = true; th.position.set(0, TOP, TZ); th.scale.setScalar(1.25); th.parts.forEach((q) => { q.visible = true; q.position.copy(q.home); });
      // Hussly picks the house up on one hand (like a waiter) and tosses it onto the shed
      const lift = E(t, 24.8, 25.7), toss = seg(t, 26.5, 27.7), follow = E(t, 26.5, 26.75), back = E(t, 27.0, 27.6);
      hero.resetPose();
      if (t < 28.2) {
        hero.root.position.set(-0.1, 0, -2.05); hero.root.rotation.set(0, 0, 0); hero.joints.head.rotation.y = -0.25 * (1 - E(t, 26.5, 27.0)) + 0.35 * E(t, 26.6, 27.2);
        const dip = E(t, 26.15, 26.4) * (1 - follow), tg = V(-0.9, lerp(0.45, 2.0, lift) - 0.3 * dip, -2.0).lerp(V(0.3, 2.3, -2.0), follow).lerp(V(-0.6, 0.4, -2.0), back);
        H.reach(hero, 'right', tg);
        if (t < 26.5) { const h = H.hand(hero, 'right'); house.position.copy(HS).lerp(V(h.x - 0.24, h.y - 0.03, h.z), lift); house.rotation.z = Math.sin(t * 8) * 0.03 * lift; pal.from = house.position.clone(); }
      }
      if (t >= 26.5) { // the toss: a clear arc, from where the hand let go
        const keep = hero.joints.rightArm.rotation.clone(); hero.joints.rightArm.rotation.set(0, 0, 0);
        H.reach(hero, 'right', V(-0.9, 2.0 - 0.3 * 0, -2.0)); const h = H.hand(hero, 'right'), from = V(h.x - 0.24, h.y - 0.03, h.z); hero.joints.rightArm.rotation.copy(keep);
        house.position.copy(from).lerp(ROOF, toss); house.position.y += Math.sin(toss * Math.PI) * 0.85; house.rotation.z = -Math.sin(toss * Math.PI) * 0.22;
        if (t > 27.7) house.position.y += Math.abs(Math.sin((t - 27.7) * 14)) * 0.07 * Math.exp(-(t - 27.7) * 7);
      }
      if (t > 27.7 && t < 29.0) { dustT = t - 27.7; dustP = 1 - seg(t, 28.2, 29.0); dustAt.set(ROOF.x, ROOF.y, ROOF.z + 0.55); }
      if (t < 25.7) { dustT = t - 24.8; dustP = 0.7 * (1 - seg(t, 25.3, 25.7)); dustAt.set(HS.x, 0.05, -2.05); }
      if (t >= 28.2) { // steps up to the little figure
        if (t < 29.35) hero.walkAlongPath(t, 28.2, 29.35, [-0.1, -2.05], [-0.05, -0.75], { groundY: 0, endYaw: -0.5, amplitude: 0.5 }); else { hero.root.position.set(-0.05, 0, -0.75); hero.root.rotation.set(0, lerp(-0.5, -1.0, E(t, 29.35, 29.6)) + lerp(0, 1.4, E(t, 30.1, 30.5)) + lerp(0, 0, 0), 0); }
        if (t > 29.35) { const a = E(t, 29.4, 29.85), th2 = E(t, 29.95, 30.25), rest = E(t, 30.7, 31.2);
          for (const side of ['left', 'right']) { const sx = side === 'left' ? 0.2 : -0.2; const p = V(-0.55 + sx, 0.65, -0.55).lerp(V(0.25 + sx, 1.75, -1.1), th2).lerp(V(-0.05 + sx * 2, 0.6, -0.7), rest); if (a > 0 && rest < 0.99) H.reach(hero, side, p); } }
      }
      // the little farmer
      const fly = seg(t, 29.95, 30.95), START = V(-0.55, 0, -0.5), SEAT = V(ROOF.x, ROOF.y + 1.27, ROOF.z + 0.2);
      if (t < 28.05 || (t >= 28.05 && t < 29.3)) {
        kid(-0.55, -0.5, 0.0);
        if (t < 25.65) { // hears it, looks over his shoulder
          kid(0, PZ, 0); const tn = E(t, 24.85, 25.2); J.head.rotation.y = 0.75 * tn * (1 - E(t, 25.35, 25.6)); mood(t, t < 25.3 ? 'sus' : 'shock'); cam(t, [0.1, 1.2, 3.9], [-0.1, 1.02, 0.2]);
        } else if (t < 28.15) { // wide: the house goes for a walk
          kid(-0.57, -0.35, 0.35); J.head.rotation.y = lerp(0, 0.5, toss); J.head.rotation.x = -0.2; mood(t, t < 27.7 ? 'shock' : 'blank');
          cam(t, [0.1, 2.0, 5.95], [-0.05, 1.45, -2.2], 36, [[27.7, 0.07, 0.6]]);
        } else { // his face, the tower behind him
          kid(-0.34, 0.1, 0.05); const w = t - 28.15; R(V(-0.76, 1.42 + 0.07 * Math.sin(w * 16), 0.3)); L(V(0.08, 1.42 - 0.07 * Math.sin(w * 16), 0.3)); J.head.rotation.z = Math.sin(w * 11) * 0.06; mood(t, 'panic');
          cam(t, [0.8, 1.45, 5.65], [0.0, 1.38, -0.5]);
        }
      } else { // picked up and tossed onto the tower
        if (t < 29.95) { kid(START.x, START.z, lerp(0.0, 0.5, E(t, 29.35, 29.8))); const up = E(t, 29.7, 29.95); pal.root.position.y = 0.12 * up; J.head.rotation.y = 0.35 * (1 - up); mood(t, t < 29.6 ? 'sus' : 'shock'); }
        else if (t < 30.95) { kid(0, 0, 0); H.sit(pal, 0, 0, 0, 0); const u = fly; const from = V(START.x, 0.12, START.z), to = V(); pal.root.position.set(0, 0, 0); H.sit(pal, SEAT.x, SEAT.y - 1.27 + 1.27, SEAT.z, 0); const land = pal.root.position.clone(); pal.root.position.copy(from).lerp(land, u); pal.root.position.z = lerp(from.z, land.z, u * u * u); pal.root.position.y += Math.sin(Math.pow(u, 0.6) * Math.PI) * 0.62; pal.root.rotation.z = -Math.sin(u * Math.PI) * 0.5; J.leftArm.rotation.z = 2.4; J.rightArm.rotation.z = -2.4; mood(t, 'scream'); }
        else { H.sit(pal, SEAT.x, SEAT.y, SEAT.z, 0); const w = t - 30.95; pal.root.position.y += Math.abs(Math.sin(w * 10)) * 0.12 * Math.exp(-w * 4);
          const cheer = E(t, 31.25, 31.55); J.leftArm.rotation.z = lerp(0.2, 2.45 + 0.2 * Math.sin(w * 11), cheer); J.rightArm.rotation.z = -lerp(0.2, 2.45 - 0.2 * Math.sin(w * 11), cheer); J.head.rotation.z = Math.sin(w * 6) * 0.1 * cheer;
          mood(t, w < 0.2 ? 'shock' : t < 31.3 ? 'blank' : 'joy'); star = t > 31.35 ? 0.8 : 0; starAt = V(SEAT.x, 2.8, SEAT.z + 0.3); starR = 0.75; }
        const z = E(t, 31.0, 31.8); cam(t, mix([0.1, 2.0, 6.3], [0.45, 2.15, 5.2], z), mix([0.1, 1.75, -2.0], [0.5, 1.93, -2.4], z), 36, [[30.95, 0.04, 0.35]]);
      }
      if (pal.contactShadow) pal.contactShadow.visible = t < 29.95;
    }
    if (pal.cr && !(t >= 18.85 && t < 20.1)) pal.cr.forEach((g) => { g.visible = false; });
    if (step !== 4 && pal.contactShadow) pal.contactShadow.visible = true;
    stars.update(t, starAt.x, starAt.y, starAt.z, starR, star); bonk.update(t, 0, 0, 0, 0.3, 0);
    if (bonkP > 0) { const m = H.mouthOf(pal); bonk.update(t, m.x, m.y + 0.14, m.z + 0.1, 0.34, bonkP); }
    crumbs.burst(crumbT, 0, TOP + 0.35, TZ + 0.1, 0.3, TOP); splash.burst(splashT, splashAt.x, splashAt.y, splashAt.z, 0.22, TOP);
    dust.update(dustT, dustAt.x, dustAt.y, dustAt.z, dustP, 0.3, 0.3, 0.3);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.22, 0.45, 0.92], exposure: 1.04 };
}
