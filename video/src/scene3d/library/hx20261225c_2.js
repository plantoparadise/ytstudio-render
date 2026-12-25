// "Chicken 1s 1m 10m 1h": four raw drumsticks stand ready, a grill burns behind, Hussly waters an empty flower pot since frame 0.
// Raw slime -> rubber that snaps on his nose -> perfect -> black stone. Hussly plants the black one: a chicken tree grows.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, noise1 } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, put = H.put, std = H.std, box = H.box;
  let sd = 4242; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);

  // ================= the place: a sunny garden with bunting, flowers and a red grill =================
  const set = H.yard(), light = set.light;
  { const BC = ['#ff4a3c', '#ffd23c', '#2fa8ff', '#4cc46a', '#ff7ad0'].map((c) => std(c, { side: THREE.DoubleSide, emissive: c, emissiveIntensity: 0.15 }));
    const tri = new THREE.Shape(); tri.moveTo(-0.1, 0); tri.lineTo(0.1, 0); tri.lineTo(0, -0.22); tri.closePath(); const tg = new THREE.ShapeGeometry(tri);
    for (let i = 0; i < 17; i++) { const x = -2.2 + i * 0.275, y = 2.55 - Math.sin((i / 16) * Math.PI) * 0.22; put(set.group, tg, BC[i % 5], x, y, -2.4); put(set.group, box(0.29, 0.012, 0.012, 0.004), std('#f4f1ea'), x, y + 0.005, -2.4); }
    const stem = std('#3f8f46'), mid = std('#ffd23c');
    for (let i = 0; i < 46; i++) { const x = -3.4 + rnd() * 6.8, z = -3.7 + rnd() * 1.7, h = 0.2 + rnd() * 0.22; put(set.group, new THREE.CylinderGeometry(0.012, 0.012, h, 5), stem, x, h / 2, z); const f = put(set.group, new THREE.SphereGeometry(0.075, 10, 8), BC[i % 5], x, h, z); f.scale.z = 0.45; put(set.group, new THREE.SphereGeometry(0.03, 8, 6), mid, x, h, z + 0.04); } }
  // ---------- kettle grill (visible from frame 0; the close-ups look at it) ----------
  const GX = -0.9, GZ = -1.35, GY = 0.92;
  { const g = H.group(); g.position.set(GX, 0, GZ); const red = std('#d8302a', { roughness: 0.25, metalness: 0.25 }), dk = std('#24252b', { metalness: 0.5, roughness: 0.4 });
    put(g, new THREE.SphereGeometry(0.42, 32, 16, 0, 6.2832, Math.PI / 2, Math.PI / 2), std('#d8302a', { roughness: 0.25, metalness: 0.25, side: THREE.DoubleSide }), 0, GY, 0);
    put(g, new THREE.TorusGeometry(0.42, 0.022, 10, 40), dk, 0, GY, 0).rotation.x = Math.PI / 2;
    put(g, new THREE.CylinderGeometry(0.39, 0.39, 0.01, 30), std('#3a140a', { emissive: '#ff4a0a', emissiveIntensity: 0.9 }), 0, GY - 0.08, 0);
    for (let i = -4; i <= 4; i++) { const w = 2 * Math.sqrt(0.41 * 0.41 - (i * 0.085) ** 2); put(g, new THREE.CylinderGeometry(0.008, 0.008, w, 6), dk, 0, GY + 0.01, i * 0.085).rotation.z = Math.PI / 2; }
    for (const [x, z] of [[-0.25, 0.18], [0.25, 0.18], [0, -0.28]]) { const l = put(g, new THREE.CylinderGeometry(0.022, 0.022, 0.66, 8), dk, x, 0.31, z); l.rotation.set(-z * 0.3, 0, x * 0.3); }
    for (const x of [-0.25, 0.25]) put(g, new THREE.CylinderGeometry(0.07, 0.07, 0.05, 16), dk, x * 1.35, 0.06, 0.2).rotation.x = Math.PI / 2; }
  const grillFire = H.fire(0.36, { logs: false }); grillFire.position.set(GX, GY - 0.08, GZ - 0.06);

  // ================= table =================
  const TOP = 0.5, TZ = 0.86, PZ = 0.22;
  { const t = H.table({ x: 0.1, y: TOP - 0.012, z: TZ, w: 1.9, d: 0.6 });
    const ck = H.tex(256, 256, (g, w) => { g.fillStyle = '#2f86d0'; g.fillRect(0, 0, w, w); g.fillStyle = 'rgba(255,255,255,.34)'; for (let i = 0; i < 8; i += 2) { g.fillRect(i * 32, 0, 32, w); g.fillRect(0, i * 32, w, 32); } }, [3, 1]);
    const cloth = std('#ffffff', { map: ck, roughness: 0.95 }); put(t, box(1.94, 0.024, 0.64, 0.01), cloth, 0, TOP - 0.01, 0); put(t, box(1.94, 0.14, 0.012, 0.004), cloth, 0, TOP - 0.08, 0.325); }

  // ================= drumsticks: origin = where the hand holds the bone, meat grows along +y =================
  const KEYS = ['#f4868f', '#f2d3a6', '#e2861c', '#191210'], cache = {};
  function skinTex(u) { const k = Math.round(u * 8); if (cache[k]) return cache[k]; const v = k / 8, i = Math.min(2, Math.floor(v)), col = new THREE.Color(KEYS[i]).lerp(new THREE.Color(KEYS[i + 1]), v - i);
    let s = 900 + k; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    return (cache[k] = H.tex(256, 256, (g, w) => { g.fillStyle = col.getStyle(); g.fillRect(0, 0, w, w);
      if (v < 0.6) { for (let n = 0; n < 26; n++) { g.strokeStyle = 'rgba(255,240,230,.55)'; g.lineWidth = 2 + r() * 4; const x = r() * w, y = r() * w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y + r() * 30, x + 34, y + r() * 12); g.stroke(); } }
      else if (v < 1.5) { for (let n = 0; n < 380; n++) { g.fillStyle = n % 2 ? 'rgba(255,255,240,.6)' : 'rgba(180,120,80,.3)'; g.beginPath(); g.arc(r() * w, r() * w, 1.5 + r() * 2.5, 0, 7); g.fill(); } }
      else if (v < 2.5) { for (let n = 0; n < 420; n++) { g.fillStyle = ['rgba(120,55,8,.55)', 'rgba(255,200,80,.7)', 'rgba(175,90,12,.55)'][n % 3]; g.beginPath(); g.arc(r() * w, r() * w, 2 + r() * 6, 0, 7); g.fill(); } }
      else { for (let n = 0; n < 200; n++) { g.fillStyle = n % 2 ? 'rgba(90,80,78,.5)' : 'rgba(0,0,0,.6)'; g.beginPath(); g.arc(r() * w, r() * w, 3 + r() * 9, 0, 7); g.fill(); } for (let n = 0; n < 9; n++) { let x = r() * w, y = r() * w; g.strokeStyle = 'rgba(255,110,30,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 3; q++) { x += (r() - 0.5) * 40; y += (r() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); } } }));
  }
  const PROF = [[0.001, 0.085], [0.03, 0.09], [0.042, 0.13], [0.062, 0.17], [0.092, 0.215], [0.11, 0.27], [0.106, 0.32], [0.082, 0.362], [0.045, 0.388], [0.001, 0.396]].map(([x, y]) => new THREE.Vector2(x, y));
  const boneM = std('#fff6e0', { roughness: 0.45 }), inner = std('#fbe3c0', { roughness: 0.6 });
  function meatGeo(bitten) { const g = new THREE.LatheGeometry(PROF, 30); if (!bitten) return g; const p = g.attributes.position, c = new THREE.Vector3(-0.07, 0.34, 0.07), q = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); const d = q.distanceTo(c); if (d < 0.11) { q.sub(c).multiplyScalar(0.11 / Math.max(d, 0.001)).add(c); p.setXYZ(i, q.x, q.y, q.z); } } g.computeVertexNormals(); return g; }
  const FULL = meatGeo(false), BIT = meatGeo(true);
  function drumstick(p = scene) {
    const g = H.group(p), m = std('#ffffff', { roughness: 0.3, side: THREE.DoubleSide }); const meat = put(g, FULL, m);
    put(g, new THREE.CylinderGeometry(0.022, 0.025, 0.14, 12), boneM, 0, 0.035, 0); for (const s of [-1, 1]) put(g, new THREE.SphereGeometry(0.031, 14, 10), boneM, s * 0.022, -0.04, 0);
    const ch = H.group(g); for (const [x, y, z, r] of [[-0.035, 0.335, 0.04, 0.045], [-0.02, 0.36, 0.02, 0.028], [-0.055, 0.29, 0.045, 0.026]]) put(ch, new THREE.SphereGeometry(r, 12, 10), inner, x, y, z);
    g.cook = (u) => { const t = skinTex(u); if (m.map !== t) { m.map = m.bumpMap = t; m.needsUpdate = true; } m.bumpScale = u > 0.6 ? 3 : 0.6; m.roughness = u < 0.5 ? 0.2 : u < 1.5 ? 0.45 : u < 2.5 ? 0.35 : 0.85; m.emissive.set(u < 0.5 ? '#3a0c10' : u < 2.5 ? '#1c0e00' : '#000000'); inner.color.set('#fbe3c0'); };
    g.bite = (b, col) => { meat.geometry = b ? BIT : FULL; ch.visible = !!b; if (b && col) ch.children.forEach((c) => { c.material = col; }); };
    g.cook(0); g.bite(false); return g;
  }
  const RAWIN = std('#ff6f86', { roughness: 0.25, emissive: '#5a0a18', emissiveIntensity: 0.5 }), PALEIN = std('#ffc4bd', { roughness: 0.4 }), BLACKIN = std('#2a201c', { roughness: 0.9 });
  const fist = H.group(); { const sk = std('#dba673', { roughness: 0.7 }); put(fist, box(0.105, 0.075, 0.1, 0.03), sk, 0, -0.012, 0); for (let i = 0; i < 3; i++) put(fist, box(0.03, 0.068, 0.03, 0.014), sk, -0.033 + i * 0.033, -0.014, 0.055); put(fist, new THREE.CapsuleGeometry(0.019, 0.045, 4, 10), sk, 0.045, 0.022, 0.045).rotation.z = 1.25; }
  const arm = H.group(); { put(arm, box(0.085, 0.3, 0.085, 0.035), std('#dba673', { roughness: 0.7 }), 0, 0.15, 0); put(arm, box(0.12, 0.45, 0.12, 0.04), std('#9c5a38', { roughness: 0.95 }), 0, 0.5, 0); }
  const holdIt = (p) => { fist.visible = true; fist.position.copy(p.position); fist.quaternion.copy(p.quaternion); };
  // blocks with the times
  const NAMES = ['1s', '1m', '10m', '1h'], X = [-0.48, -0.16, 0.17, 0.52], BH = 0.14;
  X.forEach((x, i) => { const g = H.group(); g.position.set(x, TOP, TZ); put(g, box(0.27, BH, 0.18, 0.035), std('#8a5a32', { roughness: 0.6 }), 0, BH / 2, 0);
    const lt = H.tex(192, 112, (c, w, h) => { c.fillStyle = '#fff6e2'; c.fillRect(0, 0, w, h); c.fillStyle = i === 3 ? '#d5201c' : '#2a2018'; c.font = '900 78px Fredoka, Baloo, Arial Rounded MT Bold, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(NAMES[i], w / 2, h / 2 + 5); });
    const l = put(g, new THREE.PlaneGeometry(0.21, 0.115), std('#ffffff', { map: lt, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0.3 }), 0, BH / 2, 0.0915); l.castShadow = false; });
  const legs = X.map(() => drumstick());
  const blockPos = (i) => V(X[i], TOP + BH + 0.045, TZ);
  const onBlock = (i) => { const p = legs[i]; p.position.copy(blockPos(i)); p.rotation.set(0, 0, -0.16); };

  // ================= people =================
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);

  // ---------- the flower pot on a stool, the watering can, the chicken tree ----------
  const POT = V(0.5, 1.1, -0.2);
  { const g = H.group(); g.position.set(POT.x, 0, POT.z); const w = std('#c58a4e'); put(g, new THREE.CylinderGeometry(0.2, 0.2, 0.06, 24), w, 0, 0.8, 0); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; const l = put(g, new THREE.CylinderGeometry(0.025, 0.025, 0.8, 8), w, Math.cos(a) * 0.14, 0.39, Math.sin(a) * 0.14); l.rotation.set(-Math.sin(a) * 0.1, 0, Math.cos(a) * 0.1); }
    const tc = std('#e8743a', { roughness: 0.7 }); put(g, new THREE.CylinderGeometry(0.18, 0.125, 0.25, 28), tc, 0, 0.955, 0); put(g, new THREE.CylinderGeometry(0.205, 0.205, 0.06, 28), tc, 0, 1.075, 0); put(g, new THREE.CylinderGeometry(0.18, 0.18, 0.012, 28), std('#4a2a18', { roughness: 1 }), 0, 1.108, 0); }
  const can = H.group(); { const m = std('#19b5a8', { roughness: 0.3, metalness: 0.3 }); put(can, new THREE.CylinderGeometry(0.1, 0.11, 0.17, 24), m); put(can, new THREE.TorusGeometry(0.075, 0.017, 10, 24, Math.PI), m, -0.02, 0.085, 0); const s = put(can, new THREE.CylinderGeometry(0.018, 0.028, 0.22, 12), m, 0.17, 0.04, 0); s.rotation.z = -1.0; put(can, new THREE.CylinderGeometry(0.048, 0.022, 0.05, 16), m, 0.27, 0.1, 0).rotation.z = -1.0; }
  const water = std('#4fc3ff', { roughness: 0.08, emissive: '#2aa0ff', emissiveIntensity: 0.6 });
  const rain = Array.from({ length: 22 }, (_, i) => { const o = put(scene, new THREE.SphereGeometry(0.014, 8, 6), water); o.k = [rnd(), rnd()]; o.scale.y = 1.6; return o; });
  const tree = H.group(); tree.position.copy(POT);
  const fruit = [];
  { const bark = std('#8a5a32', { roughness: 0.9 }); const trunk = put(tree, new THREE.CylinderGeometry(0.05, 0.1, 0.72, 12), bark, 0, 0.34, 0);
    for (const s of [-1, 1]) { const b = put(tree, new THREE.CylinderGeometry(0.025, 0.045, 0.36, 8), bark, s * 0.12, 0.6, 0); b.rotation.z = -s * 0.85; }
    const lm = ['#3fa648', '#58bf4f', '#2f8f43'].map((c) => std(c, { roughness: 0.85 }));
    [[0, 0.92, 0, 0.3], [-0.27, 0.82, 0, 0.22], [0.27, 0.82, 0, 0.22], [-0.15, 1.02, 0.02, 0.2], [0.17, 1.03, 0, 0.2], [0, 0.78, -0.12, 0.25]].forEach(([x, y, z, r], i) => put(tree, new THREE.IcosahedronGeometry(r, 2), lm[i % 3], x, y, z));
    for (const [x, y, z] of [[-0.37, 0.66, 0.16], [-0.16, 0.73, 0.3], [0.1, 0.66, 0.3], [0.34, 0.72, 0.2], [0.0, 0.96, 0.33], [-0.24, 1.0, 0.24], [0.26, 0.98, 0.23], [0.44, 0.9, 0.05], [-0.46, 0.88, 0.04]]) { const f = drumstick(tree); f.cook(2); f.position.set(x, y, z); f.rotation.set(Math.PI, 0, x * 0.5); fruit.push(f); put(tree, new THREE.CylinderGeometry(0.007, 0.007, 0.09, 5), bark, x, y + 0.08, z - 0.01); }
  }

  // ================= marks and effects =================
  const onHead = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); pal.parts.head.add(o); return o; };
  const softT = H.tex(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.45, 'rgba(255,255,255,.4)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  // 1s: pink slime on the chin
  const slime = [[-0.2, -0.5, 0.11, 1.0], [-0.28, -0.62, 0.065, 1.7], [-0.06, -0.55, 0.06, 1.2]].map(([x, y, r, s]) => { const o = onHead(new THREE.SphereGeometry(r, 16, 12), RAWIN, x, y, 0.65); o.scale.set(1, s, 0.45); return o; });
  // 1m: a red swollen nose
  const nose = onHead(new THREE.SphereGeometry(0.11, 20, 14), std('#ff3b30', { roughness: 0.3, emissive: '#b01008', emissiveIntensity: 0.55 }), 0, -0.1, 0.68);
  // 10m: golden crumbs
  const crumbM = std('#f0a830', { roughness: 0.5, emissive: '#6a3a00', emissiveIntensity: 0.4 });
  const face = [[-0.3, -0.45, 0.05], [-0.18, -0.55, 0.038], [0.28, -0.47, 0.045], [0.37, -0.33, 0.03], [0.14, -0.58, 0.03], [-0.42, -0.3, 0.028]].map(([x, y, r]) => onHead(new THREE.DodecahedronGeometry(r), crumbM, x, y, 0.655));
  const sootT = H.tex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); for (let i = 0; i < 26; i++) { const x = 64 + Math.cos(i * 2.4) * (i * 1.7), y = 64 + Math.sin(i * 2.4) * (i * 1.1), q = g.createRadialGradient(x, y, 0, x, y, 18); q.addColorStop(0, 'rgba(15,10,8,.6)'); q.addColorStop(1, 'rgba(15,10,8,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } });
  const sootM = new THREE.MeshBasicMaterial({ map: sootT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 });
  const soot = [[-0.43, -0.22, 0.42, 0.34], [0.45, -0.2, 0.4, 0.42], [-0.3, -0.56, 0.4, 0.22]].map(([x, y, w, h]) => onHead(new THREE.PlaneGeometry(w, h), sootM, x, y, 0.648));
  const skins = []; pal.parts.head.traverse((o) => { if (o.isMesh && o.material?.color && !Array.isArray(o.material) && o.material.color.getHexString() === new THREE.Color('#dba673').getHexString()) { o.material = o.material.clone(); skins.push([o.material, o.material.color.clone()]); } });
  const GREEN = new THREE.Color('#8ab53a'), setGreen = (u) => skins.forEach(([m, c]) => m.color.copy(c).lerp(GREEN, u));
  const gum = put(scene, new THREE.CylinderGeometry(1, 1, 1, 10), PALEIN);
  const smoke = H.puffs(16, '#55545c'), fireSmoke = H.puffs(8, '#d8d8e0'), wind = H.puffs(10, '#eaf6ff'), drip = H.bits(12, '#ff7f90', 0.014), crumbs = H.bits(16, '#e89a24', 0.018), black = H.bits(14, '#1c1412', 0.018), dirt = H.bits(16, '#5a3320', 0.022), stars = H.sparkles(10);
  const flare = H.fire(0.3, { logs: false });

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.001 };
  const cam = (t, p, l, fov, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); };
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const WIDE = [[0.02, 1.32, 4.75], [0.02, 1.14, 0]], MED = [[-0.03, 1.36, 3.9], [-0.03, 1.29, 0]], CLOSE = [[-0.03, 1.4, 3.45], [-0.03, 1.34, 0]];
  const UP = V(0, 1, 0), aim = (o, dir) => o.quaternion.setFromUnitVectors(UP, dir.clone().normalize());
  const holdAt = V(-0.5, 1.13, 0.55), showDir = V(-0.12, 1, 0.05);
  const pop = (u) => (u <= 0 ? 0.001 : u >= 1 ? 1 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);
  const inHand = (h) => h.clone().add(V(0, 0.045, 0.1)); // bone in front of the arm end, so the fist closes on it
  const rest = (side) => H.reach(pal, side, V(side === 'left' ? 0.36 : -0.36, TOP + 0.08, 0.56));
  // drumstick in his right hand (screen left); u = 0 shown beside the face, 1 = the meat at the mouth
  function grip(p, u) {
    const mo = H.mouthOf(pal), dM = V(0.97, 0.2, -0.1).normalize(), at = mo.clone().add(V(-0.07, -0.19, 0.1)).addScaledVector(dM, -0.29);
    const pos = holdAt.clone().lerp(at, u), h = H.reach(pal, 'right', pos);
    p.position.copy(inHand(h)); p.scale.setScalar(1.18); aim(p, showDir.clone().normalize().lerp(dM, u)); holdIt(p);
  }

  // step times: start, close-up, bite
  const T = [2.0, 8.2, 15.0, 22.6], CU = [[3.9, 5.0], [10.1, 11.3], [17.0, 18.6], [24.6, 26.0]], B = [5.6, 11.9, 19.3, 29.0], TE = 30.8;

  // Hussly waters his empty pot
  function watering(t, x, z, ry, on) {
    stand(hero, x, z, ry); hero.applyIdleBreathing(t, 3);
    H.reach(hero, 'right', V(POT.x + 0.14, POT.y + 0.16, POT.z + 0.05)); const h = H.hand(hero, 'right');
    can.visible = true; can.position.set(h.x - 0.04, h.y - 0.02, h.z + 0.07);
    const yaw = Math.atan2(-(POT.z - can.position.z), POT.x - can.position.x); can.rotation.set(0, yaw, -0.5 * on, 'YXZ');
    hero.joints.head.rotation.set(0.2, -0.25, 0);
    can.updateMatrixWorld(true); const tip = can.localToWorld(V(0.29, 0.11, 0));
    rain.forEach((d) => { const u = (t * 1.7 + d.k[0]) % 1; d.visible = on > 0.3; d.position.copy(tip).lerp(V(POT.x + (d.k[1] - 0.5) * 0.16, POT.y, POT.z + (d.k[0] - 0.5) * 0.12), u); d.position.y += Math.sin(u * Math.PI) * 0.05; });
  }

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, aperture: 0.001 });
    light.set(1); setGreen(0); fist.visible = arm.visible = false; gum.visible = false; can.visible = false; rain.forEach((d) => { d.visible = false; });
    [drip, crumbs, black, dirt].forEach((b) => b.burst(-1, 0, 0, 0)); flare.update(t, 0); flare.visible = false; flare.light.intensity = 0;
    pal.hat.rotation.z = 0.05;
    slime.forEach((o) => { o.visible = false; }); nose.visible = false; face.forEach((o) => { o.visible = false; }); soot.forEach((o) => { o.visible = false; });
    tree.visible = false;
    grillFire.update(t, 0.55); grillFire.light.intensity = 0.7;
    const step = t < T[0] ? -1 : t < T[1] ? 0 : t < T[2] ? 1 : t < T[3] ? 2 : t < TE ? 3 : 4;
    legs.forEach((p, i) => { p.visible = i > step; p.scale.setScalar(1); p.cook(0); p.bite(false); onBlock(i); });
    let sm = 0, smP = V(0, 0, 0), sfire = 0, st = 0, stP = V(0, 0, 0), stR = 0.2;
    fireSmoke.update(t, GX, GY + 0.2, GZ, 0.4, 0.6, 0.12, 0.16);

    const pourU = (a) => { let u = 0; for (const [s, e] of a) u = Math.max(u, seg(t, s, s + 0.25) * (1 - seg(t, e - 0.25, e))); return u; };
    if (step < 4) watering(t, 0.8, -0.55, -0.35, pourU([[-1, 1.9], [6.4, 8.0], [13.2, 14.8], [20.4, 22.2]]));

    if (step < 0) { // ---- frame 0: the raw one flops and splats right in front of his nose
      stand(pal, 0, PZ, 0); pal.applyIdleBreathing(t, 1); const J = pal.joints;
      const p = legs[0], flop = Math.sin(t * 17 + 1.3) * Math.exp(-t * 2.4);
      const lift = 1 - ease.inOut(seg(t, 1.25, 1.75));
      if (lift > 0) { const h = H.reach(pal, 'right', V(-0.46, 0.99, 0.68).lerp(V(X[0] - 0.02, TOP + 0.3, 0.7), 1 - lift)); p.position.copy(blockPos(0)).lerp(inHand(h), lift); p.rotation.set(0, 0, lerp(-0.16, -0.36, lift) + flop * 0.42 * lift); p.scale.setScalar(1 + 0.22 * lift); holdIt(p); } else rest('right');
      rest('left'); if (lift < 0.02) fist.visible = false;
      for (const a of [0.03, 0.55]) if (t > a && t < a + 0.7) drip.burst(t - a, p.position.x + 0.22, p.position.y + 0.1, p.position.z + 0.05, 0.3, TOP);
      J.head.rotation.y = lerp(-0.28, 0, seg(t, 1.3, 1.8)); J.head.rotation.z = 0.08 * (1 - seg(t, 1.2, 1.6)); J.torso.rotation.x = -0.07 * (1 - seg(t, 0.9, 1.4));
      mood(t, t < 1.15 ? 'shock' : 'joy');
      const u = ease.inOut(seg(t, 0.9, 1.9)); cam(t, mix([-0.1, 1.36, 3.75], WIDE[0], u), mix([-0.1, 1.24, 0.2], WIDE[1], u), 36, [[0.08, 0.035, 0.4]]);
    } else if (step < 4) {
      const s = t - T[step], p = legs[step], [ca, cb] = CU[step], b = B[step], c = t - b;
      p.visible = true;
      stand(pal, 0, PZ, 0); pal.applyIdleBreathing(t, 1); const J = pal.joints;
      const done = [0.0, 1.0, 2.0, 3.0][step];
      if (t < ca) { // picks it up, shows it, says the time
        const grab = ease.inOut(seg(s, 0, 0.3)), lift = ease.inOut(seg(s, 0.3, 0.65));
        const home = V(-0.36, TOP + 0.08, 0.56), hand = home.clone().lerp(blockPos(step), grab).lerp(holdAt, lift); const h = H.reach(pal, 'right', hand); rest('left');
        if (lift > 0) { p.position.copy(blockPos(step)).lerp(inHand(h), lift); p.scale.setScalar(1 + 0.18 * lift); p.rotation.set(0, 0, lerp(-0.16, 0.1, lift) + (step === 0 ? Math.sin(t * 13) * 0.09 * lift : 0)); if (lift > 0.8) holdIt(p); }
        mood(t, ['joy', 'happy', 'smug', 'blank'][step]);
        J.head.rotation.y = lerp(-0.25, -0.1, lift); J.head.rotation.z = [0.07, -0.09, 0.1, 0.02][step] * lift; J.head.rotation.x = step === 3 ? 0.12 * lift : 0;
        const u = ease.inOut(seg(s, 0.3, 1.1)); cam(t, mix(WIDE[0], [-0.09, 1.33, 4.2], u), mix(WIDE[1], [-0.09, 1.2, 0], u), 36);
      } else if (t < cb) { // close-up on the grill: it keeps changing
        const u = seg(t, ca, cb), cc = t - ca;
        const target = [0.0, 1.0, 2.0, 3.0][step];
        const stage = step === 0 ? 0 : step === 1 ? u : step === 2 ? lerp(0.6, 2, seg(u, 0, 0.75)) : lerp(1.6, 3, seg(u, 0.05, 0.75));
        p.cook(stage);
        const turn = Math.sin(cc * 3.2) * 0.2;
        p.position.set(GX + 0.13, GY + 0.2 + Math.sin(cc * 5) * 0.012, GZ + 0.12); aim(p, V(-0.82, 0.5 + turn * 0.3, 0)); p.rotateY(cc * 1.3);
        holdIt(p); arm.visible = true; arm.position.copy(p.position).add(V(0.02, -0.015, 0)); aim(arm, V(0.55, -0.5, 0.55));
        grillFire.update(t, [0.35, 0.45, 0.5, 0.75][step] * (step === 0 ? seg(cc, 0, 0.2) : 1)); grillFire.light.intensity = 1.2;
        if (step === 0 && cc > 0.55) { p.position.y += Math.sin(cc * 30) * 0.008; drip.burst(cc - 0.55, GX - 0.12, GY + 0.33, GZ + 0.15, 0.2, GY); }
        if (step === 2 && u > 0.6) { st = 0.8; stP = V(GX - 0.08, GY + 0.36, GZ + 0.3); stR = 0.22; }
        if (step === 3) { sm = seg(u, 0.2, 0.6); smP = V(GX - 0.1, GY + 0.33, GZ + 0.12); sfire = seg(u, 0.5, 0.8); flare.visible = true; flare.position.set(GX - 0.11, GY + 0.22, GZ + 0.16); flare.scale.setScalar(0.5 + sfire * 0.3); flare.update(t * 1.5, sfire * 0.8); }
        post.aperture = 0.0005;
        cam(t, [GX - 0.02, 1.5, GZ + lerp(2.15, 1.85, u)], [GX + 0.02, GY + 0.27, GZ], 33);
      } else if (step === 0) { // raw: slimy, green
        p.cook(0);
        const toM = ease.inOut(seg(t, cb + 0.1, b)) * (1 - ease.inOut(seg(c, 0.2, 0.45))); p.bite(c > 0, RAWIN); grip(p, toM); rest('left');
        const mo = H.mouthOf(pal);
        if (c > 0) drip.burst(c, mo.x - 0.05, mo.y, mo.z + 0.05, 0.3, TOP);
        if (c > 0.05) slime.forEach((o) => { o.visible = true; });
        const g = seg(c, 0.3, 0.8); setGreen(g * 0.8);
        if (g > 0) { const yk = Math.sin(c * 14) * (1 - seg(c, 1.7, 2.1)); J.head.rotation.y = yk * 0.18; J.head.rotation.x = 0.05; H.reach(pal, 'left', V(0.42 + yk * 0.05, 1.05, 0.7)); }
        mood(t, c < -0.5 ? 'happy' : c < 0.05 ? 'joy' : c < 0.3 ? 'blank' : 'pain');
        const z = ease.inOut(seg(c, 0.25, 0.6)); cam(t, mix(MED[0], CLOSE[0], z), mix(MED[1], CLOSE[1], z), lerp(36, 33, z));
      } else if (step === 1) { // pale: rubber. It stretches, then snaps back on his nose
        p.cook(1);
        const toM = ease.inOut(seg(t, cb + 0.1, b)), pull = ease.in(seg(c, 0.12, 0.75)), snap = seg(c, 0.8, 0.9), bounce = seg(c, 0.95, 1.35);
        p.bite(c > 0, PALEIN); grip(p, toM); rest('left');
        if (c > 0.12) {
          const mo = H.mouthOf(pal), bitePt = p.localToWorld.bind(p); p.updateMatrixWorld(true);
          if (snap <= 0) { p.position.add(V(-0.3 * pull, -0.1 * pull, 0.06 * pull)); H.reach(pal, 'right', p.position.clone().add(V(0, -0.045, -0.1))); holdIt(p); p.updateMatrixWorld(true); const a = bitePt(V(-0.035, 0.33, 0.04)), d = a.clone().sub(mo); gum.visible = true; gum.position.copy(mo).addScaledVector(d, 0.5); aim(gum, d); const w = 0.035 - 0.022 * pull; gum.scale.set(w, d.length(), w); J.head.rotation.z = -0.09 * pull; }
          else { // whack
            const hit = V(mo.x - 0.06, mo.y + 0.05, mo.z + 0.14), dH = V(0.95, 0.25, -0.15).normalize(), at = hit.addScaledVector(dH, -0.29), far = at.clone().add(V(-0.34, -0.1, 0.02));
            p.position.copy(far).lerp(at, snap).lerp(V(-0.52, 1.0, 0.6), ease.out(bounce)); aim(p, dH.lerp(showDir.clone().normalize(), bounce)); H.reach(pal, 'right', p.position.clone().add(V(0, -0.045, -0.1))); holdIt(p);
            if (snap >= 1) { nose.visible = true; nose.scale.setScalar(pop(seg(c, 0.9, 1.2))); const k = Math.exp(-(c - 0.9) * 4) * Math.sin((c - 0.9) * 22); J.head.rotation.x = -0.14 * Math.exp(-(c - 0.9) * 3); J.head.rotation.z = k * 0.08; }
            if (c > 0.9 && c < 1.9) { st = 1; const hw = pal.parts.head.getWorldPosition(V(0, 0, 0)); stP = V(hw.x, hw.y - 0.02, hw.z + 0.4); stR = 0.24; }
            if (c > 1.3) { const rub = seg(c, 1.3, 1.6); H.reach(pal, 'left', V(0.36 - 0.18 * rub + Math.sin(c * 12) * 0.03, 0.8 + 0.4 * rub, 0.75)); }
          }
        }
        mood(t, c < -0.5 ? 'happy' : c < 0.1 ? 'joy' : c < 0.55 ? 'sus' : c < 0.9 ? 'worried' : c < 1.2 ? 'shock' : 'teary');
        const z = ease.inOut(seg(c, 0.95, 1.3)); cam(t, mix(MED[0], CLOSE[0], z), mix(MED[1], CLOSE[1], z), lerp(36, 33, z), [[b + 0.9, 0.06, 0.7]]);
      } else if (step === 2) { // golden: heaven
        p.cook(2);
        const toM = ease.inOut(seg(t, cb + 0.1, b)) * (1 - ease.inOut(seg(c, 0.25, 0.55))); p.bite(c > 0, inner); grip(p, toM); rest('left');
        const mo = H.mouthOf(pal);
        if (c > 0) { crumbs.burst(c, mo.x, mo.y, mo.z + 0.08, 0.45, TOP); face.forEach((o) => { o.visible = true; }); }
        if (c > 0.1 && c < 0.6) J.head.rotation.x = Math.sin(c * 28) * 0.06;
        const joy = seg(c, 0.6, 0.9); if (joy > 0) { J.head.rotation.z = Math.sin(c * 5) * 0.13 * joy; J.head.rotation.x = -0.07 * joy; pal.root.position.y = Math.abs(Math.sin(c * 7)) * 0.035 * joy; H.reach(pal, 'left', V(0.4, 0.8 + 0.3 * joy, 0.7)); st = joy; stP = V(0, 1.45, 0.75); stR = 0.5; }
        mood(t, c < -0.6 ? 'smug' : c < 0.05 ? 'joy' : c < 0.45 ? 'blank' : c < 1.7 ? 'love' : 'happy');
        const z = ease.inOut(seg(c, 0.4, 0.8)); cam(t, mix(MED[0], CLOSE[0], z), mix(MED[1], CLOSE[1], z), lerp(36, 33, z), [[b, 0.025, 0.3]]);
      } else { // black stone: still burning, he blows, it gets bigger; pause; bite; clang
        const cc = t - cb; p.cook(3);
        const toM = ease.inOut(seg(t, 28.4, b)) * (1 - ease.inOut(seg(c, 0.25, 0.55)));
        grip(p, toM); rest('left');
        const blow = seg(cc, 0.3, 0.45) * (1 - seg(cc, 0.85, 1.0)), boom = seg(cc, 0.9, 1.05) * (1 - seg(cc, 1.55, 1.8)), burn = 1 - seg(cc, 1.6, 1.85);
        if (burn > 0) { p.updateMatrixWorld(true); const top = p.localToWorld(V(0, 0.3, 0)); flare.visible = true; flare.position.set(top.x, top.y - 0.03, top.z + 0.02); flare.scale.setScalar(0.45 + 0.7 * boom); flare.update(t * 1.5, (0.55 + 0.4 * boom) * burn); flare.light.intensity *= 0.25; }
        if (blow > 0) { const m = H.mouthOf(pal); wind.update(t * 3, m.x - 0.14 * blow, m.y - 0.07, m.z + 0.08, blow, -0.04, 0.07, 0.11); } else wind.update(t, 0, 0, 0, 0);
        J.head.rotation.y = -0.45 * seg(cc, 0.1, 0.3) * (1 - seg(cc, 1.0, 1.2)); J.head.rotation.x = 0.1 * blow - 0.17 * boom; J.torso.rotation.x = -0.12 * boom;
        post.flash = 0.08 * seg(cc, 0.9, 1.0) * (1 - seg(cc, 1.0, 1.25));
        if (cc > 0.9) soot.forEach((o) => { o.visible = true; });
        if (cc > 1.7) { sm = 0.6 * (1 - seg(c, -0.4, 0)); smP = p.position.clone().add(V(0, 0.36, 0)); }
        const mo = H.mouthOf(pal);
        if (c > 0) { black.burst(c, mo.x, mo.y, mo.z + 0.08, 0.35, TOP); if (c < 0.6) { st = 1; stP = V(mo.x, mo.y, mo.z + 0.12); stR = 0.2; J.head.rotation.x = -0.16 * Math.exp(-c * 4); J.head.rotation.z = Math.sin(c * 40) * 0.07 * Math.exp(-c * 4); } }
        if (c > 0.55) { J.head.rotation.x = 0.12 * seg(c, 0.55, 0.9); J.head.rotation.z = 0.08 * seg(c, 0.55, 0.9); }
        mood(t, cc < 0.3 ? 'worried' : cc < 0.9 ? 'worried' : cc < 1.45 ? 'shock' : c < 0.02 ? 'deadpan' : c < 0.45 ? 'pain' : 'teary');
        const z = ease.inOut(seg(cc, 1.45, 1.8)), z2 = ease.inOut(seg(c, 0.5, 0.9));
        cam(t, mix(mix([-0.2, 1.4, 3.55], CLOSE[0], z), [-0.14, 1.4, 3.6], z2), mix(mix([-0.2, 1.34, 0.3], CLOSE[1], z), [-0.14, 1.28, 0], z2), 35, [[cb + 0.95, 0.06, 0.6], [b, 0.07, 0.8]]);
      }
    } else { // ---- Hussly plants the black one: a chicken tree
      const s = t - TE, E = (a, b) => ease.inOut(seg(s, a, b)), J = pal.joints;
      const step1 = E(0, 0.7), back = E(1.1, 1.8), away = E(3.4, 4.1);
      stand(pal, lerp(0, -0.43, E(1.1, 1.9)), PZ, 0.1 * E(1.1, 1.9)); pal.applyIdleBreathing(t, 1);
      soot.forEach((o) => { o.visible = true; });
      const p = legs[3]; p.visible = true; p.cook(3); p.bite(true, BLACKIN);
      // Hussly: takes it from the farmer, carries it to the pot, pushes it in, waters it
      const hx = lerp(lerp(0.8, 0.45, step1), 0.82, back), hz = lerp(lerp(-0.55, 0.22, step1), -0.52, back);
      const pour = E(2.45, 2.7) * (1 - E(3.55, 3.8));
      if (s < 2.2) { stand(hero, hx, hz, lerp(-0.35, -0.2, step1)); hero.applyIdleBreathing(t, 3); }
      else if (s < 3.9) watering(t, 0.82, -0.52, -0.35, pour);
      else { stand(hero, lerp(0.82, 0.95, away), lerp(-0.52, -0.3, away), -0.35 - 0.2 * away); hero.applyIdleBreathing(t, 3); hero.joints.head.rotation.set(0.05, -0.2 * E(4.6, 5.1), 0); }
      const offer = V(-0.02, 1.02, 0.62);
      if (s < 0.75) { const u = E(0, 0.5); const h = H.reach(pal, 'right', V(-0.5, 1.13, 0.55).lerp(V(-0.1, 0.98, 0.7), u)); p.position.copy(inHand(h)); aim(p, V(-0.1, 1, 0.1)); holdIt(p); if (s > 0.35) H.reach(hero, 'right', p.position.clone()); }
      else if (s < 2.2) { rest('right'); const u = E(1.15, 1.9), v = E(1.9, 2.2);
        const at = offer.clone().lerp(V(POT.x, POT.y + 0.5, POT.z + 0.03), u).lerp(V(POT.x, POT.y + 0.25, POT.z), v);
        H.reach(hero, 'right', at); p.position.copy(at); aim(p, V(0.0, lerp(1, -1, E(1.3, 1.9)), 0.04)); if (E(1.3, 1.9) > 0.5) p.position.y -= 0.02; }
      else { rest('right'); p.position.set(POT.x, POT.y + 0.25 - 0.06 * E(2.2, 2.35), POT.z); aim(p, V(0.05, -1, 0)); if (s > 4.0) p.visible = false; }
      if (s > 2.2 && s < 3.0) dirt.burst(s - 2.2, POT.x, POT.y + 0.02, POT.z + 0.05, 0.25, POT.y - 0.02);
      rest('left');
      // the tree shoots up
      const g = seg(s, 4.0, 4.9);
      if (s > 3.85) {
        tree.visible = true; const k = pop(g);
        tree.scale.set(k, k, k);
        if (s < 4.0) tree.visible = false;
        if (s < 4.9) dirt.burst(s - 4.0, POT.x, POT.y, POT.z + 0.1, 0.55);
        fruit.forEach((f, i) => { const u = seg(s, 4.55 + i * 0.09, 4.85 + i * 0.09); f.visible = u > 0; f.scale.setScalar(pop(u)); f.bite(false); f.cook(2); });
        if (s > 4.3) { st = 1; stP = V(POT.x, POT.y + 0.75, POT.z + 0.4); stR = 0.55; }
      }
      const rumble = seg(s, 3.7, 3.85) * (1 - seg(s, 4.1, 4.4));
      // farmer: watches, sees the tree, picks one, eats it
      const reachU = E(6.35, 6.9), toM = E(7.0, 7.4) * (1 - E(7.75, 8.05)), bit = s - 7.4;
      J.head.rotation.y = 0.45 * E(1.3, 1.8) * (1 - E(3.0, 3.3)) + 0.45 * E(3.6, 3.9) * (1 - E(5.3, 5.6)) + 0.35 * E(6.3, 6.7) * (1 - E(7.0, 7.4));
      J.head.rotation.x = -0.14 * E(4.2, 4.7) * (1 - E(5.3, 5.6)); J.torso.rotation.x = -0.1 * E(4.0, 4.3) * (1 - E(5.0, 5.4));
      if (s > 4.4 && s < 6.3) { H.reach(pal, 'left', V(0.25, 1.7, 0.45)); H.reach(pal, 'right', V(-1.1, 1.7, 0.45)); pal.root.position.y = Math.abs(Math.sin((s - 4.4) * 8)) * 0.04 * (1 - E(5.8, 6.2)); }
      if (s > 6.3) {
        const f = fruit[0], homeW = V(POT.x - 0.37, POT.y + 0.66, POT.z + 0.16);
        const h = H.reach(pal, 'left', V(0.2, 1.0, 0.6).lerp(homeW, reachU));
        if (s > 6.9) {
          f.visible = false; const q = legs[0]; q.visible = true; q.cook(2); q.bite(bit > 0, inner);
          const u = E(6.9, 7.1), mo = H.mouthOf(pal), dM = V(-0.97, 0.2, -0.1).normalize(), show = V(0.04, 1.12, 0.6), at = mo.clone().add(V(0.07, -0.19, 0.1)).addScaledVector(dM, -0.29);
          const pos = show.lerp(at, toM); H.reach(pal, 'left', pos); q.position.copy(h).lerp(inHand(H.hand(pal, 'left')), u); q.scale.setScalar(1.18); aim(q, V(0, -1, 0).lerp(V(0.12, 1, 0.05).normalize().lerp(dM, toM), u)); holdIt(q);
          if (bit > 0) { crumbs.burst(bit, mo.x, mo.y, mo.z + 0.08, 0.45, TOP); face.forEach((o) => { o.visible = true; }); }
          if (bit > 0.1 && bit < 0.6) J.head.rotation.x = Math.sin(bit * 28) * 0.06;
          if (bit > 0.6) { J.head.rotation.z = Math.sin(bit * 5) * 0.13; pal.root.position.y = Math.abs(Math.sin(bit * 7)) * 0.035; }
        }
      } else legs[0].visible = false;
      mood(t, s < 1.2 ? 'teary' : s < 3.0 ? 'sus' : s < 3.85 ? 'blank' : s < 4.5 ? 'shock' : s < 5.3 ? 'shock' : s < 6.4 ? 'joy' : s < 7.4 ? 'happy' : s < 7.85 ? 'blank' : 'love');
      // camera
      let cp = mix([-0.14, 1.4, 3.6], [0.1, 1.45, 4.5], E(0, 0.8)), cl = mix([-0.14, 1.28, 0], [0.1, 1.2, 0], E(0, 0.8));
      const zp = E(2.2, 2.6) * (1 - E(3.0, 3.5)); cp = mix(cp, [0.14, 1.48, 4.3], zp); cl = mix(cl, [0.14, 1.2, -0.1], zp);
      const w = E(3.6, 4.3); cp = mix(cp, [0.02, 1.55, 5.5], w); cl = mix(cl, [0.02, 1.42, 0], w);
      const n = E(6.4, 7.1); cp = mix(cp, [-0.06, 1.48, 4.5], n); cl = mix(cl, [-0.06, 1.36, 0], n);
      cam(t, cp, cl, 36, [[TE + 4.0, 0.07, 0.9]]);
      if (rumble > 0) { camera.position.x += Math.sin(t * 60) * 0.012 * rumble; }
      post.flash = 0.18 * seg(s, 4.0, 4.1) * (1 - seg(s, 4.1, 4.4));
    }
    if (step !== 3) wind.update(t, 0, 0, 0, 0);
    smoke.update(t, smP.x, smP.y, smP.z, sm, 0.35, 0.05, 0.13);
    stars.update(t, stP.x, stP.y, stP.z, stR, st);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.22, 0.45, 0.94], exposure: 1.0 };
}
