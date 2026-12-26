// "When my friend is offline": seesaw, high five and trust fall with an imagined see-through Hussly who fades away each time.
// Last: the real one comes online, walks past the open arms and hugs the Wi-Fi router (planted since frame 0).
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
  const ghost = await createHusslyGLB(avatarKit, THREE, { name: 'ghost' }); scene.add(ghost.root);
  const noRed = (a) => a.root.traverse((o) => { if (o.isPointLight) o.intensity = 0; });
  noRed(hero); noRed(ghost);
  // the imagined friend: the same body, see-through and blue
  const gmats = [];
  ghost.root.traverse((o) => {
    if (o.isSprite) { o.visible = false; return; }
    if (!o.isMesh) return; o.castShadow = o.receiveShadow = false;
    const one = (m) => { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.transparent = true; c.depthWrite = true; if (c.emissive) { if (c.emissiveMap) { c.emissive = new THREE.Color('#7cc4ff'); c.emissiveIntensity = 0.95; } else { c.emissive = new THREE.Color('#2b86e8'); c.emissiveIntensity = 0.4; } } gmats.push(c); return c; };
    o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); o.renderOrder = 4;
  });
  if (ghost.contactShadow) ghost.contactShadow.visible = false;
  const ghostAlpha = (a) => { ghost.root.visible = a > 0.02; gmats.forEach((m) => { m.opacity = 0.84 * a; }); };

  // ---------- flowers, so the garden is rich ----------
  const flower = (x, z, col) => { const g = H.group(); g.position.set(x, 0, z); H.put(g, new THREE.CylinderGeometry(0.012, 0.012, 0.26, 6), H.std('#3f7d35'), 0, 0.13, 0); for (let i = 0; i < 6; i++) H.put(g, new THREE.SphereGeometry(0.05, 10, 8), H.std(col), Math.cos(i * 1.047) * 0.055, 0.28, Math.sin(i * 1.047) * 0.055); H.put(g, new THREE.SphereGeometry(0.038, 10, 8), H.std('#ffd23c'), 0, 0.31, 0); };
  const COLS = ['#ff5d7a', '#ffffff', '#ff9a3c', '#b57bff', '#ffd23c'];
  for (let i = 0; i < 46; i++) { const x = -3.6 + (i * 0.73) % 7.2, z = -1.7 - ((i * 1.37) % 2.0); flower(x, z, COLS[i % 5]); }

  // ---------- the router on its red stool ----------
  const stool = H.group(); { const red = H.std('#d9483b', { roughness: 0.5 }); H.put(stool, H.box(0.56, 0.08, 0.42, 0.03), red, 0, 0.6, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) H.put(stool, H.box(0.06, 0.58, 0.06), red, a * 0.22, 0.29, b * 0.15); }
  const router = H.group(), leds = []; {
    const shell = H.std('#f2f4f8', { roughness: 0.35 }), dk = H.std('#23262e', { roughness: 0.4 });
    H.put(router, H.box(0.52, 0.22, 0.24, 0.05), shell, 0, 0, 0);
    for (const s of [-1, 1]) { const a = H.put(router, new THREE.CylinderGeometry(0.022, 0.028, 0.36, 10), dk, s * 0.22, 0.26, -0.06); a.rotation.z = -s * 0.22; H.put(router, new THREE.SphereGeometry(0.032, 10, 8), dk, s * 0.26, 0.44, -0.06); }
    const tx = H.tex(256, 128, (g, w, h) => { g.fillStyle = '#1b2233'; g.fillRect(0, 0, w, h); g.strokeStyle = '#54d8ff'; g.lineWidth = 13; g.lineCap = 'round'; for (const r of [34, 62, 90]) { g.beginPath(); g.arc(128, 112, r, Math.PI * 1.25, Math.PI * 1.75); g.stroke(); } g.fillStyle = '#54d8ff'; g.beginPath(); g.arc(128, 108, 11, 0, 7); g.fill(); });
    H.put(router, new THREE.PlaneGeometry(0.3, 0.16), new THREE.MeshStandardMaterial({ map: tx, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.55 }), -0.06, 0, 0.1215);
    for (let i = 0; i < 3; i++) leds.push(H.put(router, new THREE.SphereGeometry(0.017, 8, 6), new THREE.MeshStandardMaterial({ color: '#3dff7a', emissive: '#3dff7a', emissiveIntensity: 1.6 }), 0.14 + i * 0.045, -0.04, 0.122));
  }

  // ---------- seesaw ----------
  const saw = H.group(), PY = 0.45, HALF = 0.62; const plank = H.group(saw); plank.position.set(0, PY, 0.15);
  { const yel = H.std('#ffbe2e', { roughness: 0.45 }), blue = H.std('#2f7fd6', { roughness: 0.45 });
    H.put(plank, H.box(1.85, 0.09, 0.34, 0.035), yel, 0, 0, 0);
    for (const s of [-1, 1]) { H.put(plank, H.box(0.3, 0.05, 0.36, 0.02), blue, s * 0.7, 0.055, 0); const b = H.put(plank, new THREE.TorusGeometry(0.1, 0.022, 8, 20, Math.PI), blue, s * 0.34, 0.045, 0.1); b.rotation.y = Math.PI / 2; }
    const sh = new THREE.Shape(); sh.moveTo(-0.26, 0); sh.lineTo(0.26, 0); sh.lineTo(0.04, 0.42); sh.lineTo(-0.04, 0.42); sh.closePath(); H.put(saw, new THREE.ExtrudeGeometry(sh, { depth: 0.36, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }), H.std('#d9483b'), 0, 0.01, -0.03);
    H.put(saw, new THREE.CylinderGeometry(0.045, 0.045, 0.46, 14), H.mats.steel, 0, PY - 0.03, 0.15).rotation.x = Math.PI / 2; }
  const seat = (th, side) => V(side * HALF * Math.cos(th) - 0.08 * Math.sin(th), PY + side * HALF * Math.sin(th) + 0.08 * Math.cos(th), 0.15);

  // ---------- cake ----------
  const cakeSet = H.group(); const cake = H.group(cakeSet), top = H.group(cake);
  { const cloth = H.std('#3f9fd8'), wht = H.std('#fff8ee', { roughness: 0.45 }), pink = H.std('#ff8fbc', { roughness: 0.4 }), berry = H.std('#e2263a', { roughness: 0.3 });
    H.put(cakeSet, new THREE.CylinderGeometry(0.05, 0.07, 0.56, 12), H.mats.darkWood, 0, 0.28, 0); H.put(cakeSet, new THREE.CylinderGeometry(0.28, 0.32, 0.04, 24), H.mats.darkWood, 0, 0.02, 0); H.put(cakeSet, new THREE.CylinderGeometry(0.42, 0.42, 0.05, 32), cloth, 0, 0.575, 0);
    H.put(cake, new THREE.CylinderGeometry(0.33, 0.33, 0.2, 32), pink, 0, 0.7, 0); H.put(cake, new THREE.TorusGeometry(0.31, 0.045, 10, 36), wht, 0, 0.8, 0).rotation.x = Math.PI / 2;
    top.position.y = 0.8; H.put(top, new THREE.CylinderGeometry(0.22, 0.22, 0.17, 32), wht, 0, 0.085, 0); for (let i = 0; i < 7; i++) H.put(top, new THREE.SphereGeometry(0.05, 12, 10), berry, Math.cos(i * 0.9) * 0.15, 0.2, Math.sin(i * 0.9) * 0.15); H.put(top, new THREE.SphereGeometry(0.065, 12, 10), berry, 0, 0.22, 0); }

  // ---------- crate and mud tub ----------
  const fallSet = H.group(); const CX = -0.52, CT = 0.3, TUBX = 0.4;
  { const c = H.group(fallSet); c.position.set(CX, 0, 0.15); H.put(c, H.box(0.5, CT, 0.5, 0.03), H.mats.wood, 0, CT / 2, 0); for (const y of [0.04, CT - 0.04]) H.put(c, H.box(0.54, 0.05, 0.54, 0.015), H.mats.darkWood, 0, y, 0);
    const tub = H.group(fallSet); tub.position.set(TUBX + 0.08, 0, 0.15); const red = H.std('#2fb7a8', { roughness: 0.35, side: THREE.DoubleSide });
    H.put(tub, new THREE.CylinderGeometry(0.62, 0.55, 0.3, 40, 1, true), red, 0, 0.15, 0); H.put(tub, new THREE.TorusGeometry(0.62, 0.04, 10, 48), H.std('#ffffff'), 0, 0.3, 0).rotation.x = Math.PI / 2;
    const mud = H.std('#6b4022', { roughness: 0.2 }); H.put(tub, new THREE.CylinderGeometry(0.595, 0.595, 0.02, 40), mud, 0, 0.22, 0).castShadow = false; for (let i = 0; i < 9; i++) H.put(tub, new THREE.SphereGeometry(0.05 + (i % 3) * 0.02, 12, 8), mud, Math.cos(i * 2.4) * 0.42, 0.22, Math.sin(i * 2.4) * 0.42).scale.y = 0.4; }

  // ---------- marks on the face ----------
  const blob = (m, x, y, r, z = 0.64, p = pal.parts.head) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), m); o.position.set(x, y, z); o.scale.z = 0.45; p.add(o); return o; };
  const creamM = H.std('#f3e6cc', { roughness: 0.5 }), pinkM = H.std('#ff8fbc', { roughness: 0.4 }), mudM = H.std('#5c361c', { roughness: 0.25 });
  const splat = (m, x, y, r, z = 0.64) => { const g = new THREE.Group(); pal.parts.head.add(g); blob(m, x, y, r, z, g).scale.set(1.15, 0.9, 0.28); for (let i = 0; i < 6; i++) { const a = i * 1.1 + x * 9, d = r * (0.85 + 0.35 * Math.abs(Math.sin(i * 2.7 + y * 7))); blob(m, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, r * (0.28 + 0.2 * Math.abs(Math.sin(i * 4.1))), z - 0.004, g).scale.z = 0.3; } return g; };
  const cream = [splat(pinkM, -0.46, -0.3, 0.17), splat(creamM, 0.47, 0.22, 0.13), splat(creamM, 0.44, -0.42, 0.14), splat(pinkM, -0.12, -0.57, 0.09), splat(creamM, -0.42, 0.36, 0.08), splat(H.std('#e2263a', { roughness: 0.3 }), 0.0, -0.14, 0.085, 0.66)];
  const hatCream = new THREE.Group(); pal.hat.add(hatCream); blob(creamM, 0.3, 0.55, 0.3, 0.72, hatCream).scale.set(1.3, 0.8, 0.5); blob(creamM, 0.62, 0.3, 0.14, 0.72, hatCream).scale.set(1, 1.3, 0.5); blob(H.std('#e2263a', { roughness: 0.3 }), 0.28, 0.66, 0.15, 0.84, hatCream).scale.z = 1; cream.push(hatCream);
  const muds = [splat(mudM, -0.42, -0.3, 0.15), splat(mudM, 0.45, -0.08, 0.1), splat(mudM, 0.2, -0.54, 0.13), splat(mudM, -0.2, 0.36, 0.1), splat(mudM, 0.48, -0.46, 0.09)];

  // ---------- online / offline sign ----------
  const pill = (txt, dot) => { const tx = H.tex(512, 160, (g) => { g.fillStyle = '#1a1f2e'; g.beginPath(); g.roundRect(6, 6, 500, 148, 74); g.fill(); g.fillStyle = dot; g.beginPath(); g.arc(90, 80, 32, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.font = '900 84px Fredoka, Baloo, Arial Rounded MT Bold, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 295, 86); }); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: false, depthWrite: false, fog: false })); s.renderOrder = 20; scene.add(s); return s; };
  const off = pill('offline', '#9aa3b5'), on = pill('online', '#2fe06a');
  const show = (s, d, x, y, z, w = 0.66) => { s.visible = d >= 0; if (d < 0) return; const k = ease.back(clamp01(d / 0.25), 1.6); s.position.set(x, y, z); s.scale.set(w * k, w * k * 0.3125, 1); };

  const stars = H.sparkles(9, '#bfe8ff'), glints = H.sparkles(8), dust = H.puffs(16, '#e6d7b0'), creamBits = H.bits(34, '#fff3e6', 0.045), mudBits = H.bits(46, '#5c361c', 0.05);
  const face = new THREE.PointLight('#fff0dc', 1.4, 7, 1.4); face.position.set(0.2, 1.4, 2.6); scene.add(face);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0008 };
  const cam = (t, p, l, fov = 36, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const Z = V(0, 0, 1), Y = V(0, 1, 0);
  const place = (a, x, y, z, ry = 0, tip = 0) => { a.resetPose(); a.root.visible = true; a.root.scale.set(1, 1, 1); a.root.position.set(x, y, z); a.root.rotation.order = 'XYZ'; a.root.quaternion.setFromAxisAngle(Z, -tip).multiply(new THREE.Quaternion().setFromAxisAngle(Y, ry)); if (a.contactShadow) a.contactShadow.visible = y < 0.05 && Math.abs(tip) < 0.3 && a !== ghost; };
  const sitOn = (a, p, ry) => { a.root.scale.set(1, 1, 1); a.root.rotation.order = 'XYZ'; H.sit(a, p.x, p.y, p.z, ry, 0.2); };
  const hand = (a, side, x, y, z) => H.reach(a, side, V(x, y, z));
  const ftip = () => V(0, 0, 0);
  // arms move from one pose to the next without a jump
  const blend = (k, A, B) => { const L = pal.joints.leftArm, R = pal.joints.rightArm; A(); const l = L.quaternion.clone(), r = R.quaternion.clone(); if (k <= 0) return; B(); L.quaternion.slerpQuaternions(l, L.quaternion.clone(), k); R.quaternion.slerpQuaternions(r, R.quaternion.clone(), k); };
  const rot = (lx, lz, rx, rz) => { pal.joints.leftArm.rotation.set(lx, 0, lz); pal.joints.rightArm.rotation.set(rx, 0, rz); };

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0 });
    const step = t < 5 ? 0 : t < 11.5 ? 1 : t < 18.5 ? 2 : t < 24.2 ? 3 : 4;
    saw.visible = step === 0 || step === 4; cakeSet.visible = step === 1; fallSet.visible = step === 2;
    hero.root.visible = false; ghost.root.visible = false; off.visible = on.visible = false;
    cream.forEach((c) => { c.visible = false; }); muds.forEach((c) => { c.visible = false; });
    creamBits.burst(-1, 0, 0, 0); mudBits.burst(-1, 0, 0, 0);
    let dp = 0, dpos = ftip(), star = 0, spos = ftip(), glint = 0, gpos = ftip();
    leds.forEach((l, i) => { l.material.emissiveIntensity = Math.sin(t * 7 + i * 2.1) > -0.2 ? 1.8 : 0.3; });
    router.rotation.set(0, 0, 0); router.scale.setScalar(1);
    const J = pal.joints;

    if (step === 0) { // ---- seesaw
      stool.position.set(0.03, 0, -0.75); router.position.set(0.03, 0.75, -0.75);
      const fall = ease.in(seg(t, 2.12, 2.45)), bounce = t > 2.45 ? Math.abs(Math.sin((t - 2.45) * 11)) * 0.09 * Math.exp(-(t - 2.45) * 5) : 0;
      const th = lerp(-0.34 + Math.sin(t * 5) * 0.035 * (t < 1.75 ? 1 : 0), 0.36, fall) - bounce; plank.rotation.z = th;
      sitOn(pal, seat(th, -1), 1.05);
      if (t > 2.45) { const q = Math.exp(-(t - 2.45) * 7) * Math.cos((t - 2.45) * 18); pal.root.scale.set(1 + q * 0.09, 1 - q * 0.12, 1 + q * 0.09); }
      const p = seat(th, -1);
      if (t < 1.85) { const w = Math.sin(t * 9) * 0.06; hand(pal, 'left', p.x + 0.1, p.y + 1.35 + w, -0.35); hand(pal, 'right', p.x + 0.34, p.y + 0.22, 0.55); }
      else if (t < 2.45) { const u = seg(t, 1.85, 2.2); hand(pal, 'left', p.x + lerp(0.1, 0.4, u), p.y + lerp(1.35, 0.9, u), -0.3); hand(pal, 'right', p.x + 0.34, p.y + 0.22, 0.55); }
      else { const u = ease.out(seg(t, 2.45, 3.0)); hand(pal, 'left', p.x + lerp(0.4, 0.32, u), p.y + lerp(0.9, 0.2, u), lerp(-0.3, 0.05, u)); hand(pal, 'right', p.x + lerp(0.34, 0.2, u), p.y + lerp(0.22, 0.15, u), 0.55); }
      J.head.rotation.y = t < 1.45 ? -0.65 : t < 2.6 ? lerp(-0.65, 0.15, ease.inOut(seg(t, 1.45, 1.75))) - 0.5 * seg(t, 2.1, 2.3) : lerp(-0.65, 0.1, ease.inOut(seg(t, 3.6, 4.1)));
      J.head.rotation.x = 0.14 * ease.inOut(seg(t, 3.6, 4.2));
      mood(t, t < 1.6 ? 'joy' : t < 1.85 ? 'neutral' : t < 2.45 ? 'shock' : t < 3.6 ? 'pain' : 'sad');
      // imagined friend on the other end
      const g = seat(th, 1), a = t < 1.45 ? 1 : t < 1.9 ? (1 - seg(t, 1.45, 1.9)) * (Math.sin(t * 60) > -0.3 ? 1 : 0.25) : 0;
      if (a > 0.02) { sitOn(ghost, g, -1.05); ghost.joints.head.rotation.y = 0.55; hand(ghost, 'left', g.x + 0.34, g.y + 0.55, 0.3); hand(ghost, 'right', g.x - 0.34, g.y + 0.6, 0.55); } ghostAlpha(a);
      star = t < 2.3 ? 1 : 0; spos = V(g.x, g.y + 0.7, 0.45);
      show(off, t - 1.85, 0.34, 1.42, 0.4);
      if (t > 2.45 && t < 3.6) { dp = 1 - seg(t, 2.8, 3.6); dpos = V(-0.66, 0.02, 0.4); }
      const u = ease.inOut(seg(t, 2.7, 3.4)), v = ease.inOut(seg(t, 3.9, 4.5));
      cam(t, mix(mix([-0.09, 1.45, 5.9], [-0.14, 1.3, 5.15], u), [0, 1.35, 5.7], v), mix(mix([-0.09, 1.17, 0], [-0.17, 1.0, 0], u), [0, 1.05, 0], v), 36, [[2.45, 0.07, 0.4]]);
    } else if (step === 1) { // ---- high five
      const s = t - 5; stool.position.set(-0.05, 0, -1.05); router.position.set(-0.05, 0.75, -1.05);
      const FX = -0.56, TIP = 0.66;
      cakeSet.position.set(0.22, 0, 0.3);
      const tip = t < 6.95 ? -0.1 * Math.sin(Math.PI * seg(t, 6.45, 6.95)) : t < 8.2 ? TIP * ease.in(seg(t, 7.05, 7.55)) : TIP * (1 - ease.inOut(seg(t, 8.2, 8.75)));
      place(pal, FX, 0, 0.2, 0.55, tip);
      const sq = t > 7.55 ? Math.exp(-(t - 7.55) * 8) : 0;
      if (t > 7.55) { top.scale.set(1.25, 0.35, 1.25); top.position.y = 0.8; } else top.scale.set(1, 1, 1);
      // hands: up, pulled back, swings through the empty air
      const up = ease.back(seg(s, 0.15, 0.5), 1.2), back = ease.inOut(seg(t, 6.45, 6.95)), sw = ease.in(seg(t, 7.0, 7.3)), rise = ease.inOut(seg(t, 8.2, 8.75));
      const swing = () => { const P = V(FX + 0.5, 0.75, 0.55).lerp(V(FX + 0.47, 1.66, 0.55), up).lerp(V(FX + 0.3, 1.75, 0.1), back).lerp(V(FX + 1.0, 1.3, 0.65), sw); H.reach(pal, 'left', P); hand(pal, 'right', FX - 0.42, 0.8, 0.45); };
      if (rise <= 0) blend(seg(t, 7.3, 7.55), swing, () => rot(-1.15, 0.45, -0.9, -0.5));
      else rot(lerp(-1.15, 0, rise), lerp(0.45, 0.08, rise), lerp(-0.9, 0, rise), lerp(-0.5, -0.08, rise));
      if (t > 9.2 && t < 10.3) { const u = ease.inOut(seg(t, 9.2, 9.45)) * (1 - ease.inOut(seg(t, 10.0, 10.3))); J.head.rotation.z = Math.sin((t - 9.2) * 8) * 0.08 * u; }
      J.head.rotation.y = t < 6.5 ? lerp(0.5, -0.45, ease.inOut(seg(t, 5.7, 6.1))) : t < 7.0 ? lerp(-0.45, 0.2, seg(t, 6.5, 6.8)) : lerp(0.0, -0.45, ease.inOut(seg(t, 8.2, 8.75)));
      if (t > 10.4) J.head.rotation.x = 0.14 * ease.inOut(seg(t, 10.4, 10.8));
      mood(t, t < 6.95 ? 'joy' : t < 7.55 ? 'shock' : t < 8.75 ? 'blank' : t < 10.4 ? 'happy' : 'sad');
      const a = t < 5.15 ? 0 : t < 6.8 ? seg(t, 5.15, 5.5) : (1 - seg(t, 6.8, 7.15)) * (Math.sin(t * 60) > -0.3 ? 1 : 0.25);
      if (a > 0.02) { place(ghost, 0.66, 0, 0.05, -0.6); hand(ghost, 'right', 0.28, 1.68, 0.4); ghost.joints.head.rotation.y = 0.2; } ghostAlpha(a);
      star = t > 5.2 && t < 7.3 ? 1 : 0; spos = V(0.66, 1.3, 0.4);
      show(off, t < 8.6 ? t - 7.0 : -1, 0.5, 1.6, 0.4);
      cream.forEach((c) => { c.visible = t > 7.55; });
      if (t > 7.55) creamBits.burst(t - 7.55, 0.22, 0.95, 0.55, 0.55);
      const u = ease.inOut(seg(t, 8.6, 9.2));
      cam(t, mix([0.02, 1.45, 5.75], [-0.3, 1.45, 4.1], u), mix([0.02, 1.13, 0], [-0.46, 1.25, 0], u), 36, [[7.55, 0.08, 0.45]]);
    } else if (step === 2) { // ---- trust fall
      stool.position.set(0.1, 0, -1.05); router.position.set(0.1, 0.75, -1.05);
      const down = t >= 14.6;
      if (!down) {
        const a = ease.in(seg(t, 13.45, 14.6)) * 1.05;
        place(pal, CX + 0.02, CT, 0.15, -0.8, a);
        const open = seg(t, 13.95, 14.2);
        const w = Math.sin(t * 28);
        blend(open, () => rot(-0.85, -0.75, -1.05, 0.75), () => rot(-2.0 + w * 0.7, 0.7, -2.0 - w * 0.7, -0.7));
        J.head.rotation.y = 0.75; J.head.rotation.x = -0.08 * seg(t, 13.0, 13.4);
        mood(t, t < 12.95 ? 'happy' : t < 13.95 ? 'sleep' : 'terror');
        const g = t < 11.65 ? 0 : t < 13.6 ? seg(t, 11.65, 11.95) : (1 - seg(t, 13.6, 14.05)) * (Math.sin(t * 60) > -0.3 ? 1 : 0.25);
        if (g > 0.02) { place(ghost, 0.66, 0, -0.45, -0.75); hand(ghost, 'left', 0.05, 1.05, -0.05); hand(ghost, 'right', 0.1, 1.0, 0.3); ghost.joints.head.rotation.y = 0.5; } ghostAlpha(g);
        star = t > 11.7 && t < 14 ? 1 : 0; spos = V(0.66, 1.35, -0.2);
        show(off, t - 13.9, 0.55, 1.75, 0.0);
        cam(t, [0.0, 1.45, 5.95], [0.0, 1.08, 0]);
      } else {
        sitOn(pal, V(TUBX + 0.06, 0.22, -0.2), 0.1);
        const s = t - 14.6, q = Math.exp(-s * 6) * Math.cos(s * 17); pal.root.scale.set(1 + q * 0.07, 1 - q * 0.1, 1 + q * 0.07);
        hand(pal, 'left', TUBX + 0.48, 0.42, 0.15); hand(pal, 'right', TUBX - 0.36, 0.42, 0.15);
        J.head.rotation.x = 0.16 * ease.inOut(seg(t, 16.3, 16.9)); J.head.rotation.z = -0.1 * ease.inOut(seg(t, 16.3, 16.9));
        muds.forEach((m) => { m.visible = true; });
        mood(t, t < 16.2 ? 'blank' : 'teary');
        const u = ease.inOut(seg(t, 14.9, 18.3));
        cam(t, mix([0.4, 1.55, 4.3], [0.4, 1.5, 3.7], u), mix([0.4, 0.82, 0], [0.4, 0.9, 0], u), 36, [[14.6, 0.09, 0.4]]);
      }
      if (t >= 14.6) mudBits.burst(t - 14.6, TUBX + 0.4, 0.3, 0.3, 0.6);
    } else if (step === 3) { // ---- he is really there
      const SX = -0.68, SZ = -0.15; stool.position.set(SX, 0, SZ); router.position.set(SX, 0.75, SZ);
      place(pal, 0.34, 0, 0.3, 0.05);
      const open = ease.back(seg(t, 19.15, 19.6), 1.3), hug = ease.inOut(seg(t, 20.5, 21.1)), drop = ease.inOut(seg(t, 22.25, 22.7));
      if (t < 19.15) { J.head.rotation.x = 0.16 * (1 - seg(t, 18.7, 18.95)); J.head.rotation.y = 0.55 * ease.inOut(seg(t, 18.75, 19.05)); }
      else {
        const L = V(0.34 + 0.45, 0.8, 0.45).lerp(V(0.34 + 0.55, 1.42, 0.45), open).lerp(V(0.34 + 0.1, 1.0, 0.95), hug).lerp(V(0.34 + 0.45, 0.78, 0.4), drop);
        const R = V(0.34 - 0.45, 0.8, 0.45).lerp(V(0.34 - 0.55, 1.42, 0.45), open).lerp(V(0.34 - 0.1, 0.95, 0.95), hug).lerp(V(0.34 - 0.45, 0.78, 0.4), drop);
        blend(seg(t, 19.15, 19.35), () => rot(0, 0.08, 0, -0.08), () => { H.reach(pal, 'left', L); H.reach(pal, 'right', R); });
        J.head.rotation.y = 0.55 * (1 - ease.inOut(seg(t, 19.15, 19.5))) - 0.65 * ease.inOut(seg(t, 22.3, 22.75));
        J.head.rotation.z = Math.sin((t - 20.5) * 6) * 0.09 * hug * (1 - drop);
      }
      mood(t, t < 18.75 ? 'sad' : t < 19.0 ? 'shock' : t < 20.5 ? 'joy' : t < 22.0 ? 'love' : t < 22.3 ? 'blank' : 'shock');
      // the real Hussly walks right past him to the router
      const WX = SX + 0.02;
      hero.resetPose(); hero.root.visible = true;
      if (t < 20.9) { hero.walkAlongPath(t, 18.75, 20.9, [1.5, -0.65], [WX, -0.5], { groundY: 0, endYaw: 0.25, amplitude: 0.55 }); if (hero.contactShadow) hero.contactShadow.visible = true; }
      else place(hero, WX, 0, -0.5, 0.25);
      const lift = ease.inOut(seg(t, 21.0, 21.45));
      if (t > 20.9) {
        const rp = V(SX, 0.75, SZ).lerp(V(WX + 0.08, 1.0, 0.06), lift); router.position.copy(rp); router.rotation.z = Math.sin((t - 21.45) * 4) * 0.12 * seg(t, 21.45, 21.8);
        const reach = ease.inOut(seg(t, 20.9, 21.1));
        H.reach(hero, 'left', V(WX + 0.5, 0.75, -0.3).lerp(V(rp.x + 0.29, rp.y, rp.z), reach));
        H.reach(hero, 'right', V(WX - 0.5, 0.75, -0.3).lerp(V(rp.x - 0.29, rp.y, rp.z), reach));
        hero.joints.head.rotation.x = 0.16 * reach; hero.joints.head.rotation.z = Math.sin((t - 21.45) * 4) * 0.14 * seg(t, 21.45, 21.8);
      }
      glint = t > 21.4 && t < 24.2 ? 1 : 0; gpos = V(WX + 0.08, 1.12, 0.3);
      show(on, t < 20.8 ? t - 18.65 : -1, -0.52, 1.82, 0.2);
      const u = ease.inOut(seg(t, 22.2, 22.8));
      cam(t, mix([0, 1.45, 5.45], [0.02, 1.42, 5.2], u), mix([0, 1.1, 0], [0.01, 1.12, 0], u), 36, [[22.65, 0.04, 0.5]]);
    } else { // ---- Hussly sits down with the router: up he goes
      stool.position.set(0.03, 0, -0.75);
      const s = t - 24.2, land = ease.inOut(seg(t, 24.35, 24.75)), fly = ease.back(seg(t, 24.75, 25.2), 1.6);
      const th = lerp(0.34, -0.36, fly) + (t > 25.3 ? Math.sin((t - 25.3) * 5) * 0.035 : 0); plank.rotation.z = th;
      const p = seat(th, -1), g = seat(th, 1);
      sitOn(pal, p, 1.05);
      const w = Math.sin(t * 9) * 0.06, u = clamp01(fly);
      blend(seg(t, 24.75, 25.0), () => rot(-0.85, -0.75, -1.05, 0.75), () => { H.reach(pal, 'left', V(p.x + 0.1, p.y + lerp(0.4, 1.35, u) + w, -0.35)); H.reach(pal, 'right', V(p.x + 0.34, p.y + 0.22, 0.55)); });
      J.head.rotation.y = -0.65;
      mood(t, t < 24.8 ? 'angry' : t < 25.2 ? 'shock' : 'joy');
      sitOn(hero, V(g.x, g.y + 0.16 * (1 - land), g.z), -1.05); hero.joints.head.rotation.y = 0.55; hero.joints.head.rotation.x = 0.1; noRed(hero);
      const rp = V(g.x - 0.2, g.y + 0.16 * (1 - land) + 0.5, 0.55); router.position.copy(rp); router.scale.setScalar(0.9);
      H.reach(hero, 'left', V(rp.x + 0.25, rp.y - 0.02, rp.z - 0.05)); H.reach(hero, 'right', V(rp.x - 0.25, rp.y - 0.02, rp.z - 0.05));
      glint = 1; gpos = V(rp.x, rp.y + 0.1, rp.z + 0.1);
      cam(t, [0, 1.45, 5.75], [0, 1.17, 0], 36, [[24.75, 0.05, 0.4]]);
    }
    dust.update(t, dpos.x, dpos.y, dpos.z, dp, 0.35, 0.22, 0.24);
    stars.update(t, spos.x, spos.y, spos.z, 0.42, star); glints.update(t, gpos.x, gpos.y, gpos.z, 0.36, glint);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.2, 0.5, 0.92], exposure: 1.04 };
}
