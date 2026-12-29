// "Oil or water": the same three foods go into a glass pot of oil and a glass pot of water, he bites each, the score sits on top.
// Potato, spaghetti, gummy bear (grows GIANT in water). Planted: Hussly is fishing in the water pot since frame 0 -> a huge fish eats the bear.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, noise1, spring } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, std = H.std, put = H.put, box = H.box;
  const set = H.yard();
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false; const palSY = pal.root.scale.y;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root); hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
  const TOP = 0.5, TZ = 0.86, PZ = 0.14, FX = -0.08;
  H.table({ x: 0.02, y: TOP, z: TZ, w: 1.62, d: 0.66 });
  // red checked cloth
  const chk = H.tex(128, 128, (g) => { g.fillStyle = '#f7efe2'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(214,58,48,.55)'; g.fillRect(0, 0, 64, 128); g.fillRect(0, 0, 128, 64); }, [6, 3]);
  put(scene, box(1.66, 0.012, 0.7, 0.004), std('#fff', { map: chk }), 0.02, TOP + 0.002, TZ);
  // flowers and bunting
  const FC = ['#ff5f7e', '#ffd23c', '#ffffff', '#b77bff', '#ff8a3c'];
  for (let i = 0; i < 70; i++) { const x = -4 + ((i * 1.37) % 8), z = -1.2 - ((i * 0.77) % 2.6); put(scene, new THREE.CylinderGeometry(0.012, 0.012, 0.18, 5), std('#3f8f3c'), x, 0.09, z); put(scene, new THREE.SphereGeometry(0.065, 8, 6), std(FC[i % 5]), x, 0.2, z).scale.y = 0.6; }
  for (let i = 0; i < 19; i++) { const x = -2.7 + i * 0.3, y = 2.5 - Math.sin((i / 18) * Math.PI) * 0.28; const f = put(scene, new THREE.ConeGeometry(0.11, 0.24, 3), std(FC[i % 5], { emissive: FC[i % 5], emissiveIntensity: 0.15 }), x, y, -2.2); f.rotation.x = Math.PI; f.scale.z = 0.25; }
  // two glass pots on little burners
  const sign = (txt, bg, fg) => { const t = H.tex(256, 112, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.font = '900 76px Fredoka, Baloo, Arial Rounded MT Bold, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 4); }); return new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.3, roughness: 0.7 }); };
  const PY = TOP + 0.13, PR = 0.19, PH = 0.3, SURF = PY + 0.24;
  const pot = (x, liquid, op, name, bg, fg) => {
    const g = H.group(); g.position.set(x, 0, 0.8);
    put(g, box(0.4, 0.12, 0.32, 0.03), std('#3a3c44', { metalness: 0.5, roughness: 0.4 }), 0, TOP + 0.062, 0);
    const s = put(g, new THREE.PlaneGeometry(0.3, 0.1), sign(name, bg, fg), 0, TOP + 0.064, 0.163); s.castShadow = false;
    const glass = put(g, new THREE.CylinderGeometry(PR, PR * 0.9, PH, 40, 1, true), new THREE.MeshStandardMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.3, side: THREE.DoubleSide, depthWrite: false }), 0, PY + PH / 2, 0); glass.castShadow = false; glass.renderOrder = 3;
    const l = put(g, new THREE.CylinderGeometry(PR * 0.97, PR * 0.89, 0.23, 40), new THREE.MeshStandardMaterial({ color: liquid, emissive: liquid, emissiveIntensity: 0.25, transparent: true, opacity: op, roughness: 0.1, depthWrite: false }), 0, PY + 0.122, 0); l.castShadow = false; l.renderOrder = 2;
    const rim = std('#d5dbe2', { metalness: 0.8, roughness: 0.25 });
    for (const [y, r] of [[PY + PH, PR], [PY, PR * 0.9]]) put(g, new THREE.TorusGeometry(r, 0.012, 8, 40), rim, 0, y, 0).rotation.x = Math.PI / 2;
    for (const k of [-1, 1]) put(g, box(0.07, 0.03, 0.05, 0.012), rim, k * (PR + 0.035), PY + PH - 0.04, 0);
    const bub = Array.from({ length: 22 }, (_, i) => { const b = put(g, new THREE.SphereGeometry(0.008 + (i % 3) * 0.004, 8, 6), std('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.4, transparent: true, opacity: 0.85 }), 0, 0, 0); b.castShadow = false; return b; });
    const flames = H.fire(0.14, { logs: false }, g); flames.position.set(0, TOP + 0.11, 0.0); flames.scale.set(2.2, 0.55, 1.6); flames.light.intensity = 0;
    g.boil = (t, p) => { bub.forEach((b, i) => { const u = (t * (0.9 + (i % 5) * 0.18) + i * 0.137) % 1, a = i * 2.4, r = PR * 0.8 * Math.sqrt(((i * 7) % 22) / 22); b.visible = u < p; b.position.set(Math.cos(a) * r, PY + 0.03 + u * 0.21, Math.sin(a) * r); }); flames.update(t, 0.6, 'blue'); flames.light.intensity = 0.25; };
    return g;
  };
  const OX = -0.47, WX = 0.47, OIL = pot(OX, '#ffb51e', 0.42, 'OIL', '#4a2a06', '#ffd23c'), WAT = pot(WX, '#3fb2ff', 0.34, 'WATER', '#0a2a5c', '#ffffff');
  // ---------- foods: every state is its own model ----------
  const grp = (...kids) => { const g = H.group(); kids.forEach((k) => g.add(k)); return g; };
  const potato = () => { const g = H.group(); const b = put(g, new THREE.SphereGeometry(0.085, 24, 16), std('#b8834a', { roughness: 0.95 }), 0, 0, 0); b.scale.set(1.3, 0.92, 0.95); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = -0.05 + (i % 4) * 0.033; put(g, new THREE.SphereGeometry(0.008, 6, 5), std('#6e4a26'), Math.cos(a) * 0.09, y, Math.abs(Math.sin(a)) * 0.072 + 0.008); } return g; };
  const fries = () => { const g = H.group(); const m = std('#ffcf3a', { emissive: '#c77a00', emissiveIntensity: 0.25, roughness: 0.55 }); for (let i = 0; i < 13; i++) { const f = put(g, box(0.028, 0.2, 0.028, 0.006), m, -0.07 + (i % 5) * 0.035, 0.07 + ((i * 7) % 5) * 0.012, -0.03 + Math.floor(i / 5) * 0.03); f.rotation.z = -(-0.07 + (i % 5) * 0.035) * 2.6; } const c = put(g, new THREE.CylinderGeometry(0.105, 0.075, 0.13, 4), std('#e0342c'), 0, -0.01, 0); g.cup = c; c.rotation.y = Math.PI / 4; c.scale.z = 0.7; return g; };
  const boiled = () => { const g = H.group(); put(g, new THREE.SphereGeometry(0.09, 24, 16), std('#efe0b0', { roughness: 0.4 }), 0, 0, 0).scale.set(1.3, 0.92, 0.95); return g; };
  const dry = () => { const g = H.group(); const m = std('#f2cf6a', { emissive: '#8a6a10', emissiveIntensity: 0.25 }); for (let i = 0; i < 24; i++) { const a = i * 2.4, r = 0.009 * Math.sqrt(i); put(g, new THREE.CylinderGeometry(0.0055, 0.0055, 0.3, 6), m, Math.cos(a) * r, 0, Math.sin(a) * r); } put(g, new THREE.CylinderGeometry(0.052, 0.052, 0.04, 16), std('#2f7fd6'), 0, -0.02, 0); return g; };
  const spiky = () => { const g = H.group(); const m = std('#e79a22', { emissive: '#a85a00', emissiveIntensity: 0.3, roughness: 0.45 }); put(g, new THREE.SphereGeometry(0.055, 16, 12), m, 0, 0, 0); for (let i = 0; i < 60; i++) { const y = 1 - (i / 59) * 2, r = Math.sqrt(1 - y * y), a = i * 2.4, d = V(Math.cos(a) * r, y, Math.sin(a) * r); const s = put(g, new THREE.ConeGeometry(0.009, 0.1, 5), m, d.x * 0.085, d.y * 0.085, d.z * 0.085); s.quaternion.setFromUnitVectors(V(0, 1, 0), d); } return g; };
  const noodleM = std('#ffc53a', { emissive: '#8a5a00', emissiveIntensity: 0.15, roughness: 0.4 });
  const soft = () => { const g = H.group(); for (let i = 0; i < 16; i++) { const pts = []; for (let k = 0; k < 7; k++) { const a = i * 1.9 + k * 1.25, r = 0.04 + 0.05 * Math.abs(Math.sin(i * 3 + k)); pts.push(V(Math.cos(a) * r, -0.04 + 0.08 * Math.abs(Math.sin(i * 2.1 + k * 1.7)), Math.sin(a) * r)); } put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0115, 6), noodleM, 0, 0, 0); }
    for (let i = 0; i < 6; i++) { const x = -0.065 + i * 0.026, L = 0.11 + ((i * 3) % 4) * 0.025; put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(x, -0.01, 0.05), V(x + 0.018, -L * 0.45, 0.07), V(x - 0.014, -L * 0.75, 0.06), V(x + 0.006, -L, 0.07)]), 24, 0.0095, 6), noodleM, 0, 0, 0); } return g; };
  const gm = new THREE.MeshPhysicalMaterial({ color: '#ff1f3d', roughness: 0.12, clearcoat: 1, emissive: '#b0001c', emissiveIntensity: 0.35 });
  const bear = () => { const g = H.group(); const S = (r, x, y, z, sx = 1, sy = 1, sz = 1, m = gm) => { const o = put(g, new THREE.SphereGeometry(r, 28, 20), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
    S(0.27, 0, 0.3, 0, 1, 1.15, 0.8); S(0.23, 0, 0.68, 0.02, 1.08, 0.95, 0.9); for (const k of [-1, 1]) { const ear = S(0.085, k * 0.18, 0.88, 0, 1, 1, 0.7); if (k > 0) g.ear = ear; S(0.1, k * 0.27, 0.42, 0.08, 1.2, 0.8, 0.9); S(0.12, k * 0.16, 0.08, 0.08, 1, 0.75, 1.15); S(0.035, k * 0.085, 0.73, 0.215, 1, 1, 0.6, std('#3a0008', { roughness: 0.2 })); S(0.011, k * 0.085 + 0.012, 0.745, 0.24, 1, 1, 1, std('#fff', { emissive: '#fff', emissiveIntensity: 0.8 })); }
    S(0.09, 0, 0.62, 0.18, 1.1, 0.8, 0.8, new THREE.MeshPhysicalMaterial({ color: '#ff6a7d', roughness: 0.15, clearcoat: 1, emissive: '#c01030', emissiveIntensity: 0.3 })); S(0.026, 0, 0.645, 0.255, 1.2, 0.9, 0.6, std('#3a0008')); return g; };
  const melt = () => { const g = H.group(); const s = put(g, new THREE.SphereGeometry(0.12, 24, 16), gm, 0, -0.035, 0); s.scale.set(1.25, 0.28, 1.1); for (let i = 0; i < 7; i++) { const a = i * 2.4; put(g, new THREE.SphereGeometry(0.028 + (i % 3) * 0.008, 12, 9), gm, Math.cos(a) * 0.11, -0.04, Math.sin(a) * 0.08).scale.y = 0.6; } for (const k of [-1, 1]) put(g, new THREE.SphereGeometry(0.018, 8, 6), std('#2a0006'), k * 0.04 + 0.01 * k, 0.0 - 0.005 * k, 0.09); return g; };
  // pairs in the front row
  const ROWX = [-0.21, 0.0, 0.21];
  const bears = [bear(), bear()], giant = bear(), earR = giant.children.filter((o) => o.position.x < -0.17 && o.position.y > 0.87)[0];
  const pairs = [[potato(), potato()], [dry(), dry()], bears];
  pairs[2].forEach((b) => b.scale.setScalar(0.15));
  ROWX.forEach((x) => { put(scene, new THREE.CylinderGeometry(0.09, 0.095, 0.014, 28), std('#2f7fd6'), x, TOP + 0.016, 1.07); });
  const oilF = [fries(), spiky(), melt()], watF = [boiled(), soft(), giant];
  const oilBite = [fries(), spiky(), H.group()], watBite = [boiled(), soft()];
  // fork with gummy strings
  const fork = H.group(); put(fork, new THREE.CylinderGeometry(0.009, 0.009, 0.24, 8), H.mats.steel, 0, -0.12, 0); put(fork, box(0.08, 0.014, 0.014, 0.004), H.mats.steel, 0, 0, 0); for (const x of [-0.032, 0, 0.032]) put(fork, new THREE.CylinderGeometry(0.006, 0.004, 0.08, 6), H.mats.steel, x, 0.04, 0);
  const blob = put(fork, new THREE.SphereGeometry(0.06, 18, 12), gm, 0, 0.07, 0); blob.scale.set(1.1, 0.8, 0.9); const strings = [-0.035, 0.005, 0.04].map((x) => put(fork, new THREE.CylinderGeometry(0.008, 0.005, 1, 6), gm, x, 0, 0.02));
  // ---------- marks on the face ----------
  const mark = (geo, m, x, y, z = 0.64) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.visible = false; pal.parts.head.add(o); return o; };
  const dot = (r, col, x, y) => { const o = mark(new THREE.SphereGeometry(r, 12, 9), std(col, { roughness: 0.35 }), x, y); o.scale.z = 0.45; return o; };
  const crumbsM = [[0.2, -0.46, 0.06], [-0.22, -0.5, 0.045], [0.32, -0.34, 0.035]].map(([x, y, r]) => dot(r, '#e8a21e', x, y));
  const mashM = [[0.18, -0.44, 0.07], [0.04, -0.5, 0.05]].map(([x, y, r]) => dot(r, '#fbf0c8', x, y));
  const ouchM = [[-0.42, -0.26, 0.13], [0.44, -0.24, 0.11]].map(([x, y, r]) => dot(r, '#e8303a', x, y));
  const noodM = [mark(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.1, -0.36, 0), V(0.3, -0.5, 0.04), V(0.22, -0.68, 0.02), V(0.34, -0.86, 0.05)]), 30, 0.034, 8), noodleM, 0, 0, 0.66)];
  const gooM = [[0.18, -0.46, 0.09], [0.05, -0.54, 0.075], [0.28, -0.36, 0.055], [0.14, -0.66, 0.045]].map(([x, y, r]) => dot(r, '#e8102c', x, y));
  const show = (list, v) => list.forEach((o) => { o.visible = v; });
  // ---------- Hussly's fishing rod ----------
  const cylB = (r, col) => { const m = put(scene, new THREE.CylinderGeometry(r, r, 1, 8), std(col), 0, 0, 0); return (a, b) => { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = d.length(); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }; };
  const rodA = cylB(0.016, '#8a5a2c'), line = cylB(0.0035, '#f4f4f4');
  const bobber = H.group(); put(bobber, new THREE.SphereGeometry(0.032, 16, 12, 0, 7, 0, Math.PI / 2), std('#e8252c'), 0, 0, 0); put(bobber, new THREE.SphereGeometry(0.032, 16, 12, 0, 7, Math.PI / 2, Math.PI / 2), std('#ffffff'), 0, 0, 0);
  // ---------- the fish ----------
  const fish = H.group(); let mouthF, lip; { const skin = std('#1f9be0', { roughness: 0.3, emissive: '#0a4a88', emissiveIntensity: 0.4 }), belly = std('#bfeaff', { roughness: 0.35 }), fin = std('#ff9a1f', { emissive: '#b85000', emissiveIntensity: 0.35 }), stripe = std('#ffd63c', { emissive: '#a87800', emissiveIntensity: 0.3 });
    const S = (r, m, x, y, z, sx, sy, sz) => { const o = put(fish, new THREE.SphereGeometry(r, 36, 24), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
    // +x = head, side view
    S(0.3, skin, 0, 0, 0, 1.45, 1, 0.72); S(0.24, belly, 0.04, -0.09, 0.02, 1.45, 0.78, 0.82);
    for (const x of [-0.19, -0.05]) { const k = Math.sqrt(1 - (x / 0.435) ** 2); const q = put(fish, new THREE.TorusGeometry(0.3 * k, 0.022, 8, 40), stripe, x, 0, 0); q.rotation.y = Math.PI / 2; q.scale.set(0.72, 1, 1); }
    for (const k of [-1, 1]) { S(0.1, std('#ffffff'), 0.23, 0.09, k * 0.17, 1, 1, 0.55); S(0.055, std('#101418'), 0.25, 0.095, k * 0.215, 1, 1, 0.5); S(0.016, std('#fff', { emissive: '#fff', emissiveIntensity: 0.9 }), 0.27, 0.125, k * 0.243, 1, 1, 1); const f = put(fish, new THREE.ConeGeometry(0.1, 0.24, 4), fin, -0.02, -0.08, k * 0.235); f.rotation.z = 1.9; f.scale.z = 0.25;
      const t = put(fish, new THREE.ConeGeometry(0.17, 0.34, 4), fin, -0.53, k * 0.12, 0); t.rotation.z = -Math.PI / 2 + k * 0.6; t.scale.z = 0.25; }
    const d = put(fish, new THREE.ConeGeometry(0.17, 0.26, 4), fin, -0.08, 0.33, 0); d.rotation.z = 0.5; d.scale.z = 0.2;
    mouthF = put(fish, new THREE.SphereGeometry(0.13, 24, 16), std('#4a0a14'), 0.36, -0.04, 0); lip = put(fish, new THREE.TorusGeometry(0.13, 0.032, 10, 32), std('#ff6a80'), 0.43, -0.04, 0); lip.rotation.y = Math.PI / 2;
  }
  const splash = H.bits(40, '#9fe0ff', 0.03), splashO = H.bits(14, '#ffc23c', 0.016), splashR = H.bits(16, '#ff2a44', 0.02), crumbs = H.bits(12, '#ffcf4a', 0.014), stars = H.sparkles(9), steam = H.puffs(10, '#ffffff'), steam2 = H.puffs(10, '#ffffff');
  const face = new THREE.PointLight('#ffe2bc', 0, 7, 1.4); scene.add(face);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0007 };
  const cam = (t, p, l, fov, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); };
  const arc = (a, b, u, h) => a.clone().lerp(b, u).add(V(0, Math.sin(Math.PI * u) * h, 0));
  const WIDE = [[0.03, 1.56, 5.1], [0.03, 1.2, 0.3]], MED = [[FX, 1.44, 4.05], [FX, 1.25, 0.2]];
  const potCam = (x, u) => [[x * 0.93, 1.33 - 0.03 * u, 2.62 - 0.22 * u], [x, 0.76, 0.8]];
  // food: [say start, throw, oil close, oil taste, water close, water taste, end]
  const F = [[0, 1.2, 1.6, 3.0, 5.0, 6.2, 8.0], [8.0, 9.3, 9.7, 11.0, 13.0, 14.3, 16.6], [16.6, 18.0, 18.4, 19.8, 21.8, 24.0, 26.2]];
  const END = 26.2;
  const inPot = (x, t, k = 0) => V(x + Math.sin(t * 2.3 + k) * 0.012, PY + 0.14 + Math.sin(t * 5 + k) * 0.012, 0.8);

  // the thing always sits on the front of the hand block: aim the hand, then put the thing where the hand really is
  const carry = (side, want, off) => { const o = V(side === 'right' ? off[0] : -off[0], off[1], off[2]); return H.reach(pal, side, want.clone().sub(o)).add(o); };
  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, aperture: 0.0007 });
    set.light.set(1); pal.root.scale.y = palSY;
    [...pairs.flat(), ...oilF, ...watF, ...oilBite, ...watBite].forEach((o) => { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(1); });
    pairs[2].forEach((b) => b.scale.setScalar(0.17)); fork.visible = fish.visible = false;
    [crumbsM, mashM, ouchM, noodM, gooM].forEach((l) => show(l, false));
    splash.burst(-1, 0, 0, 0); splashO.burst(-1, 0, 0, 0); splashR.burst(-1, 0, 0, 0); crumbs.burst(-1, 0, 0, 0);
    OIL.boil(t, t < F[0][1] ? 0.3 : 0.75); WAT.boil(t, 0.45);
    let starP = 0, starAt = V(0, 0, 0), st = 0, stAt = V(0, 0, 0);
    const step = t < F[1][0] ? 0 : t < F[2][0] ? 1 : t < END ? 2 : 3;
    const restY = (i) => (i === 0 ? TOP + 0.085 : i === 1 ? TOP + 0.07 : TOP + 0.02);
    for (let i = step + 1; i < 3; i++) pairs[i].forEach((o, k) => { o.visible = true; if (i === 1) { o.position.set(ROWX[i] + (k - 0.5) * 0.05, restY(i) - 0.035 + k * 0.03, 1.07); o.rotation.set(0, 0, Math.PI / 2 - 0.12 + k * 0.24); } else if (i === 2) { o.position.set(ROWX[i] + (k - 0.5) * 0.09, restY(i), 1.07); } else o.position.set(ROWX[i], restY(i), 1.07); });
    stand(pal, FX, PZ, 0); pal.applyIdleBreathing(t, 1); const J = pal.joints;
    stand(hero, 0.62, 0.02, -0.28); hero.applyIdleBreathing(t, 3);
    face.position.set(0.2, 1.7, 2.3); face.intensity = 3.4;
    const restArm = (side) => H.reach(pal, side, V(FX + (side === 'left' ? 0.38 : -0.38), TOP + 0.3, 0.52));
    restArm('left'); restArm('right');

    // where the food sits in the pots (cooked stays until the next food goes in)
    for (let i = 0; i < 3; i++) {
      const [s0, th] = F[i], next = i < 2 ? F[i + 1][1] + 0.35 : 99;
      if (t < th + 0.35 || t >= next) continue;
      const oc = F[i][2], wc = F[i][4];
      // oil
      const o = t < oc + 0.55 ? pairs[i][0] : oilF[i]; o.visible = t < F[i][3] + 0.1; o.position.copy(inPot(OX, t, i)); o.rotation.y = Math.sin(t * 1.7) * 0.4; if (i === 2 && o === pairs[2][0]) { o.position.y -= 0.08; o.scale.set(0.2, 0.2 * lerp(1, 0.5, seg(t, oc, oc + 0.55)), 0.2); } if (i === 1 && o === oilF[1]) o.scale.setScalar(lerp(0.5, 1.05, ease.back(seg(t, oc + 0.55, oc + 0.85), 2))); if (i === 0 && o === oilF[0]) o.position.y -= 0.05; if (o === oilF[0]) oilF[0].children.at(-1).visible = false;
      // water
      if (i < 2) { const w = t < wc + 0.55 ? pairs[i][1] : watF[i]; w.visible = t < F[i][5] + 0.1; w.position.copy(inPot(WX, t, i + 2)); w.rotation.y = Math.sin(t * 1.4) * 0.4; if (w === watF[1]) w.scale.setScalar(lerp(0.6, 1.1, ease.out(seg(t, wc + 0.55, wc + 1.0)))); }
      else if (t < wc + 0.45) { const w = pairs[2][1]; w.visible = true; w.position.copy(inPot(WX, t, 4)); w.position.y -= 0.08; w.scale.setScalar(lerp(0.17, 0.34, seg(t, wc, wc + 0.45))); }
    }

    let kick = [], tastingCam = null;
    if (step < 3) {
      const [s0, th, oc, ot, wc, wt, end] = F[step], mo = H.mouthOf(pal);
      if (t < oc) { // shows both pieces, says the name, tosses one into each pot
        const up = step === 0 ? 1 : ease.back(seg(t, s0, s0 + 0.4), 1.2), toss = seg(t, th, th + 0.12);
        const hands = [-1, 1].map((q, k) => { const side = q < 0 ? 'right' : 'left'; const hi = V(FX + q * 0.4, 1.17 + Math.sin(t * 7 + k) * 0.012 + toss * 0.1, 0.55), lo = V(FX + q * 0.38, TOP + 0.3, 0.52); const p = step === 0 ? hi.clone() : lo.clone().lerp(hi, up); if (t > th + 0.15) p.lerp(lo, ease.inOut(seg(t, th + 0.15, oc))); return H.reach(pal, side, p); });
        pairs[step].forEach((o, k) => { const h = hands[k].clone().add(V(0, step === 2 ? -0.02 : 0.03, 0.12)); const fromRow = V(ROWX[step] + (k - 0.5) * 0.08, restY(step), 1.07); const held = step === 0 ? h : arc(fromRow, h, ease.inOut(seg(t, s0, s0 + 0.4)), 0.1); const into = V(k ? WX : OX, PY + 0.14, 0.8); const u = seg(t, th, th + 0.35); if (u < 1) { o.visible = true; o.position.copy(u > 0 ? arc(held, into, u, 0.28) : held); o.rotation.set(0, 0, u * 6 * (k ? -1 : 1)); if (step === 1 && u === 0) o.rotation.z = (k ? -0.25 : 0.25); if (step === 2) o.scale.setScalar(u > 0 ? lerp(0.24, 0.19, u) : 0.24); if (step === 1) o.scale.setScalar(1.05); if (step === 0) o.scale.setScalar(1.35); if (step === 2) o.position.y -= 0.09; } });
        mood(t, t < th ? ['joy', 'smug', 'love'][step] : 'happy'); J.head.rotation.z = Math.sin(t * 5) * 0.04; J.head.rotation.y = t > th ? Math.sin((t - th) * 7) * 0.22 : 0;
        if (t > th + 0.3) { splashO.burst(t - th - 0.35, OX, SURF, 0.8, 0.22, TOP); splash.burst(t - th - 0.35, WX, SURF, 0.8, 0.22, TOP); }
        const u = step === 0 ? ease.out(seg(t, 0, 1.2)) : 1; tastingCam = [mix([0.02, 1.5, 4.8], WIDE[0], u), WIDE[1], 36];
      } else if (t < ot || (t >= wc && t < wt)) { // close-up of the pot
        const oil = t < ot, a = oil ? oc : wc, b = oil ? ot : wt, x = oil ? OX : WX, c = t - a;
        if (step < 2 || oil) { const [p, l] = potCam(x, seg(t, a, b)); tastingCam = [p, l, 30]; if (c > 0.55 && c < 0.9) starP = 0; }
        if (step === 0 && oil && c > 0.6) { starP = 1; starAt = V(OX, 0.95, 1.0); }
        if (step === 1) { if (oil) kick = [[oc + 0.55, 0.03, 0.4]]; }
        if (step === 2 && oil) { splashR.burst(c - 0.55, OX, SURF, 0.8, 0.12, TOP); st = seg(c, 0.5, 0.8) * 0.5; stAt = V(OX, SURF, 0.8); }
        if (oil) { splashO.burst((c - 0.05) % 0.55, OX, SURF - 0.02, 0.8, 0.16, SURF - 0.03); }
      }
      if (t >= ot && t < wc) { // taste: from the oil
        const c = t - ot, bite = step === 2 ? 0.35 : 0.4, near = ease.inOut(seg(c, 0.05, bite)) * (1 - seg(c, bite + 0.12, bite + 0.4)), bit = c > bite;
        const G = step === 0 ? { off: [0.03, 0, 0.11], dy: -0.26 } : step === 1 ? { off: [0.03, 0.07, 0.1], dy: -0.16 } : { off: [0.02, 0.19, 0.1], dy: -0.11 };
        const at = carry('right', V(FX - 0.34, 1.08, 0.66).lerp(V(mo.x - 0.11, mo.y + G.dy, mo.z + 0.1), near), G.off);
        if (step < 2) { const f = oilBite[step]; f.visible = true; f.position.copy(at); f.scale.setScalar(step === 0 ? 1.05 : 0.95); if (bit) crumbs.burst(c - bite, mo.x, mo.y, mo.z + 0.05, 0.3, TOP); }
        else { fork.visible = true; fork.position.copy(at); const L = 0.28 * (bit ? ease.out(seg(c, bite + 0.1, bite + 0.6)) : 0.6); strings.forEach((s, i) => { const len = Math.max(0.01, L * (0.8 + i * 0.2)); s.scale.y = len; s.position.y = 0.06 - len / 2; }); }
        if (step === 0) { show(crumbsM, bit); if (bit) J.head.rotation.z = Math.sin((c - bite) * 7) * 0.1; mood(t, c < bite ? 'joy' : c < 0.6 ? 'happy' : 'love'); if (c > 0.6) { starP = 1; starAt = V(mo.x, mo.y + 0.18, mo.z + 0.05); } }
        if (step === 1) { show(ouchM, bit); if (bit) { const k = Math.exp(-(c - bite) * 1.3); J.head.rotation.z = Math.sin(c * 24) * 0.1 * k; J.torso.rotation.z = Math.sin(c * 12) * 0.04 * k; H.reach(pal, 'left', V(FX + 0.36 + Math.sin(c * 30) * 0.05, 1.12, 0.56)); } mood(t, c < bite ? 'smug' : c < 1.45 ? 'pain' : 'teary'); }
        if (step === 2) { show(gooM, bit); if (bit) { J.head.rotation.z = Math.sin((c - bite) * 16) * 0.08 * Math.exp(-(c - bite) * 1.2); J.torso.rotation.x = -0.04; } mood(t, c < bite ? 'worried' : c < 0.7 ? 'sus' : 'pain'); }
        tastingCam = [mix(MED[0], [FX, 1.44, 3.75], ease.inOut(seg(c, 0.55, 0.85))), MED[1], 36]; if (step === 1) kick = [[ot + bite, 0.05, 0.5]];
      }
      if (t >= wt && step < 2) { // taste: from the water
        const c = t - wt, bite = 0.4, near = ease.inOut(seg(c, 0.05, bite)) * (1 - seg(c, bite + 0.12, bite + 0.4)), bit = c > bite;
        const f = watBite[step]; f.visible = true; f.position.copy(carry('left', V(FX + 0.34, 1.08, 0.66).lerp(V(mo.x + 0.11, mo.y - (step === 0 ? 0.21 : 0.16), mo.z + 0.1), near), [0.02, 0.05, 0.11])); f.scale.setScalar(step === 0 ? 1.05 : 1.15);
        if (step === 0) { show(mashM, bit); J.head.rotation.x = bit ? Math.sin((c - bite) * 14) * 0.035 * (1 - seg(c, 0.9, 1.1)) : 0; if (c > 1.05) { J.head.rotation.z = -0.13 * ease.inOut(seg(c, 1.05, 1.35)); } mood(t, c < bite ? 'happy' : c < 0.8 ? 'neutral' : 'deadpan'); }
        else { show(noodM, bit); if (c > 0.7) { const w = c - 0.7; J.torso.rotation.z = Math.sin(w * 8) * 0.07; J.head.rotation.z = Math.sin(w * 8 + 0.6) * 0.11; starP = 1; starAt = V(mo.x, mo.y + 0.18, mo.z + 0.05); } mood(t, c < bite ? 'joy' : c < 0.75 ? 'happy' : 'love'); }
        tastingCam = [mix(MED[0], [FX, 1.44, 3.75], ease.inOut(seg(c, 0.55, 0.85))), MED[1], 36];
      }
    }
    // ---------- the giant gummy bear ----------
    const G0 = F[2][4] + 0.45, big = watF[2], sitAt = V(-0.02, TOP + 0.01, 0.98);
    if (t >= G0) {
      const g1 = ease.back(seg(t, G0, G0 + 0.55), 1.6), hop = seg(t, G0 + 0.7, G0 + 1.2), gulp = ease.in(seg(t, 29.15, 29.5));
      big.visible = gulp < 1;
      big.position.copy(arc(V(WX, PY + 0.06, 0.8), sitAt, ease.inOut(hop), 0.35));
      const sc = lerp(0.34, 0.88, g1), wob = Math.sin(t * 11) * 0.05 * Math.exp(-Math.max(0, t - G0 - 1.2) * 2) * (t > G0 + 1.2 ? 1 : 0.3);
      big.rotation.set(0, 0, 0); big.scale.set(sc * (1 + wob), sc * (1 - wob), sc * (1 + wob));
      splash.burst(t - G0, WX, SURF, 0.8, 0.45, TOP);
      // he pulls it over and bites its ear
      const bd = t - F[2][5];
      earR.scale.set(1, 1, 0.7).multiplyScalar(bd > 0.62 ? 0.45 : 1); earR.position.y = bd > 0.62 ? 0.845 : 0.88; // the bitten stump stays on the head
      if (t < G0 + 1.4) { starP = 1; starAt = V(lerp(WX, 0, ease.inOut(hop)), 1.25, 1.05); }
    }
    if (t >= F[2][4] && step === 2) {
      const c = t - F[2][4];
      if (t < F[2][5]) { // close-up of the water: it grows and grows
        const u = ease.inOut(seg(c, 0.2, 0.7)), w = ease.inOut(seg(c, 0.9, 1.6));
        const p0 = potCam(WX, seg(c, 0, 0.45));
        tastingCam = [mix(mix(p0[0], [0.3, 1.6, 4.6], u), WIDE[0], w), mix(mix(p0[1], [0.3, 1.2, 0.8], u), WIDE[1], w), Math.round(lerp(30, 36, u) * 10) / 10];
        mood(t, c < 1.0 ? 'happy' : c < 1.7 ? 'shock' : 'joy'); if (c > 0.9) { J.torso.rotation.x = -0.08 * (1 - w); J.head.rotation.y = lerp(0.35, 0.05, w); }
        kick = [[G0, 0.06, 0.6], [G0 + 1.2, 0.05, 0.4]];
      } else { // hugs it and bites its ear
        const d = t - F[2][5], lean = ease.inOut(seg(d, 0.3, 0.55)) * (1 - ease.inOut(seg(d, 0.72, 0.98)));
        stand(pal, FX, PZ + 0.05, 0); J.torso.rotation.x = 0.2 * lean; J.head.rotation.x = 0.12 * lean; J.head.rotation.z = 0.2 * lean;
        pal.root.scale.y = palSY * (1 - 0.06 * lean); const m = H.mouthOf(pal); pal.root.position.x += (-0.23 - m.x) * lean; // he steps to the ear, the bear stays put (no passing through the pot)
        H.reach(pal, 'left', V(0.3, 0.92 + 0.12 * lean, 0.9)); H.reach(pal, 'right', V(-0.5, 0.92 + 0.12 * lean, 0.8));
        mood(t, d < 0.62 ? 'joy' : d < 0.8 ? 'happy' : 'love'); if (d > 1.0) { J.head.rotation.z = Math.sin((d - 1.0) * 8) * 0.1; starP = 1; starAt = V(FX, 1.55, 0.9); }
        tastingCam = [mix(WIDE[0], [0.02, 1.52, 4.6], ease.inOut(seg(d, 0, 0.5))), WIDE[1], 36];
      }
    }
    // ---------- Hussly: fishing in the water pot all the time ----------
    const bend = ease.inOut(seg(t, 27.0, 27.5)), pull = ease.back(seg(t, 27.75, 28.15), 2), back = ease.inOut(seg(t, 30.9, 31.7));
    const up = pull * (1 - back);
    const grip = H.reach(hero, 'right', V(0.55, 1.0 + 0.45 * up, 0.55));
    hero.root.updateMatrixWorld(true);
    const nib = (a) => Math.sin(t * 40) * 0.014 * a;
    const twitch = (t > 5.45 && t < 5.9) || (t > 13.5 && t < 13.95) ? 1 : 0;
    const tip = V(WX + 0.1, 1.27, 0.76).lerp(V(WX + 0.04, 1.03, 0.82), bend * (1 - pull)).lerp(V(0.66, 1.9, 0.3), up);
    tip.y += nib(twitch + bend * (1 - pull) * 2);
    rodA(grip.clone().add(V(0.02, -0.03, 0.09)), tip);
    const bob = V(WX + 0.07, SURF + 0.008 + Math.sin(t * 3) * 0.006 - (twitch ? 0.035 * Math.abs(Math.sin(t * 14)) : 0) - 0.07 * bend, 0.83);
    const emerge = seg(t, 28.1, 28.6), dive = ease.in(seg(t, 29.95, 30.55));
    const fishOut = t >= 28.1 && t < 30.55;
    bobber.visible = !fishOut && !(t >= 30.55 && t < 30.9) && !(t > F[2][4] + 0.4 && t < G0 + 1.0); bobber.position.copy(bob);
    if (t > 30.9) bobber.position.copy(arc(V(WX + 0.3, 1.25, 0.65), bob, seg(t, 30.9, 31.6), 0.25));
    line(tip, bobber.visible ? bobber.position : V(WX, fishOut ? 1.0 : SURF, 0.82));
    hero.joints.head.rotation.x = 0.16 * (1 - up); hero.joints.head.rotation.y = 0.05;
    H.reach(hero, 'left', V(1.0, 0.8, 0.4));
    if (fishOut) {
      fish.visible = true;
      const over = V(0.45, 1.56, 1.0), p0 = V(WX, PY + 0.15, 0.8);
      const pos = p0.clone().lerp(over, ease.out(emerge)); pos.y += Math.sin(emerge * Math.PI) * 0.25; pos.lerp(p0, dive);
      fish.position.copy(pos);
      const sc = lerp(0.25, 1.05, ease.back(emerge, 1.6)) * lerp(1, 0.2, dive);
      const turn = ease.inOut(seg(t, 28.65, 29.05)) * (1 - ease.inOut(seg(t, 29.6, 29.95)));
      const th = Math.PI / 2 + turn * 2.15 + Math.sin(t * 14) * 0.06 - dive * Math.PI;
      fish.rotation.set(0, 0, th); fish.scale.set(sc, sc * (Math.cos(th) < -0.3 ? -1 : 1), sc);
      const open = t < 29.45 ? seg(t, 28.7, 29.0) : 1 - seg(t, 29.45, 29.55); mouthF.scale.setScalar(lerp(0.5, 1.45, open)); lip.scale.setScalar(lerp(0.65, 1.5, open));
      if (t > 29.55) fish.scale.z *= 1.3;
      const gulp = ease.in(seg(t, 29.15, 29.5));
      if (gulp > 0 && gulp < 1) { const mw = pos.clone().add(V(Math.cos(th) * 0.43 * sc, Math.sin(th) * 0.43 * sc, 0)); big.position.copy(sitAt).lerp(mw, gulp); big.scale.setScalar(0.88 * (1 - gulp * 0.85)); }
    }
    if (!(t > 31.4)) splash.burst(t >= 30.5 ? t - 30.5 : t >= 28.1 ? t - 28.1 : t >= G0 && t < 28 ? t - G0 : t > F[step < 3 ? step : 2][1] + 0.35 && t < F[step < 3 ? step : 2][2] + 0.4 ? t - F[step][1] - 0.35 : -1, WX, SURF, 0.8, t >= 28.1 ? 0.5 : t >= G0 ? 0.4 : 0.22, TOP);
    // ---------- ending faces ----------
    if (step === 3) {
      const s = t - END;
      stand(pal, FX - 0.2 * ease.inOut(seg(t, 28.1, 28.4)) * (1 - ease.inOut(seg(t, 29.8, 30.3))), PZ, 0);
      if (t < 27.2) { const w = Math.sin(t * 13) * 0.07; H.reach(pal, 'left', V(FX + 0.55, 1.6 + w, 0.35)); H.reach(pal, 'right', V(FX - 0.55, 1.6 - w, 0.35)); J.head.rotation.z = Math.sin(t * 7) * 0.1; }
      else { restArm('left'); restArm('right'); }
      if (t > 29.6) { const k = ease.inOut(seg(t, 29.6, 29.85)); const d2 = k * (1 - ease.inOut(seg(t, 31.2, 31.6))); H.reach(pal, 'left', V(FX + 0.55, lerp(0.75, 1.02, d2), 0.3)); H.reach(pal, 'right', V(FX - 0.62, lerp(0.75, 1.02, d2), 0.3)); }
      J.head.rotation.y = 0.35 * ease.inOut(seg(t, 27.15, 27.45)) * (1 - ease.inOut(seg(t, 29.5, 29.8))) + 0.4 * ease.inOut(seg(t, 31.7, 32.1));
      mood(t, t < 27.2 ? 'joy' : t < 28.1 ? 'sus' : t < 29.45 ? 'terror' : t < 30.5 ? 'cry' : t < 31.8 ? 'teary' : 'deadpan');
      const w = ease.inOut(seg(t, 26.9, 27.5)); tastingCam = [mix([0.02, 1.52, 4.6], [0.05, 1.62, 5.2], w), mix(WIDE[1], [0.05, 1.24, 0.4], w), 36];
      kick = [[28.1, 0.09, 0.7], [29.5, 0.06, 0.4], [30.5, 0.06, 0.4]];
      post.flash = t > 28.1 && t < 28.3 ? 0.2 * (1 - seg(t, 28.1, 28.3)) : 0;
    }
    const [p, l, fov] = tastingCam || [WIDE[0], WIDE[1], 36]; cam(t, p, l, fov, kick);
    stars.update(t, starAt.x, starAt.y, starAt.z, 0.3, starP);
    steam.update(t, OX, SURF + 0.02, 0.8, t > F[0][1] ? 0.22 : 0, 0.4, 0.08, 0.1); steam2.update(t, stAt.x, stAt.y + 0.05, stAt.z, st, 0.4, 0.08, 0.14);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.22, 0.45, 0.92], exposure: 1.02 };
}
