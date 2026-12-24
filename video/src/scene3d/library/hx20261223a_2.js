// "Nobody touches the Dragon": the farmer sneezes, the museum's dragon falls apart, he rebuilds it... as a chicken.
// 0 rule | 1 has to sneeze | 2 holding it, ACHOO | 3 bones everywhere | 4 curator | 5 didn't touch it | 6 you point, I'll lift
// 7 rebuild | 8 "that's a chicken" | 9 feathers, BAWK, sits on the curator, egg, chick gets the hat
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake } from '../story/fx.js';
import { makeAuraKit } from '../story/aura_kit.js';
import { makeMouth, talkFace } from '../story/talk.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, width / height, 0.05, 500), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const N = 10, SEG = timings?.segments?.length >= N ? timings.segments : Array.from({ length: N }, (_, i) => ({ t0: i * 4, t1: i * 4 + 4 })), S = (i) => SEG[i], W = timings?.words || [], WT = timings?.times || [];
  const wordT = (re, i, fb) => { for (let k = 0; k < W.length; k++) if (WT[k][0] >= S(i).t0 - 0.01 && WT[k][0] < S(i).t1 && re.test(W[k])) return WT[k][0]; return fb; };
  const mouth = makeMouth(timings), K = makeAuraKit(THREE, RoundedBoxGeometry, scene);
  const L = K.night({ top: '#04110f', low: '#123b36', fog: '#0c2623', near: 20, far: 70 }), floor = K.floor({ w: 24, z0: -10, z1: 22, color: '#c8a27c' });
  scene.environmentIntensity = 0.6; L.key.color.set('#ffe4bd'); L.rim.color.set('#58d8c0'); L.fill.color.set('#ffb070');
  const put = (p, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
  const rbox = (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, 2, r), sph = (r, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b), cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n);

  // ---------- the museum hall ----------
  { const wallM = std('#1d4a42', { roughness: 0.92 }), trim = std('#b08a45', { metalness: 0.6, roughness: 0.4 }), stone = std('#cdbb9c'), frameD = std('#14302b');
    const sky = new THREE.MeshBasicMaterial({ color: '#27477e' }), moon = new THREE.MeshBasicMaterial({ color: '#dbe6ff' }), lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc870').multiplyScalar(1.5) });
    put(scene, new THREE.BoxGeometry(30, 18, 0.5), wallM, 0, 9, -9.3);
    for (const x of [-5.2, 0, 5.2]) { put(scene, new THREE.PlaneGeometry(2.8, 6), sky, x, 5.4, -9.02); put(scene, new THREE.CircleGeometry(1.4, 32, 0, Math.PI), sky, x, 8.4, -9.02); put(scene, new THREE.TorusGeometry(1.45, 0.14, 10, 32, Math.PI), trim, x, 8.4, -8.98); for (const s of [-1.45, 0, 1.45]) put(scene, rbox(s ? 0.24 : 0.1, 6, 0.2), trim, x + s, 5.4, -8.98); for (const y of [2.4, 4.4, 6.4, 8.4]) put(scene, rbox(2.9, 0.1, 0.15), trim, x, y, -8.98); }
    put(scene, new THREE.CircleGeometry(0.55, 32), moon, 5.6, 7.4, -9.0);
    put(scene, rbox(30, 0.35, 0.5), trim, 0, 2.1, -9.0); put(scene, rbox(30, 2.0, 0.4), frameD, 0, 1.0, -9.05);
    for (const s of [-1, 1]) for (const z of [-7.6, -3.6, 0.6, 5]) { const x = s * 6.3; put(scene, cyl(0.45, 0.52, 11, 20), stone, x, 5.5, z); put(scene, rbox(1.4, 0.6, 1.4), stone, x, 0.3, z); put(scene, rbox(1.3, 0.4, 1.3), trim, x, 10.9, z); put(scene, sph(0.22), lamp, x - s * 0.6, 3.4, z); put(scene, rbox(0.3, 0.1, 0.3), trim, x - s * 0.55, 3.1, z); }
  }
  const dais = new THREE.Group(); scene.add(dais); dais.position.set(0, 0, -3);
  put(dais, cyl(3.5, 3.7, 0.3, 48), std('#6b4a34', { roughness: 0.55 }), 0, 0.15); put(dais, cyl(3.2, 3.35, 0.22, 48), std('#8c6a4a', { roughness: 0.5 }), 0, 0.41);
  const tr = put(dais, new THREE.TorusGeometry(3.35, 0.06, 8, 72), std('#d0a54e', { metalness: 0.7, roughness: 0.3 }), 0, 0.31); tr.rotation.x = Math.PI / 2;
  // rope barrier
  const brass = std('#d9ab52', { metalness: 0.75, roughness: 0.3 }), velvet = std('#a81f34', { roughness: 0.95 });
  const posts = [-3.6, -1.8, 0, 1.8, 3.6].map((x) => { const g = new THREE.Group(); g.position.set(x, 0, 0.35); put(g, cyl(0.2, 0.24, 0.07), brass, 0, 0.035); put(g, cyl(0.045, 0.045, 0.82, 10), brass, 0, 0.45); put(g, sph(0.09), brass, 0, 0.9); scene.add(g); return g; });
  const ropes = [-2.7, -0.9, 0.9, 2.7].map((x) => { const c = new THREE.QuadraticBezierCurve3(V(-0.9, 0.82, 0), V(0, 0.42, 0), V(0.9, 0.82, 0)); const m = put(scene, new THREE.TubeGeometry(c, 20, 0.045, 8), velvet, x, 0, 0.35); return m; });

  // ---------- people ----------
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.root.scale.setScalar(0.9); pal.fork.visible = false;
  const skins = []; pal.parts.head.traverse((o) => { if (o.isMesh && o.material?.color && !Array.isArray(o.material) && o.material.color.getHexString() === 'dba673') { o.material = o.material.clone(); skins.push([o.material, o.material.color.clone()]); } });
  const RED = new THREE.Color('#ff5a48'), red = (u) => { skins.forEach(([m, c]) => m.color.copy(c).lerp(RED, u)); const hm = pal.parts.head.material; if (hm?.color && !skins.length) hm.color.set('#ffffff').lerp(RED, u * 0.5); };
  const cur = K.fabric(avatarKit.createAvatar({ skin: '#e8bd98', shirt: '#4a2660', pants: '#241a30', shoe: '#14101a', shirtStyle: 'sweater', longSleeve: true, hat: 'tophat', hatColor: '#17121f', hatBand: '#a81f34' }, { name: 'curator' })); scene.add(cur.root); cur.root.scale.setScalar(1.35);
  { const hm = cur.parts.head, grey = std('#d8d4cc', { roughness: 1 }); for (const s of [-1, 1]) { const m = put(hm, rbox(0.5, 0.16, 0.14, 0.07), grey, s * 0.25, -0.2, 0.72); m.rotation.z = -s * 0.3; put(hm, rbox(0.42, 0.12, 0.1, 0.05), grey, s * 0.3, 0.42, 0.69).rotation.z = s * 0.25; } put(hm, new THREE.TorusGeometry(0.23, 0.035, 8, 28), brass, -0.27, 0.07, 0.69); put(hm, cyl(0.012, 0.012, 0.75, 6), brass, -0.5, -0.3, 0.69);
    for (const s of [-1, 1]) put(cur.parts.torso, rbox(0.55, 1.5, 0.16), std('#4a2660'), s * 0.6, -1.5, -0.52); for (let i = 0; i < 3; i++) put(cur.parts.torso, sph(0.09), brass, 0, 0.45 - i * 0.45, 0.55); }
  const stick = new THREE.Group(); put(stick, cyl(0.045, 0.06, 4.2, 8), std('#2a1a12'), 0, -1.3, 0); put(stick, sph(0.14), brass, 0, 0.85, 0); cur.hands.left.add(stick); stick.rotation.x = -1.2;
  const cloth = ['#3f7fd0', '#3da564', '#e0a030', '#c25a8a', '#e8dcc0', '#5a6ad0'];
  const folk = Array.from({ length: 6 }, (_, i) => { const a = K.fabric(avatarKit.createAvatar({ skin: ['#ffdbac', '#c68642', '#e0ac69', '#8d5524'][i % 4], shirt: cloth[i], pants: ['#33405e', '#4a3a2a', '#2c3b52'][i % 3], shoe: '#3a2618', shirtStyle: i % 2 ? 'sweater' : 'tee', longSleeve: true, hair: ['short', 'ponytail', 'bob', 'afro'][i % 4], hairColor: ['#2b1a10', '#5b3a1a', '#111', '#7a4a20'][(i * 3) % 4] }, { name: 'folk' + i })); scene.add(a.root); return a; });
  const kid = folk[0];

  // ---------- the skeleton: every bone knows its place in the Dragon (d) and in the chicken (c) ----------
  const skel = new THREE.Group(); scene.add(skel);
  const boneM = std('#cdb98e', { roughness: 0.7, emissive: '#3a2c18', emissiveIntensity: 0.12 }), dark = std('#1a120c'), redM = std('#d8202c', { roughness: 0.55, emissive: '#90101c', emissiveIntensity: 0.55 });
  const RY = -2.72, C0 = V(0, 0, -3), UP = V(0, 1, 0);
  const toW = (p) => V(...p).applyAxisAngle(UP, RY).add(C0);
  const pieces = []; let sd = 91; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const qOf = (e) => new THREE.Quaternion().setFromAxisAngle(UP, RY).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...e)));
  function piece(obj, d, c, order) { // d, c = { p, q, s:[x,y,z] } in world space
    skel.add(obj); const a = rnd() * 6.283, r = 1.8 + rnd() * 3.2;
    const air = V(d.p.x * 0.5 + Math.cos(a) * r, Math.max(0.8, d.p.y + (rnd() - 0.4) * 3.4), -2.2 + Math.sin(a) * r * 0.8 + rnd() * 1.2);
    let hx = Math.cos(a) * (0.6 + r * 0.75), hz = -2.4 + Math.sin(a) * r * 0.55; if (hz > -0.4) hz = -0.4 - rnd() * 1.6;
    const heap = V(hx, (Math.abs(hx) < 3.2 && Math.abs(hz + 3) < 2.6 ? 0.66 : 0.14) + rnd() * 0.12, hz);
    const hq = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 0.5, rnd() * 6, Math.PI / 2 + rnd() * 0.4));
    pieces.push({ obj, d, c, order, air, heap, hq, spin: V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), w: 2 + rnd() * 5 });
  }
  const P = (p, e = [0, 0, 0], s = 1) => ({ p: toW(p), q: qOf(e), s: Array.isArray(s) ? s : [s, s, s] });
  const seg2 = (a, b) => { const A = toW(a), B = toW(b), d = B.clone().sub(A), len = d.length(); return { p: A.add(B).multiplyScalar(0.5), q: new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), s: [1, 1, 1], len }; };
  function bone(a, b, c, e, rad, order) { const d = seg2(a, b), ch = seg2(c, e), g = new THREE.Group(), sh = put(g, cyl(rad * 0.75, rad * 0.75, 1, 10), boneM), k = [1, -1].map(() => put(g, sph(rad * 1.3, 12, 8), boneM)); g.userData.len = (u) => { const l = lerp(d.len, ch.len, u); sh.scale.y = l; k[0].position.y = l / 2; k[1].position.y = -l / 2; }; g.userData.len(0); piece(g, d, ch, order); return g; }
  const vert = (s) => { const g = new THREE.Group(); put(g, sph(s, 14, 10), boneM).scale.set(1.1, 0.9, 1); put(g, new THREE.ConeGeometry(s * 0.35, s * 1.3, 8), boneM, 0, s * 1.15, 0); put(g, rbox(s * 0.5, s * 0.35, s * 2.6, s * 0.12), boneM); return g; };
  const curve = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => V(p[0], p[1], 0)));
  const along = (cd, cc, n, size, order0, order1) => { for (let i = 0; i < n; i++) { const u = i / (n - 1), a = cd.getPoint(u), b = cc.getPoint(u), ta = cd.getTangent(u), tb = cc.getTangent(u); piece(vert(size(u)), P([a.x, a.y, 0], [0, 0, Math.atan2(ta.y, ta.x)]), P([b.x, b.y, 0], [0, 0, Math.atan2(tb.y, tb.x)]), lerp(order0, order1, u)); } };
  along(curve([[1.2, 4.5], [1.9, 5.0], [2.3, 6.1], [3.0, 6.75]]), curve([[1.15, 4.6], [1.85, 5.2], [1.55, 6.1], [1.95, 6.75]]), 9, (u) => 0.27 - u * 0.07, 0.5, 0.72); // neck
  along(curve([[1.0, 4.55], [0, 4.75], [-1.1, 4.45]]), curve([[0.9, 4.6], [0, 4.55], [-1.0, 4.6]]), 6, () => 0.28, 0.28, 0.36); // back
  along(curve([[-1.35, 4.35], [-2.4, 3.6], [-3.5, 3.3], [-4.4, 4.2]]), curve([[-1.3, 4.75], [-1.9, 5.3], [-2.0, 6.0], [-2.6, 6.45]]), 10, (u) => 0.26 - u * 0.14, 0.38, 0.5); // tail
  for (let i = 0; i < 5; i++) bone([0.6 - i * 0.42, 5.0, 0], [0.45 - i * 0.45, 5.55 - i * 0.04, 0], [-1.25, 4.75, (i - 2) * 0.16], [-2.5 - i * 0.14, 6.25 - i * 0.45, (i - 2) * 0.5], 0.07, 0.44 + i * 0.02); // back spikes -> tail feathers
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const x = 0.8 - i * 0.42, R = 1.0 - Math.abs(i - 1.6) * 0.12; const g = new THREE.Group(); const t = put(g, new THREE.TorusGeometry(R, 0.075, 8, 30, Math.PI * 0.82), boneM); t.rotation.y = Math.PI / 2; void t; const e = [s > 0 ? 0 : Math.PI, 0, 0]; const q = (xx, y, sc) => ({ p: toW([xx, y, 0]), q: qOf([0, s > 0 ? 0 : Math.PI, 0]).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), 0)), s: [sc, sc, sc] }); void e; t.rotation.set(0, -Math.PI / 2, 0); t.rotation.order = 'YXZ'; t.rotation.x = 0; t.rotation.z = -Math.PI * 0.32; piece(g, q(x, 4.45 - R * 0.15, 0.9), q(x * 0.85, 4.3, 1.12), 0.26 + i * 0.015); }
  bone([1.0, 3.4, 0], [-0.9, 3.55, 0], [1.2, 3.35, 0], [-0.8, 3.15, 0], 0.13, 0.24); // breastbone
  for (const s of [-1, 1]) {
    bone([-0.3, 4.2, s * 0.6], [0.55, 2.8, s * 1.0], [-0.3, 4.0, s * 0.75], [0.45, 2.75, s * 0.9], 0.19, 0.16);
    bone([0.55, 2.8, s * 1.0], [-0.45, 1.6, s * 1.1], [0.45, 2.75, s * 0.9], [-0.35, 1.65, s * 0.95], 0.16, 0.1);
    bone([-0.45, 1.6, s * 1.1], [0, 0.66, s * 1.15], [-0.35, 1.65, s * 0.95], [0, 0.66, s * 0.95], 0.13, 0.05);
    for (const [k, tx, tz] of [[0, 0.95, 0], [1, 0.75, 0.5], [2, 0.75, -0.5], [3, -0.6, 0]]) { bone([0, 0.66, s * 1.15], [tx * 0.9, 0.58, s * 1.15 + tz], [0, 0.66, s * 0.95], [tx * 1.15, 0.58, s * 0.95 + tz * 1.2], 0.085, 0.0 + k * 0.008); if (k < 3) { const cl = new THREE.Group(); put(cl, new THREE.ConeGeometry(0.09, 0.42, 8), boneM); piece(cl, P([3.75 + k * 0.33, k % 2 ? 6.5 : 6.3, s * 0.22], [0, 0, Math.PI]), P([tx * 1.15 + 0.2, 0.6, s * 0.95 + tz * 1.2], [0, 0, -Math.PI / 2]), 0.04); } } // teeth -> claws
    const sh = [0.75, 4.75, s * 0.75], el = [0.1, 6.0, s * 2.1], wr = [-0.55, 6.9, s * 3.0], cs = [0.8, 4.55, s * 1.05], ce = [-0.45, 3.95, s * 1.4], cw = [0.45, 3.75, s * 1.45];
    bone(sh, el, cs, ce, 0.15, 0.62); bone(el, wr, ce, cw, 0.12, 0.66);
    bone(wr, [-2.2, 6.5, s * 3.6], cw, [-1.5, 4.25, s * 1.45], 0.07, 0.68); bone(wr, [-2.1, 5.3, s * 3.1], cw, [-1.6, 3.8, s * 1.4], 0.07, 0.7); bone(wr, [-1.2, 7.9, s * 3.8], cw, [-0.9, 4.6, s * 1.45], 0.07, 0.72);
  }
  const skin2 = std('#7a2f3a', { roughness: 0.9, transparent: true, opacity: 0.82, side: THREE.DoubleSide, emissive: '#2a0a10' });
  for (const s of [-1, 1]) { const pts = [[0.75, 4.75, s * 0.75], [0.1, 6.0, s * 2.1], [-0.55, 6.9, s * 3.0], [-1.2, 7.9, s * 3.8], [-1.55, 6.9, s * 3.4], [-2.2, 6.5, s * 3.6], [-1.75, 5.85, s * 3.1], [-2.1, 5.3, s * 3.1], [-1.0, 5.2, s * 1.9], [-0.5, 4.6, s * 0.7]].map(toW);
    const mid = pts.reduce((a, v) => a.add(v), V(0, 0, 0)).multiplyScalar(1 / pts.length), v = []; for (let i = 0; i < pts.length; i++) for (const q of [mid, pts[i], pts[(i + 1) % pts.length]]) v.push(q.x - mid.x, q.y - mid.y, q.z - mid.z);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); const m = new THREE.Group(); put(m, g, skin2).castShadow = false;
    piece(m, { p: mid.clone(), q: new THREE.Quaternion(), s: [1, 1, 1] }, { p: toW([0, 4.2, s * 0.9]), q: new THREE.Quaternion(), s: [0.001, 0.001, 0.001] }, 0.6);
    const horn = new THREE.Group(); put(horn, new THREE.ConeGeometry(0.17, 1.1, 10), boneM); piece(horn, P([2.75, 7.55, s * 0.38], [s * 0.25, 0, 0.85]), P([-0.45, 1.3, s * 0.95], [0, 0, 1.9], 0.4), 0.14); }
  const skull = new THREE.Group(); put(skull, sph(0.62, 28, 20), boneM).scale.set(1.15, 0.95, 0.95); for (const s of [-1, 1]) { put(skull, sph(0.21), dark, 0.3, 0.1, s * 0.48); put(skull, sph(0.06), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb040').multiplyScalar(1.4) }), 0.37, 0.12, s * 0.66); }
  piece(skull, P([3.35, 6.85, 0], [0, 0, -0.12]), P([2.25, 6.95, 0], [0, 0, -0.06], 0.95), 0.76);
  const jaws = [], jaw = (r, h) => { const g = new THREE.Group(); const c = put(g, new THREE.ConeGeometry(r, h, 16), boneM); c.rotation.z = -Math.PI / 2; c.scale.z = 0.75; return g; };
  const bu = jaw(0.4, 1.6); jaws.push(bu); piece(bu, P([4.35, 6.82, 0], [0, 0, -0.05]), P([3.2, 6.9, 0], [0, 0, -0.14], [0.75, 0.85, 0.95]), 0.8);
  const bl = jaw(0.28, 1.4); jaws.push(bl); piece(bl, P([4.1, 6.15, 0], [0, 0, -0.42]), P([3.05, 6.65, 0], [0, 0, -0.2], [0.65, 0.8, 0.9]), 0.82);
  const combShape = (k = 1) => { const s = new THREE.Shape(); s.moveTo(-0.75 * k, 0); s.lineTo(0.7 * k, 0); s.quadraticCurveTo(0.95 * k, 0.55 * k, 0.55 * k, 0.75 * k); s.quadraticCurveTo(0.3 * k, 0.35 * k, 0.22 * k, 0.45 * k); s.quadraticCurveTo(0.3 * k, 1.15 * k, -0.08 * k, 1.05 * k); s.quadraticCurveTo(-0.3 * k, 0.55 * k, -0.35 * k, 0.6 * k); s.quadraticCurveTo(-0.45 * k, 1.0 * k, -0.78 * k, 0.8 * k); s.quadraticCurveTo(-0.95 * k, 0.35 * k, -0.75 * k, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.16 * k, bevelEnabled: true, bevelSize: 0.05 * k, bevelThickness: 0.05 * k, bevelSegments: 2 }); g.translate(0, 0, -0.08 * k); return g; };
  const comb = new THREE.Group(); put(comb, combShape(1), redM); // the Dragon's "fire"
  piece(comb, P([4.55, 6.45, 0], [0, 0, -Math.PI / 2 - 0.1], [1.05, 1.25, 1]), P([2.2, 7.4, 0], [0, 0, 0], 0.95), 1.0);
  for (const [k, col, x, dz] of [[0.72, '#ff8a1c', 4.6, 0], [0.45, '#ffe14a', 4.65, 0]]) { const fl = new THREE.Group(); for (const z of [-0.16, 0.16]) put(fl, combShape(k), new THREE.MeshBasicMaterial({ color: col }), 0, 0, z); piece(fl, P([x, 6.45, dz], [0, 0, -Math.PI / 2 - 0.1], [1.05, 1.35, 1]), { p: toW([0, 4.3, 0]), q: new THREE.Quaternion(), s: [0.001, 0.001, 0.001] }, 0.3); }
  const wat = new THREE.Group(); put(wat, combShape(0.55), redM);
  piece(wat, P([4.3, 5.9, 0], [0, 0, -Math.PI / 2 - 0.7], 1.1), P([2.95, 6.45, 0], [0, 0, Math.PI], [0.7, 0.95, 1]), 0.9);

  // ---------- the chicken ----------
  const chick = new THREE.Group(); scene.add(chick); const feather = std('#ddd5c6', { roughness: 0.95, emissive: '#4a453c', emissiveIntensity: 0.1 }), orange = std('#f2a020', { roughness: 0.5 }), black = std('#111014', { roughness: 0.2 }), white = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const body = new THREE.Group(); chick.add(body); put(body, sph(1.6, 40, 28), feather, 0, 2.75, 0).scale.set(1.18, 1.0, 1.0);
  for (let i = 0; i < 190; i++) { const u = 1 - 2 * ((i + 0.5) / 190), a = i * 2.39996, r = Math.sqrt(1 - u * u), n = V(Math.cos(a) * r * 1.18, u, Math.sin(a) * r); const f = put(body, sph(0.3, 8, 6), feather, n.x * 1.55, 2.75 + n.y * 1.55, n.z * 1.55); f.scale.set(1, 1.25, 0.4); f.lookAt(body.localToWorld(V(n.x * 4, 2.75 + n.y * 4, n.z * 4))); }
  for (let i = 0; i < 7; i++) { const a = -0.5 + i * 0.2, f = put(body, sph(0.5, 14, 10), feather, -1.7 - Math.cos(a) * 0.45, 3.45 + Math.sin(a + 0.6) * 1.1, ((i % 3) - 1) * 0.28); f.scale.set(0.42, 2.0, 0.55); f.rotation.z = 0.95 - a * 0.7; }
  const wings = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(0.25, 3.25, s * 1.5); body.add(g); put(g, sph(0.9, 24, 16), feather, -0.55, -0.25, s * 0.08).scale.set(1.25, 0.7, 0.3); for (let i = 0; i < 4; i++) { const f = put(g, sph(0.4, 10, 8), feather, -1.45, -0.05 - i * 0.22, s * 0.1); f.scale.set(1.7, 0.42, 0.3); } return g; });
  const head = new THREE.Group(); head.position.set(1.45, 3.4, 0); body.add(head);
  put(head, cyl(0.62, 0.72, 1.7, 24), feather, 0.2, 0.55, 0).rotation.z = -0.2; put(head, sph(0.86, 32, 24), feather, 0.48, 1.55, 0);
  for (let i = 0; i < 46; i++) { const u = (i % 23) / 23, a = i * 2.39996, y = -0.1 + u * 1.3, rr = lerp(0.9, 0.66, u); const f = put(head, sph(0.24, 8, 6), feather, 0.2 + y * 0.2 - 0.1 + Math.cos(a) * rr, y, Math.sin(a) * rr); f.scale.set(0.7, 1.4, 0.7); }
  for (let i = 0; i < 110; i++) { const u = (i + 0.5) / 110, a = i * 2.39996, y = -0.7 + u * 1.5, rr = lerp(0.98, 0.64, u); const f = put(head, sph(0.27, 8, 6), feather, -0.05 + y * 0.2 + Math.cos(a) * rr, y, Math.sin(a) * rr); f.scale.set(0.65, 1.35, 0.65); }
  const comb2 = put(head, combShape(0.95), redM, 0.4, 2.25, 0);
  const eyes = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(0.95, 1.75, s * 0.62); head.add(g); put(g, sph(0.24), white); put(g, sph(0.15), black, 0.11, 0, s * 0.1); put(g, sph(0.045), white, 0.22, 0.07, s * 0.19); return g; });
  const beakU = put(head, new THREE.ConeGeometry(0.34, 0.85, 16), orange, 1.55, 1.48, 0); beakU.rotation.z = -Math.PI / 2;
  const beakL = new THREE.Group(); beakL.position.set(1.15, 1.28, 0); head.add(beakL); put(beakL, new THREE.ConeGeometry(0.22, 0.6, 14), orange, 0.32, 0, 0).rotation.z = -Math.PI / 2;
  const wat2 = put(head, sph(0.22), redM, 1.15, 0.9, 0); wat2.scale.set(0.7, 1.6, 0.8); void comb2;
  const legs = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(0.1, 1.45, s * 0.7); chick.add(g); put(g, cyl(0.13, 0.11, 1.4, 10), orange, 0, -0.7, 0); for (const [dx, dz] of [[0.5, 0], [0.36, 0.34], [0.36, -0.34]]) { const t = put(g, cyl(0.07, 0.05, Math.hypot(dx, dz) + 0.1, 8), orange, dx / 2, -1.39, dz / 2); t.rotation.order = 'YXZ'; t.rotation.y = -Math.atan2(dz, dx); t.rotation.z = Math.PI / 2; } return g; });
  // poof + loose feathers
  const puffs = Array.from({ length: 34 }, (_, i) => put(scene, new THREE.IcosahedronGeometry(0.3, 2), new THREE.MeshStandardMaterial({ color: '#e8e0d0', roughness: 1, transparent: true, depthWrite: false }), 0, 0, 0));
  const flakes = Array.from({ length: 46 }, () => { const m = put(scene, sph(0.16, 8, 6), feather); m.scale.set(1.4, 0.18, 0.55); return { m, v: V((rnd() - 0.5) * 9, rnd() * 6 + 1, (rnd() - 0.3) * 6), k: rnd() }; });
  const nose = new THREE.Group(); scene.add(nose); nose.scale.setScalar(0.55); const vane = std('#c9c2b4', { roughness: 1 }); put(nose, sph(0.1, 14, 8), vane).scale.set(1.6, 0.42, 0.18); put(nose, cyl(0.008, 0.008, 0.46, 6), std('#7a7060'), 0.04, 0, 0.02).rotation.z = Math.PI / 2; // one feather falls from the "Dragon"
  // egg + chick + hat
  const eggG = new THREE.Group(); scene.add(eggG); const shellM = std('#d9c3a0', { roughness: 0.6, side: THREE.DoubleSide });
  const eggTop = put(eggG, new THREE.SphereGeometry(0.34, 24, 12, 0, 6.283, 0, 1.45), shellM, 0, 0.42, 0), eggBot = put(eggG, new THREE.SphereGeometry(0.34, 24, 12, 0, 6.283, 1.45, Math.PI - 1.45), shellM, 0, 0.42, 0); eggTop.scale.y = eggBot.scale.y = 1.25;
  const baby = new THREE.Group(); eggG.add(baby); const yellow = std('#ffd23a', { roughness: 0.9, emissive: '#6a4a00', emissiveIntensity: 0.4 });
  put(baby, sph(0.27), yellow, 0, 0.32, 0); put(baby, sph(0.23), yellow, 0, 0.66, 0.05); for (const s of [-1, 1]) { put(baby, sph(0.055), black, s * 0.1, 0.71, 0.25); put(baby, sph(0.018), white, s * 0.09, 0.73, 0.3); put(baby, sph(0.11), yellow, s * 0.26, 0.34, 0).scale.set(0.5, 1, 1.1); put(baby, cyl(0.025, 0.025, 0.16, 6), orange, s * 0.1, 0.05, 0.05); } put(baby, new THREE.ConeGeometry(0.075, 0.17, 10), orange, 0, 0.63, 0.31).rotation.x = Math.PI / 2;
  const miniHat = pal.makeHat(); eggG.add(miniHat);

  const dust = K.motes(150, '#ffe0a8'), trails = K.trails(16, '#ff9a8a'), crack = K.groundBolt('#ff6a5a', 4, 9);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 64), K.add('#fff0d0', 1.4)); ring.rotation.x = -Math.PI / 2; scene.add(ring);
  const face = new THREE.PointLight('#ffe8d0', 0, 9, 1.3), hl = new THREE.PointLight('#9fe8da', 0, 12, 1.4), ember = new THREE.PointLight('#ff4a2a', 0, 14, 1.3), gl = new THREE.PointLight('#ffedd0', 0, 22, 1.1); scene.add(face, hl, ember, gl);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.3, focus: 6, aperture: 0.001, desat: 0, capY: 0.79 };

  const tDr = wordT(/DRAGON/, 0, 2.5), t1 = S(1).t0, t2 = S(2).t0, boom = S(3).t0 + 0.02, t4 = S(4).t0, t5 = S(5).t0, t6 = S(6).t0, tLift = wordT(/LIFT/, 6, t6 + 2), t7 = S(7).t0, t8 = S(8).t0, poof = S(9).t0 + 0.2, t9 = S(9).t0, tSit = t9 + 4.2, tEgg = t9 + 5.9, tEnd = (timings?.duration ?? t9 + 8.6) + 0.5;
  const kicks = [[1.2, 0.12, 0.5], [boom, 0.55, 1.2], [boom + 2.3, 0.16, 0.6], [t7 + 5.3, 0.08, 0.4], [poof, 0.3, 0.8], [tSit, 0.45, 0.9]];
  const cam = (t, p, l, fov, k = 1) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x * k, Math.max(0.2, p[1] + s.y * k), p[2]); camera.up.set(s.r * k, 1, 0); camera.lookAt(l[0] + s.x * 0.5 * k, l[1] + s.y * 0.5 * k, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), E = (t, a, b) => ease.inOut(seg(t, a, b));
  const still = (a, x, z, t, ry = 0, y = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, y, z); a.root.rotation.set(0, ry, 0); a.applyIdleBreathing(t, x * 7); if (a.contactShadow) a.contactShadow.visible = y < 0.05 && y > -0.05; };
  const arms = (a, lx, lz, rx, rz) => { a.joints.leftArm.rotation.set(lx, 0, lz); a.joints.rightArm.rotation.set(rx, 0, rz); };
  const hop = (t, t0, h, d) => { const u = (t - t0) / d; return u > 0 && u < 1 ? 4 * h * u * (1 - u) : 0; };
  const flail = (a, t) => { arms(a, -2.6 + Math.sin(t * 20) * 0.35, 0.6, -2.6 - Math.sin(t * 20) * 0.35, -0.6); a.joints.leftLeg.rotation.x = Math.sin(t * 18) * 0.45; a.joints.rightLeg.rotation.x = -Math.sin(t * 18) * 0.45; };
  const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), tmp = V(0, 0, 0);

  function skeleton(t) {
    for (const p of pieces) {
      const o = p.obj; let u = 0;
      if (t < boom) { o.position.copy(p.d.p); o.quaternion.copy(p.d.q); }
      else if (t < t7 + 0.3) { // blown apart, slow motion, then the pile
        const d = t - boom, out = ease.out(clamp01(d / 1.1)), fall = Math.pow(clamp01((d - 1.7) / 0.6), 2);
        o.position.lerpVectors(p.d.p, p.air, out); o.position.y += Math.sin(d * 2 + p.w) * 0.1 * out; Q.setFromAxisAngle(p.spin, p.w * (out * 0.7 + Math.min(d, 1.7) * 0.25)); o.quaternion.copy(Q).multiply(p.d.q);
        if (fall > 0) { o.position.lerp(p.heap, fall); o.quaternion.slerp(p.hq, fall); const b = d - 2.3; if (b > 0 && b < 0.45) o.position.y += Math.abs(Math.sin(b / 0.45 * Math.PI * 2)) * 0.28 * (1 - b / 0.45); }
        if (t > t6 && t > tLift) o.position.y += Math.abs(Math.sin(t * 23 + p.w)) * 0.07 * E(t, tLift, tLift + 0.4);
      } else { // Hussly lifts, the farmer points
        const a = t7 + 0.9 + p.order * 4.1; u = ease.inOut(seg(t, a, a + 0.8)); const lift = ease.out(seg(t, t7 + 0.3 + p.order * 0.4, t7 + 1.2 + p.order * 0.5));
        tmp.copy(p.heap); tmp.y += lift * (1.4 + (p.w % 3) * 0.9) + Math.sin(t * 2.2 + p.w) * 0.18 * lift; if (p.order >= 0.9) { tmp.copy(p.c.p).y += 6; o.position.lerpVectors(p.heap, tmp, lift); o.position.lerp(p.c.p, u); } else { o.position.lerpVectors(tmp, p.c.p, u); o.position.y += Math.sin(Math.PI * u) * 0.9; }
        Q.setFromAxisAngle(p.spin, Math.sin(t * 1.4 + p.w) * 0.5 * lift); Q2.copy(Q).multiply(p.hq); o.quaternion.copy(Q2).slerp(p.c.q, u);
      }
      const k = t < boom || t < t7 ? 0 : u; o.scale.set(lerp(p.d.s[0], p.c.s[0], k), lerp(p.d.s[1], p.c.s[1], k), lerp(p.d.s[2], p.c.s[2], k)); o.userData.len?.(k);
    }
  }

  const byObj = (o) => pieces.find((p) => p.obj === o);
  function oneHead(t) { if (t < t7 + 0.3) return; const sk = byObj(skull), inv = sk.c.q.clone().invert(); for (const o of jaws) { const p = byObj(o); o.position.copy(p.c.p).sub(sk.c.p).applyQuaternion(inv).applyQuaternion(skull.quaternion).add(skull.position); o.quaternion.copy(skull.quaternion).multiply(inv).multiply(p.c.q); o.scale.set(...p.c.s); } }
  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, desat: 0, aperture: 0.0008, capY: 0.79 });
    L.key.intensity = 2.0; L.rim.intensity = 2.4; face.intensity = hl.intensity = ember.intensity = gl.intensity = 0; red(0);
    hero.root.visible = pal.root.visible = cur.root.visible = true; folk.forEach((f) => { f.root.visible = false; }); ring.visible = false; stick.visible = t < t1;
    skel.visible = t < poof; chick.visible = t >= poof; nose.visible = false; eggG.visible = false; pal.hat.visible = true; pal.hat.position.y = 0.5; pal.joints.head.scale.set(1, 1, 1);
    let power = 0, hx = 1.0, hz = 2.0, liftP = 0;
    posts.forEach((g, i) => { const d = clamp01((t - boom - 0.05 - i * 0.03) / 0.35); g.rotation.z = (i - 2 || 0.6) * -0.8 * d; g.rotation.x = -1.45 * d; }); ropes.forEach((r) => { r.visible = t < boom; });
    skeleton(t); oneHead(t);
    const gallery = (fn, skip) => folk.forEach((f, i) => { if (f === skip) return; f.root.scale.setScalar(1); const s = i % 2 ? 1 : -1, r = i >> 1, x = s * (3.0 + r * 0.55), z = -0.4 + r * 1.0 - (r > 1 ? 2.6 : 0); still(f, x, z, t, -s * 0.9); fn?.(f, i, s, x, z); });

    if (t < t1) { // ---- 0: nobody touches it (a kid tries)
      const d = t - 1.2, whack = d < 0 ? 0 : 1, wind = E(t, 0.55, 1.05), hit = ease.in ? 0 : Math.pow(clamp01((t - 1.02) / 0.18), 2);
      still(cur, -1.45, 0.85, t, 0.5); arms(cur, lerp(lerp(-0.5, -2.7, wind), -0.75, hit), 0.15, -0.2, -0.25); stick.rotation.x = lerp(lerp(-0.8, -0.2, wind), -0.55, hit); cur.setFace(t < 0.5 ? 'deadpan' : 'angry'); cur.joints.torso.rotation.x = 0.18 * hit;
      still(kid, -0.1, 1.15, t, -1.05); kid.root.scale.setScalar(0.72); const reach = E(t, 0, 1.0) * (1 - whack); arms(kid, 0, 0.1, -0.3 - 1.4 * reach, -0.1); kid.root.position.x -= reach * 0.2; if (whack) { kid.root.position.y = hop(t, 1.2, 0.45, 0.4); kid.root.position.z = 1.15 + 0.5 * ease.out(seg(t, 1.2, 1.6)); kid.root.rotation.y = lerp(-1.05, -0.35, ease.out(seg(t, 1.35, 1.7))); arms(kid, -0.8, -0.5, -0.8, 0.5); kid.setFace('shock'); } else kid.setFace('happy');
      still(pal, 0.72, 1.0, t, -0.4); still(hero, 1.45, 0.75, t, -0.45); pal.setFace('happy'); gallery(null, kid);
      const u = E(t, tDr - 0.75, tDr + 0.15), v = seg(t, 0, t1);
      cam(t, mix(mix([0.2, 1.9, 9.6], [0.1, 1.8, 9.0], v), [-1.7, 1.4, 15.6], u), mix([-0.05, 2.0, 0], [-1.95, 4.4, -3], u), lerp(50, 52, u)); face.position.set(0, 2.6, 4); face.intensity = 8; gl.position.set(-3, 8.5, 2.5); gl.intensity = 30;
    } else if (t < t2) { // ---- 1: my friend has to sneeze (a feather falls from the Dragon)
      const u = seg(t, t1, t2), land = E(t, t1, t1 + 1.3);
      still(pal, -0.15, 2.0, t, 0.05); const tw = t > t1 + 1.3 ? Math.sin(t * 30) * 0.03 : 0; arms(pal, -0.15, 0.35, -0.15, -0.35); pal.joints.head.rotation.set(-0.12 * E(t, t1 + 1.2, t2) + tw, 0, tw); pal.setFace(t < t1 + 1.25 ? talkFace('neutral', -1) : 'pain'); red(0.25 * E(t, t1 + 1.3, t2));
      still(hero, 0.85, 1.5, t, -0.3); hero.joints.head.rotation.y = -0.55 * E(t, t1 + 1.5, t1 + 2.0);
      nose.visible = true; const fx = Math.sin(t * 6) * 0.25 * (1 - land); nose.position.set(-0.02 + fx, lerp(2.5, 1.37, land), 2.0 + lerp(0.6, 0.5, land)); nose.rotation.z = Math.sin(t * 5) * 0.6 * (1 - land) + 0.7;
      cam(t, mix([0.35, 1.45, 5.6], [0.15, 1.35, 4.7], ease.inOut(u)), [0.15, 1.3, 2.0], 38); face.position.set(0.1, 2.0, 4.2); face.intensity = 6; post.aperture = 0.0025; hx = 0.6; hz = 2;
    } else if (t < boom) { // ---- 2: holding it in...
      const d = t - t2;
      if (d < 1.6) { const k = E(t, t2, t2 + 1.6); still(pal, -0.15, 2.0, t, 0.05); red(0.3 + 0.55 * k); pal.joints.head.scale.set(1 + k * 0.1, 1 + k * 0.03, 1 + k * 0.1); pal.joints.head.rotation.set(-0.1 - 0.12 * Math.abs(Math.sin(d * 4)), 0, Math.sin(t * 40) * 0.025); pal.root.position.x += Math.sin(t * 55) * 0.012 * k; arms(pal, -0.3, 0.5, -0.3, -0.5); pal.setFace('pain'); still(hero, 1.05, 1.0, t, -0.45);
        nose.visible = true; nose.position.set(0.01, 1.39 + Math.sin(t * 25) * 0.015, 2.52); nose.rotation.z = 0.7 + Math.sin(t * 22) * 0.2;
        cam(t, mix([0.02, 1.38, 4.3], [-0.13, 1.36, 3.6], ease.inOut(d / 1.6)), [-0.15, 1.33, 2.0], 36); face.position.set(0.5, 2.0, 3.9); face.intensity = 4.5; post.aperture = 0.003; }
      else if (d < 2.9) { const k = ease.out(seg(d, 1.6, 2.2)); still(cur, -0.95, 1.2, t, 0.75); cur.joints.torso.rotation.x = 0.34 * k; cur.joints.head.rotation.x = -0.1; arms(cur, -0.3, 0.3, -2.2 * k, -0.3); stick.visible = false; cur.setFace('angry'); still(pal, 0.45, 1.8, t, -0.45); red(0.9); pal.joints.head.scale.set(1.1, 1.03, 1.1); pal.joints.torso.rotation.x = -0.2 * k; arms(pal, -0.2, 0.6, -0.2, -0.6); pal.root.position.x += Math.sin(t * 55) * 0.012; pal.setFace('panic'); still(hero, 1.5, 0.9, t, -0.6); gallery((f) => { arms(f, 0, 0.1, -2.2, 0.85); f.setFace('worried'); });
        cam(t, mix([0.25, 1.75, 8.4], [0.15, 1.7, 7.8], seg(d, 1.6, 2.9)), [-0.15, 1.75, 1.4], 41); face.position.set(0.2, 2.4, 4.6); face.intensity = 8; gl.position.set(-3, 7, 2); gl.intensity = 18; }
      else { const k = E(t, t2 + 2.9, boom - 0.1); still(pal, -0.1, 2.0, t, 0); red(0.9); pal.joints.torso.rotation.x = -0.24 * k; pal.joints.head.rotation.x = -0.2 * k; pal.joints.head.scale.set(1.12, 1.05, 1.12); arms(pal, -0.3, 0.5 + k * 1.0, -0.3, -0.5 - k * 1.0); pal.setFace('scream'); still(hero, 1.3, 1.3, t, -0.4); still(cur, -1.7, 0.9, t, 0.7); cur.joints.torso.rotation.x = -0.25 * k; arms(cur, -1.6, 0.6, -1.6, -0.6); cur.setFace('terror'); gallery((f) => { f.joints.torso.rotation.x = -0.25 * k; f.setFace('terror'); arms(f, -1.8, 0.5, -1.8, -0.5); });
        cam(t, mix([0.3, 0.75, 8.8], [0.2, 0.7, 9.6], k), [-0.15, 3.0, -1], 52); face.position.set(0, 2.4, 5); face.intensity = 9; gl.position.set(-3, 9, 2); gl.intensity = 30; }
    } else if (t < t4) { // ---- 3: ...CHOOO
      const d = t - boom, out = ease.out(clamp01(d / 0.8));
      if (d < 2.15) { still(pal, -0.1, 2.0, t, 0); red(0.3); pal.joints.torso.rotation.x = 0.55 * Math.max(0, 1 - d * 0.5); pal.joints.head.rotation.x = 0.35 * Math.max(0, 1 - d * 0.6); arms(pal, 0.5, 0.5, 0.5, -0.5); pal.setFace(d < 0.5 ? 'scream' : 'shock'); pal.hat.position.y = 0.5 + hop(t, boom, 1.7, 1.4);
        still(hero, 1.35, 1.3, t, -0.2); still(cur, -1.7 - out * 0.5, 0.9, t, 0.8, hop(t, boom, 0.8, 0.9)); if (d < 1.0) flail(cur, t); else arms(cur, -2.4, -0.4, -2.4, 0.4); cur.setFace('scream'); gallery((f, i, s, x) => { f.root.position.x = x + s * out * 0.35; f.root.position.y = hop(t, boom + 0.03 * i, 0.7, 0.75); if (d < 0.9) flail(f, t + i); else arms(f, -2.3, -0.4, -2.3, 0.4); f.setFace('terror'); });
        const e = ease.out(clamp01(d / 2.1)); cam(t, mix([0.2, 0.8, 8.4], [0.0, 1.0, 11.8], e), mix([-0.1, 2.6, -1], [0, 3.2, -2], e), 54); post.impact = d < 0.09 ? 1 : 0; post.flash = Math.max(0, 0.45 - d * 2.5); post.ca = Math.max(0, 1 - d * 1.4); post.blur = Math.max(0, 0.6 - d * 2); gl.position.set(-2, 9, 3); gl.intensity = 36; face.position.set(0, 2.5, 5); face.intensity = 10;
        if (d < 0.7) { ring.visible = true; ring.position.set(-0.1, 0.08, 1.6); ring.scale.setScalar(0.3 + d * 11); ring.material.opacity = 1 - d / 0.7; } }
      else { still(hero, 0.3, 1.8, t, 0); hero.joints.head.rotation.x = -0.04; still(pal, -1.35, 0.9, t, 0.35); pal.setFace('shock'); pal.hat.position.y = 0.5; cur.root.visible = false;
        cam(t, mix([0.35, 1.3, 5.6], [0.25, 1.32, 4.9], E(t, boom + 2.15, t4)), [0.1, 1.3, 1.6], 40); face.position.set(0.7, 2.0, 4); face.intensity = 5.5; post.aperture = 0.002; power = 0.15; }
    } else if (t < t5) { // ---- 4: FIFTY years
      const d = t - t4, g = wordT(/guarded/, 4, t4 + 2), m = Math.max(0, mouth(t, 4));
      still(cur, -0.5, 1.0, t, 0.12); cur.setFace(talkFace('angry', mouth(t, 4))); cur.joints.head.rotation.set(-0.06 * m, Math.sin(d * 4) * 0.07, 0); const up = ease.back(clamp01(d / 0.35), 1.4);
      if (t < g - 0.15) { arms(cur, -1.3 * up, 0.9, -1.3 * up, -0.9); stick.visible = false; still(pal, -2.6, -0.3, t, 0.6); still(hero, 1.9, 0.0, t, -0.4);
        cam(t, mix([0.0, 1.5, 5.4], [-0.3, 1.6, 4.6], ease.out(seg(t, t4, g))), [-0.5, 1.85, 1.0], 40); }
      else { cur.joints.torso.rotation.x = 0.2; arms(cur, -0.3, 0.5, -1.5 - Math.sin(d * 9) * 0.25, -0.2); still(pal, 0.95, 1.9, t, -0.9); arms(pal, -0.9, -0.45, -0.9, 0.45); pal.joints.torso.rotation.x = -0.12; pal.setFace('terror'); still(hero, 1.75, 0.8, t, -0.65);
        cam(t, mix([0.7, 2.3, 7.6], [0.5, 2.1, 7.0], seg(t, g, t5)), [0.1, 1.4, 0.6], 42); }
      face.position.set(0.1, 2.6, 3.8); face.intensity = 7; gl.position.set(-3, 7, 0); gl.intensity = 20; ember.position.set(-2.4, 1.5, 0.5); ember.intensity = 12; post.capY = 0.82;
    } else if (t < t6) { // ---- 5: I didn't touch it
      const u = seg(t, t5, t6); still(pal, -0.15, 1.7, t, 0.1); pal.joints.leftArm.rotation.set(-0.75, 0, -0.5 + Math.sin(t * 6) * 0.04); pal.joints.rightArm.rotation.set(-0.75, 0, 0.5 - Math.sin(t * 6) * 0.04); pal.joints.head.rotation.set(0.1, -0.06, 0.09); pal.setFace(talkFace('worried', mouth(t, 5))); still(hero, 0.9, 1.0, t, -0.35); hero.joints.head.rotation.y = -0.2; cur.root.visible = false;
      cam(t, mix([0.3, 1.5, 5.0], [0.2, 1.45, 4.4], u), [0.15, 1.25, 1.6], 38); face.position.set(0.3, 2.1, 3.7); face.intensity = 6; post.aperture = 0.0025; post.capY = 0.82;
    } else if (t < t7) { // ---- 6: you point, I'll lift
      const u = seg(t, t6, t7), raise = ease.back(clamp01((t - tLift + 0.2) / 0.45), 1.3); still(hero, 0.5, 1.7, t, -0.45 * (1 - E(t, tLift - 0.5, tLift)) ); hero.joints.head.rotation.y = -0.4 * (1 - raise); hero.joints.rightArm.rotation.set(-2.5 * raise, 0, -0.25 * raise); still(pal, -0.55, 1.6, t, 0.45); pal.joints.head.rotation.y = 0.25; pal.setFace(t < tLift ? 'worried' : 'happy'); cur.root.visible = false;
      cam(t, mix([0.15, 1.5, 5.8], [0.0, 1.2, 5.2], ease.inOut(u)), [0.0, 1.45, 1.6], 40); face.position.set(0.2, 2.1, 4); face.intensity = 6; post.aperture = 0.0018; power = 0.2 + 0.8 * clamp01(raise); ember.position.set(0.8, 1.4, 2.6); ember.intensity = 14 * clamp01(raise); hx = 0.5; hz = 1.7; post.capY = 0.82;
    } else if (t < t8) { // ---- 7: the rebuild
      const d = t - t7; power = 1; hx = 2.0; hz = 1.4;
      still(hero, 2.0, 1.4, t, Math.PI * 1.08); hero.joints.rightArm.rotation.set(-2.75 + Math.sin(t * 2) * 0.08, 0, -0.15); still(pal, -0.5, 1.6, t, Math.PI * 0.92); const pt = Math.floor(d * 1.3) % 2; pal.joints.rightArm.rotation.set(-2.2 - pt * 0.5, 0, pt ? 0.35 : -0.55); pal.joints.head.rotation.x = -0.25; cur.root.visible = false; gallery((f) => { f.joints.head.rotation.x = -0.35; f.setFace('shock'); });
      if (d < 1.7) { still(hero, 0.35, 1.8, t, 0); hero.joints.rightArm.rotation.set(-2.75, 0, -0.2); pal.root.visible = false; folk.forEach((f) => { f.root.visible = false; }); hx = 0.35; hz = 1.8;
        cam(t, mix([0.7, 0.55, 5.4], [0.5, 0.6, 4.9], seg(d, 0, 1.7)), [0.15, 2.1, 1.0], 50); face.position.set(0.8, 1.8, 4); face.intensity = 6; ember.position.set(0.3, 1.0, 3); ember.intensity = 14; liftP = E(t, t7, t7 + 1); }
      else if (d < 3.1) { still(pal, -0.35, 2.2, t, 0.25); const p2 = E(t, t7 + 1.7, t7 + 2.0); pal.joints.rightArm.rotation.set(-2.35, 0, -0.75 * p2); arms(pal, -0.2, 0.3, -2.35, -0.75 * p2); pal.joints.head.rotation.set(-0.06, -0.25, 0); pal.setFace('happy'); still(hero, 1.05, 1.2, t, -0.3); hero.joints.rightArm.rotation.set(-2.75, 0, -0.1); folk.forEach((f) => { f.root.visible = false; }); hx = 1.05; hz = 1.2;
        cam(t, mix([0.3, 1.25, 6.0], [0.15, 1.2, 5.6], seg(d, 1.7, 3.1)), [0.15, 1.75, 1.7], 44); face.position.set(-0.3, 2.1, 4.4); face.intensity = 7; gl.position.set(-3, 7, 0); gl.intensity = 24; }
      else if (d < 4.6) { const v = seg(d, 3.1, 4.6); cam(t, mix([0.6, 1.6, 12.4], [-0.6, 2.0, 11.8], v), [-0.6, 3.7, -3], 52); face.position.set(0, 2.6, 4.5); face.intensity = 8; gl.position.set(-4, 8, 3); gl.intensity = 40; }
      else { const h = toW([2.3, 7.1, 0]), v = seg(d, 4.6, 6.3); cam(t, [h.x + lerp(1.4, 0.7, v), h.y - 1.0, h.z + lerp(7.2, 6.4, v)], [h.x, h.y - 0.25, h.z], 40, 0.4); gl.position.set(h.x + 2, h.y + 1, h.z + 5); gl.intensity = 26; post.aperture = 0.0012; }
    } else if (t < t9) { // ---- 8: "Sir... that's a chicken."
      const u = seg(t, t8, t9), say = wordT(/CHICKEN/, 8, t8 + 2);
      still(pal, 0.15, 3.6, t, 0.1); arms(pal, -0.1, 0.12, -2.0 * E(t, say - 0.35, say), -0.5 * E(t, say - 0.35, say)); pal.joints.head.rotation.set(-0.05, -0.15, 0.07); pal.setFace(talkFace('neutral', mouth(t, 8)));
      still(hero, 2.15, 0.6, t, -0.55); still(cur, -2.1, 0.9, t, 0.55); cur.setFace('shock'); stick.visible = false; arms(cur, -0.4, 0.45, -0.4, -0.45); cur.joints.head.rotation.y = 0.2;
      cam(t, mix([0.3, 1.25, 12.6], [0.1, 1.3, 11.6], ease.inOut(u)), [-0.55, 3.3, -1], 48); face.position.set(0.3, 2.0, 4.4); face.intensity = 8; gl.position.set(-4, 8.5, 3); gl.intensity = 40; post.capY = 0.82;
    } else { // ---- 9: a real chicken
      const d = t - t9, q = t - poof;
      const walk = E(t, t9 + 3.0, tSit), sit = Math.pow(clamp01((t - (tSit - 0.28)) / 0.28), 2);
      const CX = lerp(0.1, -0.15, walk), CZ = lerp(-3, -1.0, walk), bawk = t > t9 + 1.65 && t < t9 + 3.0 ? Math.max(0, Math.sin((t - t9 - 1.65) * 14)) * (t < t9 + 2.3 ? 1 : 0.5) + (t > t9 + 2.3 && t < t9 + 2.85 ? 0.6 : 0) : 0;
      const ry = lerp(-2.55, -1.75, E(t, t9 + 2.7, tSit - 0.3));
      const squash = 1 - 0.18 * Math.max(0, Math.sin(clamp01((t - tSit) / 0.4) * Math.PI));
      chick.position.set(CX, 0.5 * (1 - walk) + (walk > 0 && walk < 1 ? Math.abs(Math.sin(t * 9)) * 0.18 : 0) - sit * 0.85, CZ); chick.rotation.set(0, ry, walk > 0 && walk < 1 ? Math.sin(t * 9) * 0.04 : 0);
      const pop = ease.back(clamp01(q / 0.35), 2.2); chick.scale.set(pop, pop * squash, pop);
      body.position.y = Math.sin(t * 3) * 0.04; legs.forEach((g, i) => { g.visible = sit < 0.5; g.rotation.z = walk > 0 && walk < 1 ? Math.sin(t * 9 + i * Math.PI) * 0.5 : 0; });
      wings.forEach((g, i) => { g.rotation.x = (i ? -1 : 1) * (t < t9 + 3.0 ? Math.abs(Math.sin(t * 11)) * 0.55 * clamp01(1 - q / 3) + bawk * 0.3 : sit * 0.18); });
      head.rotation.x = 0; head.position.set(1.45, 3.4, 0); head.scale.setScalar(1); head.rotation.z = bawk * 0.18 + (walk > 0 && walk < 1 ? Math.sin(t * 18) * 0.08 : 0) + 0.55 * E(t, t9 + 4.7, t9 + 5.3); head.rotation.y = d > 7.2 ? 0.25 * E(t, t9 + 7.2, t9 + 7.6) : 0; beakL.rotation.z = -bawk * 0.6; beakU.rotation.z = -Math.PI / 2 + bawk * 0.15;
      const blink = (t % 2.3) < 0.12 ? 0.12 : 1; eyes.forEach((g) => { g.scale.y = blink; });
      if (t >= tEgg) { const lean = lerp(0.55, 1, E(t, tEgg, tEgg + 0.7)); head.rotation.y = 0.05 * lean; head.rotation.z = -0.7 * lean + Math.sin(t * 2.6) * 0.05; head.position.set(1.45, 3.4 - 0.62 * lean, 0.55 * lean), head.scale.setScalar(1 - 0.22 * lean); }
      // the curator: stares, then nobody may touch it, so he stays under it
      if (t < tSit - 0.25) { still(cur, lerp(-1.95, -0.3, E(t, t9 + 1.6, t9 + 3.0)), lerp(0.7, 1.25, E(t, t9 + 1.6, t9 + 3.0)), t, lerp(0.55, 0.1, E(t, t9 + 2.0, t9 + 3))); cur.setFace(t < tSit - 0.7 ? 'shock' : 'scream'); arms(cur, -0.6, 0.6, -0.6, -0.6); if (t > tSit - 0.7) { cur.joints.head.rotation.x = -0.35; flail(cur, t); } stick.visible = false; }
      else { const k = ease.out(seg(t, tSit - 0.25, tSit)); still(cur, -0.12, 1.35, t, 0.05, -0.95 * k); cur.setFace(d < 5.4 ? 'pain' : d < 6.6 ? 'worried' : t > tEgg + 0.9 ? 'deadpan' : 'worried'); arms(cur, -1.4, 1.0, -1.4, -1.0); cur.joints.head.rotation.set(0, Math.sin(clamp01((t - tSit - 0.3) / 1.6) * Math.PI * 3) * 0.18, 0.06); stick.visible = false; if (cur.contactShadow) cur.contactShadow.visible = false; }
      still(pal, -1.55, 1.7, t, 0.55); still(hero, 1.45, 1.5, t, -0.45);
      pal.setFace(d < 1.2 ? 'shock' : d < 3 ? 'joy' : d < tSit - t9 + 0.3 ? 'shock' : 'happy'); if (d > 1.2 && d < 3) { arms(pal, -2.6, 0.45 + Math.sin(t * 12) * 0.1, -2.6, -0.45 - Math.sin(t * 12) * 0.1); pal.root.position.y = Math.abs(Math.sin(t * 9)) * 0.12; }
      if (d < 1.5) { still(pal, -0.1, 2.3, t, 0.2); pal.joints.torso.rotation.x = -0.2 * clamp01(q * 3); arms(pal, -1.9, 0.6, -1.9, -0.6); pal.setFace('shock'); still(hero, 2.15, 0.6, t, -0.55); gallery((f, i) => { f.root.position.y = hop(t, poof + i * 0.03, 0.5, 0.5); arms(f, -2.3, 0.5, -2.3, -0.5); f.setFace('shock'); });
        cam(t, mix([0.4, 1.2, 10.4], [0.2, 1.1, 11.4], ease.out(d / 1.5)), [-0.15, 3.1, -1.5], 50); gl.position.set(-4, 8.5, 3); gl.intensity = 34; face.position.set(0, 2.4, 4.6); face.intensity = 9; post.flash = Math.max(0, 0.6 - Math.abs(q) * 3) * (q > 0 ? 1 : 0); post.ca = Math.max(0, 0.8 - q * 1.5); }
      else if (d < 3.0) { pal.root.visible = hero.root.visible = false; cur.root.visible = false; chick.updateMatrixWorld(true); const h = head.localToWorld(V(0.7, 1.55, 0)), v = seg(d, 1.5, 3.0); cam(t, [h.x + lerp(2.2, 1.7, v), h.y - 0.6, h.z + lerp(8.0, 7.0, v)], [h.x, h.y - 0.25, h.z], 36, 0.3); gl.position.set(h.x + 2, h.y + 1, h.z + 5); gl.intensity = 16; }
      else if (d < 4.75) { cam(t, mix([0.3, 1.5, 11.0], [0.1, 1.4, 10.2], seg(d, 3.0, 4.75)), [-0.2, 2.7, -0.5], 50); gl.position.set(-4, 8, 4); gl.intensity = 30; face.position.set(0, 2.2, 5); face.intensity = 9; }
      else if (d < 5.85) { pal.root.visible = hero.root.visible = false; cam(t, mix([0.15, 1.9, 6.6], [0.0, 1.75, 5.8], seg(d, 4.75, 5.85)), [-0.2, 1.05, 0.9], 42); face.position.set(0.5, 1.9, 4.4); face.intensity = 5; gl.position.set(-3, 7, 4); gl.intensity = 18; post.aperture = 0.0014; }
      else { // egg, chick, hat
        const e = t - tEgg, roll = ease.out(clamp01(e / 0.6)); eggG.visible = true; eggG.position.set(lerp(1.0, 0.35, roll), hop(t, tEgg, 0.8, 0.4) + hop(t, tEgg + 0.4, 0.25, 0.22), lerp(0.4, 2.85, roll)); eggG.rotation.z = e < 0.62 ? (1 - roll) * -6.283 : Math.sin(t * 34) * 0.14 * (e < 0.95 ? 1 : 0);
        const hatch = clamp01((e - 0.95) / 0.3); eggTop.position.set(hatch * 0.55, 0.42 + Math.sin(hatch * Math.PI) * 0.6 - hatch * 0.34, hatch * 0.15); eggTop.rotation.z = -hatch * 2.6; baby.visible = e > 0.9; baby.scale.setScalar(Math.max(0.01, ease.back(clamp01((e - 0.95) / 0.3), 2))); baby.position.y = 0.14 + hop(t, tEgg + 1.25, 0.2, 0.25) + hop(t, tEgg + 2.15, 0.1, 0.22); baby.rotation.y = Math.sin(t * 3) * 0.2 * (e > 1.9 ? 1 : 0.3);
        const drop = Math.pow(clamp01((e - 1.3) / 0.3), 2); miniHat.visible = e > 1.3; miniHat.scale.setScalar(0.27); miniHat.position.set(0, lerp(1.45, baby.position.y + 0.84, drop), 0.02); miniHat.rotation.set(-0.2, 0.3, Math.sin(t * 8) * 0.05 * drop); if (e > 1.3) pal.hat.visible = false;
        pal.root.position.set(-1.0, 0, 2.0); pal.root.rotation.y = 0.75; pal.joints.head.rotation.x = 0.3; if (e > 1.1 && e < 1.75) arms(pal, -0.1, 0.1, -1.5, 0.55); pal.setFace(e < 0.9 ? 'shock' : 'joy'); hero.root.position.set(1.4, 0, 1.6); hero.joints.head.rotation.set(0.12, -0.15, 0);
        cam(t, mix([0.1, 2.6, 9.6], [0.1, 2.4, 8.8], ease.inOut(seg(d, 5.85, 8.4))), [-0.05, 2.1, 1.4], 46); face.position.set(0.3, 1.8, 4.8); face.intensity = 7; gl.position.set(-3, 7, 4); gl.intensity = 22; }
    }
    // poof cloud and feathers
    const q = t - poof;
    puffs.forEach((m, i) => { m.visible = q > -0.05 && q < 0.9; if (!m.visible) return; const a = i * 2.4, r = 0.6 + (i % 5) * 0.45, out = ease.out(clamp01((q + 0.05) / 0.7)); m.position.set(Math.cos(a) * r * (0.4 + out * 1.7), 3.6 + Math.sin(a * 1.7) * r * (0.5 + out), -2.4 + Math.sin(a) * r * 0.7); m.scale.setScalar(0.5 + out * 0.9); m.material.opacity = clamp01(1 - q / 0.85) * 0.85; });
    flakes.forEach((f) => { const a = q - f.k * 0.15; f.m.visible = a > 0 && a < 7; if (!f.m.visible) return; const e = 1 - Math.exp(-a * 2.2); f.m.position.set(f.v.x * e * 0.55 + Math.sin(a * 3 + f.k * 9) * 0.25, Math.max(0.05, 3.3 + f.v.y * e * 0.6 - a * a * 0.12 - a * 0.35), -2.5 + f.v.z * e * 0.6); f.m.rotation.set(a * 2 * f.k, f.k * 6, Math.sin(a * 4 + f.k * 7) * 0.8); });
    if (!hl.intensity) { hl.position.set(hx - 1.4, 2.8, hz - 2.2); hl.intensity = 5 + 6 * power; }
    gl.intensity *= 0.6; floor.lift(t, hx, hz, liftP * 0.5, 1.6); trails.update(t, hx, hz, power > 0.3 ? power : 0, post.focus + 0.7); dust.update(t, 0, -1, 0.3);
    crack.update(t, t7, 0.35, 1.8, 0.8); if (t > boom && t < boom + 1.5) crack.update(t, boom, -0.1, 2.0, 1);
    L.key.position.set(7, 15, 12); L.key.target.position.set(0, 1, -1); L.rim.position.set(-6, 9, -7); L.rim.target.position.set(0, 2, -2);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.18, 0.4, 1.15], exposure: 1.02 };
}
