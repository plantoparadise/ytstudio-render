// "2000 vs 2026 vs 2050": three toilet doors stand in a sunny garden and the farmer really has to go.
// 2000: the rusty handle comes off (Hussly catches it and keeps it). 2026: the door updates. 2050: the door of light does not like him.
// Last: Hussly screws the old handle onto the door of light, it opens like any door, and then he takes the handle away again.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, noise1 } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V;
  const set = H.yard();
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);

  const std = H.std, put = H.put, box = H.box, group = H.group;
  const glow = (c, k = 1) => std(c, { emissive: c, emissiveIntensity: k, roughness: 0.4 });
  const DX = [-1.15, 0, 1.15], FZ = -1.5; // door fronts

  // ---------- garden: stone path, flowers, butterflies ----------
  const G = group();
  for (let r = 0; r < 7; r++) for (let i = -4; i <= 4; i++) { const s = put(G, new THREE.CylinderGeometry(0.2, 0.22, 0.03, 9), std(['#d9cdb4', '#cbbd9f', '#e4dac4'][(i + r + 9) % 3], { roughness: 1 }), i * 0.43 + (r % 2) * 0.2, 0.012, -1.25 + r * 0.36); s.scale.z = 0.72; s.rotation.y = i * 1.7 + r; s.castShadow = false; }
  const FC = ['#ff5d73', '#ffd33d', '#ffffff', '#b07cff', '#ff9f43'];
  const flower = (x, z, k, c) => { const f = group(G); f.position.set(x, 0, z); f.scale.setScalar(k); put(f, new THREE.CylinderGeometry(0.012, 0.015, 0.22, 6), std('#3d8b3a'), 0, 0.11, 0); for (let i = 0; i < 5; i++) { const a = i * 1.2566; put(f, new THREE.SphereGeometry(0.05, 10, 8), std(c), Math.cos(a) * 0.055, 0.235, Math.sin(a) * 0.055).scale.y = 0.45; } put(f, new THREE.SphereGeometry(0.035, 10, 8), std('#ffb703'), 0, 0.25, 0); };
  for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1; flower(s * (1.9 + (i * 0.37) % 1.6), -3.2 + (i * 0.71) % 4.4, 0.8 + (i % 4) * 0.14, FC[i % 5]); }
  for (let i = 0; i < 40; i++) flower(-2.7 + i * 0.14, -3.55 + (i % 3) * 0.2, 1.5 + (i % 3) * 0.3, FC[(i * 2) % 5]);
  const bush = (x, z, k) => { const m = std('#4c9a45', { roughness: 1 }); for (const [a, b, r] of [[0, 0.25, 0.34], [-0.3, 0.18, 0.24], [0.3, 0.2, 0.26], [0.05, 0.5, 0.22]]) put(G, new THREE.SphereGeometry(r * k, 16, 12), m, x + a * k, b * k, z); };
  for (const [x, z, k] of [[-2.4, -2.5, 1.5], [2.45, -2.4, 1.6], [-3.3, -0.9, 1.2], [3.3, -1.0, 1.2]]) bush(x, z, k);
  const flies = [['#ff7ab6', -0.75, 2.25, -2.4], ['#ffd33d', 1.95, 1.0, -1.0], ['#6fd3ff', -2.1, 2.7, -1.4]].map(([c, x, y, z]) => { const b = group(G); const wings = [-1, 1].map((s) => { const p = group(b); const w = put(p, new THREE.CircleGeometry(0.06, 14), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }), s * 0.055, 0, 0); w.scale.y = 1.3; w.castShadow = false; return p; }); b.base = [x, y, z]; b.wings = wings; return b; });

  // ---------- signs ----------
  const cv = (w, h, draw) => H.tex(w, h, draw);
  const plate = (g, txt, y, z, bg) => { const t = cv(256, 112, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#fff'; c.font = '900 76px Fredoka, Baloo, Arial Rounded MT Bold, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 5); });
    put(g, box(0.62, 0.28, 0.04), std('#20222a'), 0, y, z); const p = put(g, new THREE.PlaneGeometry(0.58, 0.254), new THREE.MeshBasicMaterial({ map: t }), 0, y, z + 0.023); p.castShadow = false; };
  const wcT = (bg, fg) => cv(160, 160, (c) => { c.fillStyle = bg; c.beginPath(); c.arc(80, 80, 78, 0, 7); c.fill(); c.fillStyle = fg; c.fillRect(40, 30, 30, 62); c.beginPath(); c.moveTo(40, 82); c.lineTo(128, 82); c.quadraticCurveTo(122, 116, 94, 118); c.lineTo(100, 138); c.lineTo(56, 138); c.lineTo(62, 114); c.quadraticCurveTo(42, 104, 40, 82); c.fill(); c.fillRect(72, 68, 58, 9); });
  const wcSign = (g, x, y, z, bg, fg) => { const s = put(g, new THREE.CircleGeometry(0.14, 32), new THREE.MeshBasicMaterial({ map: wcT(bg, fg) }), x, y, z); s.castShadow = false; return s; };

  const toilet = (g, z, gold) => { const m = std(gold ? '#ffd65a' : '#f6f8fb', { roughness: 0.25, metalness: gold ? 0.7 : 0.05, emissive: gold ? '#a06a00' : '#000', emissiveIntensity: 0.35 }); put(g, new THREE.CylinderGeometry(0.13, 0.17, 0.3, 20), m, 0, 0.15, z); put(g, new THREE.CylinderGeometry(0.23, 0.15, 0.2, 24), m, 0, 0.4, z + 0.04); put(g, new THREE.TorusGeometry(0.19, 0.045, 12, 28), m, 0, 0.52, z + 0.04).rotation.x = Math.PI / 2; put(g, box(0.42, 0.44, 0.17, 0.05), m, 0, 0.72, z - 0.22); };

  // ---------- a booth: walls, roof, floor, a door leaf on a hinge (left side) ----------
  const BW = 1.06, DW = 0.86, DH = 2.14;
  function booth(x, wallM, trimM, leafM, gold) {
    const g = group(); g.position.set(x, 0, FZ);
    put(g, box(BW, 2.3, 0.06), wallM, 0, 1.15, -0.8);
    for (const s of [-1, 1]) { put(g, box(0.06, 2.3, 0.82), wallM, s * (BW / 2 - 0.03), 1.15, -0.4); put(g, box(0.09, 2.26, 0.1), trimM, s * (DW / 2 + 0.05), 1.13, 0); }
    put(g, box(BW, 0.14, 0.1), trimM, 0, DH + 0.07, 0); put(g, box(BW + 0.06, 0.09, 0.98, 0.03), trimM, 0, 2.33, -0.39); put(g, box(BW, 0.04, 0.9), trimM, 0, 0.02, -0.4);
    toilet(g, -0.45, gold);
    const hinge = group(g); hinge.position.set(-DW / 2, 0, 0); const leaf = group(hinge); leaf.position.set(DW / 2, 0, 0);
    put(leaf, box(DW, DH - 0.04, 0.06, 0.015), leafM, 0, DH / 2 + 0.02, -0.01);
    return { g, hinge, leaf, x };
  }
  // 2000: a wooden outhouse with iron hinges and a moon
  const plankT = (a, b) => cv(256, 512, (c, w, h) => { for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(i * w / 5, 0, w / 5, h); c.fillStyle = 'rgba(40,18,4,.6)'; c.fillRect(i * w / 5, 0, 4, h); for (let k = 0; k < 14; k++) { c.fillStyle = 'rgba(50,25,8,.18)'; c.fillRect(i * w / 5 + 6 + (k * 17) % 40, (k * 89 + i * 53) % h, 2, 60); } c.fillStyle = 'rgba(40,18,4,.55)'; c.beginPath(); c.ellipse(i * w / 5 + 25, (i * 173 + 90) % h, 6, 10, 0, 0, 7); c.fill(); } });
  const woodM = std('#ffffff', { map: plankT('#b9773f', '#a8682f'), roughness: 0.85 }), woodT = std('#6e4020', { roughness: 0.9 }), iron = std('#30323a', { metalness: 0.6, roughness: 0.5 });
  const D1 = booth(DX[0], std('#ffffff', { map: plankT('#96592a', '#874d22'), roughness: 0.9 }), woodT, woodM);
  for (const y of [0.4, 1.85]) { put(D1.leaf, box(0.46, 0.07, 0.02, 0.008), iron, -0.19, y, 0.03); for (let i = 0; i < 4; i++) put(D1.leaf, new THREE.SphereGeometry(0.018, 8, 6), iron, -0.39 + i * 0.13, y, 0.045); }
  plate(D1.leaf, '2000', 1.94, 0.04, '#5a3517'); wcSign(D1.leaf, 0, 1.6, 0.024, '#f7e7c4', '#4a2a10');
  { const m = new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.absarc(0, 0, 0.11, Math.PI * 0.5, Math.PI * 1.5, false); s.quadraticCurveTo(0.1, 0, 0, 0.11); return s; })()), new THREE.MeshBasicMaterial({ color: '#2a1606' })); m.position.set(0.04, 0.46, 0.023); D1.leaf.add(m); }
  const roof = put(D1.g, box(1.16, 0.12, 1.1, 0.03), std('#a53d2a'), 0, 2.45, -0.39); roof.rotation.x = -0.1;
  // the old handle (loose object: it comes off, is caught, and is used again)
  const handle = group(); { const rust = std('#c9772f', { metalness: 0.65, roughness: 0.42, emissive: '#5a2a08', emissiveIntensity: 0.25 }); put(handle, new THREE.CylinderGeometry(0.075, 0.075, 0.035, 24), rust, 0, 0, 0).rotation.x = Math.PI / 2; put(handle, new THREE.CylinderGeometry(0.032, 0.032, 0.1, 14), rust, 0, 0, 0.06).rotation.x = Math.PI / 2; const l = put(handle, new THREE.CapsuleGeometry(0.036, 0.17, 6, 14), rust, 0.09, 0, 0.11); l.rotation.z = Math.PI / 2; put(handle, new THREE.SphereGeometry(0.052, 16, 12), rust, 0.2, 0, 0.11); }
  handle.scale.setScalar(1.35); const HL = V(0.18, 1.0, 0.04); // handle mount on a door (booth space)
  put(D1.leaf, box(0.13, 0.3, 0.012, 0.005), iron, HL.x, HL.y - 0.05, 0.025); put(D1.leaf, new THREE.CircleGeometry(0.022, 14), new THREE.MeshBasicMaterial({ color: '#000' }), HL.x, HL.y - 0.14, 0.033);
  const key = group(); { const br = std('#ffd04a', { metalness: 0.75, roughness: 0.28, emissive: '#6a4800', emissiveIntensity: 0.4 }); put(key, new THREE.TorusGeometry(0.062, 0.022, 10, 24), br, -0.13, 0, 0); put(key, box(0.2, 0.032, 0.032, 0.01), br, 0.04, 0, 0); put(key, box(0.035, 0.07, 0.025, 0.006), br, 0.13, -0.045, 0); put(key, box(0.028, 0.05, 0.025, 0.006), br, 0.08, -0.035, 0); }

  // 2026: white cabin, black smart panel, camera, chrome bar
  const D2 = booth(DX[1], std('#dfe5ec', { roughness: 0.4 }), std('#2e3440', { roughness: 0.35, metalness: 0.4 }), std('#f7f9fc', { roughness: 0.25 }));
  plate(D2.leaf, '2026', 1.94, 0.04, '#1d2430'); wcSign(D2.leaf, 0.2, 1.62, 0.024, '#1d2430', '#ffffff');
  put(D2.leaf, new THREE.CylinderGeometry(0.02, 0.02, 0.45, 14), H.mats.steel, 0.39, 1.0, 0.08); for (const y of [0.8, 1.2]) put(D2.leaf, new THREE.CylinderGeometry(0.012, 0.012, 0.07, 8), H.mats.steel, 0.39, y, 0.045).rotation.x = Math.PI / 2;
  put(D2.leaf, box(0.5, 0.66, 0.035, 0.015), std('#14171f', { roughness: 0.2 }), 0.1, 1.13, 0.035);
  put(D2.leaf, new THREE.CylinderGeometry(0.06, 0.06, 0.05, 24), std('#1a1d26'), -0.13, 1.6, 0.045).rotation.x = Math.PI / 2; put(D2.leaf, new THREE.CylinderGeometry(0.033, 0.033, 0.06, 20), std('#3b5b8a', { metalness: 0.8, roughness: 0.1 }), -0.13, 1.6, 0.055).rotation.x = Math.PI / 2;
  const led = put(D2.leaf, new THREE.SphereGeometry(0.018, 10, 8), glow('#ff2030', 2), -0.04, 1.62, 0.06);
  const scr = document.createElement('canvas'); scr.width = 256; scr.height = 340; const sg = scr.getContext('2d'), scrT = new THREE.CanvasTexture(scr); scrT.colorSpace = THREE.SRGBColorSpace;
  { const s = put(D2.leaf, new THREE.PlaneGeometry(0.46, 0.61), new THREE.MeshBasicMaterial({ map: scrT, toneMapped: false }), 0.1, 1.13, 0.054); s.castShadow = false; }
  function screen(mode, a = 0) {
    const g = sg, W = 256, Ht = 340; g.fillStyle = '#0d1830'; g.fillRect(0, 0, W, Ht); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (mode === 'pad') { for (let i = 0; i < 4; i++) { g.fillStyle = i < a ? '#5dffa0' : '#33456b'; g.beginPath(); g.arc(56 + i * 48, 38, 14, 0, 7); g.fill(); } for (let i = 0; i < 9; i++) { const x = 52 + (i % 3) * 76, y = 110 + Math.floor(i / 3) * 80, on = a > 0 && i === [0, 4, 2, 7][Math.max(0, a - 1)]; g.fillStyle = on ? '#5dffa0' : '#dfe8ff'; g.beginPath(); g.arc(x, y, 31, 0, 7); g.fill(); g.fillStyle = '#0d1830'; g.font = '900 38px Arial'; g.fillText(String(i + 1), x, y + 2); } }
    else { g.save(); g.translate(128, 92); g.rotate(a * 0.14); g.strokeStyle = '#59c8ff'; g.lineWidth = 17; g.lineCap = 'round'; for (const k of [0, Math.PI]) { g.beginPath(); g.arc(0, 0, 52, k + 0.4, k + 2.6); g.stroke(); g.fillStyle = '#59c8ff'; g.save(); g.rotate(k + 2.6); g.translate(52, 0); g.beginPath(); g.moveTo(-22, -4); g.lineTo(22, -4); g.lineTo(0, 30); g.fill(); g.restore(); } g.restore();
      const p = mode === 'old' ? 1 : Math.round(a >= 1000 ? 1 : a); g.fillStyle = p === 1 ? '#ff5568' : '#ffffff'; g.font = '900 92px Fredoka, Arial Rounded MT Bold, Arial'; g.fillText(`${p}%`, 128, 220); g.fillStyle = '#33456b'; g.fillRect(22, 284, 212, 30); g.fillStyle = p === 1 ? '#ff5568' : '#5dffa0'; g.fillRect(27, 289, Math.max(5, 202 * p / 100), 20); }
    scrT.needsUpdate = true;
  }

  // 2050: the door of light (it has eyes and an opinion)
  const lc = document.createElement('canvas'); lc.width = 256; lc.height = 600; const lg = lc.getContext('2d'), lT = new THREE.CanvasTexture(lc); lT.colorSpace = THREE.SRGBColorSpace;
  const D3 = booth(DX[2], std('#232a63', { roughness: 0.25, metalness: 0.5 }), glow('#48e5ff', 0.75), new THREE.MeshBasicMaterial({ color: '#2a2f8a' }), true);
  { const s = put(D3.leaf, new THREE.PlaneGeometry(DW - 0.02, DH - 0.08), new THREE.MeshBasicMaterial({ map: lT }), 0, DH / 2 + 0.02, 0.022); s.castShadow = false; }
  const halo = put(D3.g, new THREE.TorusGeometry(0.4, 0.025, 10, 48), glow('#c86bff', 1.6), 0, 2.58, -0.2);
  plate(D3.leaf, '2050', 1.94, 0.04, '#4a1fa8');
  function light(t, mode, look = 0) {
    const g = lg, W = 256, Ht = 600, no = mode === 'no'; const q = g.createLinearGradient(0, 0, 0, Ht); q.addColorStop(0, no ? '#5a0620' : '#2b1a86'); q.addColorStop(0.5, no ? '#d11438' : '#1fa8e8'); q.addColorStop(1, no ? '#5a0620' : '#7b2fd0'); g.fillStyle = q; g.fillRect(0, 0, W, Ht);
    for (let i = 0; i < 7; i++) { g.strokeStyle = `rgba(255,255,255,${0.1 + 0.07 * Math.sin(i * 2 + t * 3)})`; g.lineWidth = 7; g.beginPath(); for (let x = 0; x <= W; x += 16) { const y = ((i * 95 + t * 60) % 660) - 30 + Math.sin(x * 0.03 + t * 3 + i) * 18; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    g.lineCap = 'round';
    if (no) { g.strokeStyle = '#fff'; g.lineWidth = 34; g.beginPath(); g.moveTo(92, 270); g.lineTo(216, 394); g.moveTo(216, 270); g.lineTo(92, 394); g.stroke(); }
    // two big eyes
    for (const s of [-1, 1]) { const x = 128 + s * 50, y = 200; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, 34, mode === 'look' ? 34 : no ? 17 : 26 * (Math.sin(t * 2.2) > 0.96 ? 0.15 : 1), 0, 0, 7); g.fill(); g.fillStyle = '#141040'; g.beginPath(); g.arc(x - 10 * look, y + (no ? 2 : 6), no ? 10 : 16, 0, 7); g.fill(); if (no) { g.strokeStyle = '#fff'; g.lineWidth = 13; g.beginPath(); g.moveTo(x - s * 36, y - 36); g.lineTo(x + s * 34, y - 56); g.stroke(); } }
    lT.needsUpdate = true;
  }
  const doorLight = new THREE.PointLight('#63d8ff', 0, 4, 1.3); doorLight.position.set(DX[2], 1.2, FZ + 0.5); scene.add(doorLight);
  const ring = put(scene, new THREE.TorusGeometry(0.6, 0.035, 10, 56), new THREE.MeshBasicMaterial({ color: '#7df9ff' }), 0, 1, 0); ring.rotation.x = Math.PI / 2; ring.castShadow = false;

  // ---------- props in hands ----------
  const roll = group(); { const paper = std('#ffffff', { roughness: 0.9, emissive: '#ffffff', emissiveIntensity: 0.12 }); put(roll, new THREE.CylinderGeometry(0.15, 0.15, 0.2, 32), paper, 0, 0, 0); put(roll, new THREE.CylinderGeometry(0.056, 0.056, 0.204, 24), std('#b98a52'), 0, 0, 0); put(roll, new THREE.CylinderGeometry(0.036, 0.036, 0.208, 20), std('#4a321c'), 0, 0, 0); for (const r of [0.085, 0.118]) { const k = put(roll, new THREE.TorusGeometry(r, 0.004, 6, 32), std('#d6dbe4'), 0, 0.101, 0); k.rotation.x = Math.PI / 2; } const tail = put(roll, box(0.012, 0.2, 0.17, 0.004), paper, 0.15, -0.15, 0); tail.name = 'tail'; }
  const bits = H.bits(16, '#8a5a30', 0.022), stars = H.sparkles(12), dust = H.puffs(10, '#e8dcc0');
  const face = new THREE.PointLight('#ffe2bd', 0, 7, 1.4); scene.add(face);

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0008 };
  const cam = (t, p, l, fov = 36, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); };
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  // needs to go: knees together, little hops; the legs only turn at the hip, the whole body moves together
  const squirm = (t, k) => { const J = pal.joints, w = Math.sin(t * 13); J.leftLeg.rotation.z = -0.1 * k * (0.6 + 0.4 * w); J.rightLeg.rotation.z = 0.1 * k * (0.6 - 0.4 * w); pal.root.position.y = Math.abs(Math.sin(t * 9.5)) * 0.045 * k; J.torso.rotation.z = Math.sin(t * 6.5) * 0.05 * k; };
  const at = (b, v) => V(b.x + v.x, v.y, FZ + v.z);
  const holdRoll = (hp, tilt = 0) => { const h = H.reach(pal, 'right', hp); roll.visible = true; roll.position.set(h.x, h.y + 0.1, h.z + 0.08); roll.rotation.set(1.15, 0, 0.25 + tilt); };

  const T2 = 4.8, T3 = 9.6, OFF = 2.85, CATCH = 3.4;

  function update(t) {
    set.light.set(0.74); Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, aperture: 0.0008 });
    hero.root.visible = false; roll.visible = false; key.visible = false; ring.visible = false; doorLight.intensity = 0; D3.hinge.rotation.y = 0; bits.burst(-1, 0, 0, 0); dust.update(0, 0, 0, 0, 0);
    pal.hat.scale.setScalar(1); let starAt = null, starR = 0.5;
    flies.forEach((b, i) => { b.position.set(b.base[0] + noise1(t * 0.7 + i * 9) * 0.25, b.base[1] + Math.sin(t * 2.3 + i) * 0.1, b.base[2]); b.wings.forEach((w, k) => { w.rotation.y = (k ? -1 : 1) * Math.sin(t * 22 + i) * 1.1; }); });
    halo.position.y = 2.58 + Math.sin(t * 2.5) * 0.03; halo.rotation.x = 1.25 + Math.sin(t * 1.7) * 0.1;
    led.visible = t > 6.2 ? Math.sin(t * 14) > -0.3 : true;
    screen(t < 6.2 ? 'pad' : t < 6.95 ? 'pad' : 'load', t < 6.2 ? 0 : t < 6.95 ? Math.min(4, 1 + Math.floor((t - 6.2) / 0.18)) : t < 8.15 ? Math.max(2, 99 * ease.out(seg(t, 6.95, 7.9))) : 1);
    light(t, t > 12.0 && t < 13.9 ? 'no' : t > 10.8 && t <= 12.0 ? 'look' : 'idle', t > 10.6 && t < 13.9 ? 1 : 0);

    // the handle: on the old door -> flies off -> in Hussly's hand -> onto the door of light -> back in his hand
    handle.visible = true; handle.rotation.set(0, 0, 0); handle.scale.setScalar(1.35);
    const J = pal.joints;

    if (t < T2) { // ======== 2000
      const home = at(D1, HL);
      stand(hero, DX[0] + 0.9, -0.72, -0.35); hero.applyIdleBreathing(t, 3);
      if (t < 1.35) { // frame 0: he really has to go, key and roll, all three doors behind
        stand(pal, -0.2, 0.55, 0.04); squirm(t, 1); holdRoll(V(-0.34, 1.0 + Math.sin(t * 9.5) * 0.02, 1.18));
        const k = H.reach(pal, 'left', V(0.28, 1.08, 1.1)); key.visible = true; key.position.set(k.x - 0.02, k.y + 0.09, k.z + 0.1); key.rotation.set(0, 0, 1.3 + Math.sin(t * 20) * 0.12);
        stand(hero, 0.72, -0.5, -0.3); hero.applyIdleBreathing(t, 3);
        J.head.rotation.z = Math.sin(t * 6.5 + 0.8) * 0.07; mood(t, t < 0.85 ? 'panic' : 'worried');
        face.position.set(0.1, 1.7, 2.3); face.intensity = 1.6;
        const u = ease.inOut(seg(t, 0, 1.35)); cam(t, mix([-0.05, 2.25, 4.0], [-0.04, 2.3, 4.2], u), [-0.04, 1.05, -1.4]);
        handle.position.copy(home);
      } else { // at the door: key in, rattle, the handle comes off
        const off = t > OFF, pull = ease.inOut(seg(t, 2.25, OFF)), back = ease.out(seg(t, OFF, 3.15));
        const px = DX[0] - 0.5 - 0.04 * pull - 0.08 * back;
        stand(pal, px, FZ + 0.42, 0.28 - 0.1 * back); squirm(t, off ? 1 : 0.6); holdRoll(V(px - 0.1, 0.9, FZ + 1.05));
        const rattle = t > 1.8 && t < 2.35 ? Math.sin(t * 42) * 0.02 : 0;
        const keyAt = V(home.x - 0.02 + rattle, home.y - 0.14, home.z + 0.14);
        if (t < 2.3) { const u = ease.inOut(seg(t, 1.35, 1.75)); const tip = V(keyAt.x - 0.22 * (1 - u), keyAt.y, keyAt.z + 0.06 * (1 - u)); const h = H.reach(pal, 'left', tip.clone().add(V(-0.13, 0, 0.02))); key.visible = true; key.position.copy(h).add(V(0.13, 0, -0.01)).lerp(tip, u); key.rotation.set(t > 1.8 ? Math.sin(t * 26) * 0.6 : 0, 0.5, 0); handle.position.copy(home); handle.rotation.z = rattle * 3; }
        else { key.visible = true; key.position.set(home.x - 0.02, home.y - 0.14, home.z + 0.09); key.rotation.set(0, Math.PI / 2, 0);
          if (!off) { handle.position.copy(home).add(V(-0.02 * pull, Math.sin(t * 45) * 0.008, 0.07 * pull)); handle.rotation.z = -0.3 * pull; H.reach(pal, 'left', handle.position.clone().add(V(0.02, 0, 0.14))); J.torso.rotation.z = 0.12 * pull; J.head.rotation.z = -0.08 * pull; } }
        if (off) { // flies to Hussly
          const hh = H.reach(hero, 'right', V(DX[0] + 0.42, lerp(1.2, 0.9, ease.inOut(seg(t, 3.6, 4.1))), -0.35));
          const u = seg(t, OFF, CATCH), from = home.clone().add(V(0, 0, 0.1)), to = hh.clone().add(V(0.02, 0.06, 0.08));
          handle.position.copy(from.lerp(to, u)); handle.position.y += Math.sin(u * Math.PI) * 0.45; handle.rotation.z = u < 1 ? (t - OFF) * 11 : -0.15; handle.scale.setScalar(1.35 + 0.25 * seg(t, OFF, 3.1));
          if (t < 3.3) H.reach(pal, 'left', V(px + 0.95, 1.4, FZ + 0.45)); else H.reach(pal, 'left', V(px + 0.95, 1.2 + Math.sin(t * 24) * 0.12, FZ + 0.5));
          bits.burst(t - OFF, home.x, home.y, home.z + 0.05, 0.35);
          J.head.rotation.y = 0.25 * (1 - seg(t, 3.25, 3.45));
        } else { J.head.rotation.y = t < 2.3 ? 0.22 : 0.1; }
        mood(t, t < 1.85 ? 'happy' : t < 2.3 ? 'sus' : t < OFF ? 'angry' : t < 3.3 ? 'shock' : 'panic');
        face.position.set(DX[0] - 0.2, 1.7, 1.3); face.intensity = 1.2;
        const A = [DX[0] - 0.27, 1.7, 2.9], L = [DX[0] - 0.27, 1.16, FZ + 0.25];
        if (t < 4.2) { const w = ease.inOut(seg(t, 2.9, 3.35)); cam(t, mix(A, [DX[0] + 0.02, 1.85, 5.2], w), mix(L, [DX[0] + 0.02, 1.16, FZ + 0.3], w), 36, [[OFF, 0.04, 0.35]]); }
        else { // Hussly keeps it
          hero.joints.head.rotation.x = 0.18 * (1 - seg(t, 4.4, 4.6)); hero.joints.head.rotation.y = -0.15 + 0.15 * seg(t, 4.4, 4.6);
          cam(t, mix([DX[0] + 0.55, 1.65, 2.8], [DX[0] + 0.55, 1.62, 2.55], seg(t, 4.2, T2)), [DX[0] + 0.6, 1.22, -0.6]);
          face.position.set(DX[0] + 0.5, 1.6, 1.0); pal.root.visible = false; roll.visible = false;
        }
      }
    } else if (t < T3) { // ======== 2026
      const s = t - T2, x = DX[1];
      stand(hero, x + 0.92, -0.85, -0.45); hero.applyIdleBreathing(t, 3);
      const hh = H.reach(hero, 'right', V(x + 0.55, 1.0, -0.45)); handle.position.copy(hh).add(V(0.02, 0.06, 0.08)); handle.rotation.z = -0.15;
      const px = x - 0.57 - 0.13 * ease.inOut(seg(t, 6.05, 6.4)) * (1 - ease.inOut(seg(t, 8.35, 8.6))); stand(pal, px, FZ + 0.48, 0.24); squirm(t, t < 6.2 ? 0.5 : t < 8.4 ? 0.7 : 1.1);
      holdRoll(V(px - 0.01, 0.9, FZ + 1.02));
      const scrP = V(x + 0.08, 1.1, FZ + 0.08);
      if (t < 6.1) { const up = ease.back(seg(s, 0.1, 0.5), 1.4); holdRoll(V(px - lerp(0.1, 0.22, up), lerp(0.92, 1.1, up), FZ + 1.05)); J.head.rotation.z = -0.07; mood(t, 'smug'); }
      else if (t < 6.95) { const n = Math.floor((t - 6.2) / 0.18), tap = Math.sin(clamp01((t - 6.2) / 0.72) * Math.PI * 4) ; H.reach(pal, 'left', scrP.clone().add(V(-0.1 + (n % 2) * 0.05, -0.1 - (n % 3) * 0.04, 0.12 - Math.abs(tap) * 0.06))); J.head.rotation.y = 0.3; mood(t, 'happy'); }
      else if (t < 8.4) { J.head.rotation.y = t < 8.15 ? 0.34 : 0.34 * (1 - seg(t, 8.25, 8.4)); J.head.rotation.x = 0.06; mood(t, t < 7.6 ? 'neutral' : t < 8.15 ? 'joy' : 'blank'); }
      else { const w = t - 8.4; H.reach(pal, 'left', V(px + 0.95, 1.25 + Math.sin(w * 18) * 0.12, FZ + 0.5)); J.head.rotation.z = Math.sin(w * 15) * 0.07; mood(t, w < 0.45 ? 'angry' : 'pain'); }
      face.position.set(x - 0.4, 1.7, 1.3); face.intensity = 1.1;
      const A = [x - 0.37, 1.83, 2.95], L = [x - 0.37, 1.29, FZ + 0.25], B = [x - 0.07, 1.68, 2.8], M = [x - 0.35, 1.29, FZ + 0.15];
      const u = ease.inOut(seg(t, 6.0, 6.35)) * (1 - ease.inOut(seg(t, 8.3, 8.6)));
      cam(t, mix(A, B, u), mix(L, M, u), 36, [[8.15, 0.025, 0.35]]);
    } else { // ======== 2050
      const x = DX[2], px = t > 14.05 ? x - 0.62 : x - 0.57 - 0.2 * ease.out(seg(t, 12.0, 12.3)), hm = at(D3, HL);
      const open = ease.back(seg(t, 14.75, 15.15), 1.1) * (1 - ease.in(seg(t, 15.75, 15.95)));
      D3.hinge.rotation.y = 1.45 * open;
      doorLight.intensity = 1.6 + 2.5 * open; if (t > 12 && t < 13.9) doorLight.color.set('#ff2a4a'); else doorLight.color.set(open > 0.1 ? '#ffd65a' : '#63d8ff');
      // farmer
      const run = seg(t, 15.15, 15.7), inside = t > 15.72;
      stand(pal, px, FZ + 0.5, 0.22);
      squirm(t, t < 12 ? 0.55 : t < 13.9 ? 0.25 : 1);
      holdRoll(V(px - 0.01, 0.9, FZ + 1.02));
      if (t < 10.8) { const up = ease.back(seg(t - T3, 0.1, 0.5), 1.4); holdRoll(V(px - lerp(0.1, 0.22, up), lerp(0.92, 1.1, up), FZ + 1.05)); mood(t, 'joy'); J.head.rotation.z = -0.07; }
      else if (t < 12) { J.head.rotation.y = 0.18; mood(t, t < 11.4 ? 'happy' : 'worried'); }
      else if (t < 13.9) { const d = ease.inOut(seg(t, 12.0, 12.4)); J.head.rotation.x = 0.13 * d; J.head.rotation.z = -0.1 * d; holdRoll(V(px - 0.01, lerp(0.9, 0.82, d), FZ + 1.02)); mood(t, t < 12.35 ? 'shock' : 'teary'); }
      else if (t < 15.15) { J.head.rotation.y = 0.4; mood(t, t < 14.5 ? 'sus' : t < 14.9 ? 'shock' : 'joy'); }
      else { pal.root.position.x = lerp(px, x, ease.inOut(seg(run, 0, 0.55))); pal.root.position.z = lerp(FZ + 0.5, FZ - 0.2, ease.in(seg(run, 0.2, 1))); pal.root.rotation.y = lerp(0.22, Math.PI * 0.92, ease.inOut(seg(run, 0.05, 0.55))); pal.root.position.y = Math.abs(Math.sin(t * 22)) * 0.06; J.leftLeg.rotation.set(Math.sin(t * 24) * 0.7, 0, 0); J.rightLeg.rotation.set(-Math.sin(t * 24) * 0.7, 0, 0); H.reach(pal, 'right', V(pal.root.position.x - 0.45, 1.3, pal.root.position.z)); roll.position.copy(H.hand(pal, 'right')).add(V(0, 0.1, 0)); pal.hat.scale.setScalar(lerp(1, 0.7, seg(run, 0.3, 0.7))); mood(t, 'joy'); }
      if (inside) { pal.root.visible = false; roll.visible = false; }
      // the scan
      if (t > 10.85 && t < 12) { ring.visible = true; const u = (t - 10.85) / 1.15; ring.position.set(pal.root.position.x, 1.88 - 1.3 * (0.5 - 0.5 * Math.cos(u * Math.PI * 2)), pal.root.position.z); }
      // Hussly: waits far right, walks up, puts the old handle on
      hero.root.visible = false;
      const come = ease.inOut(seg(t, 13.35, 14.1)), away = ease.inOut(seg(t, 14.6, 14.95));
      if (t > 13.3) {
        stand(hero, lerp(x + 1.25, x + 0.55, come) + 0.1 * away, lerp(-0.65, FZ + 0.45, come), lerp(-0.5, -0.3, come)); hero.applyIdleBreathing(t, 3);
        if (t > 13.35 && t < 14.1) { hero.root.position.y = Math.abs(Math.sin((t - 13.35) * 12)) * 0.03; hero.joints.leftLeg.rotation.x = Math.sin((t - 13.35) * 12) * 0.35; hero.joints.rightLeg.rotation.x = -Math.sin((t - 13.35) * 12) * 0.35; }
      }
      const carry = V(lerp(x + 0.95, x + 0.4, come), 1.05, lerp(-0.3, FZ + 0.6, come));
      const stuck = t > 14.32 && t < 16.4;
      if (stuck) {
        handle.position.copy(D3.leaf.localToWorld(V(HL.x, HL.y, HL.z + 0.02))); D3.g.updateMatrixWorld(true); handle.position.copy(D3.leaf.localToWorld(V(HL.x, HL.y, HL.z + 0.02))); handle.rotation.set(0, 1.45 * open, Math.PI + 0.65 * ease.inOut(seg(t, 14.5, 14.72)) * (1 - seg(t, 14.9, 15.1)));
        if (t < 14.75) H.reach(hero, 'right', handle.position.clone().add(V(0.17, -0.02, 0.14)));
      } else if (t < 14.32) {
        if (t > 13.3) { const reachIn = ease.inOut(seg(t, 13.97, 14.13)); const hh = H.reach(hero, 'right', carry.clone().lerp(hm.clone().add(V(0.17, -0.02, 0.16)), reachIn)); handle.position.copy(hh).add(V(0.02, 0.05, 0.08)).lerp(hm, reachIn); handle.rotation.z = Math.PI * reachIn - 0.15 * (1 - reachIn); }
        else handle.visible = false;
      } else { // pulls it off again and keeps it
        const up = ease.back(seg(t, 16.4, 16.75), 1.3); const tgt = V(x + 0.45, 1.25, FZ + 0.7); const hh = H.reach(hero, 'right', hm.clone().add(V(0.17, -0.02, 0.14)).lerp(tgt, up)); handle.position.copy(hm).lerp(hh.clone().add(V(0.02, 0.06, 0.08)), seg(t, 16.4, 16.5)); handle.rotation.z = Math.PI + (Math.PI - 0.2) * up; bits.burst(t - 16.4, hm.x, hm.y, hm.z + 0.05, 0.3);
      }
      if (t > 16.05) { hero.joints.head.rotation.y = 0.35 * ease.inOut(seg(t, 16.9, 17.25)); hero.joints.head.rotation.x = 0.14 * seg(t, 16.55, 16.7) * (1 - seg(t, 16.9, 17.2)); }
      if (t > 16.55 && t < 17.4) { D3.leaf.position.x = 0.43 + Math.sin(t * 60) * 0.008; } else D3.leaf.position.x = 0.43;
      if (open > 0.05) { starAt = V(x + 0.05, 1.15, FZ + 0.15); starR = 0.55; }
      face.position.set(x - 0.6, 1.7, 1.3); face.intensity = 1.0;
      const A = [x - 0.39, 1.82, 3.0], L = [x - 0.39, 1.28, FZ + 0.25], C = [x - 0.41, 1.74, 2.65], Cl = [x - 0.48, 1.31, FZ + 0.3], W = [x + 0.01, 1.82, 4.7], Wl = [x + 0.01, 1.2, FZ + 0.2];
      const u1 = ease.inOut(seg(t, 12.25, 12.55)) * (1 - ease.inOut(seg(t, 13.15, 13.45))), u2 = ease.inOut(seg(t, 13.3, 13.8));
      cam(t, mix(mix(A, C, u1), W, u2), mix(mix(L, Cl, u1), Wl, u2), 36, [[12.0, 0.05, 0.4], [14.32, 0.02, 0.25], [15.95, 0.05, 0.35]]);
      if (t > 14.05 && t < 14.78) { const u = seg(t, 14.05, 14.78); cam(t, mix([x - 0.49, 1.36, 0.85], [x - 0.45, 1.33, 0.73], u), [x + 0.06, 1.04, FZ], 36, [[14.32, 0.02, 0.25]]); face.intensity = 0.5; pal.root.visible = false; roll.visible = false; }
      post.flash = 0.18 * seg(t, 14.75, 14.85) * (1 - seg(t, 14.85, 15.15));
    }
    if (starAt) stars.update(t, starAt.x, starAt.y, starAt.z, starR, 1); else stars.update(t, 0, -5, 0, 0.1, 0);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.16, 0.35, 0.96], exposure: 0.9 };
}
