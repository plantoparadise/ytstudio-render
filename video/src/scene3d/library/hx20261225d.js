// "When I'm lucky": two yolks, two cans, a bottle that lands standing, money on the grass. Each ends on a smug face.
// Last: Hussly (calm in the background since frame 0) flips the farmer like the bottle. He lands standing beside it and the hat comes home.
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, spring } from '../story/fx.js';
import { callMouth, talkFace } from '../story/talk.js';
import { makeHomeKit } from '../story/home_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 500);
  const H = makeHomeKit(THREE, RoundedBoxGeometry, scene), V = H.V, { std, put, box, group, tex } = H;
  const set = H.yard();
  for (let i = 0; i < 60; i++) { const x = ((i * 0.618) % 1) * 9 - 4.5, z = -3.6 + ((i * 0.377) % 1) * 3; put(set.group, new THREE.CylinderGeometry(0.012, 0.012, 0.16, 5), std('#3f7d33'), x, 0.08, z); put(set.group, new THREE.SphereGeometry(0.055, 10, 8), std(['#ff5d7a', '#ffd83c', '#ffffff', '#b98cff'][i % 4]), x, 0.18, z); }
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); pal.fork.visible = false;
  const pivot = group(scene); pivot.add(pal.root); // lets the whole farmer somersault around his middle
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const TOP = 0.5, TZ = 0.86, PZ = 0.22, MID = 1.0; H.table({ x: 0, y: TOP, z: TZ, w: 1.5, d: 0.62 });

  // ---------- egg, pan, two yolks ----------
  const iron = std('#3a3c46', { roughness: 0.4, metalness: 0.5 }), whiteM = std('#fffdf4', { roughness: 0.25 }), yolkM = std('#ffae12', { roughness: 0.18, emissive: '#a85a00', emissiveIntensity: 0.25 });
  const pan = group(scene); put(pan, new THREE.CylinderGeometry(0.25, 0.21, 0.05, 40), iron, 0, 0.025, 0); put(pan, new THREE.TorusGeometry(0.245, 0.022, 10, 48), iron, 0, 0.055, 0).rotation.x = Math.PI / 2; put(pan, box(0.3, 0.035, 0.065, 0.015), std('#c9372c'), -0.38, 0.05, 0);
  const whites = [[-0.07, 0.0, 0.13], [0.08, 0.02, 0.135], [0.0, -0.07, 0.11]].map(([x, z, r]) => { const o = put(pan, new THREE.SphereGeometry(r, 24, 12), whiteM, x, 0.056, z); o.scale.y = 0.12; return o; });
  const yolks = [0, 1].map(() => put(scene, new THREE.SphereGeometry(0.082, 28, 18), yolkM));
  const shellM = std('#d99a5b', { roughness: 0.45 });
  const shells = [1, -1].map((s) => { const g = group(scene), h = put(g, new THREE.SphereGeometry(0.135, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), shellM); h.scale.y = 1.3; h.rotation.z = -s * Math.PI / 2; const inner = put(h, new THREE.SphereGeometry(0.129, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), std('#fffaf0', { roughness: 0.4, side: THREE.BackSide }), 0, 0, 0); inner.castShadow = false; return g; });
  // ---------- drink machine ----------
  const VX = 0.95, VZ = -0.75, mach = group(scene); mach.position.set(VX, 0, VZ);
  const red = std('#e0342c', { roughness: 0.35, metalness: 0.15 }), dark = std('#1b1d26', { roughness: 0.4 });
  put(mach, box(0.92, 1.9, 0.55, 0.08), red, 0, 0.95, 0);
  put(mach, box(0.56, 0.98, 0.04, 0.02), std('#bfe6ff', { emissive: '#7fc8ff', emissiveIntensity: 0.45 }), -0.11, 1.28, 0.27);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) put(mach, new THREE.CylinderGeometry(0.06, 0.06, 0.18, 20), std(['#ff7a1a', '#2fb457', '#7b4dd6'][(r + c) % 3], { roughness: 0.3, metalness: 0.3 }), -0.28 + c * 0.17, 0.95 + r * 0.31, 0.315);
  put(mach, box(0.66, 0.34, 0.04, 0.03), dark, -0.04, 0.43, 0.27); put(mach, box(0.7, 0.05, 0.18, 0.02), std('#c9d0d8', { metalness: 0.7, roughness: 0.3 }), -0.04, 0.26, 0.33);
  const button = put(mach, new THREE.CylinderGeometry(0.075, 0.075, 0.07, 28), std('#ffd83c', { emissive: '#c99200', emissiveIntensity: 0.5 }), 0.31, 1.22, 0.3); button.rotation.x = Math.PI / 2;
  put(mach, box(0.08, 0.17, 0.03, 0.01), dark, 0.31, 1.48, 0.28);
  const cans = ['#2a7fe0', '#2a7fe0'].map((c) => { const g = group(scene); put(g, new THREE.CylinderGeometry(0.082, 0.082, 0.25, 28), std(c, { metalness: 0.4, roughness: 0.3 })); for (const s of [-1, 1]) put(g, new THREE.CylinderGeometry(0.066, 0.066, 0.02, 28), H.mats.steel, 0, s * 0.132, 0); put(g, new THREE.CylinderGeometry(0.0836, 0.0836, 0.07, 28), H.mats.white); return g; });
  // ---------- water bottle (its own centre at the origin) ----------
  const bottle = group(scene); { const pet = new THREE.MeshStandardMaterial({ color: '#d8f2ff', transparent: true, opacity: 0.45, roughness: 0.08 }); put(bottle, new THREE.CylinderGeometry(0.095, 0.095, 0.3, 28), pet, 0, -0.04, 0).castShadow = true; put(bottle, new THREE.CylinderGeometry(0.04, 0.095, 0.09, 28), pet, 0, 0.155, 0); put(bottle, new THREE.CylinderGeometry(0.042, 0.042, 0.055, 20), std('#1f6fe0'), 0, 0.226, 0); put(bottle, new THREE.CylinderGeometry(0.084, 0.084, 0.13, 28), std('#2fa6ff', { roughness: 0.2, emissive: '#0a5aa8', emissiveIntensity: 0.3 }), 0, -0.118, 0); put(bottle, new THREE.CylinderGeometry(0.0975, 0.0975, 0.07, 28), std('#ff8a1a'), 0, 0.03, 0); }
  const BH = 0.19, BOT = V(0.52, TOP + BH, TZ);
  // ---------- money ----------
  const billT = tex(256, 128, (g, w, h) => { g.fillStyle = '#4fbf6a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e9ffe9'; g.lineWidth = 9; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#e9ffe9'; g.beginPath(); g.arc(w / 2, h / 2, 40, 0, 7); g.fill(); g.fillStyle = '#1f7a3a'; g.font = '900 42px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('100', w / 2, h / 2 + 3); });
  const billM = std('#b9d6b9', { map: billT, roughness: 0.9 });
  const wad = () => { const g = group(scene), l = []; for (let i = 0; i < 6; i++) { const m = put(g, box(0.42, 0.21, 0.01, 0.004), billM, 0, 0, i * 0.012); l.push(m); } g.bills = l; return g; };
  const money = wad(), MX = -2.5, MZ = 0.75;
  const hatFall = pal.makeHat(); scene.add(hatFall);
  const sparks = H.sparkles(10), feathers = H.bits(14, '#e8c46a', 0.02);
  const face = new THREE.PointLight('#fff0dc', 1.5, 7, 1.4); scene.add(face);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0, desat: 0, focus: 3, aperture: 0.0008 };
  const cam = (t, p, l, fov = 36, kicks = []) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const stand = (a, x, z, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); };
  const lips = callMouth(timings), mood = (t, f) => pal.setFace(talkFace(f, lips(t)));
  const E = (t, a, b) => ease.inOut(seg(t, a, b));
  const S1 = 3.4, S2 = 6.8, S3 = 10.6, S4 = 13.8, GRAB = 15.15, LAND = 16.5;

  function update(t) {
    set.light.set(1); Object.assign(post, { flash: 0, aperture: 0.0008 });
    pivot.position.set(0, 0, 0); pivot.rotation.set(0, 0, 0); pal.hat.visible = true; hatFall.visible = false; if (pal.contactShadow) pal.contactShadow.visible = true;
    stand(pal, 0, PZ, 0); pal.applyIdleBreathing(t, 1); const J = pal.joints;
    stand(hero, -0.76, -1.15, 0.25); hero.applyIdleBreathing(t, 3);
    face.position.set(0.2, 1.6, 2.2);
    cans.forEach((c) => { c.visible = false; c.rotation.set(0, 0, 0); }); money.visible = false; button.position.z = 0.3;
    pan.position.set(-0.42, TOP, TZ); pan.rotation.set(0, 0, 0); yolks.forEach((y, i) => { y.visible = true; y.scale.set(1, 0.7, 1); y.position.set(-0.42 + (i ? 0.085 : -0.085), TOP + 0.095, TZ + 0.01); }); whites.forEach((w) => { w.visible = true; });
    shells.forEach((s, i) => { s.visible = true; s.position.set(-0.56 + i * 0.17, TOP + 0.07, TZ + 0.2); s.rotation.set(0, 0, i ? 2.6 : -2.5); s.scale.setScalar(0.75); });
    bottle.visible = true; bottle.position.copy(BOT); bottle.rotation.set(0, 0, 0);
    sparks.update(t, 0, 0, 0, 0, 0); feathers.burst(-1, 0, 0, 0);

    if (t < S1) { // ---- two yolks
      const open = lerp(0.45, 1, E(t, 0, 0.22)), panUp = E(t, 1.45, 1.8), EGG = V(0, 1.02, 0.66);
      pan.position.set(0, TOP, TZ);
      if (t < 1.45) {
        shells.forEach((s, i) => { const q = i ? 1 : -1; s.scale.setScalar(1); s.position.set(EGG.x + q * (0.02 + 0.17 * open), EGG.y + 0.03 * open, EGG.z); s.rotation.set(0.25 * open, 0, q * 0.7 * open); });
        H.reach(pal, 'left', V(0.34, 1.02, 0.66)); H.reach(pal, 'right', V(-0.34, 1.02, 0.66)); J.head.rotation.x = 0.1;
      }
      whites.forEach((w) => { w.visible = t > 0.26; });
      yolks.forEach((y, i) => { const q = i ? 1 : -1, a = -0.08 + i * 0.28, u = seg(t, a, a + 0.34); y.position.set(EGG.x + q * lerp(0.03, 0.085, u), lerp(EGG.y - 0.03, TOP + 0.095, u * u), lerp(EGG.z, TZ + 0.01, u)); const sq = u >= 1 ? spring(t, a + 0.34, 5, 8) : 0; y.scale.set(1 + sq * 0.3, u < 1 ? 1.15 : 0.7 - sq * 0.3, 1 + sq * 0.3); });
      if (t >= 1.45) { // holds the pan beside his face, tipped to us
        const at = V(0.0, TOP, TZ).lerp(V(0.3, 1.02, 0.72), panUp); pan.position.copy(at); pan.rotation.x = 1.25 * panUp; pan.rotation.y = 0.15 * panUp;
        pan.updateMatrixWorld(true); yolks.forEach((y, i) => { y.position.copy(pan.localToWorld(V(i ? 0.085 : -0.085, 0.088, 0.0))); y.quaternion.copy(pan.quaternion); });
        H.reach(pal, 'left', pan.localToWorld(V(0.14, -0.02, 0.18))); J.head.rotation.z = -0.08 * panUp; J.head.rotation.y = 0.14 * panUp; shells.forEach((s) => { s.visible = false; });
      }
      mood(t, t < 1.55 ? 'joy' : 'smug');
      if (t < 0.85) cam(t, mix([0, 1.48, 3.85], [0, 1.48, 3.75], t / 0.85), [0, 1.27, 0.3]);
      else if (t < 1.45) { cam(t, mix([0, 2.05, 2.55], [0, 1.95, 2.4], seg(t, 0.85, 1.45)), [0, 0.57, 0.86], 30); pal.root.visible = false; shells.forEach((h) => { h.visible = false; }); }
      else cam(t, mix([0.08, 1.5, 4.35], [0.08, 1.5, 4.1], seg(t, 1.45, 3.4)), [0.08, 1.28, 0.3]);
      if (t >= 1.6 && t < 2.6) sparks.update(t, 0.3, 1.04, 0.9, 0.28, 0.8);
    } else if (t < S2) { // ---- two cans
      const s = t - S1, PX = VX - 0.42; yolks.forEach((y, i) => { y.quaternion.identity(); });
      const press = E(s, 0.05, 0.25) * (1 - E(s, 0.5, 0.7)); button.position.z = 0.3 - (s > 0.25 && s < 0.5 ? 0.03 : 0);
      stand(pal, 0.5, -0.12, 0.15);
      const drop = (i, a) => { const c = cans[i], u = seg(s, a - 0.2, a); c.visible = s > a - 0.2; const x = VX - 0.19 + i * 0.3; const b = u >= 1 ? Math.abs(spring(s, a, 4, 9)) * 0.08 : 0; c.position.set(x, lerp(0.56, 0.37, u * u) + b, VZ + 0.37); c.rotation.z = Math.PI / 2 * (u < 1 ? u : 1); };
      if (s < 1.7) {
        drop(0, 0.9); drop(1, 1.45);
        H.reach(pal, 'left', V(lerp(0.9, VX + 0.3, press), lerp(0.8, 1.2, press), lerp(0.1, VZ + 0.36, press)));
        J.head.rotation.y = 0.5; J.head.rotation.x = s > 0.7 ? 0.2 : 0;
        mood(t, s < 0.75 ? 'happy' : s < 1.4 ? 'joy' : 'shock');
        pal.root.visible = s < 0.6;
        if (s < 0.6) cam(t, [0.55, 1.55, 4.0], [0.6, 1.29, -0.3]);
        else cam(t, mix([0.85, 0.95, 1.55], [0.85, 0.88, 1.4], seg(s, 0.6, 1.7)), [VX - 0.04, 0.45, VZ + 0.3], 34, [[S1 + 0.9, 0.02, 0.3], [S1 + 1.45, 0.025, 0.3]]);
      } else {
        stand(pal, 0.12, PZ, 0); pal.applyIdleBreathing(t, 1); const up = ease.back(seg(s, 1.7, 2.05), 1.4);
        for (const [side, q, i] of [['left', 1, 0], ['right', -1, 1]]) { const h = H.reach(pal, side, V(0.12 + q * 0.34, lerp(0.8, 1.02, up), 0.75)); cans[i].visible = true; cans[i].position.set(h.x + q * 0.02, h.y + 0.1, h.z + 0.09); cans[i].rotation.set(0, 0, -q * 0.08); }
        J.head.rotation.z = 0.09 * up; J.head.rotation.x = -0.05;
        mood(t, s < 2.0 ? 'joy' : 'smug'); cam(t, mix([0.12, 1.5, 4.45], [0.12, 1.5, 4.2], seg(s, 1.7, 3.4)), [0.12, 1.29, 0.3]);
        if (s > 2.1) sparks.update(t, 0.12, 1.15, 1.0, 0.6, 0.7);
      }
    } else if (t < S3) { // ---- the bottle lands standing
      const s = t - S2, TH = 0.4, DOWN = 1.45, u = seg(s, TH, DOWN), hold = V(0.46, 0.98, 0.72);
      if (s < TH) { const w = E(s, 0.05, 0.25), flick = E(s, 0.25, TH); const h = H.reach(pal, 'left', V(hold.x, hold.y - 0.2 * w + 0.38 * flick, hold.z)); bottle.position.set(h.x + 0.02, h.y + 0.08, h.z + 0.08); bottle.rotation.z = 0.15; }
      else if (s < DOWN) { bottle.position.set(lerp(0.5, BOT.x, u), lerp(1.2, BOT.y, u) + Math.sin(Math.PI * u) * 0.75 + 0.0, lerp(0.8, BOT.z, u)); bottle.rotation.z = -Math.PI * 4 * ease.out(u); H.reach(pal, 'left', V(0.55, 1.3 - 0.35 * u, 0.62)); }
      else { const w = spring(s, DOWN, 3.2, 5); bottle.rotation.z = w * 0.28; bottle.position.y = BOT.y + Math.abs(w) * 0.02; }
      J.head.rotation.x = s < DOWN ? -0.2 * Math.sin(Math.PI * u) + 0.12 * u : 0.14 * (1 - E(s, 2.0, 2.3)); J.head.rotation.y = 0.3 * E(s, 0.3, 0.6) * (1 - E(s, 2.1, 2.4));
      if (s > 2.55) { const w = E(s, 2.55, 2.85); H.reach(pal, 'left', V(0.5, lerp(0.8, 1.55, w), 0.6)); H.reach(pal, 'right', V(-0.3, lerp(0.8, 0.95, w), 0.5)); J.head.rotation.z = -0.1 * w; J.torso.rotation.z = Math.sin((s - 2.55) * 7) * 0.04; }
      hero.joints.head.rotation.y = lerp(0, 0.35, E(s, 1.7, 2.3)); // Hussly takes note
      mood(t, s < TH ? 'sus' : s < DOWN ? 'worried' : s < 2.35 ? 'shock' : 'smug');
      cam(t, mix([0.14, 1.7, 4.9], [0.14, 1.55, 4.45], E(s, 1.6, 2.6)), mix([0.14, 1.42, 0.4], [0.16, 1.29, 0.4], E(s, 1.6, 2.6)), 36, [[S2 + DOWN, 0.035, 0.4]]);
      if (s > DOWN && s < 2.5) sparks.update(t, BOT.x, BOT.y + 0.05, BOT.z + 0.1, 0.25, 1);
    } else if (t < S4) { // ---- money on the grass
      const s = t - S3; money.visible = true;
      if (s < 0.85) {
        stand(pal, MX - 0.05, MZ - 0.42, 0); pal.applyIdleBreathing(t, 1); const bend = E(s, 0.4, 0.85);
        J.head.rotation.x = 0.12; J.torso.rotation.x = 0.28 * bend; H.reach(pal, 'left', V(MX + 0.3, lerp(0.8, 0.35, bend), MZ - 0.05));
        money.position.set(MX + 0.08, 0.2, MZ + 0.12); money.rotation.set(-1.45, 0, 0.3); money.scale.setScalar(1.35);
        mood(t, s < 0.3 ? 'happy' : 'shock'); cam(t, mix([MX, 2.0, 5.0], [MX, 1.9, 4.6], s / 0.85), [MX, 0.95, MZ - 0.1]); sparks.update(t, MX + 0.08, 0.26, MZ + 0.15, 0.36, 1);
      } else {
        stand(pal, MX, MZ - 0.4, 0); pal.applyIdleBreathing(t, 1); const up = ease.back(seg(s, 0.85, 1.2), 1.4);
        const h = H.reach(pal, 'left', V(MX + 0.34, lerp(0.7, 1.05, up), MZ + 0.15)); H.reach(pal, 'right', V(MX - 0.3, 0.85, MZ - 0.05));
        money.position.set(h.x + 0.02, h.y + 0.13, h.z + 0.08); money.rotation.set(0, -0.1, 0); money.scale.setScalar(1);
        money.bills.forEach((b, i) => { const a = (i - 2.5) * 0.24 * E(s, 1.15, 1.45); b.rotation.z = a; b.position.set(-Math.sin(a) * 0.16, Math.cos(a) * 0.16 - 0.16, i * 0.012); });
        J.head.rotation.z = -0.1 * up; J.head.rotation.x = -0.06; if (s > 2.1) J.head.rotation.x = -0.06 + Math.abs(Math.sin((s - 2.1) * 8)) * 0.06;
        mood(t, s < 1.15 ? 'joy' : 'smug'); cam(t, mix([MX + 0.12, 1.5, 4.5], [MX + 0.12, 1.5, 4.15], seg(s, 0.85, 3.2)), [MX + 0.12, 1.28, MZ - 0.35]);
      }
    } else { // ---- Hussly flips him like the bottle
      const s = t - S4, a = t - GRAB, u = seg(t, GRAB, LAND), landed = t >= LAND;
      const HX = lerp(-1.9, -0.92, ease.out(seg(s, 0, 0.8))); stand(hero, HX, PZ - 0.02, 0.28); hero.applyIdleBreathing(t, 3);
      if (s < 0.8) { hero.joints.leftLeg.rotation.x = Math.sin(s * 12) * 0.35; hero.joints.rightLeg.rotation.x = -Math.sin(s * 12) * 0.35; }
      hero.joints.head.rotation.y = 0.35;
      money.visible = false;
      if (t < GRAB) { // still counting his luck, then grabbed
        const lift = E(t, 14.85, GRAB);
        stand(pal, 0, PZ, 0); pal.applyIdleBreathing(t, 1); pal.root.position.y = 0.14 * lift;
        H.reach(pal, 'left', V(0.5, 1.5, 0.55)); H.reach(pal, 'right', V(-0.3, 0.92, 0.5));
        J.head.rotation.y = -0.5 * E(t, 14.55, 14.8); J.head.rotation.x = -0.05;
        if (t > 14.55) H.reach(hero, 'left', V(-0.32, 0.8 + 0.14 * lift, PZ));
        mood(t, t < 14.6 ? 'smug' : 'shock');
      } else if (!landed) {
        const h = lerp(0.14 + MID, TOP + MID, u) + Math.sin(Math.PI * u) * 0.7;
        pivot.position.set(0, h, lerp(PZ, TZ - 0.05, u)); pal.root.position.set(0, -MID, 0); pivot.rotation.z = -Math.PI * 4 * ease.inOut(u); if (pal.contactShadow) pal.contactShadow.visible = false;
        const fl = Math.sin(t * 24); J.leftArm.rotation.z = 2.1 + fl * 0.3; J.rightArm.rotation.z = -2.1 + fl * 0.3; J.leftLeg.rotation.x = fl * 0.4; J.rightLeg.rotation.x = -fl * 0.4;
        pal.hat.visible = false; H.reach(hero, 'left', V(-0.3, 1.5 + 0.2 * Math.sin(u * Math.PI), PZ + 0.2));
        mood(t, 'terror');
      } else {
        const w = spring(t, LAND, 2.6, 5);
        pivot.position.set(0, TOP + MID, TZ - 0.05); pal.root.position.set(0, -MID, 0); pivot.rotation.z = w * 0.2; if (pal.contactShadow) pal.contactShadow.visible = false;
        const bal = 1 - E(t, 16.9, 17.3); J.leftArm.rotation.z = 0.95 * bal; J.rightArm.rotation.z = -0.95 * bal;
        J.torso.position.y -= Math.abs(spring(t, LAND, 3, 7)) * 0.1;
        pal.hat.visible = t >= 17.3;
        if (t > 17.55) { const g = E(t, 17.55, 17.85); H.reach(pal, 'left', V(0.55, lerp(1.2, 1.9, g), TZ + 0.2)); H.reach(pal, 'right', V(-0.35, lerp(1.2, 1.35, g), TZ + 0.1)); J.head.rotation.z = -0.1 * g; }
        mood(t, t < 16.95 ? 'dizzy' : t < 17.3 ? 'blank' : 'smug');
        if (t > 17.3) sparks.update(t, 0, TOP + 1.3, TZ + 0.2, 0.7, 1);
        hero.joints.head.rotation.x = -0.12;
      }
      if (t >= GRAB && t < 17.3) { // the hat stays behind in the air, then drops home
        pal.root.updateMatrixWorld(true); const k = seg(t, 16.9, 17.3), up = ease.out(seg(t, GRAB, GRAB + 0.45)); hatFall.visible = true;
        pal.hat.getWorldScale(hatFall.scale); hatFall.position.set(0.02, lerp(1.95, 2.56, up) + Math.sin(t * 5) * 0.02, lerp(PZ, TZ - 0.05, up)); hatFall.rotation.set(-0.1, t * 5 * (1 - k), 0.12 * Math.sin(t * 4) * (1 - k));
        if (k > 0) { const to = pal.hat.getWorldPosition(V(0, 0, 0)), q = new THREE.Quaternion(); pal.hat.getWorldQuaternion(q); hatFall.position.lerp(to, k * k); hatFall.quaternion.slerp(q, k); }
      }
      face.position.set(0.3, 2.0, 2.8); face.intensity = 2.2;
      const A = [[-0.14, 1.55, 4.9], [-0.14, 1.29, 0.3]], B = [[-0.08, 1.8, 7.3], [-0.08, 1.72, 0.4]], C = [[-0.06, 1.8, 6.4], [-0.06, 1.55, 0.6]];
      const k1 = E(t, 14.9, 15.35), k2 = E(t, 16.55, 17.2);
      cam(t, mix(mix(A[0], B[0], k1), C[0], k2), mix(mix(A[1], B[1], k1), C[1], k2), 36, [[LAND, 0.07, 0.5]]);
    }
    if (t < S4) { face.intensity = 1.5; if (t >= S3) face.position.set(MX + 0.2, 1.6, MZ + 1.6); }
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.2, 0.5, 0.92], exposure: 1.05 };
}
