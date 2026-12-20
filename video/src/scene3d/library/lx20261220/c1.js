// Chapter 1 "You Wake Up 1 Inch Tall": bedroom -> hallway -> under-sofa village.
// segs: 0 wake (aerial) | 1 bed=field | 2 alarm clock | 3 24 hours | 4 promise | 5 slide to sock | 6 sneaker cave | 7 floor shakes
// 8 Mia stomps in | 9 Mia line | 10 dive under dresser | 11 PAUSE slipper slam | 12 Pocket "Psst" | 13 tiny kid waves | 14 "Name's Pocket"
// 15 three things | 16 battery lens key | 17 hum behind you | 18 Rolla rolls out | 19 "Run!" | 20 sprint | 21 leap + swing round the door frame
// 22 hallway end glow | 23 "That's home" (living room) | 24 Grandma Thimble knows your name (village)
import { makeWorld, CAST, PALETTE } from './world.js';
import { createHusslyGLB } from '../../story/hero.js';
import { ease, seg, lerp, clamp01, shake, rush, noise1, makeShockwave, makeDebris } from '../../story/fx.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration, timings }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.05, 600);
  const N = 25;
  const SEG = timings?.segments?.length >= N ? timings.segments : Array.from({ length: N }, (_, i) => ({ t0: i * 2.6, t1: i * 2.6 + 2.5 }));
  const S = (i) => SEG[i];
  const W = timings?.words || [], WT = timings?.times || [];
  const wordT = (re, i, fb) => { for (let k = 0; k < W.length; k++) if (WT[k][0] >= S(i).t0 - 0.01 && WT[k][0] < S(i).t1 && re.test(W[k])) return WT[k][0]; return fb; };
  const speakingIn = (t, i) => { for (const [a, b] of WT) if (a >= S(i).t0 - 0.01 && a < S(i).t1 && t >= a && t <= b + 0.04) return true; return false; };
  const segAt = (t) => { let k = 0; for (let i = 0; i < N; i++) if (t >= S(i).t0 - 1e-3) k = i; return k; };
  const mat = (c, r = 0.8, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
  const glowM = (c, i = 1.6) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.5 });
  const box = (w, h, d, m, r = 0.05) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.max(0.001, Math.min(r, w / 2.1, h / 2.1, d / 2.1))), m); o.castShadow = o.receiveShadow = true; return o; };
  const cyl = (rt, rb, h, m, s = 20) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), m); o.castShadow = o.receiveShadow = true; return o; };
  const sph = (r, m, s = 18) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, s, 12), m); o.castShadow = o.receiveShadow = true; return o; };
  const at = (o, x, y, z, parent) => { o.position.set(x, y, z); if (parent) parent.add(o); return o; };

  const world = makeWorld(THREE, RoundedBoxGeometry, { seed: 9 });
  scene.add(world.root);
  scene.background = new THREE.Color('#4a3a30');
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat('#6b4f3a', 1)); outside.rotation.x = -Math.PI / 2; outside.position.y = -0.06; outside.receiveShadow = true; scene.add(outside);

  { const cf = world.bedroom.userData.alarm.children[1]; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); // redraw the alarm clock face at 6:00
    g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#111'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let k = 1; k <= 12; k++) { const a = k / 12 * 6.283 - 1.571; g.fillText(String(k), 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); }
    g.lineCap = 'round'; g.strokeStyle = '#111'; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 128 + 56); g.stroke(); g.lineWidth = 8; g.strokeStyle = '#dc2626'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 128 - 82); g.stroke();
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; cf.material = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.4 }); }
  // ---------------- extra props this chapter needs ----------------
  const sockM = mat('#fde047', 0.95);
  const sock = new THREE.Group(); sock.position.set(-20, 0, 10); sock.rotation.y = 0.25; world.bedroom.add(sock); // the landing sock (world's own sock is further away)
  at(box(14, 2.6, 6, sockM, 1.2), 0, 1.3, 0, sock); at(box(5, 2.6, 7, sockM, 1.2), -7, 1.3, 0.5, sock);
  for (let i = 0; i < 3; i++) at(box(14.2, 0.5, 6.2, mat(['#ef4444', '#fff', '#3b82f6'][i], 0.9), 0.1), 0, 0.7 + i * 0.6, 0, sock).scale.set(0.55, 1, 1);
  const doorFrame = new THREE.Group(); doorFrame.position.set(-39.4, 0, 12); doorFrame.rotation.y = Math.PI / 2; world.bedroom.add(doorFrame); // exit on the left wall
  { const fm = mat('#fff', 0.7); at(box(2, 28, 1.4, fm), -9, 14, 0, doorFrame); at(box(2, 28, 1.4, fm), 9, 14, 0, doorFrame); at(box(20, 2, 1.4, fm), 0, 28, 0, doorFrame);
    at(new THREE.Mesh(new THREE.PlaneGeometry(16, 27), new THREE.MeshBasicMaterial({ color: '#ffd9a0' })), 0, 13.5, 0.2, doorFrame); }
  // hallway extension: bedroom side of the door frame (floor + bright backdrop) + end-of-hall sofa gap
  const hallExt = new THREE.Group(); scene.add(hallExt);
  { const f = new THREE.Mesh(new THREE.PlaneGeometry(30, 40), mat('#b9854f', 0.6)); f.rotation.x = -Math.PI / 2; f.position.set(0, 0, 40); f.receiveShadow = true; hallExt.add(f);
    for (const sx of [-1, 1]) at(box(0.8, 28, 40, mat(PALETTE.wall, 0.9), 0.02), sx * 15, 14, 40, hallExt);
    at(new THREE.Mesh(new THREE.PlaneGeometry(30, 28), new THREE.MeshBasicMaterial({ color: '#fff0cf' })), 0, 14, 60, hallExt);
    const wall = box(30, 28, 1, mat(PALETTE.wall, 0.9), 0.02); wall.position.set(0, 14, -100); hallExt.add(wall);
    const sofaM = mat(PALETTE.sofa, 0.95); at(box(30, 10, 14, sofaM, 1.5), 0, 11, -92, hallExt); for (const sx of [-1, 1]) at(box(10, 6, 14, sofaM, 1.5), sx * 10, 3, -92, hallExt);
    const glowP = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshBasicMaterial({ color: '#ffb35a' })); glowP.position.set(0, 3, -99); hallExt.add(glowP);
    const hl = [[0, 20, 6], [0, 20, -35], [0, 20, -70]]; hl.forEach(([x, y, z]) => { const l = new THREE.PointLight('#ffe2b0', 170, 60, 1.5); l.position.set(x, y, z); hallExt.add(l); });
    const gl = new THREE.PointLight('#ffb35a', 900, 40, 1.6); gl.position.set(0, 3, -90); hallExt.add(gl); }
  const livingExtra = new THREE.Group(); scene.add(livingExtra);
  { const gl = new THREE.PointLight('#ffb35a', 900, 30, 1.4); gl.position.set(0, 1.4, -20); livingExtra.add(gl);
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(40, 2.8), new THREE.MeshBasicMaterial({ color: '#ffb35a' })); gp.position.set(0, 1.6, -30); livingExtra.add(gp); }
  const villageExtra = new THREE.Group(); scene.add(villageExtra);
  { const l = new THREE.PointLight('#ffd7a0', 260, 50, 1.5); l.position.set(0, 9, 12); villageExtra.add(l); const l2 = new THREE.PointLight('#ffbf70', 220, 30, 1.5); l2.position.set(0, 4, -4); villageExtra.add(l2); }
  const slipper = new THREE.Group(); scene.add(slipper);
  { const pk = mat('#f472b6', 0.95); at(box(7.4, 1.6, 15, mat('#fbcfe8', 0.9), 0.7), 0, 0.8, 0, slipper); at(box(7, 2.6, 8, pk, 1.1), 0, 2.4, -3, slipper); at(sph(3.4, pk), 0, 2.2, 4, slipper).scale.set(1, 0.7, 1.1);
    for (const x of [-1.6, 1.6]) at(box(1.2, 4, 0.8, pk, 0.4), x, 5.5, 5, slipper); }
  slipper.position.set(17, 70, 0.5); slipper.rotation.y = 0.35;
  // floating chapter goals (battery, lens, golden key)
  const goals = new THREE.Group(); scene.add(goals);
  const goalItems = [];
  { const mk = (x, build) => { const g = new THREE.Group(); g.position.set(x, 5.2, 24.5); build(g); g.scale.setScalar(0.0001); goals.add(g); goalItems.push(g); return g; };
    mk(7, (g) => { at(box(2.4, 4.2, 2.4, mat('#22c55e', 0.4), 0.5), 0, 0, 0, g); at(cyl(0.6, 0.6, 0.7, mat('#d1d5db', 0.3, { metalness: 0.7 }), 12), 0, 2.4, 0, g); at(box(2.5, 0.9, 2.5, glowM('#fde047', 2), 0.3), 0, 0.4, 0, g); });
    mk(13, (g) => { const r = new THREE.Mesh(new THREE.TorusGeometry(2, 0.38, 12, 28), mat('#d9a441', 0.3, { metalness: 0.8 })); r.castShadow = true; g.add(r); const gl = new THREE.Mesh(new THREE.CircleGeometry(1.95, 24), new THREE.MeshPhysicalMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.55, roughness: 0.05, side: THREE.DoubleSide })); g.add(gl); at(box(0.6, 3, 0.6, mat('#d9a441', 0.3, { metalness: 0.8 })), 0, -3.4, 0, g); });
    mk(19, (g) => { const km = glowM('#ffd24a', 1.3); const b = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.35, 10, 20), km); g.add(b); at(cyl(0.3, 0.3, 4.6, km, 8), 0, -3, 0, g); at(box(1.4, 0.6, 0.5, km), 0.8, -4.4, 0, g); at(box(1.0, 0.6, 0.5, km), 0.6, -3.4, 0, g); const gl = new THREE.PointLight('#ffd24a', 40, 12, 1.6); g.add(gl); }); }

  // ---------------- cast ----------------
  const HS = 0.6;
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const mkChar = (spec, name, s) => { const a = avatarKit.createAvatar({ shoe: '#111', ...spec }, { name }); a.root.scale.setScalar(s); scene.add(a.root); return a; };
  const pocket = mkChar(CAST.pocket, 'pocket', HS), mia = mkChar(CAST.mia, 'mia', 9), gran = mkChar(CAST.grandmaThimble, 'gran', HS);
  for (const a of [hero, pocket, mia, gran]) a.root.rotation.order = 'YXZ';
  hero.root.scale.setScalar(HS);
  // the hero's sneaker uppers contain NaN heel vertices (pow of a tiny negative); with them in view the software renderer smears black over the frame. Zero them.
  hero.root.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; let bad = false; for (let k = 0; k < p.count; k++) { if (Number.isNaN(p.getX(k)) || Number.isNaN(p.getY(k)) || Number.isNaN(p.getZ(k))) { p.setXYZ(k, 0, 0.15, -0.43); bad = true; } } if (bad) { p.needsUpdate = true; o.geometry.computeVertexNormals(); o.geometry.computeBoundingSphere(); } });
  const rolla = world.makeRolla(); scene.add(rolla); rolla.visible = false; rolla.userData.eyeMat.color.set('#6b0000'); rolla.userData.eyeMat.emissive.set('#ff0c0c');
  const heroHead = new THREE.Vector3();

  // ---------------- FX ----------------
  const wave = makeShockwave(THREE, '#fff0c8'); scene.add(wave);
  const debris = makeDebris(THREE, 40, ['#b9a58a', '#8a7a68', '#d8c9b0']); scene.add(debris);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.5, focus: 14, aperture: 0 };

  // ---------------- timing ----------------
  const tWake = S(0).t0 + 1.0;
  const TB = S(11).t0 + 0.1; // slipper slam
  const tBat = wordT(/battery/i, 16, S(16).t0 + 0.2), tLens = wordT(/lens/i, 16, S(16).t0 + 1.0), tKey = wordT(/key|golden/i, 16, S(16).t0 + 1.8);
  const tRun = wordT(/run/i, 19, S(19).t0 + 0.1);
  const tName = wordT(/name/i, 24, S(24).t1 - 0.8);
  const tHum = wordT(/hums/i, 17, S(17).t0 + 0.5);
  const kicks = [[tRun, 0.12, 0.4], [TB, 0.9, 1.2], [TB + 0.5, 0.3, 0.8], [tName, 0.18, 0.5], [tHum, 0.05, 0.6]];
  for (let k = 0; k < 14; k++) kicks.push([S(7).t0 + 0.4 + k * 0.62, k < 3 ? 0.12 + k * 0.05 : 0.3, 0.45]); // Mia's footsteps (boom boom boom)
  for (let k = 0; k < 8; k++) kicks.push([S(2).t0 + 0.2 + k * 0.5, 0.025, 0.2]); // tick tick tick
  const warp = (t) => (t < TB + 0.1 ? t : t < TB + 0.9 ? TB + 0.1 + (t - TB - 0.1) * 0.35 : TB + 0.1 + 0.28 + (t - TB - 0.9));

  // ---------------- helpers ----------------
  const smooth = (u) => u * u * (3 - 2 * u);
  const place = (a, x, y, z, yaw, pitch = 0, roll = 0) => { a.root.position.set(x, y, z); a.root.rotation.set(pitch, yaw, roll); };
  const yawTo = (ax, az, bx, bz) => Math.atan2(bx - ax, bz - az);
  function move(a, t, t0, t1, A, B, o = {}) { // travel A->B (xyz) with a walk/run cycle; returns u
    const u = clamp01((t - t0) / Math.max(0.05, t1 - t0)), e = o.lin ? u : smooth(u);
    const x = lerp(A[0], B[0], e), z = lerp(A[2], B[2], e), y = lerp(A[1], B[1], e) + (o.arc ? Math.sin(e * Math.PI) * o.arc : 0);
    const yaw = o.yaw != null ? o.yaw : Math.atan2(B[0] - A[0], B[2] - A[2]);
    place(a, x, y, z, yaw);
    const s = a.root.scale.x;
    a.applyWalkCycle(0, { distanceMeters: Math.hypot(B[0] - A[0], B[2] - A[2]) * e / s, amplitude: o.amp ?? 0.55, blend: u > 0.001 && u < 0.999 ? 1 : 0 });
    return u;
  }
  const talk = (a, t, i, k = 1) => { if (speakingIn(t, i)) { a.joints.head.rotation.x += 0.05 * Math.sin(t * 15) * k; a.joints.head.rotation.y += 0.07 * Math.sin(t * 9.5) * k; a.joints.rightArm.rotation.x = -0.5 + 0.5 * Math.sin(t * 8) * k; } };

  // ---------------- hero ----------------
  const SOCK = [-20, 2.6, 9.5], SNEAK = [-0.9, 4.5, 12.3], DRESS = [28, 0, -8], PENCIL = [12, 1.15, 22], MEET = [16.5, 0, 23.8], DOOR = [-36, 0, 12];
  function poseHero(t) {
    const g = hero; g.resetPose(); const i = segAt(t); g.setFace('smug');
    if (t < S(5).t0) {
      const u = ease.expo(seg(t, tWake, tWake + 0.8));
      if (u < 1) { place(g, -22, lerp(11.3, 9.2, u), lerp(-11.5, -7.5, u), 0, lerp(-1.5, 0, u)); g.applyIdleBreathing(t, 1); g.joints.leftArm.rotation.x = -0.6 * (1 - u); }
      else { const look = i >= 2 ? 2.3 : 0.5 + 0.35 * Math.sin(t * 0.8); place(g, -22, 9.2, -7.5, i === 3 ? 0.05 : i === 4 ? 0.5 : look); g.applyIdleBreathing(t, 1);
        if (i === 3) { g.joints.rightArm.rotation.x = -1.2; g.joints.rightArm.rotation.z = -0.2; } if (i === 4) { g.joints.head.rotation.y = 0.4 * Math.sin(t * 1.2); g.setFace('worried'); } }
    } else if (t < S(6).t0) { // slide down the blanket onto the sock
      const u = seg(t, S(5).t0, S(5).t1), P = [-22, 9.2, -7.5], E = [-20.5, 9.2, 2.2];
      if (u < 0.28) { const w = u / 0.28; move(g, t, S(5).t0, S(5).t0 + 0.28 * (S(5).t1 - S(5).t0), P, E, { lin: true, yaw: 0.1, amp: 0.4 }); void w; }
      else { const w = seg(u, 0.28, 0.82), e = ease.expo(w); place(g, lerp(E[0], SOCK[0], w), lerp(9.2, SOCK[1], e * 0.5 + w * 0.5), lerp(E[2], SOCK[2], e), 0.12, -0.75 * Math.sin(Math.min(1, w * 1.4) * Math.PI * 0.5), 0);
        g.joints.leftLeg.rotation.x = g.joints.rightLeg.rotation.x = -1.35; g.joints.leftArm.rotation.x = g.joints.rightArm.rotation.x = -2.6; g.setFace('shock');
        if (u > 0.82) { place(g, SOCK[0], SOCK[1] - 0.18 * Math.max(0, Math.sin((u - 0.82) / 0.18 * 3.1)), SOCK[2], 0.12); g.resetPose(); g.applyIdleBreathing(t, 1); } }
    } else if (t < S(7).t0) { // walk round the back of the sneaker and climb into it from the heel
      const t0 = S(6).t0 + 0.2, tA = S(6).t0 + 1.0, tB = S(6).t0 + 1.75, tC = S(6).t0 + 2.15;
      if (t < tA) { move(g, t, t0, tA, SOCK, [-6, 0, 7.5], { amp: 0.6 }); if (t < tA - 0.2) g.root.position.y = Math.max(g.root.position.y, 0); }
      else if (t < tB) move(g, t, tA, tB, [-6, 0, 7.5], [2.6, 0, 9.8], { amp: 0.6, lin: true });
      else if (t < tC) { move(g, t, tB, tC, [2.6, 0, 9.8], [SNEAK[0], SNEAK[1], SNEAK[2]], { amp: 0.5, arc: 2.0, lin: true }); }
      else { place(g, SNEAK[0], SNEAK[1], SNEAK[2], 0.46); g.applyIdleBreathing(t, 2); g.joints.leftArm.rotation.z = 0.7; g.joints.rightArm.rotation.z = -0.7; }
    } else if (t < S(10).t0) { // frozen in the sneaker while the giant walks in
      place(g, SNEAK[0], SNEAK[1], SNEAK[2], i === 7 ? 0.46 : i === 8 ? 0.3 : 0.1); g.applyIdleBreathing(t, 2);
      const sh = i === 7 ? 0.05 : 0; g.root.position.x += sh * Math.sin(t * 40); g.setFace(i === 7 ? 'worried' : 'terror'); g.joints.head.rotation.x = i >= 8 ? -0.35 : 0;
    } else if (t < S(12).t0) { // THE DIVE
      const t0 = S(10).t0 + 0.4, t1 = S(10).t1 - 0.05;
      if (t < t0) { place(g, SNEAK[0], SNEAK[1], SNEAK[2], 0.97); g.applyIdleBreathing(t, 2); g.setFace('terror'); }
      else { const u = clamp01((t - t0) / (t1 - t0));
        if (u < 0.9) { const e = u / 0.9; const y = u < 0.2 ? lerp(SNEAK[1], 0, smooth(u / 0.2)) : 0; place(g, lerp(SNEAK[0], DRESS[0] - 1.5, e), y, lerp(SNEAK[2], DRESS[2] + 1.2, e), 0.97 + 0.1 * Math.sin(e * 6));
          g.applyWalkCycle(0, { distanceMeters: 30 * e / HS, amplitude: 1.1, blend: 1 }); g.setFace('terror'); }
        else { const w = (u - 0.9) / 0.1; place(g, lerp(DRESS[0] - 1.5, DRESS[0], w), lerp(0.7, 0.34, w), lerp(DRESS[2] + 1.2, DRESS[2], w), 0.97, 1.45); g.joints.leftArm.rotation.x = g.joints.rightArm.rotation.x = -3; } }
      if (t >= S(11).t0) { place(g, DRESS[0], 0.34, DRESS[2], 0.97, 1.45); g.joints.leftArm.rotation.x = g.joints.rightArm.rotation.x = -3; g.joints.head.rotation.x = -0.5; g.setFace('shock'); }
    } else if (t < S(14).t0 + 0.2) { // up, out from under the dresser, around the pencil tip
      if (t < S(13).t0 + 0.25) { const u = ease.back(seg(t, S(13).t0 - 0.2, S(13).t0 + 0.25)); place(g, DRESS[0], lerp(0.34, 0, u), DRESS[2], 0.97, lerp(1.45, 0, u)); if (u > 0.99) g.applyIdleBreathing(t, 1); g.joints.leftArm.rotation.x = g.joints.rightArm.rotation.x = -3 * (1 - u); g.setFace('sus'); }
      else move(g, t, S(13).t0 + 0.25, S(14).t0 + 0.2, DRESS, [27.5, 0, 26], { amp: 0.6 });
    } else if (t < S(17).t0) { // meets Pocket
      const u = move(g, t, S(14).t0 + 0.2, S(14).t0 + 1.5, [27.5, 0, 26], MEET, { amp: 0.5, yaw: -1.95 });
      if (u >= 1) { place(g, MEET[0], 0, MEET[2], -1.95); g.applyIdleBreathing(t, 3); g.joints.rightArm.rotation.x = i === 16 ? -0.4 : 0; }
      if (i === 15 && speakingIn(t, 15)) g.joints.head.rotation.x = 0.1 * Math.sin(t * 6); // nodding
    } else if (t < S(20).t0) { // turns at the hum, backs away, then turns to run
      const turn = ease.back(seg(t, tHum, tHum + 0.5)), back = i >= 18 ? seg(t, S(18).t0, S(18).t1) * 1.6 : 0;
      const tr = ease.back(seg(t, tRun - 0.1, tRun + 0.35));
      place(g, MEET[0] + back, 0, MEET[2], lerp(lerp(-1.95, 2.6, turn), -1.8, tr)); g.applyIdleBreathing(t, 3);
      if (i === 17 || i === 18) { g.setFace('shock'); g.joints.leftArm.rotation.x = g.joints.rightArm.rotation.x = -0.4; g.joints.leftArm.rotation.z = 0.5; g.joints.rightArm.rotation.z = -0.5; }
    } else if (t < S(21).t0) { // sprint across the carpet
      move(g, t, S(20).t0, S(20).t1, [MEET[0] + 1.6, 0, MEET[2]], DOOR, { amp: 1.2, lin: true }); g.setFace('terror');
    } else if (t < S(22).t0) { // vault + swing around the door post, land in the hallway
      const t0 = S(21).t0, tj = t0 + 0.55, tg = t0 + 0.8, ts = t0 + 1.9; const P = [-9, 18], r = 1.5;
      if (t < tj) move(g, t, t0, tj, [-4, 0, 34], [-9.2, 0, 24.6], { amp: 1.1, lin: true });
      else if (t < tg) { const u = (t - tj) / (tg - tj); place(g, lerp(-9.2, P[0] + r * Math.sin(0.1), u), lerp(0, 2.2, ease.expo(u)), lerp(24.6, P[1] + r, u), Math.PI, -0.2); g.joints.rightArm.rotation.x = -2.9; g.joints.leftArm.rotation.x = -0.5; g.joints.leftLeg.rotation.x = -0.6; }
      else if (t < ts) { const u = (t - tg) / (ts - tg), a = -u * Math.PI * 1.0, x = P[0] + r * Math.sin(a), z = P[1] + r * Math.cos(a), yaw = Math.atan2(-Math.cos(a) * -1, Math.sin(a) * -1) + 0;
        const ya = Math.atan2(-r * Math.cos(a) * -1 * -1, r * Math.sin(a) * -1 * -1); void ya; place(g, x, 2.2 - Math.sin(u * Math.PI) * 0.4 + u * 0.6 * 0, z, Math.atan2(-Math.cos(a), Math.sin(a)) + Math.PI, 0.1, 0.55);
        g.joints.rightArm.rotation.x = -2.9; g.joints.leftLeg.rotation.x = -0.9 + 0.5 * Math.sin(t * 16); g.joints.rightLeg.rotation.x = 0.5 * Math.sin(t * 16 + 3); g.setFace('joy'); }
      else { const u = clamp01((t - ts) / 0.45); const fall = ease.expo(u); place(g, lerp(P[0] + r * Math.sin(-Math.PI), -8, u), lerp(2.2, 0, fall), lerp(P[1] + r * Math.cos(-Math.PI), 12, u), Math.PI); g.applyWalkCycle(0, { distanceMeters: 2 * u / HS, amplitude: 1.1, blend: u < 1 ? 1 : 0 }); }
    } else if (t < S(23).t0) { // run down the hallway
      move(g, t, S(22).t0, S(22).t1 - 0.3, [-8, 0, 12], [-1, 0, -62], { amp: 0.7, lin: true, yaw: Math.PI + 0.1 });
    } else if (t < S(24).t0) { place(g, -1.6, 0, -5, Math.PI + 0.2); g.applyIdleBreathing(t, 1); g.setFace('sus'); g.joints.head.rotation.x = -0.3; }
    else { place(g, 1.2, 0, 10.5, Math.PI + 0.05); g.applyIdleBreathing(t, 1); g.setFace('worried'); }
  }

  // ---------------- Pocket ----------------
  function posePocket(t) {
    const a = pocket, i = segAt(t); a.resetPose(); a.root.visible = t >= S(12).t0 - 0.02; if (!a.root.visible) return; a.setFace('joy');
    if (t < S(17).t0 + 0.2) { place(a, PENCIL[0], PENCIL[1], PENCIL[2], i <= 12 ? -0.45 : yawTo(PENCIL[0], PENCIL[2], MEET[0], MEET[2])); a.applyIdleBreathing(t, 5);
      if (i === 12 || i === 13) { a.joints.rightArm.rotation.x = -2.6; a.joints.rightArm.rotation.z = -0.3 + 0.35 * Math.sin(t * 11); }
      if (i === 16) { a.joints.rightArm.rotation.x = -1.2; a.joints.leftArm.rotation.x = -0.8; }
      talk(a, t, i, 0.8); }
    else if (t < S(20).t0) { const u = move(a, t, S(17).t0 + 0.2, S(17).t0 + 0.8, PENCIL, [MEET[0] + 3.2, 0, MEET[2] + 1.6], { arc: 2.5, amp: 0.3, yaw: 3.9 });
      if (u >= 1) { place(a, MEET[0] + 3.2, 0, MEET[2] + 1.6, i >= 19 ? -1.6 : 1.3); a.applyIdleBreathing(t, 5); a.setFace(i >= 18 ? 'shock' : 'joy'); a.joints.rightArm.rotation.x = i === 19 ? -2.3 : 0; talk(a, t, i, 1); } }
    else if (t < S(21).t0) { move(a, t, S(20).t0, S(20).t1, [MEET[0] + 3.2, 0, MEET[2] + 1.6], [DOOR[0] - 0.5, 0, DOOR[2] + 4], { amp: 1.2, lin: true }); a.setFace('terror'); }
    else if (t < S(22).t0) { const u = move(a, t, S(21).t0 + 0.9, S(21).t0 + 2.2, [-1, 0, 34], [-1, 0, 8], { amp: 1.1, lin: true, arc: 0.4, yaw: Math.PI }); if (t < S(21).t0 + 0.9) a.root.visible = false; }
    else if (t < S(23).t0) move(a, t, S(22).t0 + 0.2, S(22).t1 - 0.3, [-0.5, 0, 14], [2, 0, -60], { amp: 0.7, lin: true, yaw: Math.PI });
    else if (t < S(24).t0) { place(a, 1.6, 0, -5, Math.PI - 0.2); a.applyIdleBreathing(t, 5); a.joints.rightArm.rotation.x = -1.5; a.joints.rightArm.rotation.z = -0.3; a.setFace('joy'); talk(a, t, 23, 1); }
    else { place(a, 3.4, 0, 10.5, Math.PI - 0.05); a.applyIdleBreathing(t, 5); a.setFace('joy'); a.joints.rightArm.rotation.x = -0.4; }
  }

  // ---------------- Mia (giant) ----------------
  function poseMia(t) {
    const a = mia, i = segAt(t); a.resetPose(); a.root.visible = t >= S(7).t0 - 0.05 && t < S(11).t0 + 0.8; if (!a.root.visible) return;
    if (t < S(8).t1) { const u = move(a, t, S(7).t0 - 0.05, S(8).t1 - 0.2, [-6, 0, 62], [-6, 0, 17], { amp: 0.5, lin: true, yaw: Math.PI }); void u; a.setFace('joy'); a.joints.rightArm.rotation.x = 0.3 * Math.sin(t * 5); }
    else { const yaw = lerp(Math.PI, Math.atan2(-16, -31), ease.expo(seg(t, S(8).t1, S(8).t1 + 0.4))); place(a, -6, 0, 17, yaw); a.applyIdleBreathing(t, 7); a.setFace('joy'); talk(a, t, 9, 1);
      if (i === 9) a.joints.head.rotation.y = 0.35 * Math.sin(t * 0.9); a.joints.leftArm.rotation.z = 0.4; }
  }
  // ---------------- Grandma Thimble ----------------
  function poseGran(t) { const a = gran; a.resetPose(); a.root.visible = t >= S(24).t0 - 0.05; if (!a.root.visible) return;
    place(a, 2.5, 0, 2.5, 0); a.applyIdleBreathing(t, 9); a.setFace('sus'); a.joints.rightArm.rotation.x = -0.4; a.joints.leftArm.rotation.z = 0.3;
    if (t > tName - 0.4) { a.joints.head.rotation.x = -0.15; a.setFace('smug'); } }

  // ---------------- Rolla ----------------
  function poseRolla(t) {
    const i = segAt(t), r = rolla; r.visible = i >= 17 && i <= 21; if (!r.visible) return;
    let x, z, yaw; const eyeOn = 1 + 0.4 * Math.sin(t * 9);
    if (i === 17) { const u = seg(t, S(17).t0 + 0.2, S(17).t1); x = lerp(40, 31, ease.expo(u)); z = lerp(-8, 1, ease.expo(u)); yaw = yawTo(40, -8, MEET[0], MEET[2]); }
    else if (i === 18) { const u = seg(t, S(18).t0, S(18).t1); x = lerp(31, 24.5, u); z = lerp(1, 8, u); yaw = yawTo(31, 1, MEET[0], MEET[2]); }
    else if (i === 19) { const u = seg(t, S(19).t0, S(19).t1); x = lerp(24.5, 23, u); z = lerp(8, 9, u); yaw = yawTo(24.5, 8, MEET[0], MEET[2]); }
    else if (i === 20) { const u = seg(t, S(20).t0 + 0.15, S(20).t1); x = lerp(23, -24, ease.expo(u) * 0.5 + u * 0.5); z = lerp(9, 14, u); yaw = Math.atan2(-47, 5); }
    else { const u = seg(t, S(21).t0 + 0.6, S(21).t0 + 1.55), e = ease.expo(u); x = -3; z = lerp(52, 28.5, e); yaw = Math.PI; }
    r.position.set(x, 0, z); r.rotation.set(0, yaw, 0);
    if (i === 21 && t > S(21).t0 + 1.55) { const w = t - S(21).t0 - 1.55; r.rotation.z = 0.15 * Math.exp(-w * 3) * Math.sin(w * 22); r.position.z += 0.7 * Math.exp(-w * 5) * Math.sin(w * 14); }
    r.userData.spin(t); r.userData.eyeMat.emissiveIntensity = 1.1 * eyeOn;
  }

  // ---------------- clock / goals / slipper / sets ----------------
  function props(t) {
    const clk = world.bedroom.userData.alarm; clk.rotation.z = 0.05 * Math.sin(t * 38) * (segAt(t) === 2 ? 1 : 0.3); clk.rotation.x = 0;
    for (const [k, g] of goalItems.entries()) { const t0 = [tBat, tLens, tKey][k], u = t < t0 ? 0 : ease.back(seg(t, t0, t0 + 0.35), 2.2); const gone = t > S(17).t0 - 0.2 ? 0 : 1; g.scale.setScalar(Math.max(0.0001, u * gone)); g.rotation.y = t * 1.6 + k; g.position.y = 5.4 + 0.3 * Math.sin(t * 3 + k); }
    // slipper: falls to the slam, rests, lifts away
    let sy = 70; if (t > TB - 0.6 && t < TB + 0.9) sy = lerp(70, 0, ease.expo(clamp01((t - (TB - 0.6)) / 0.6))); if (t >= TB + 0.9) sy = lerp(0, 70, ease.expo(seg(t, TB + 0.9, TB + 1.8)));
    slipper.position.y = sy; slipper.visible = sy < 69;
    const i = segAt(t), set = i <= 19 ? 'bedroom' : i === 20 ? 'bedroom' : (i === 21 || i === 22) ? 'hallway' : i === 23 ? 'living' : 'village';
    world.show(set); hallExt.visible = set === 'hallway'; livingExtra.visible = set === 'living'; villageExtra.visible = set === 'village'; outside.visible = set !== 'hallway';
    if (set === 'village') { world.hemi.color.set('#ffe6c4'); world.hemi.intensity = 0.9; world.sun.intensity = 0.4; world.fill.intensity = 0; }
    else if (set === 'living') { world.hemi.color.set('#fff1d6'); world.hemi.intensity = 1.0; world.sun.intensity = 1.2; world.fill.intensity = 420; }
    else if (set === 'hallway') { world.hemi.color.set('#fff1d6'); world.hemi.intensity = 1.0; world.sun.intensity = 0.6; world.fill.intensity = 200; }
    else world.tune.morning();
    return set;
  }

  // ---------------- camera ----------------
  const cam = (p, l, fov, t, k = 1) => {
    const s = shake(t, kicks); camera.position.set(p[0] + s.x * k, p[1] + s.y * k, p[2]); camera.up.set(Math.sin(s.r * k), 1, 0);
    camera.lookAt(l[0] + s.x * 0.5 * k, l[1] + s.y * 0.5 * k, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
  };
  const mixv = (a, b, u) => a.map((v, k) => lerp(v, b[k], u));
  function shoot(t) {
    const i = segAt(t), u = seg(t, S(i).t0, S(i).t1), hp = hero.root.position;
    post.impact = 0; post.flash = 0; post.ca = 0; post.blur = 0; post.center = [0.5, 0.5]; post.aperture = 0;
    const V = (p0, l0, p1, l1, f0, f1 = f0, k = 1, e = (x) => x) => cam(mixv(p0, p1, e(u)), mixv(l0, l1, e(u)), lerp(f0, f1, e(u)), t, k);
    switch (i) {
      case 0: { const p = rush(t, 0, 1.5, [-2, 56, 34], [-18.5, 12, -0.5], 0.04), l = rush(t, 0, 1.5, [-22, 4, -6], [-22, 10.9, -11], 0); cam(p, l, 40, t); post.blur = 0.5 * (1 - seg(t, 0, 1.2));
        if (t > 1.5) { const w = seg(t, 1.5, S(0).t1); cam([lerp(-18.5, -19.5, w), lerp(12, 11.2, w), lerp(-0.5, -1.5, w)], [-22, lerp(10.9, 10.1, w), lerp(-11, -8, w)], lerp(40, 34, w), t); } break; }
      case 1: V([-27.5, 10.3, 4.5], [-22, 10.1, -7.5], [-25.5, 10.1, 3], [-21, 10.6, -13], 38, 36, 0.3); break;
      case 2: { cam([lerp(-12, -7, u), lerp(16, 15, u), lerp(-9, -14, u)], [-2, 14.4, -25.4], lerp(38, 26, u), t, 1); break; }
      case 3: V([-22.4, 10.5, 4.5], [-22, 10.0, -7.4], [-22.1, 10.3, 1.4], [-22, 10.05, -7.4], 34, 30, 0.4, ease.expo); post.blur = 0; break;
      case 4: V([-6, 18, 16], [-20, 7, -10], [2, 22, 22], [-18, 6, -10], 40, 44, 0.4); break;
      case 5: { cam([hp.x - 9, Math.max(5, hp.y + 2.2), hp.z + 6.5], [hp.x, hp.y + 0.7, hp.z], 38, t, 0.5); break; }
      case 6: V([-1.5, 1.9, 2.0], [-6, 2.4, 9.5], [-0.2, 2.0, 3.0], [-3.5, 2.8, 10.5], 46, 42, 0.4); break;
      case 7: V([4, 7, 2], [-3, 6, 34], [3.5, 7, 2.5], [-4, 6.4, 34], 52, 50, 1.0); break;
      case 8: V([6.5, 5.6, 3.5], [-4, 9, 19], [5.6, 5.8, 4.4], [-5, 9.5, 19], 56, 58, 1.0); break;
      case 9: V([-12.8, 8.2, 4.8], [-6, 14.2, 17], [-11.2, 9.2, 6.2], [-6.4, 14.6, 17], 40, 33, 0.5, ease.expo); break;
      case 10: cam([hp.x - 2, 3.4, hp.z + 8.5], [hp.x + 2.5, 1.6, hp.z], 42, t, 0.6); break;
      case 11: { const dt = t - TB; V([30.2, 1.6, -11.5], [15, 2.2, 0.5], [29.8, 1.7, -11.2], [14, 2.6, 0.5], 46, 44, 0.9);
        if (dt > 0) { const w = seg(t, TB + 0.1, TB + 0.8); cam([lerp(30, 34, ease.expo(w)), 1.6 + w * 0.5, lerp(-11.5, -10, w)], [14, 2.8, 0.5], lerp(46, 58, ease.expo(w)), t, 1); }
        post.impact = dt >= 0 && dt < 0.1 ? 1 : dt > 0.5 && dt < 0.58 ? 1 : 0; post.flash = dt >= 0.1 && dt < 0.22 ? 0.5 * (1 - (dt - 0.1) / 0.12) : 0; post.ca = Math.max(0, 1 - Math.max(0, dt) / 0.9) * (dt >= 0 ? 1 : 0); post.blur = Math.max(0, 0.7 - Math.max(0, dt) * 1.2) * (dt >= 0 ? 1 : 0); break; }
      case 12: V([20, 2.4, 28.5], [12, 2.2, 22.3], [18.5, 2.3, 27], [12, 2.2, 22.3], 30, 26, 0.3); break;
      case 13: V([10.5, 2.2, 13], [13, 1.8, 22], [11.5, 2.2, 14], [14, 1.6, 22.5], 34, 30, 0.3); break;
      case 14: V([21.5, 2.6, 28.8], [12.5, 1.7, 22.2], [20.4, 2.5, 28.0], [12.5, 1.7, 22.2], 38, 32, 0.3); break;
      case 15: V([19.5, 2.4, 33], [14.4, 1.6, 22.8], [18, 2.3, 30.5], [14.4, 1.7, 22.8], 36, 32, 0.3); break;
      case 16: V([13, 4.6, 39], [13, 4.8, 24.5], [13, 4.6, 34.5], [13, 5, 24.5], 44, 40, 0.3); break;
      case 17: V([14.8, 2.7, 28.4], [28, 3.2, 4], [15.6, 2.6, 27.6], [29, 3.4, 3], 42, 36, 0.6); break;
      case 18: V([19, 1.3, 17.5], [26, 3, 3], [18.8, 1.6, 16.5], [24, 3, 6], 48, 42, 0.8); break;
      case 19: { const k = ease.expo(seg(t, tRun - 0.05, tRun + 0.3)); cam([lerp(22, 20, k), 3.0, lerp(37, 33, k)], [17, 2.0, 23.8], lerp(40, 32, k), t, 0.6); post.ca = 0.5 * Math.max(0, 1 - (t - tRun) / 0.25) * (t > tRun ? 1 : 0); break; }
      case 20: { const hx = hp.x; cam([hx + 8, 4.6, hp.z + 10], [hx - 4, 1.6, hp.z], 42, t, 0.8); post.blur = 0.2; break; }
      case 21: { const t0 = S(21).t0; if (t < t0 + 1.9) cam([lerp(-2, -4.5, u), 3.8, lerp(9, 11, u)], [-9.2, 3.0, 19.5], 40, t, 0.4); else cam([-6, 3.4, 14], [-8, 1.5, 4], 42, t, 0.3); break; }
      case 22: { const hz = hp.z; cam([lerp(-9, -3, u), 3.0, hz + 14], [-1, 3.0, hz - 5], 46, t, 0.5); break; }
      case 23: V([4.5, 0.8, 1], [0, 2.2, -13], [3.2, 0.9, 0], [0, 2.2, -13], 56, 50, 0.3); break;
      default: { const kk = ease.expo(seg(t, tName - 0.1, tName + 0.4)); const p = [lerp(lerp(-1.6, -0.8, u), 2.4, kk), lerp(1.7, 1.25, kk), lerp(lerp(14, 12.8, u), 5.4, kk)], l = [2.5, lerp(1.6, 1.05, kk), 2.5];
        cam(p, l, lerp(38, 30, kk), t, 0.5); post.ca = 0.8 * Math.max(0, 1 - Math.abs(t - tName) / 0.3); post.flash = 0; } break;
    }
  }

  function update(t) {
    poseHero(t); posePocket(t); poseMia(t); poseGran(t); poseRolla(t); props(t);
    wave.position.set(17, 0.1, 0.5); wave.userData.update(warp(t), warp(TB + 0.05), 16, 1.0);
    debris.position.set(17, 0.2, 0.5); debris.userData.update(warp(t), warp(TB + 0.05), 6);
    shoot(t);
  }
  update(0);
  return { scene, camera, update, post, dof: true };
}
