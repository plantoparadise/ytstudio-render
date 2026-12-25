// "Popcorn 1s 1m 10m 1h": four little pots stand ready. Nothing, two sad pops, a perfect pot, then it never stops.
// Planted from frame 0: outside the window Hussly waits on the green grass with a carrot (no snow this Christmas).
// Last: the street is white with popcorn, only the farmer's head sticks out. Hussly gives him the carrot nose: a snowman.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, noise1 } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const rr = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- popcorn ----------
  const popGeo = (() => { const pos = [], nor = [], col = [];
    [[0, 0, 0, 0.72, '#fff6df'], [0.62, 0.18, 0.1, 0.52, '#fffaf0'], [-0.55, 0.25, 0.2, 0.55, '#fff3d2'], [0.05, 0.66, -0.1, 0.5, '#fffdf6'], [-0.1, -0.3, 0.55, 0.45, '#ffe7a8'], [0.2, -0.1, -0.62, 0.48, '#fff6df'], [0.3, -0.55, 0.05, 0.36, '#f2bc48']].forEach(([x, y, z, r, c]) => {
      const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position, n = g.attributes.normal, C = new THREE.Color(c);
      for (let i = 0; i < p.count; i++) { pos.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(C.r, C.g, C.b); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g; })();
  const popM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, emissive: '#ffdf9a', emissiveIntensity: 0.035 });
  const popcorn = (p, r, seed = 0) => { const m = put(p, popGeo, popM); m.scale.setScalar(r); m.rotation.set(rr(seed) * 6, rr(seed + 1) * 6, rr(seed + 2) * 6); return m; };
  const dummy = new THREE.Object3D();
  const cloud = (parent, n) => { const m = new THREE.InstancedMesh(popGeo, popM, n); m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m; };
  const inst = (m, i, x, y, z, s) => { dummy.position.set(x, y, z); dummy.rotation.set(rr(i) * 6, rr(i + 11) * 6, rr(i + 23) * 6); dummy.scale.setScalar(s); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); };

  // ---------- kitchen with a REAL window: outside, the green winter and Hussly waiting ----------
  const kit = group();
  const light = H.rig(kit, { low: '#d8cbb0' });
  const WX0 = 0.14, WX1 = 1.4, WY0 = 1.0, WY1 = 2.5, BZ = -2.3;
  { const tiles = tex(256, 256, (g, w) => { g.fillStyle = '#e9e0cf'; g.fillRect(0, 0, w, w); g.fillStyle = '#d6c8ae'; g.fillRect(0, 0, w / 2, w / 2); g.fillRect(w / 2, w / 2, w / 2, w / 2); }, [6, 8]);
    const f = put(kit, new THREE.PlaneGeometry(9, 8), std('#fff', { map: tiles, roughness: 0.45 }), 0, 0, BZ + 4); f.rotation.x = -Math.PI / 2; f.castShadow = false;
    const wm = std('#f4d9a8', { roughness: 0.95 });
    const wall = (x0, x1, y0, y1) => { const o = put(kit, box(x1 - x0, y1 - y0, 0.1, 0.005), wm, (x0 + x1) / 2, (y0 + y1) / 2, BZ - 0.05); o.castShadow = false; };
    wall(-4.5, WX0, 0, 5.2); wall(WX1, 4.5, 0, 5.2); wall(WX0, WX1, 0, WY0); wall(WX0, WX1, WY1, 5.2);
    const wh = H.mats.white, cx = (WX0 + WX1) / 2, cy = (WY0 + WY1) / 2, ww = WX1 - WX0, wht = WY1 - WY0;
    put(kit, box(ww + 0.16, 0.09, 0.2), wh, cx, WY0, BZ); put(kit, box(ww + 0.16, 0.09, 0.12), wh, cx, WY1, BZ);
    for (const x of [WX0, WX1]) put(kit, box(0.09, wht + 0.09, 0.12), wh, x, cy, BZ);
    // red curtains pushed to the sides and a small wreath
    const cur = std('#d9473a', { roughness: 0.9 }); for (const [x, s] of [[WX0 - 0.1, -1], [WX1 + 0.1, 1]]) for (let i = 0; i < 3; i++) put(kit, new THREE.CylinderGeometry(0.05, 0.065, wht + 0.12, 10), cur, x + s * i * 0.085, cy, BZ + 0.09 + (i % 2) * 0.03);
    put(kit, new THREE.CylinderGeometry(0.022, 0.022, ww + 0.8, 10), H.mats.darkWood, cx, WY1 + 0.12, BZ + 0.1).rotation.z = Math.PI / 2;
    const wreath = group(kit); wreath.position.set(-0.95, 2.22, BZ + 0.08); put(wreath, new THREE.TorusGeometry(0.2, 0.07, 10, 32), std('#2f7d3c', { roughness: 1 })); for (let i = 0; i < 7; i++) put(wreath, new THREE.SphereGeometry(0.032, 10, 8), std('#e0342c', { roughness: 0.3 }), Math.cos(i * 0.9) * 0.2, Math.sin(i * 0.9) * 0.2, 0.07);
    // cabinets along the wall
    const cm = std('#3f7f86', { roughness: 0.6 }), knob = std('#e8c26a', { metalness: 0.7, roughness: 0.3 });
    for (let i = -4; i <= 3; i++) { put(kit, box(0.96, 0.8, 0.5), cm, i + 0.2, 0.42, -2.02); put(kit, box(0.8, 0.58, 0.03), std('#4a919a'), i + 0.2, 0.4, -1.76); put(kit, new THREE.SphereGeometry(0.03, 10, 8), knob, i + 0.48, 0.56, -1.73); }
    put(kit, box(8, 0.07, 0.58), std('#efe6d5', { roughness: 0.35 }), 0, 0.85, -2.0);
    for (let i = 0; i < 3; i++) put(kit, new THREE.CylinderGeometry(0.075, 0.075, 0.22 + i * 0.05, 18), std(['#e0623c', '#f2b53c', '#6aa17f'][i]), -1.25 + i * 0.2, 1.0 + i * 0.025, -2.02);
    // outside
    const sky = put(kit, new THREE.PlaneGeometry(14, 8), new THREE.MeshBasicMaterial({ map: tex(64, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#4f9fe8'); q.addColorStop(1, '#d9f0ff'); g.fillStyle = q; g.fillRect(0, 0, w, h); }) }), 1, 2.2, -6.5); sky.castShadow = false;
    const gr = put(kit, new THREE.PlaneGeometry(14, 4.2), std('#6fae45', { roughness: 1 }), 1, 0.02, -4.45); gr.rotation.x = -Math.PI / 2; gr.castShadow = false;
    const hill = put(kit, new THREE.SphereGeometry(2.6, 32, 20), std('#72b24a', { roughness: 1 }), 0.4, -1.12, -5.6); hill.castShadow = false;
    const pm = std('#2f6b3a', { roughness: 1 }); for (const [x, z, k] of [[0.35, -5.2, 0.8], [2.1, -4.6, 0.95]]) for (let i = 0; i < 3; i++) put(kit, new THREE.ConeGeometry((0.45 - i * 0.1) * k, 0.55 * k, 10), pm, x, (0.75 + i * 0.33) * k, z);
  }

  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const TOP = 0.5, TZ = 0.86, PX = -0.36, PZ = 0.22;
  const table = H.table({ x: 0, y: TOP, z: TZ, w: 1.75, d: 0.55 }, kit);

  // ---------- carrot ----------
  const carrot = () => { const g = group(), m = std('#ff7a14', { roughness: 0.6, emissive: '#8a3400', emissiveIntensity: 0.25 }); const c = put(g, new THREE.ConeGeometry(0.052, 0.3, 16), m, 0, 0, 0.15); c.rotation.x = Math.PI / 2;
    for (let i = 0; i < 4; i++) { const t = put(g, new THREE.TorusGeometry(0.046 - i * 0.009, 0.004, 6, 20), std('#d45e08'), 0, 0, 0.05 + i * 0.055); t.castShadow = false; }
    for (let i = -1; i <= 1; i++) { const l = put(g, new THREE.CapsuleGeometry(0.012, 0.07, 4, 8), std('#3f9a3f'), i * 0.025, 0, -0.035); l.rotation.set(-Math.PI / 2, 0, i * 0.5); } return g; };
  const car = carrot();

  // ---------- pots ----------
  const potM = std('#e0342c', { roughness: 0.3, metalness: 0.25 }), inM = std('#4a2320', { roughness: 0.5 }), kerM = std('#ffc21c', { roughness: 0.3, emissive: '#8a5a00', emissiveIntensity: 0.3 }), R = 0.135;
  const lidGlass = new THREE.MeshStandardMaterial({ color: '#dff4ff', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.2, depthWrite: false });
  const makeLid = () => { const l = group(); const d = put(l, new THREE.SphereGeometry(R * 1.04, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), lidGlass); d.scale.y = 0.55; d.castShadow = false; put(l, new THREE.TorusGeometry(R * 1.04, 0.01, 8, 40), H.mats.steel).rotation.x = Math.PI / 2; put(l, new THREE.SphereGeometry(0.028, 16, 12), H.mats.black, 0, R * 0.6, 0); const s = put(l, new THREE.CapsuleGeometry(0.006, 0.07, 4, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }), -0.07, 0.045, 0.085); s.rotation.z = -0.8; return l; };
  const pot = () => { const g = group();
    put(g, new THREE.CylinderGeometry(R, R * 0.86, 0.13, 36, 1, true), potM, 0, 0.065, 0).material.side = THREE.DoubleSide;
    put(g, new THREE.CylinderGeometry(R * 0.86, R * 0.86, 0.012, 36), inM, 0, 0.008, 0); put(g, new THREE.CylinderGeometry(R * 0.93, R * 0.93, 0.01, 36), inM, 0, 0.07, 0);
    put(g, new THREE.TorusGeometry(R, 0.012, 10, 44), H.mats.steel, 0, 0.13, 0).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) put(g, box(0.07, 0.028, 0.05, 0.012), H.mats.black, s * (R + 0.03), 0.105, 0);
    g.kern = Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, r = 0.019 * Math.sqrt(i), k = put(g, new THREE.SphereGeometry(0.017, 12, 8), kerM, Math.cos(a) * r, 0.09 + rr(i) * 0.012, Math.sin(a) * r); k.scale.set(1, 0.85, 0.75); k.rotation.y = i; return k; });
    g.pile = Array.from({ length: 70 }, (_, i) => { const layer = i < 26 ? 0 : i < 46 ? 1 : i < 60 ? 2 : 3, k = i - [0, 26, 46, 60][layer], a = k * 2.4 + layer, r = [0.022, 0.02, 0.018, 0.013][layer] * Math.sqrt(k) * 1.05; const m = popcorn(g, 0.034 + rr(i + 7) * 0.008, i); m.home = V(Math.cos(a) * r, 0.11 + layer * 0.043 + rr(i) * 0.012, Math.sin(a) * r); m.position.copy(m.home); m.visible = false; return m; });
    g.fill = (n) => g.pile.forEach((m, i) => { m.visible = i < n; m.position.copy(m.home); });
    return g; };
  const NAMES = ['1s', '1m', '10m', '1h'], X = [-0.54, -0.18, 0.18, 0.54];
  const rowPos = (i) => V(X[i], TOP, TZ - 0.09);
  X.forEach((x, i) => { const g = group(kit); g.position.set(x, TOP, TZ + 0.15); put(g, box(0.25, 0.135, 0.09, 0.025), std('#2a2624', { roughness: 0.6 }), 0, 0.068, 0);
    const lt = tex(160, 96, (c, w, h) => { c.fillStyle = '#2a2624'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6e2'; c.font = '900 66px Fredoka, Baloo, Arial Rounded MT Bold, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(NAMES[i], w / 2, h / 2 + 4); });
    const l = put(g, new THREE.PlaneGeometry(0.21, 0.12), new THREE.MeshStandardMaterial({ map: lt, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0.4 }), 0, 0.068, 0.047); l.castShadow = false; });
  const pots = [0, 1, 2, 3].map(() => pot());

  // ---------- stove for the close-ups ----------
  const OX = -3.1, OZ = -0.2, OY = 0.66;
  { const st = group(kit); st.position.set(OX, 0, OZ); put(st, box(0.85, OY - 0.05, 0.6, 0.05), std('#f4f1ea', { roughness: 0.35 }), 0, (OY - 0.05) / 2, 0); put(st, box(0.88, 0.05, 0.63, 0.02), H.mats.black, 0, OY - 0.025, 0);
    put(st, new THREE.TorusGeometry(0.15, 0.018, 10, 40), H.mats.steel, 0, OY + 0.005, 0).rotation.x = Math.PI / 2; for (let i = -1; i <= 1; i++) put(st, new THREE.CylinderGeometry(0.035, 0.035, 0.035, 18), H.mats.black, i * 0.2, OY - 0.14, 0.31).rotation.x = Math.PI / 2; }
  const flames = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283, f = put(kit, new THREE.ConeGeometry(0.022, 0.07, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? '#2f8cff' : '#ff9a20', transparent: true, opacity: 0.95 }), OX + Math.cos(a) * 0.155, OY + 0.04, OZ + Math.sin(a) * 0.155); f.castShadow = false; return f; });
  const glow = new THREE.PointLight('#ff9a40', 0, 1.6, 1.5); glow.position.set(OX, OY + 0.12, OZ + 0.2); kit.add(glow);
  const lid = makeLid();
  const jump = Array.from({ length: 90 }, (_, i) => popcorn(scene, 0.036, i + 90));

  // ---------- popcorn that stays on him ----------
  const onHead = (x, y, z, r, i, parent = pal.parts.head) => { const m = popcorn(parent, r, i + 300); m.position.set(x, y, z); return m; };
  const stuck1 = [onHead(-0.42, -0.38, 0.7, 0.1, 1)];
  const stuck10 = [onHead(0.2, -0.52, 0.7, 0.095, 2), onHead(0.34, -0.42, 0.7, 0.07, 3), onHead(-1.0, 0.06, 0.55, 0.14, 4, pal.hat), onHead(0.9, 0.1, 0.8, 0.12, 5, pal.hat)];
  const stuck1h = [onHead(-0.45, 0.82, 0.3, 0.17, 6, pal.hat), onHead(0.2, 0.88, 0.2, 0.19, 7, pal.hat), onHead(0.55, 0.68, 0.45, 0.14, 8, pal.hat), onHead(1.15, 0.05, 0.2, 0.15, 9, pal.hat), onHead(-0.3, 0.05, 1.3, 0.13, 10, pal.hat), onHead(-0.95, 1.1, 0.25, 0.2, 11, pal.parts.torso), onHead(0.95, 1.08, 0.2, 0.18, 12, pal.parts.torso)];

  // ---------- the kitchen flood ----------
  const FN = 3200, flood = cloud(kit, FN);
  const FP = Array.from({ length: FN }, (_, i) => ({ x: (rr(i) - 0.5) * 4.6, z: -1.7 + rr(i + 5000) * 3.9, d: rr(i + 9000), s: 0.075 + rr(i + 77) * 0.03 }));
  const base = put(kit, new THREE.PlaneGeometry(6, 4.6), std('#f7e8c2', { roughness: 1 }), 0, 0, 0.3); base.rotation.x = -Math.PI / 2; base.castShadow = false;
  const floodSet = (L) => { flood.visible = base.visible = L > 0.01; if (L <= 0.01) return;
    FP.forEach((p, i) => { const front = 1 - 0.52 * clamp01((p.z - 0.15) / 1.0), bump = 0.9 + 0.12 * Math.sin(p.x * 3.1 + p.z * 1.7) + 0.08 * Math.sin(p.z * 4.3 - p.x * 2.2), h = L * front * bump;
      const y = h - p.d * p.d * Math.min(h, 0.45);
      inst(flood, i, p.x, Math.max(0.05, y), p.z, h > 0.06 ? p.s : 0); });
    base.position.y = Math.max(0.01, L * 0.5); flood.instanceMatrix.needsUpdate = true; };

  // ---------- outside: the house and the white street ----------
  const out = group(); const yard = H.yard(); out.add(yard.group);
  const house = group(out); house.position.set(0, 0, -3.3);
  { const wm = std('#f2a65a', { roughness: 0.9 }), roof = std('#b8423a', { roughness: 0.7 }), dk = std('#3a2418', { roughness: 0.8 }), wh = H.mats.white;
    put(house, box(2.5, 1.7, 1.1, 0.04), wm, 0, 0.85, 0);
    const sh = new THREE.Shape(); sh.moveTo(-1.55, 0); sh.lineTo(1.55, 0); sh.lineTo(0, 0.95); sh.closePath(); put(house, new THREE.ExtrudeGeometry(sh, { depth: 1.3, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04 }), roof, 0, 1.7, -0.65);
    put(house, box(0.26, 0.6, 0.26, 0.03), std('#8a4a3c'), 0.75, 2.4, 0);
    put(house, box(0.54, 0.95, 0.06, 0.02), dk, 0, 0.47, 0.56);
    for (const s of [-1, 1]) { put(house, box(0.52, 0.52, 0.06, 0.02), dk, s * 0.78, 1.05, 0.56); for (const [x, y, w, h] of [[0, 0.29, 0.62, 0.06], [0, -0.29, 0.66, 0.08], [-0.29, 0, 0.06, 0.58], [0.29, 0, 0.06, 0.58]]) put(house, box(w, h, 0.09, 0.015), wh, s * 0.78 + x, 1.05 + y, 0.58); } }
  // popcorn gushing out of the house (bursts) and covering the street
  const GN = 4200, ground = cloud(out, GN);
  const GP = Array.from({ length: GN }, (_, i) => ({ x: (rr(i + 1) - 0.5) * 8, z: -2.7 + rr(i + 4001) * 6.2, d: rr(i + 8001), s: 0.075 + rr(i + 71) * 0.035 }));
  const snow = put(out, new THREE.PlaneGeometry(14, 12), std('#fff6dc', { roughness: 1 }), 0, 0.02, 1); snow.rotation.x = -Math.PI / 2; snow.castShadow = false;
  const SN = 520, gush = cloud(out, SN);
  const SRC = [[-0.78, 1.05], [0.78, 1.05], [0, 0.55], [0.75, 2.75]];

  // ---------- the snowman he becomes ----------
  const man = group(out);
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); };
  stand(pal, 0, 0); pal.root.updateMatrixWorld(true);
  const HY = pal.parts.head.getWorldPosition(V(0, 0, 0)).y, MY = H.mouthOf(pal).y, CHIN = MY - 0.11;
  const ball = (parent, y, r, n, seed, sy = 1) => { put(parent, new THREE.SphereGeometry(r * 0.93, 32, 24), std('#f7e8c2', { roughness: 1 }), 0, y, 0).scale.y = sy;
    for (let i = 0; i < n; i++) { const u = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, q = Math.sqrt(1 - u * u), m = popcorn(parent, 0.05 + rr(i + seed) * 0.016, i + seed); m.position.set(Math.cos(a) * q * r, y + u * r * sy, Math.sin(a) * q * r); m.visible = y + u * r * sy < CHIN + 0.01; } };
  const R1 = 0.56, Y1 = 0.24, R2 = 0.38, Y2 = CHIN - 0.43;
  ball(man, Y1, R1, 420, 500, 0.9); ball(man, Y2, R2, 230, 1100);
  const coalM = std('#17151a', { roughness: 0.4 });
  const buttons = [0, 1, 2].map((i) => put(man, new THREE.DodecahedronGeometry(0.045, 0), coalM, 0, Y2 + 0.04 - i * 0.14, Math.sqrt(R2 * R2 - (0.04 - i * 0.14) ** 2) + 0.055));
  const twig = std('#6d4327', { roughness: 1 });
  const arms = [-1, 1].map((s) => { const g = group(man); g.position.set(s * (R2 + 0.0), Y2 + 0.04, 0.1); g.scale.setScalar(1); const stick = (len, x, y, rz) => { const m = put(g, new THREE.CylinderGeometry(0.028, 0.038, len, 8), twig, x, y, 0); m.rotation.z = rz; };
    stick(0.42, s * 0.14, 0.15, -s * 0.75); stick(0.16, s * 0.3, 0.34, -s * 0.05); stick(0.14, s * 0.34, 0.24, -s * 1.5); return g; });

  const scarfM = std('#e0342c', { roughness: 0.95 }), scarf = group(man); scarf.position.set(0, CHIN - 0.1, 0);
  put(scarf, new THREE.TorusGeometry(0.25, 0.065, 12, 40), scarfM).rotation.x = Math.PI / 2; const tail = put(scarf, box(0.13, 0.34, 0.06, 0.03), scarfM, 0.17, -0.17, 0.33); tail.rotation.set(-0.25, 0, 0.18);
  const smoke = H.puffs(10, '#ffffff'), sparks = H.sparkles(10), burst = H.bits(26, '#fff4d6', 0.04), flakes = Array.from({ length: 46 }, (_, i) => popcorn(scene, 0.022 + rr(i) * 0.012, i + 700));
  const face = new THREE.PointLight('#ffe0bc', 0, 6, 1.4); scene.add(face);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0009 };
  const cam = (t, p, l, fov, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const WIDE = [[0, 1.4, 4.85], [0, 1.16, 0]], MED = [[-0.32, 1.36, 4.15], [-0.32, 1.24, 0]];
  const T = [2.1, 7.6, 13.8, 20.6], CU = [[3.8, 5.4], [9.2, 11.3], [15.4, 17.7], [22.3, 23.9]];
  const GAG = 23.9, BOOM = 25.5, FLOOD = 26.2, HOUSE = 29.3, END = 32.2;
  const hands = (p) => { H.reach(pal, 'left', V(p.x + 0.17, p.y + 0.07, p.z - 0.02)); H.reach(pal, 'right', V(p.x - 0.17, p.y + 0.07, p.z - 0.02)); };
  const rest = (side) => H.reach(pal, side, V(PX + (side === 'left' ? 0.36 : -0.36), TOP + 0.06, 0.56));
  const place = (p, pos, s = 1, rx = 0, rz = 0) => { p.visible = true; p.position.copy(pos); p.scale.setScalar(s); p.rotation.set(rx, 0, rz); };
  const hop = (m, at, t, amp) => { const d = t - at; m.visible = d >= 0; if (d < 0) return; const u = clamp01(d / 0.3); m.position.copy(m.home); m.position.y += Math.sin(u * Math.PI) * amp; };
  // popcorn shooting up out of the stove pot and falling around it
  const fountain = (t, from, until, rate, power, cy) => jump.forEach((m, i) => { const born = from + i / rate, d = t - born; m.visible = d >= 0 && d < 0.75 && born < until; if (!m.visible) return; const a = rr(i) * 6.283, v = (0.6 + rr(i + 3) * 0.6) * power; m.position.set(OX + Math.cos(a) * v * 0.45 * d + Math.cos(a) * 0.05, cy + v * 1.8 * d - 3.2 * d * d, OZ + Math.sin(a) * v * 0.3 * d + 0.03); m.rotation.set(d * 9 + i, d * 7, i); });

  function update(t) {
    const outside = t >= HOUSE; kit.visible = !outside; out.visible = outside; table.visible = !outside;
    light.set(0.92); yard.light.set(0.82); hero.root.visible = true; car.visible = true;
    jump.forEach((m) => (m.visible = false)); flakes.forEach((m) => (m.visible = false)); flames.forEach((f) => (f.visible = false)); lid.visible = false; glow.intensity = 0; burst.burst(-1, 0, 0, 0);
    let st = 0, stP = V(0, 0, 0), star = 0, starP = V(0, 0, 0);
    const step = t < T[0] ? -1 : t < T[1] ? 0 : t < T[2] ? 1 : t < T[3] ? 2 : 3;
    pots.forEach((p, i) => { p.visible = !outside && i > step; p.fill(0); p.kern.forEach((k) => (k.visible = true)); if (i > step) place(p, rowPos(i)); });
    stuck1.forEach((o) => (o.visible = t > 12.2 && t < T[2])); stuck10.forEach((o) => (o.visible = t > 19.0 && t < T[3])); stuck1h.forEach((o) => (o.visible = t > BOOM + 0.2));
    floodSet(0);
    stand(pal, PX, PZ, 0); pal.applyIdleBreathing(t, 1); const J = pal.joints; J.leftArm.visible = J.rightArm.visible = true;
    face.position.set(0.2, 1.6, 2.1); face.intensity = 2.5;

    if (!outside) { // Hussly waits on the green grass behind the window, carrot ready, looking up for snow
      stand(hero, 0.78, -3.0, -0.2); hero.root.position.y = 0.17; hero.applyIdleBreathing(t, 3);
      const hh = H.reach(hero, 'right', V(0.55, 1.24, -2.6));
      place(car, V(hh.x, hh.y + 0.04, hh.z + 0.05), 1.25); car.rotation.set(-1.3, 0, 0.25);
      const look = t % 9 < 5.5 ? 1 : 0.4; hero.joints.head.rotation.x = -0.28 * look; hero.joints.head.rotation.y = -0.12;
    }

    if (step < 0) { // ---- walks in, all four are ready
      if (t < 1.0) { pal.walkAlongPath(t, 0, 1.0, [-0.74, PZ], [PX, PZ], { groundY: 0, endYaw: 0, amplitude: 0.55 }); J.head.rotation.y -= 0.8; mood(t, 'happy'); }
      else { const w = ease.inOut(seg(t, 1.0, 1.25)); J.head.rotation.x = 0.17 * w; J.head.rotation.y = lerp(-0.45, 0.45, ease.inOut(seg(t, 1.1, 1.85))) * w; rest('left'); rest('right'); pal.root.position.y += Math.abs(Math.sin((t - 1) * 9)) * 0.03; mood(t, 'joy'); }
      cam(t, mix([0, 1.4, 5.1], WIDE[0], ease.out(seg(t, 0, 2))), WIDE[1], 36);
    } else if (t < GAG) {
      const s = t - T[step], p = pots[step], q = step < 2 ? -1 : 1, side = q < 0 ? 'right' : 'left', other = q < 0 ? 'left' : 'right', [ca, cb] = CU[step];
      const filled = [0, 2, 70, 70][step];
      if (t < ca) { // picks it up, shows it, says the time
        const grab = ease.inOut(seg(s, 0, 0.3)), lift = ease.back(seg(s, 0.3, 0.65), 1.2), at = rowPos(step);
        const show = V(PX + q * 0.41, 1.14 + Math.sin(s * 5) * 0.008, 0.74), pos = at.clone().lerp(show, lift), sc = lerp(1, 1.25, clamp01(lift));
        place(p, pos, sc, 0.42 * clamp01(lift));
        const home = V(PX + q * 0.36, TOP + 0.06, 0.56), under = V(pos.x + q * 0.03, pos.y, pos.z - 0.1); H.reach(pal, side, home.lerp(under, grab)); rest(other);
        const f = [['joy', 'happy'], ['worried', 'neutral'], ['smug', 'smug'], ['deadpan', 'deadpan']][step]; mood(t, s < 0.55 ? f[1] : f[0]);
        J.head.rotation.y = q * lerp(0.3, 0.05, clamp01(lift)); J.head.rotation.z = q * -0.07 * clamp01(lift); if (step === 2) J.head.rotation.x = -0.09; if (step === 3) { J.torso.rotation.x = 0.07; J.head.rotation.x = 0.07; }
        const z = ease.inOut(seg(s, 0.05, 0.6)); cam(t, mix(WIDE[0], [PX + q * 0.1, 1.36, 4.45], z), mix(WIDE[1], [PX + q * 0.1, 1.16, 0], z), 36);
      } else if (t < cb) { // on the stove, under the glass lid
        const c = t - ca, u = seg(t, ca, cb), P = V(OX, OY + 0.02, OZ);
        const on = step === 0 ? c > 0.2 && c < 0.75 : true;
        flames.forEach((f, i) => { f.visible = on; f.scale.y = 1 + noise1(t * 11 + i * 3) * 0.35; }); glow.intensity = on ? 0.5 : 0;
        place(p, P, 1.55);
        const lidAt = V(OX, OY + 0.02 + 0.13 * 1.55, OZ); let lidTilt = 0;
        if (step === 0) { st = 0; }
        if (step === 1) { // two sad pops
          const pops = [0.6, 1.45];
          pops.forEach((at, i) => { const m = p.pile[i]; m.home.set(i ? 0.055 : -0.05, 0.12, i ? 0.02 : 0.04); m.scale.setScalar(0.046); hop(m, at, c, 0.09); });
          p.kern[30].visible = c < pops[0]; p.kern[20].visible = c < pops[1];
        }
        if (step === 2) { // a perfect pot
          p.pile.forEach((m, i) => hop(m, 0.2 + Math.pow(i / 70, 0.7) * 1.5, c, 0.11));
          lidAt.y += 0.19 * ease.inOut(seg(c, 0.75, 1.7)); lidTilt = -0.16 * seg(c, 1.0, 1.7);
          p.kern.forEach((k, i) => (k.visible = i > c * 24));
        }
        if (step === 3) { // it does not stop
          p.pile.forEach((m, i) => hop(m, 0.1 + i / 110, c, 0.1));
          lidAt.y += 0.2 * ease.inOut(seg(c, 0.35, 1.0)) + Math.abs(Math.sin(c * 31)) * 0.035 * seg(c, 0.3, 0.7); lidTilt = Math.sin(c * 27) * 0.2 * seg(c, 0.4, 0.8);
          fountain(t, ca + 0.75, cb, 70, 1.0, lidAt.y - 0.03);
        }
        place(lid, lidAt, 1.55, 0, lidTilt);
        face.intensity = 0.9; face.position.set(OX + 0.6, 1.6, 1.6);
        const k = step === 3 ? [[ca + 0.8, 0.02, 1.0]] : [];
        cam(t, mix([OX, 1.62, 2.15], [OX, 1.55, 1.9], u), [OX, step === 3 ? 0.98 : 0.9, OZ], 32, k);
      } else { // what comes out
        const c = t - cb, mo = H.mouthOf(pal);
        p.fill(filled); p.kern.forEach((k) => (k.visible = step < 2));
        const chest = V(PX, 0.88, 0.68);
        if (step === 0) { // nothing. he shakes it at his ear
          const up = ease.inOut(seg(c, 0.15, 0.5)) * (1 - ease.inOut(seg(c, 1.25, 1.55))), sh = c > 0.5 && c < 1.2 ? Math.sin(c * 34) * 0.025 : 0;
          const pos = chest.clone().lerp(V(PX - 0.38, MY + 0.02 + sh, 0.55), up);
          place(p, pos, 1.3, 0.55 * (1 - up)); hands(pos); if (up > 0.5) H.reach(pal, 'left', V(PX + 0.34, 0.82, 0.55));
          J.head.rotation.z = 0.2 * up; J.head.rotation.y = -0.2 * up;
          if (c > 1.55) { J.head.rotation.x = 0.16 * (1 - seg(c, 1.8, 2.0)); }
          mood(t, c < 0.3 ? 'happy' : c < 1.4 ? 'sus' : c < 1.85 ? 'blank' : 'sad');
        } else if (step === 1) { // two sad popcorns, one goes on the cheek
          [0, 1].forEach((i) => { const m = p.pile[i]; m.home.set(i ? 0.055 : -0.055, 0.14, 0.02); m.position.copy(m.home); m.scale.setScalar(0.05); m.visible = true; });
          const pos = chest.clone(); place(p, pos, 1.45, 0.6); hands(pos);
          const take = ease.inOut(seg(c, 0.25, 0.6)), bring = ease.inOut(seg(c, 0.6, 0.9));
          if (c > 0.25 && c < 1.08) { const from = V(pos.x - 0.07, pos.y + 0.2, pos.z + 0.03), to = V(mo.x - 0.09, mo.y - 0.05, mo.z + 0.09), h = V(PX - 0.17, pos.y + 0.07, pos.z - 0.02).lerp(from, take).lerp(to, bring); H.reach(pal, 'right', h); if (c > 0.55) { p.pile[0].visible = false; if (c < 0.92) { const hp = H.hand(pal, 'right'); const m = jump[0]; m.visible = true; m.scale.setScalar(0.06); m.position.set(hp.x + 0.03, hp.y + 0.06, hp.z + 0.05); } } }
          if (c >= 1.08) p.pile[0].visible = false;
          mood(t, c < 0.5 ? 'worried' : c < 0.95 ? 'happy' : c < 1.45 ? 'blank' : 'sad');
          if (c > 0.95 && c < 1.4) J.head.rotation.x = Math.sin((c - 0.95) * 24) * 0.04;
          if (c > 1.6) J.head.rotation.y = Math.sin((c - 1.6) * 7) * 0.12;
        } else { // perfect: a whole handful, pure love
          const pos = chest.clone(); place(p, pos, 1.5, 0.3); hands(pos);
          const near = ease.inOut(seg(c, 0.25, 0.65)), away = ease.inOut(seg(c, 1.05, 1.4));
          if (c > 0.1 && c < 1.4) { const top = V(pos.x - 0.1, pos.y + 0.3, pos.z), at = V(mo.x - 0.1, mo.y - 0.09, mo.z + 0.11); H.reach(pal, 'right', top.clone().lerp(at, near * (1 - away)));
            const hp = H.hand(pal, 'right'); [[0, 0.05, 0.05], [0.07, 0.04, 0.05], [0.03, 0.11, 0.03]].forEach((o, i) => { const m = jump[i]; m.visible = c < 1.1; m.scale.setScalar(i && c > 0.75 ? 0 : 0.048); m.position.set(hp.x + o[0], hp.y + o[1], hp.z + o[2]); }); }
          if (c > 0.65) burst.burst(c - 0.65, mo.x, mo.y - 0.08, mo.z + 0.1, 0.22);
          mood(t, c < 0.65 ? 'joy' : c < 1.35 ? 'happy' : 'love');
          if (c > 0.65 && c < 1.3) J.head.rotation.x = Math.sin((c - 0.65) * 22) * 0.04;
          if (c > 1.5) { const w = c - 1.5; J.torso.rotation.z = Math.sin(w * 6.5) * 0.06; J.head.rotation.z = Math.sin(w * 6.5 + 0.5) * 0.11; hands(pos); star = 1; starP = V(mo.x, mo.y + 0.15, mo.z + 0.1); }
          st = 0.45; stP = V(pos.x, pos.y + 0.2, pos.z - 0.05);
        }
        const z = ease.inOut(seg(c, 0, 0.45));
        cam(t, mix([PX, 1.36, 4.45], MED[0], z), mix([PX, 1.16, 0], MED[1], z), 36);
      }
    } else if (t < FLOOD) { // ---- he holds the lid down ... silence ... BOOM
      const c = t - GAG, p = pots[3], d = t - BOOM;
      stand(pal, OX, OZ - 0.42, 0); pal.applyIdleBreathing(t, 1);
      place(p, V(OX, OY + 0.02, OZ), 1.55); p.fill(70); p.kern.forEach((k) => (k.visible = false));
      flames.forEach((f, i) => { f.visible = true; f.scale.y = 1 + noise1(t * 11 + i * 3) * 0.35; }); glow.intensity = 0.5;
      const press = ease.inOut(seg(c, 0, 0.3)), calm = c < 0.75 ? 1 : 0;
      const fly = d > 0 ? d : 0, rattle = calm * Math.abs(Math.sin(c * 30)) * 0.025;
      const lidAt = V(OX + fly * 1.2, OY + 0.02 + 0.13 * 1.55 + 0.19 * (1 - press) + rattle + fly * 2.6 - fly * fly * 1.5, OZ);
      place(lid, lidAt, 1.55, fly * 9, calm * Math.sin(c * 27) * 0.08 + fly * 6);
      if (d < 0) { H.reach(pal, 'left', V(OX + 0.14, lidAt.y + 0.1, OZ - 0.02)); H.reach(pal, 'right', V(OX - 0.14, lidAt.y + 0.1, OZ - 0.02)); J.head.rotation.x = 0.08; }
      else { H.reach(pal, 'left', V(OX + 0.6, 1.45, OZ - 0.1)); H.reach(pal, 'right', V(OX - 0.6, 1.45, OZ - 0.1)); J.head.rotation.x = -0.12; fountain(t, BOOM, FLOOD + 1, 130, 1.3, OY + 0.25); }
      mood(t, c < 0.75 ? 'worried' : d < 0 ? 'deadpan' : 'shock');
      face.intensity = 1.8; face.position.set(OX + 0.3, 1.7, 1.8);
      cam(t, [OX, 1.6, 3.4], [OX, 1.31, OZ], 34, [[BOOM, 0.09, 0.6]]);
    } else if (t < HOUSE) { // ---- the kitchen fills up
      const c = t - FLOOD, L = lerp(0.35, CHIN - 0.13, ease.inOut(seg(c, 0, 2.9)));
      floodSet(L);
      stand(pal, PX, PZ, 0); pal.applyIdleBreathing(t, 1);
      const w = Math.sin(c * 9);
      H.reach(pal, 'left', V(PX + 0.55, 1.5 + w * 0.12, 0.45)); H.reach(pal, 'right', V(PX - 0.55, 1.5 - w * 0.12, 0.45));
      J.head.rotation.y = Math.sin(c * 6) * 0.18;
      mood(t, c < 1.9 ? 'scream' : 'panic');
      // popcorn still raining in from the stove side
      flakes.forEach((m, i) => { const u = (c * (0.9 + rr(i) * 0.5) + rr(i + 9)) % 1; m.visible = true; m.scale.setScalar(0.04 + rr(i) * 0.02); m.position.set(-1.75 + rr(i + 4) * 0.7 + u * 0.3, 2.6 - u * u * 2.0, -0.6 + rr(i + 6) * 1.2); m.rotation.set(u * 7, i, u * 5); });
      cam(t, mix([-0.1, 1.55, 4.6], [-0.15, 1.6, 4.2], seg(c, 0, 3.1)), [-0.12, 1.2, 0], 36, [[FLOOD, 0.03, 3.0]]);
    } else if (t < END) { // ---- the house, then the whole street
      const c = t - HOUSE; hero.root.visible = false; car.visible = false; pal.root.visible = false; man.visible = false;
      const grow = ease.inOut(seg(c, 0.1, 2.7));
      streetSet(grow);
      gush.visible = true;
      for (let i = 0; i < SN; i++) { const src = SRC[i % 4], u = (c * (0.8 + rr(i) * 0.5) + rr(i + 33)) % 1, a = (rr(i + 2) - 0.5), pw = seg(c, 0.02 + (i % 4) * 0.18, 0.2 + (i % 4) * 0.18);
        inst(gush, i, src[0] + a * 0.35 + a * u * 1.7 + src[0] * u * 0.7, Math.max(0.1, src[1] + (rr(i + 5) - 0.5) * 0.25 + u * (i % 4 === 3 ? 1.1 : 0.45) - u * u * 2.3), house.position.z + 0.62 + u * (0.5 + rr(i + 8) * 1.2) - (i % 4 === 3 ? 0.55 : 0), pw * (0.085 + rr(i) * 0.03)); }
      gush.instanceMatrix.needsUpdate = true;
      house.scale.set(1 + 0.03 * Math.sin(c * 17) * (1 - seg(c, 2.4, 3)), 1 - 0.02 * Math.sin(c * 17) * (1 - seg(c, 2.4, 3)), 1);
      face.intensity = 0;
      cam(t, mix([0, 1.8, 4.2], [0, 2.3, 7.4], ease.inOut(seg(c, 0, 2.6))), mix([0, 1.3, -3], [0, 1.25, -2], ease.inOut(seg(c, 0, 2.6))), 36, [[HOUSE, 0.04, 2.6]]);
    } else { // ---- white street: only his head sticks out. Hussly brings the carrot.
      const s = t - END, E = (a, b) => ease.inOut(seg(s, a, b));
      streetSet(1); gush.visible = false; house.scale.set(1, 1, 1); man.visible = true;
      stand(pal, 0, 0, 0); // body is inside the popcorn, only the head shows
      J.leftArm.visible = J.rightArm.visible = false;
      const walk = seg(s, 0.7, 2.4);
      if (walk > 0 && walk < 1) { hero.walkAlongPath(t, END + 0.7, END + 2.4, [2.1, 0.35], [0.82, 0.42], { groundY: 0, endYaw: -1.0, amplitude: 0.45 }); hero.root.position.y = 0.06; }
      else { stand(hero, walk >= 1 ? 0.82 : 2.1, walk >= 1 ? 0.42 : 0.35, -1.0); hero.root.position.y = 0.06; hero.applyIdleBreathing(t, 3); }
      const back = E(3.75, 4.4); if (back > 0) { hero.root.position.x += 0.01 * back; hero.root.position.z -= 0.3 * back; hero.root.rotation.y = lerp(-1.0, -0.35, back); }
      const nose = pal.parts.head.localToWorld(V(0, -0.02, 0.69)); const STICK = 3.4, ry = 0.5;
      const give = E(2.45, STICK);
      if (s < STICK) { const hold = V(hero.root.position.x - 0.28, 1.0, hero.root.position.z + 0.28), cp = hold.clone().lerp(V(nose.x + 0.15, nose.y, nose.z + 0.2), give);
        if (s < 2.45) { const hh = H.reach(hero, 'right', hold); cp.set(hh.x, hh.y + 0.08, hh.z + 0.06); car.position.copy(cp); car.rotation.set(-1.4, 0, 0.2); }
        else { H.reach(hero, 'right', cp.clone().add(V(0.05, -0.06, 0.02))); car.position.copy(cp); const u = E(2.45, 2.95); car.rotation.set(-1.4 * (1 - u), ry * u, 0.2 * (1 - u)); if (s > 3.15) car.position.lerp(nose, seg(s, 3.15, STICK)); }
        car.scale.setScalar(1.25); }
      else { const b = 1 + Math.sin(clamp01((s - STICK) / 0.45) * Math.PI) * 0.3; car.position.copy(nose); car.rotation.set(0, ry, 0); car.scale.setScalar(1.3 * b); const d = E(STICK + 0.15, STICK + 0.7); if (d < 1) H.reach(hero, 'right', V(nose.x + 0.2, nose.y - 0.06, nose.z + 0.22).lerp(V(hero.root.position.x - 0.2, 0.7, hero.root.position.z + 0.15), d)); }
      // then the arms and the coal buttons pop on
      const pop = (o, at) => { const d = s - at; o.visible = d >= 0; if (d >= 0) o.scale.setScalar(1 + Math.sin(clamp01(d / 0.35) * Math.PI) * 0.4); };
      pop(arms[0], 4.35); pop(arms[1], 4.6); pop(scarf, 4.8); buttons.forEach((b, i) => pop(b, 5.0 + i * 0.12));
      hero.joints.head.rotation.y = s < 2.4 ? 0 : 0.15 * E(3.8, 4.3);
      hero.joints.head.rotation.z = -0.1 * E(5.6, 6.2);
      if (s < 2.0) J.head.rotation.y = 0.5 * E(1.1, 1.5); else J.head.rotation.y = 0.5 * (1 - E(2.3, 2.8));
      if (s > 0.2 && s < 1.0) J.head.rotation.x = 0.12;
      mood(t, s < 1.2 ? 'sad' : s < 2.45 ? 'sus' : s < STICK ? 'worried' : s < 5.45 ? 'blank' : 'joy');
      if (s > 5.45) { J.head.rotation.z = Math.sin((s - 5.45) * 5) * 0.09; star = 1; starP = V(0, MY + 0.2, 0.55); }
      // popcorn snow
      const sn = seg(s, 4.9, 5.4); flakes.forEach((m, i) => { const u = (s * (0.16 + rr(i) * 0.1) + rr(i + 9)) % 1; m.visible = sn > 0; m.scale.setScalar((0.018 + rr(i) * 0.012) * sn); m.position.set((rr(i + 4) - 0.5) * 3.2, 3.0 - u * 2.9, -1.8 + rr(i + 6) * 2.4); m.rotation.set(u * 9, i, u * 7); });
      face.position.set(0.1, 1.7, 2.3); face.intensity = 2.4;
      const u1 = E(2.2, 3.1), u2 = E(3.9, 5.0);
      cam(t, mix(mix([0.1, 1.72, 4.7], [0.24, 1.68, 4.0], u1), [0.19, 1.78, 5.4], u2), mix(mix([0.1, 1.05, 0], [0.24, 1.3, 0], u1), [0.19, 1.04, 0], u2), 36);
    }
    smoke.update(t, stP.x, stP.y, stP.z, st, 0.3, 0.06, 0.1);
    sparks.update(t, starP.x, starP.y, starP.z, 0.45, star);
  }
  { const c = new THREE.Color('#d9def0'); for (let i = 0; i < GN; i++) ground.setColorAt(i, c); }
  function streetSet(grow) {
    snow.visible = grow > 0.999; snow.scale.setScalar(Math.max(0.01, grow * 0.55)); snow.position.z = lerp(-2.2, 0.8, grow);
    const reach = grow * 7.5;
    GP.forEach((p, i) => { const dist = Math.hypot(p.x * 0.8, p.z + 2.7), k = clamp01(reach - dist), hill = 0.42 * Math.exp(-((p.z + 2.55) ** 2) * 1.6) * Math.exp(-p.x * p.x * 0.35) + 0.07 + 0.05 * Math.sin(p.x * 2.7 + p.z) + 0.04 * Math.sin(p.z * 3.9);
      inst(ground, i, p.x, hill * k - p.d * 0.06, p.z, k * p.s); });
    ground.instanceMatrix.needsUpdate = true;
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.16, 0.4, 1.05], exposure: 0.96 };
}
