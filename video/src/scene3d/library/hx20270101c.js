// "Me / Mom" and a bug: I scream, spray and burn the house down; Mom needs one slipper.
// Last: Hussly, who polishes a TINY slipper since frame 0, gives it to the bug. The bug slaps me and waves it like a champion.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, shake, noise1 } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const room = H.kitchen({ wall: '#ffe6a8', cab: '#2f8f9d' });
  
  // ---------- table, cloth, decoration ----------
  const table = H.table({ w: 2.4, d: 1.0, z: 0.7 });
  const check = tex(512, 256, (c, w, h) => { c.fillStyle = '#fff8ee'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(40,140,230,.45)'; for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 32, h); for (let y = 0; y < h; y += 64) c.fillRect(0, y, w, 32); });
  const cloth = group(); put(cloth, box(2.44, 0.025, 1.04, 0.01), std('#ffffff', { map: check, roughness: 0.9 }), 0, 0.787, 0.7); put(cloth, box(2.44, 0.16, 0.02, 0.008), std('#ffffff', { map: check, roughness: 0.9 }), 0, 0.72, 1.22);
  const TOP = 0.8;
  const deco = group(room.group);
  { const v = group(deco); v.position.set(0.72, 0.935, -1.86); put(v, new THREE.CylinderGeometry(0.1, 0.07, 0.24, 20), std('#3a7bd5', { roughness: 0.3 }), 0, 0.12, 0); for (let i = 0; i < 7; i++) { const a = i * 2.4, x = Math.cos(a) * 0.13, y = 0.38 + (i % 3) * 0.07; put(v, new THREE.SphereGeometry(0.065, 12, 10), std(['#ff4f6d', '#ffd23c', '#ff8a3a', '#c56bff'][i % 4]), x, y, Math.sin(a) * 0.08); put(v, new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), std('#3f8f46'), x * 0.6, y - 0.11, 0); } }

  // ---------- people ----------
  const SC = 0.92;
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.fork.visible = false;
  const mom = avatarKit.createAvatar({ skin: '#e8b48a', shirt: '#c02f2a', pants: '#3d4a68', shoe: '#5a3222', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#3a2118', height: 0.99 }, { name: 'mom' }); scene.add(mom.root);
  { const h = mom.parts.head, m = std('#3a2118'); put(h, new THREE.SphereGeometry(0.42, 18, 14), m, 0, 0.95, -0.2); put(h, new THREE.TorusGeometry(0.29, 0.065, 8, 20), std('#ffd23f'), 0, 0.76, -0.17).rotation.x = Math.PI / 2 - 0.3; for (const s of [-1, 1]) put(h, box(0.22, 0.75, 0.7, 0.1), m, s * 0.68, 0.2, -0.18); put(h, box(0.9, 0.24, 0.2, 0.08), m, -0.2, 0.55, 0.56).rotation.z = 0.12; }
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);

  // face marks (soot, green spray, slipper print)
  const decal = (draw, w, h, x, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(128, 128, draw), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.position.set(x, y, 0.722); pal.parts.head.add(m); m.visible = false; return m; };
  const blot = (col) => (c) => { for (const [x, y, r] of [[64, 64, 48], [36, 44, 26], [92, 80, 28], [84, 34, 18], [40, 94, 20]]) { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col + 'f2'); q.addColorStop(0.65, col + 'cc'); q.addColorStop(1, col + '00'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } };
  const smudge = (c) => { for (let i = 0; i < 26; i++) { const x = 64 + Math.sin(i * 2.4) * (i % 7) * 6, y = 64 + Math.cos(i * 1.7) * (i % 5) * 6, q = c.createRadialGradient(x, y, 0, x, y, 30); q.addColorStop(0, 'rgba(35,28,24,.2)'); q.addColorStop(1, 'rgba(25,20,18,0)'); c.fillStyle = q; c.fillRect(x - 30, y - 30, 60, 60); } };
  const soot = [decal(smudge, 0.72, 0.62, -0.4, -0.25), decal(smudge, 0.62, 0.56, 0.42, -0.28), decal(smudge, 0.6, 0.34, 0.02, -0.52)];
  const slime = [decal(blot('#5fd01c'), 0.46, 0.44, -0.45, -0.24), decal(blot('#5fd01c'), 0.4, 0.38, 0.47, -0.26), decal(blot('#5fd01c'), 0.3, 0.2, 0.02, 0.36)];
  const print = decal((c) => { c.translate(64, 64); c.rotate(-0.45); c.fillStyle = 'rgba(232,30,50,.92)'; c.beginPath(); c.ellipse(0, -18, 31, 38, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, 30, 23, 27, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,190,190,.9)'; c.lineWidth = 6; for (let i = -2; i <= 1; i++) { c.beginPath(); c.moveTo(-22, i * 16 - 6); c.lineTo(22, i * 16 - 6); c.stroke(); } }, 0.62, 0.68, -0.4, -0.2);

  // ---------- the bug ----------
  const bug = group(); const legs = [];
  const bugBody = group(bug);
  { const shell = std('#8a35d6', { roughness: 0.22, metalness: 0.15 }), dark = std('#2a1846', { roughness: 0.5 }), yellow = std('#ffd61f', { roughness: 0.35 }), white = std('#ffffff', { roughness: 0.3 }), blk = std('#101014', { roughness: 0.2 }), face = std('#5b2a8c', { roughness: 0.4 });
    const b = put(bugBody, new THREE.SphereGeometry(0.15, 32, 22), shell, 0, 0.15, -0.07); b.scale.set(1.05, 0.88, 1.18);
    put(bugBody, box(0.012, 0.012, 0.3, 0.004), dark, 0, 0.285, -0.08);
    for (const [x, y, z] of [[-0.08, 0.255, -0.04], [0.08, 0.255, -0.04], [-0.07, 0.24, -0.16], [0.07, 0.24, -0.16], [-0.135, 0.18, -0.09], [0.135, 0.18, -0.09]]) put(bugBody, new THREE.SphereGeometry(0.03, 14, 10), yellow, x, y, z).scale.y = 0.6;
    put(bugBody, new THREE.SphereGeometry(0.105, 28, 20), face, 0, 0.14, 0.12);
    for (const s of [-1, 1]) { put(bugBody, new THREE.SphereGeometry(0.052, 20, 14), white, s * 0.052, 0.175, 0.19); put(bugBody, new THREE.SphereGeometry(0.026, 14, 10), blk, s * 0.05, 0.172, 0.237); put(bugBody, new THREE.SphereGeometry(0.008, 8, 6), white, s * 0.04, 0.186, 0.262);
      const a = put(bugBody, new THREE.CylinderGeometry(0.008, 0.008, 0.15, 8), dark, s * 0.07, 0.29, 0.13); a.rotation.set(0.25, 0, -s * 0.45); put(bugBody, new THREE.SphereGeometry(0.028, 12, 10), yellow, s * 0.105, 0.36, 0.15); }
    bug.brows = [-1, 1].map((s) => { const m = put(bugBody, box(0.085, 0.022, 0.02, 0.008), blk, s * 0.055, 0.232, 0.22); m.s = s; return m; });
    const smile = put(bugBody, new THREE.TorusGeometry(0.035, 0.007, 8, 20, Math.PI), blk, 0, 0.11, 0.222); smile.rotation.z = Math.PI;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const g = group(bug); g.position.set(s * 0.11, 0.1, 0.06 - i * 0.1); put(g, new THREE.CylinderGeometry(0.017, 0.013, 0.15, 8), dark, s * 0.05, -0.035, 0).rotation.z = s * 0.85; put(g, new THREE.SphereGeometry(0.022, 10, 8), dark, s * 0.105, -0.085, 0); legs.push(g); } }
  const BK = 1.25;
  const putBug = (t, x, y, z, { ry = 0, walk = 0, flat = 0, angry = 0 } = {}) => { bug.visible = true; bug.position.set(x, y, z); bug.rotation.set(0, ry, 0); bug.scale.set(BK * (1 + flat * 0.45), BK * (1 - flat * 0.75), BK * (1 + flat * 0.3)); legs.forEach((l, i) => { l.rotation.x = walk * Math.sin(t * 24 + i * 2.1) * 0.5; l.rotation.z = walk * Math.cos(t * 24 + i * 1.7) * 0.18; }); bugBody.position.y = walk * Math.abs(Math.sin(t * 12)) * 0.015; bugBody.rotation.z = walk * Math.sin(t * 12) * 0.05; bug.brows.forEach((b) => { b.rotation.z = b.s * (angry ? 0.5 : -0.12); b.position.y = angry ? 0.222 : 0.238; }); };

  // ---------- props ----------
  const pink = std('#ff3f97', { roughness: 0.85 }), pink2 = std('#ffb3d6', { roughness: 1 });
  // slipper: heel at the origin, toe to +z, sole down
  const slipper = () => { const g = group(); const s = new THREE.Shape(); s.absellipse(0, 0, 0.095, 0.2, 0, Math.PI * 2); const sole = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, curveSegments: 28 }); sole.rotateX(Math.PI / 2); put(g, sole, pink, 0, 0.02, 0.19); const strap = put(g, new THREE.CylinderGeometry(0.105, 0.105, 0.17, 28, 1, false, Math.PI / 2, Math.PI), pink, 0, 0.022, 0.27); strap.rotation.x = Math.PI / 2; strap.scale.z = 0.8; for (let i = 0; i < 9; i++) put(g, new THREE.SphereGeometry(0.024, 10, 8), pink2, -0.08 + i * 0.02, 0.022 + Math.sin(Math.PI * i / 8) * 0.085, 0.185); return g; };
  const momSlip = slipper(), tiny = slipper();
  const cup = H.food('cup'); cup.scale.setScalar(0.85);
  const phone = group(); put(phone, box(0.13, 0.23, 0.025, 0.012), H.mats.black, 0, 0, 0); put(phone, box(0.11, 0.2, 0.004, 0.002), std('#8fd8ff', { emissive: '#4ab8ff', emissiveIntensity: 0.6 }), 0, 0, -0.015);
  const cookie = H.food('cookie'); cookie.scale.setScalar(0.75);
  const mkStool = (col) => { const s = group(); put(s, new THREE.CylinderGeometry(0.23, 0.23, 0.09, 28), std(col), 0, -0.045, 0); for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) put(s, new THREE.CylinderGeometry(0.03, 0.035, 0.5, 8), H.mats.darkWood, a * 0.14, -0.33, b * 0.14); return s; };
  const chair = mkStool('#ff5a3c'), hstool = mkStool('#35b85a');
  const rag = put(scene, box(0.11, 0.05, 0.1, 0.022), std('#ffd23c', { roughness: 1 }));
  const can = group(); { put(can, new THREE.CylinderGeometry(0.11, 0.11, 0.34, 28), std('#27b34a', { metalness: 0.3, roughness: 0.35 }), 0, 0, 0); put(can, new THREE.CylinderGeometry(0.06, 0.11, 0.06, 28), H.mats.steel, 0, 0.2, 0); put(can, box(0.07, 0.06, 0.09, 0.015), std('#e8352c'), 0, 0.26, 0.01); put(can, new THREE.CylinderGeometry(0.113, 0.113, 0.17, 28), std('#fff5c0'), 0, -0.02, 0); const ic = group(can); ic.position.set(0, -0.02, 0.113); put(ic, new THREE.SphereGeometry(0.04, 14, 10), std('#3b2060'), 0, 0, 0).scale.z = 0.3; for (const a of [0.75, -0.75]) put(ic, box(0.16, 0.022, 0.012, 0.004), std('#e8262c'), 0, 0, 0.018).rotation.z = a; }
  const thrower = group(); { const red = std('#e8352c', { roughness: 0.35 }); put(thrower, new THREE.CylinderGeometry(0.07, 0.07, 0.34, 20), red, 0, 0, 0).rotation.x = Math.PI / 2; put(thrower, new THREE.CylinderGeometry(0.035, 0.035, 0.26, 16), H.mats.steel, 0, 0, 0.29).rotation.x = Math.PI / 2; put(thrower, new THREE.CylinderGeometry(0.065, 0.045, 0.09, 18), H.mats.black, 0, 0, 0.45).rotation.x = Math.PI / 2; put(thrower, new THREE.CapsuleGeometry(0.07, 0.14, 8, 18), std('#ffb21c', { roughness: 0.3 }), 0, -0.11, -0.04).rotation.x = Math.PI / 2; put(thrower, box(0.045, 0.12, 0.05, 0.015), H.mats.black, 0, -0.09, 0.14); }

  // ---------- particles ----------
  const soft = tex(128, 128, (c) => { const q = c.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.55, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); });
  const stream = (n, cols, additive) => Array.from({ length: n }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: cols[i % cols.length], transparent: true, depthWrite: false, opacity: 0, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending })); scene.add(s); return s; });
  const spray = stream(46, ['#7be02a', '#b6f25a', '#55c41c'], false), blast = stream(60, ['#ff3d05', '#ff7a08', '#ffc21c'], false);
  const flow = (list, t, a, b, u, size, spread, speed, op) => list.forEach((s, i) => { const p = (t * speed + i / list.length) % 1; s.visible = u > 0.01 && p < u * 1.4; if (!s.visible) return; s.position.lerpVectors(a, b, p); s.position.x += Math.sin(i * 7.7 + t * 5) * spread * p; s.position.y += Math.cos(i * 3.1 + t * 4) * spread * p; s.position.z += Math.sin(i * 1.9) * spread * p; s.scale.setScalar(size * (0.25 + p * 1.2)); s.material.opacity = op * (1 - p * 0.65); });
  const fires = [[-0.95, 0.94, -1.7, 1.0], [0.75, 0.94, -1.7, 1.15], [-0.05, 0.94, -1.8, 0.75], [1.0, TOP, 0.45, 0.55], [-1.0, TOP, 0.55, 0.5]].map(([x, y, z, k]) => { const f = H.fire(k, { logs: false }); f.position.set(x, y, z); f.k = k; return f; });
  const smoke = H.puffs(26, '#4a4650'), smoke2 = H.puffs(22, '#5a5660'), hatSmoke = H.puffs(12, '#6a6670'), dust = H.puffs(16, '#fff2d8');
  const stars = H.sparkles(8, '#ffe45c'), bits = H.bits(44, '#2a1c14', 0.04), hitBits = H.bits(26, '#ffe45c', 0.03);

  // ---------- the ruin (the house is gone): the same kitchen, black, under the open sky ----------
  const ruin = group(); { const ch = std('#231b18', { roughness: 1 }), ch2 = std('#3a2c25', { roughness: 1 }), ember = std('#3a140a', { emissive: '#ff5a10', emissiveIntensity: 0.9 });
    H.rig(ruin, { key: '#ffe2bc', k: 2.8, rim: '#ff8a4a', r: 1.8, fill: 0.8, top: '#ffd9c0', low: '#6a4636' });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: tex(64, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h * 0.56); q.addColorStop(0, '#1f55c0'); q.addColorStop(0.8, '#4f9ae8'); q.addColorStop(1, '#a8d4f8'); c.fillStyle = q; c.fillRect(0, 0, w, h); }) })); ruin.add(sky);
    const ground = put(ruin, new THREE.CircleGeometry(60, 48), std('#4d403a', { roughness: 1 }), 0, 0, 0); ground.rotation.x = -Math.PI / 2;
    for (let i = -3; i <= 3; i++) { const h = 0.86 - ((i * i * 7) % 5) * 0.07; put(ruin, box(0.98, h, 0.6, 0.02), i % 2 ? ch : ch2, i, h / 2, -1.9).rotation.z = ((i * 5) % 3) * 0.03; }
    // jagged wall stumps and the window frame that is still standing
    for (const [x, w, h] of [[-2.1, 0.7, 2.1], [-1.45, 0.6, 1.5], [1.9, 0.6, 2.4], [2.5, 0.7, 1.6]]) { put(ruin, box(w, h, 0.14, 0.02), ch2, x, h / 2, -2.3); put(ruin, new THREE.ConeGeometry(w * 0.3, 0.45, 4), ch2, x - w * 0.18, h + 0.2, -2.3); put(ruin, box(w, 0.035, 0.16, 0.008), ember, x, h, -2.29); }
    for (const [dx, dy, w, h] of [[0, 0.68, 1.66, 0.1], [0, -0.68, 1.74, 0.11], [-0.78, 0, 0.1, 1.4], [0.78, 0, 0.1, 1.4], [0, 0, 0.06, 1.3]]) put(ruin, box(w, h, 0.1, 0.02), ch, 0.8 + dx, 1.75 + dy, -2.2);
    for (const s of [-1, 1]) put(ruin, box(0.1, 1.1, 0.1, 0.02), ch, 0.8 + s * 0.7, 0.55, -2.2);
    for (let i = 0; i < 30; i++) { const a = i * 2.4, r = 0.9 + (i % 7) * 0.24; put(ruin, new THREE.DodecahedronGeometry(0.06 + (i % 4) * 0.025), i % 5 ? ch : ember, Math.cos(a) * r, 0.05, Math.sin(a) * r * 0.6 + 0.4); } }
  const burnt = std('#5a3d2c', { roughness: 1 }); const tableMeshes = []; table.traverse((o) => { if (o.isMesh) tableMeshes.push([o, o.material]); });

  // ---------- helpers ----------
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.00025 };
  const cam = (t, a, b, u, kicks = []) => { const p = a[0].map((v, i) => lerp(v, b[0][i], u)), l = a[1].map((v, i) => lerp(v, b[1][i], u)); const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const lips = callMouth(timings);
  const face = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const stand = (a, x, y, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, y, z); a.root.rotation.order = 'XYZ'; a.root.rotation.set(0, ry, 0); a.root.scale.setScalar(SC); if (a.contactShadow) a.contactShadow.visible = false; };
  const sit = (a, x, y, z, ry = 0) => { a.root.rotation.order = 'XYZ'; a.root.scale.setScalar(SC); H.sit(a, x, y, z, ry); };
  const holdBoth = (a, c, w = 0.16) => { H.reach(a, 'left', c.clone().add(V(w, 0, 0))); H.reach(a, 'right', c.clone().add(V(-w, 0, 0))); };

  const CAM = [[0, 2.28, 5.0], [0, 1.55, 0.4]], CAM2 = [[0, 2.23, 4.7], [0, 1.52, 0.4]];
  const MOMX = -0.28, HX = 0.6;

  function update(t) {
    [momSlip, tiny, cup, phone, cookie, can, thrower, rag, bug].forEach((o) => { o.visible = false; });
    [...soot, ...slime, print].forEach((m) => { m.visible = false; });
    mom.root.visible = false; pal.root.visible = false; chair.visible = false; pal.hat.visible = true;
    const burntNow = t >= 15.6 && t < 18.8;
    room.group.visible = !burntNow; ruin.visible = burntNow; cloth.visible = !burntNow;
    tableMeshes.forEach(([o, m]) => { o.material = burntNow ? burnt : m; });
    let fireU = 0, smokeU = 0, hatU = 0, hatP = V(0, 0, 0), dustU = 0, dustP = V(0, 0, 0), starU = 0, starP = V(0, 0, 0), sprayU = 0, blastU = 0;
    const A = V(0, 0, 0), B = V(0, 0, 0), C = V(0, 0, 0), D = V(0, 0, 0);

    // Hussly on his green stool, polishing a tiny slipper, never reacting
    sit(hero, HX, 0.52, 0.0, -0.45); hero.applyIdleBreathing(t, 3);
    hstool.visible = true; hstool.position.set(HX, 0.52, -0.02);
    const polishing = t < 23.4;
    if (polishing) {
      const held = H.reach(hero, 'right', V(HX - 0.2, 1.17, 0.42)); tiny.visible = true; tiny.position.copy(held).add(V(-0.02, 0.05, 0.04)); tiny.rotation.set(-0.5, -1.1, 0.15, 'YXZ'); tiny.scale.setScalar(0.64);
    }
    { const down = E(t, 23.4, 23.85), w = 1 - down;
      const r = H.reach(hero, 'left', V(HX - 0.04 + Math.sin(t * 9) * 0.035 * w, 1.22 + Math.cos(t * 9) * 0.02 * w, 0.42).lerp(V(HX + 0.08, 0.92, 0.36), down)); rag.visible = true; rag.position.copy(r).add(V(-0.03, 0, 0.04));
    }

    if (t < 2.5) { // ===== Me: scream on the stool
      const hop = Math.abs(Math.sin(t * 8.5)) * 0.07;
      chair.visible = true; chair.position.set(-0.3, 0.5, 0.0);
      stand(pal, -0.3, 0.5 + hop, 0.0, 0.12);
      const f = Math.sin(t * 19) * 0.25;
      pal.joints.leftArm.rotation.set(-0.3, 0, 2.35 + f); pal.joints.rightArm.rotation.set(-0.3, 0, -2.35 + f);
      pal.joints.leftLeg.rotation.x = -Math.max(0, Math.sin(t * 8.5)) * 0.5; pal.joints.head.rotation.x = 0.18;
      face(t, t < 1.3 ? 'scream' : 'terror');
      putBug(t, lerp(0.14, 0.02, E(t, 0, 2.4)), TOP, lerp(0.75, 0.95, E(t, 0, 2.4)), { walk: 1, ry: -0.15 });
      cam(t, CAM, CAM2, E(t, 0, 2.4), [[0.02, 0.04, 0.3]]);
    } else if (t < 5.0) { // ===== Mom: tea and one slipper
      momBeat(t, 2.5, 3.65, 'tea');
    } else if (t < 9.2) { // ===== Me: bug spray
      const go = seg(t, 6.35, 6.6), back = E(t, 7.5, 7.95);
      chair.visible = true; chair.position.set(-0.3, 0.5, 0.0);
      stand(pal, -0.3, 0.5, 0.0, lerp(0.05, 0.22, E(t, 6.0, 6.35)));
      const show = V(-0.72, 1.62, 0.42), aim = V(-0.26, 1.18, 0.5);
      const cp = show.clone().lerp(aim, E(t, 6.0, 6.35));
      const h = H.reach(pal, 'right', cp); can.visible = true; can.position.copy(h).add(V(0.0, 0.05, 0.1)); can.rotation.set(0.75 * E(t, 6.0, 6.35), 0.35 * E(t, 6.0, 6.35), 0);
      pal.joints.leftArm.rotation.z = 0.25 + 1.6 * E(t, 7.9, 8.2);
      const wig = E(t, 7.0, 7.4);
      putBug(t, 0.1 + Math.sin(t * 7) * 0.05 * wig, TOP + Math.abs(Math.sin(t * 9)) * 0.07 * wig, 0.92, { walk: 0.8, ry: -0.2 + Math.sin(t * 7) * 0.5 * wig });
      A.copy(can.position).add(V(0.08, 0.2, 0.15)); B.set(0.15, 0.98, 0.95); sprayU = go * (1 - seg(t, 7.4, 7.7));
      if (t > 7.55) { // the cloud comes back to him
        C.set(0.1, 1.0, 0.9); pal.root.updateMatrixWorld(true); D.copy(pal.parts.head.localToWorld(V(0, -0.5, 1.1))); const c = C.clone().lerp(D, back); dustU = 0;
        spray.forEach((s, i) => { const u = seg(t, 7.55, 9.2); s.k = c; });
      }
      if (t >= 7.9) slime.forEach((m) => { m.visible = true; });
      face(t, t < 6.0 ? 'smug' : t < 7.3 ? 'angry' : t < 7.9 ? 'worried' : 'pain');
      cam(t, CAM, CAM2, E(t, 5.0, 9.2));
    } else if (t < 11.6) { // ===== Mom: on her phone, not even looking
      momBeat(t, 9.2, 10.45, 'phone');
    } else if (t < 15.6) { // ===== Me: the flamethrower
      const aimU = E(t, 13.0, 13.35);
      chair.visible = true; chair.position.set(-0.3, 0.5, 0.0);
      stand(pal, -0.3, 0.5, 0.0, 0.18 * aimU);
      const h = H.reach(pal, 'right', V(-0.68, 1.4, 0.42).lerp(V(-0.55, 1.24, 0.5), aimU));
      H.reach(pal, 'left', V(0.1, 0.9, 0.3).lerp(V(-0.06, 1.05, 0.46), aimU));
      thrower.visible = true; thrower.position.copy(h).add(V(0.02, 0.08, 0.1)); thrower.rotation.set(lerp(-0.25, 0.4, aimU), lerp(-0.9, 1.05, aimU), 0, 'YXZ');
      putBug(t, 0.14, TOP, 0.9, { walk: t < 13.4 ? 0.6 : 0, ry: -0.2 });
      blastU = seg(t, 13.45, 13.7);
      thrower.updateMatrixWorld(true); A.copy(thrower.localToWorld(V(0, 0, 0.52))); B.set(0.36, 0.86, 1.08);
      fireU = E(t, 13.8, 15.4); smokeU = seg(t, 14.4, 15.4);
      face(t, t < 13.4 ? 'evil' : t < 14.8 ? 'angry' : 'shock');
      post.flash = seg(t, 15.3, 15.6) * 0.9;
      cam(t, CAM, CAM2, E(t, 11.6, 13.3), [[13.5, 0.05, 0.8], [14.6, 0.08, 1.0]]);
    } else if (t < 18.8) { // ===== no house
      chair.visible = true; chair.position.set(-0.3, 0.5, 0.0);
      stand(pal, -0.3, 0.5, 0.0, 0.1);
      const h = H.reach(pal, 'right', V(-0.62, 0.95, 0.4)); const fly = seg(t, 16.9, 17.4); thrower.visible = fly < 1; thrower.position.copy(h).add(V(-1.6 * fly, 0.02 + Math.sin(Math.PI * fly) * 0.35, 0.12)); thrower.rotation.set(0.5 + fly * 5, -0.2, 0, 'YXZ');
      if (t >= 16.9) { const u = E(t, 16.9, 17.3); pal.joints.leftArm.rotation.z = lerp(0, 2.6, u); pal.joints.rightArm.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -2.6)), u); }
      soot.forEach((m) => { m.visible = true; });
      face(t, t < 16.7 ? 'blank' : 'cry');
      putBug(t, 0.14, TOP, 0.9, { walk: t > 17.6 ? 1 : 0, ry: -0.2 + Math.sin(t * 5) * 0.4 * seg(t, 17.6, 17.9) });
      hatU = 1; pal.root.updateMatrixWorld(true); hatP = pal.parts.head.localToWorld(V(0, 1.2, 0));
      fireU = 0.75; smokeU = 0.3;
      post.flash = (1 - seg(t, 15.6, 16.0)) * 0.9;
      cam(t, [[0, 2.38, 5.2], [0, 1.54, 0.2]], [[0, 2.33, 4.95], [0, 1.52, 0.3]], E(t, 15.6, 18.8), [[15.6, 0.12, 0.7]]);
    } else if (t < 21.4) { // ===== Mom: a cookie and one slipper
      momBeat(t, 18.8, 20.05, 'cookie');
    } else { // ===== I laugh at the bug... and Hussly gives it a slipper
      const hitAt = 27.85;
      chair.visible = true; chair.position.set(-0.3, 0.5, 0.0);
      stand(pal, -0.3, 0.5, 0.0, 0.14);
      const laugh = t < 23.6 ? Math.abs(Math.sin(t * 11)) : 0;
      pal.root.position.y += laugh * 0.035;
      // pointing down at the flat bug
      if (t < 23.8) { H.reach(pal, 'left', V(0.15, 1.02, 0.6)); pal.joints.rightArm.rotation.z = -0.35 - laugh * 0.2; pal.joints.head.rotation.z = Math.sin(t * 5.5) * 0.09; }
      else if (t < 26.2) { const u = E(t, 23.8, 24.2); H.reach(pal, 'left', V(0.15, 1.02, 0.6).lerp(V(0.05, 0.8, 0.2), u)); pal.joints.rightArm.rotation.z = -0.25; }
      else if (t < hitAt) { const u = E(t, 26.2, 26.55), q0 = pal.joints.leftArm.quaternion.clone(); H.reach(pal, 'left', V(0.05, 0.8, 0.2)); pal.joints.leftArm.quaternion.slerp(q0, u); pal.joints.rightArm.rotation.z = -0.25 * (1 - u); }
      const BX = 0.06, BZ = 0.93;
      const rise = E(t, 25.2, 25.5), grab = E(t, 25.75, 26.15);
      let bx = BX, by = TOP, bz = BZ, ry = -0.2, flat = 1 - rise, walk = 0;
      // Hussly tosses the tiny slipper in a calm arc next to the bug
      const toss = seg(t, 23.75, 24.55), land = V(0.45, TOP + 0.02, 0.86);
      if (!polishing) {
        const h = H.reach(hero, 'right', V(HX - 0.2, 1.17, 0.42).lerp(V(HX - 0.34, 1.36, 0.5), E(t, 23.4, 23.75)).lerp(V(HX - 0.12, 0.9, 0.35), E(t, 23.95, 24.5)));
        tiny.visible = true; tiny.scale.setScalar(0.64 + 0.1 * toss);
        if (toss <= 0) { tiny.position.copy(h).add(V(-0.02, 0.05, 0.04)); tiny.rotation.set(-0.5, -1.1, 0.15, 'YXZ'); }
        else { const from = V(HX - 0.34, 1.41, 0.54); tiny.position.lerpVectors(from, land, toss); tiny.position.y += Math.sin(Math.PI * toss) * 0.38; tiny.rotation.set(-0.5 + toss * 6.283 + 0.5 * toss, lerp(-1.1, -0.4, toss), 0.15 * (1 - toss), 'YXZ'); }
      }
      pal.root.updateMatrixWorld(true);
      const cheek = pal.parts.head.localToWorld(V(-0.4, -0.2, 0.9));
      const jump = seg(t, 27.4, hitAt), ret = E(t, 28.15, 28.7);
      if (grab > 0) { ry = lerp(-0.2, -0.65, E(t, 26.2, 26.6)); walk = t > 26.6 && t < 27.4 ? 0.5 : 0; }
      if (t > 27.15 && t < 27.4) by -= Math.sin(Math.PI * seg(t, 27.15, 27.4)) * 0.0;
      if (jump > 0) {
        const p = V(BX, TOP, BZ).lerp(V(cheek.x + 0.02, cheek.y - 0.52, cheek.z + 0.16), jump); p.y += Math.sin(Math.PI * jump) * 0.22;
        if (ret > 0) { p.lerp(V(BX, TOP, BZ), ret); p.y += Math.sin(Math.PI * ret) * 0.35; }
        bx = p.x; by = p.y; bz = p.z; walk = jump < 1 || ret < 1 ? 1 : 0;
        if (ret >= 1) { by = TOP + Math.abs(Math.sin((t - 28.7) * 7)) * 0.07 * seg(t, 28.7, 28.8); }
        ry = lerp(-0.65, -0.1, E(t, 28.3, 28.8));
      }
      const pre = E(t, 27.15, 27.4) * (1 - seg(t, 27.4, 27.5));
      putBug(t, bx, by, bz, { ry, flat, walk, angry: t > 26.2 });
      bug.scale.y *= 1 - pre * 0.3;
      if (grab > 0) { // the slipper goes to the bug and swings with it
        const sw = Math.sin(Math.PI * seg(t, hitAt - 0.15, hitAt + 0.2));
        const holdAt = V(bx + 0.2, by + 0.14, bz + 0.06);
        tiny.visible = true; tiny.scale.setScalar(0.72);
        tiny.position.lerpVectors(land, holdAt, grab);
        tiny.rotation.set(lerp(0, -1.25, grab), lerp(-0.4, -0.3, grab), -0.2 * grab, 'YXZ');
        if (jump > 0.55 && ret <= 0) { const k = seg(jump, 0.55, 1); tiny.position.lerp(V(cheek.x + 0.02, cheek.y - 0.17, cheek.z + 0.1), k); tiny.rotation.set(lerp(-1.25, -1.5, k), lerp(-0.3, 0, k), -0.2 - 0.4 * k, 'YXZ'); }
        if (ret > 0) { tiny.position.copy(V(cheek.x + 0.02, cheek.y - 0.17, cheek.z + 0.1)).lerp(holdAt, ret); tiny.position.y += Math.sin(Math.PI * ret) * 0.2; tiny.rotation.set(lerp(-1.5, -1.25, ret), -0.3 * ret, lerp(-0.6, -0.2, ret), 'YXZ'); }
      }
      if (t >= hitAt) {
        print.visible = true;
        const k = Math.sin(Math.PI * seg(t, hitAt, hitAt + 0.5)); pal.joints.head.rotation.z = -0.3 * k - 0.05; pal.root.rotation.z = 0.06 * k;
        pal.joints.leftArm.rotation.set(0, 0, 0.5 + k); pal.joints.rightArm.rotation.set(0, 0, -0.5 - k);
        starU = 1 - seg(t, 28.5, 28.9); starP.copy(cheek);
      }
      // the bug raises its slipper like a champion; Hussly gives one calm nod
      if (t > 29.2) {
        const u = E(t, 29.2, 29.7), wave = Math.sin((t - 29.2) * 9);
        tiny.position.add(V(0.02 * u, (0.17 + 0.03 * wave) * u, 0)); tiny.rotation.z += 0.35 * wave * u;
        hero.joints.head.rotation.x += Math.sin(Math.PI * seg(t, 29.9, 30.5)) * 0.22;
        if (t > 29.6) { starU = 1; starP.copy(tiny.position); }
      }
      face(t, t < 23.9 ? 'joy' : t < 25.3 ? 'smug' : t < 26.1 ? 'blank' : t < 27.5 ? 'worried' : t < hitAt ? 'terror' : t < 28.55 ? 'shock' : 'cry');
      const pushIn = E(t, 26.5, 27.3), out = E(t, 28.9, 29.5);
      const close = [[-0.05, 2.1, 4.3], [-0.08, 1.52, 0.5]];
      if (t < 28.9) cam(t, CAM2, close, pushIn, [[hitAt, 0.12, 0.5]]);
      else cam(t, close, [[-0.05, 2.25, 4.95], [-0.1, 1.5, 0.5]], out);
    }

    // spray cloud drifting back onto him
    if (t >= 7.55 && t < 8.7) {
      const back = E(t, 7.55, 8.05), fade = 1 - seg(t, 8.15, 8.7);
      const head = pal.parts.head.localToWorld(V(0, -0.7, 0.9)), c = V(0.12, 1.0, 0.9).lerp(head, back);
      spray.forEach((s, i) => { s.visible = i < 26; s.position.set(c.x + Math.sin(i * 7.7) * 0.22 + Math.sin(t * 5 + i) * 0.03, c.y + Math.cos(i * 3.1) * 0.14, c.z + Math.sin(i * 1.9) * 0.12); s.scale.setScalar(0.2); s.material.opacity = 0.4 * fade; });
    } else flow(spray, t, A, B, sprayU, 0.34, 0.26, 2.2, 0.85);
    flow(blast, t, A, B, blastU, 0.36, 0.2, 2.6, 0.95);
    fires.forEach((f, i) => { const here = burntNow ? [[-0.95, 0.8, -1.7], [0.6, 0.75, -1.7], [-0.15, 0.7, -1.8], [1.05, 0, 0.35], [-1.05, 0, 0.5]][i] : [[-0.95, 0.94, -1.7], [0.75, 0.94, -1.7], [-0.05, 0.94, -1.8], [1.0, TOP, 0.35], [-1.0, TOP, 0.45]][i]; f.position.set(...here); f.update(t + i, fireU * (i > 2 ? 0.8 : 1)); f.visible = fireU > 0.03; if (fireU <= 0.03) f.light.intensity = 0; else f.light.intensity *= 0.35; });
    smoke.update(t, -0.75, 1.0, -1.5, smokeU, 1.6, 0.4, 0.55); smoke2.update(t + 3, 0.85, 1.0, -1.6, smokeU, 1.6, 0.4, 0.55);
    hatSmoke.update(t, hatP.x, hatP.y, hatP.z, hatU, 0.5, 0.18, 0.2);
    dust.update(t * 2.2, dustP.x, dustP.y, dustP.z, dustU, 0.25, 0.4, 0.2);
    stars.update(t, starP.x, starP.y, starP.z, 0.24, starU * 0.8);
    bits.burst(burntNow ? t - 15.6 : -1, 0, 1.6, -0.6, 1.0);
    hitBits.burst(-1, 0, 0, 0, 0);
    hero.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
  }

  // Mom's side: same seat, same framing, one slap and done
  function momBeat(t, t0, hit, what) {
    const BM = V(0.1, TOP, 0.82);
    chair.visible = true; chair.position.set(MOMX, 0.55, -0.02);
    sit(mom, MOMX, 0.55, 0.06, 0.12);
    const up = E(t, hit - 0.55, hit - 0.2), down = ease.in(seg(t, hit - 0.12, hit)), off = E(t, hit + 0.35, hit + 0.75);
    const rest = V(MOMX - 0.3, 0.98, 0.5), high = V(MOMX - 0.32, 1.6, 0.4), strike = V(-0.14, 0.97, 0.58);
    const hp = rest.clone().lerp(high, up).lerp(strike, down).lerp(rest, off);
    const h = H.reach(mom, 'right', hp);
    // the slipper always points from the hand: up while waiting, flat on the bug at the hit
    const aim = BM.clone().add(V(-0.04, 0.07, -0.05)).sub(h);
    const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.75, 1.15, 0.35, 'YXZ')), q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.5, -0.2, 0, 'YXZ')), q2 = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), aim.clone().normalize());
    const q = q0.clone().slerp(q1, up).slerp(q2, down).slerp(q0, off);
    momSlip.visible = true; momSlip.position.copy(h); momSlip.quaternion.copy(q);
    const stretch = down * (1 - off); momSlip.scale.setScalar(0.95); momSlip.scale.z = lerp(0.95, Math.max(0.95, (aim.length() + 0.08) / 0.39), stretch);
    const after = seg(t, hit + 0.7, hit + 0.95);
    let lp = V(MOMX + 0.34, 0.98, 0.45);
    if (what === 'tea') { lp.lerp(V(MOMX + 0.22, 1.28, 0.46), E(t, hit + 0.5, hit + 0.9)); const l = H.reach(mom, 'left', lp); cup.visible = true; cup.position.copy(l).add(V(0, 0.08, 0.08)); }
    else if (what === 'phone') { const l = H.reach(mom, 'left', V(MOMX + 0.26, 1.22, 0.46)); phone.visible = true; phone.position.copy(l).add(V(0.01, 0.07, 0.09)); phone.rotation.set(-0.2, -0.3, 0); mom.joints.head.rotation.set(0.12, 0.38, 0); }
    else { lp.lerp(V(MOMX + 0.2, 1.24, 0.48), E(t, hit + 0.45, hit + 0.8)); const l = H.reach(mom, 'left', lp); cookie.visible = true; cookie.position.copy(l).add(V(0, 0.06, 0.09)); }
    mom.setFace(what === 'phone' ? (t < hit + 0.5 ? 'happy' : 'smug') : t < hit - 0.6 ? 'happy' : t < hit + 0.45 ? 'deadpan' : what === 'tea' ? 'happy' : 'smug');
    const walk = E(t, t0, hit - 0.25);
    const flat = t >= hit ? 1 : 0;
    putBug(t, lerp(0.34, BM.x, walk), TOP, BM.z, { ry: -0.25, walk: t < hit - 0.25 ? 1 : 0, flat });
    if (t >= hit) { hitBits.burst(t - hit, BM.x, TOP + 0.05, BM.z, 0.4, TOP); }
    stars.update(t, BM.x, TOP + 0.22, BM.z + 0.1, 0.2, t > hit + 0.4 ? 0.8 : 0);
    cam(t, CAM2, [[0, 2.18, 4.55], [0, 1.5, 0.4]], E(t, t0, t0 + 2.6), [[hit, 0.07, 0.35]]);
  }
  // stars / bits of the Mom beats are re-set by update; keep them when a Mom beat runs
  const run = (t) => { update(t); const m = t >= 2.5 && t < 5.0 ? [2.5, 3.65] : t >= 9.2 && t < 11.6 ? [9.2, 10.45] : t >= 18.8 && t < 21.4 ? [18.8, 20.05] : null; if (m && t >= m[1]) { hitBits.burst(t - m[1], 0.1, TOP + 0.05, 0.82, 0.4, TOP); stars.update(t, 0.1, TOP + 0.24, 0.92, 0.2, t > m[1] + 0.35 ? 0.8 : 0); } };
  run(0);
  return { scene, camera, update: run, post, dof: true, bloom: [0.18, 0.45, 0.95], exposure: 1.02 };
}
