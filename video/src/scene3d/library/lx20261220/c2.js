// lx20261220 chapter 2 "Under The Sofa": the hidden village (Captain Crumb, Grandma Thimble), the climb up the sofa for the battery, Biscuit wakes.
// segs: 0 gap city | 1 matchbox houses + crowd | 2 guard | 3 "Halt!" | 4 kid | 5 "Welcome" | 6 salute at wall | 7 woman steps out | 8 "Hussly. Good." | 9 never told her
// 10 battery in remote | 11 cliff | 12 hairpin throw | 13 climb+slip | 14 "Halfway" | 15 thread sways | 16 popcorn | 17 "Don't touch" | 18 remote | 19 pry, battery
// 20 roll | 21 warm breath | 22 not a cushion (cat swap) | 23 PAUSE (push to the eye) | 24 golden eye opens
import { createHusslyGLB } from '../../story/hero.js';
import { ease, seg, lerp, clamp01, spring, shake, rush, noise1 } from '../../story/fx.js';
import { makeWorld, CAST, PALETTE } from './world.js';

const DBG = '';
export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration, timings }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.05, 600);
  const N = 25;
  const SEG = timings?.segments?.length >= N ? timings.segments : Array.from({ length: N }, (_, i) => ({ t0: i * 3.8, t1: i * 3.8 + 3.7 }));
  const S = (i) => SEG[i];
  const W = timings?.words || [], WT = timings?.times || [];
  const wordT = (re, i, fb) => { for (let k = 0; k < W.length; k++) if (WT[k][0] >= S(i).t0 - 0.01 && WT[k][0] < S(i).t1 && re.test(W[k])) return WT[k][0]; return fb; };
  const speakingIn = (t, i) => { for (const [a, b] of WT) if (a >= S(i).t0 - 0.01 && a < S(i).t1 && t >= a && t <= b + 0.04) return true; return false; };
  const mat = (c, r = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
  const glow = (c, i = 1.6) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.5 });
  const box = (w, h, d, m, r = 0.04) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.max(0.001, Math.min(r, w / 2.1, h / 2.1, d / 2.1))), m); o.castShadow = o.receiveShadow = true; return o; };
  const cyl = (rt, rb, h, m, s = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, s), m); o.castShadow = true; return o; };
  const sph = (r, m, s = 16) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, s, Math.max(8, s * 0.7)), m); o.castShadow = true; return o; };
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

  // ---------------- world ----------------
  const world = makeWorld(THREE, RoundedBoxGeometry, { seed: 24 });
  scene.add(world.root);
  scene.background = new THREE.Color('#2a1b1d');
  const sofaWorld = world.living.userData.sofa;
  // village extras: dusty floor outside the gap + the sofa's front skirt above the opening + side skirts
  const vx = new THREE.Group(); scene.add(vx);
  const outFloor = new THREE.Mesh(new THREE.PlaneGeometry(160, 60), mat('#8a7560', 1)); outFloor.rotation.x = -Math.PI / 2; outFloor.position.set(0, -0.02, 50); outFloor.receiveShadow = true; vx.add(outFloor);
  const skirt = box(76, 16, 2.4, mat(PALETTE.sofa, 0.95), 0.6); skirt.position.set(0, 19, 21); vx.add(skirt);
  for (const sx of [-1, 1]) { const w = box(1.2, 12, 40, mat('#4a2c35', 1), 0.2); w.position.set(sx * 36, 6, 0); vx.add(w); }
  const roomGlow = new THREE.PointLight('#fff2dc', 520, 120, 1.5); roomGlow.position.set(0, 26, 44); vx.add(roomGlow);

  // ---------------- cast ----------------
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  hero.root.updateMatrixWorld(true);
  const HH = Math.max(1.2, new THREE.Box3().setFromObject(hero.root).getSize(new THREE.Vector3()).y || 1.8);
  const mk = (spec, name) => { const a = avatarKit.createAvatar({ shoe: '#111', ...spec }, { name }); scene.add(a.root); return a; };
  const captain = mk(CAST.captainCrumb, 'captain');
  const kid = mk(CAST.pocket, 'kid');
  const woman = mk({ ...CAST.grandmaThimble, hat: 'beanie', hatColor: '#cbd5e1', hair: 'bob' }, 'woman');
  const folk = [[-9, 2.6], [-14.5, 5.5], [12.5, 4.2], [-17, -4.5], [15.5, -4.8], [-6, -7.5]].map(([x, z], i) => ({ a: mk(CAST.villagers[i % 5], 'v' + i), x, z }));
  const cat = world.makeCat(); cat.scale.setScalar(0.5); cat.position.set(3, 19, -21); cat.rotation.y = Math.PI; scene.add(cat); cat.visible = false;

  // label sprites
  const label = (txt, color = '#fde68a') => {
    const tex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = 'rgba(20,12,30,.78)'; g.beginPath(); g.roundRect ? g.roundRect(6, 14, w - 12, h - 28, 26) : g.rect(6, 14, w - 12, h - 28); g.fill(); g.fillStyle = color; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 2); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })); s.scale.set(4.2, 1.05, 1); s.renderOrder = 10; s.visible = false; scene.add(s); return s;
  };
  const capLabel = label('CAPTAIN CRUMB'), womanLabel = label('GRANDMA THIMBLE', '#e9d5ff');
  const iconTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = 'rgba(20,12,30,.8)'; g.fillRect(4, 4, w - 8, h - 8); g.fillStyle = '#1f2937'; g.fillRect(150, 34, 90, 60); g.fillStyle = '#ef4444'; g.fillRect(160, 44, 14, 14); g.fillStyle = '#22c55e'; g.fillRect(180, 44, 14, 14); g.fillStyle = '#facc15'; g.fillRect(200, 44, 14, 14); g.fillStyle = '#d97706'; g.fillRect(24, 40, 70, 48); g.fillStyle = '#9ca3af'; g.fillRect(94, 54, 10, 20); g.fillStyle = '#fff'; g.font = 'bold 40px sans-serif'; g.fillText('+', 40, 76); g.strokeStyle = '#fde68a'; g.lineWidth = 6; g.beginPath(); g.moveTo(112, 64); g.lineTo(140, 64); g.stroke(); g.beginPath(); g.moveTo(130, 54); g.lineTo(142, 64); g.lineTo(130, 74); g.stroke(); });
  const icon = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex, transparent: true, depthTest: false })); icon.scale.set(3.6, 1.8, 1); icon.renderOrder = 10; icon.visible = false; scene.add(icon);

  // peg crowd (the "two hundred tiny people") — instanced
  const NP = 90;
  const pegBody = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.34, 0.46, 1.1, 8), mat('#fff', 0.8), NP);
  const pegHead = new THREE.InstancedMesh(new THREE.SphereGeometry(0.38, 10, 8), mat('#f3c9a0', 0.8), NP);
  pegBody.castShadow = pegHead.castShadow = true; scene.add(pegBody, pegHead);
  const pegCols = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#14b8a6', '#ec4899', '#eab308'];
  const pegs = []; { let sd = 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < NP; i++) { const ring = i % 3; let x = (r() - 0.5) * 62, z = ring === 0 ? -8.5 + r() * 2.5 : ring === 1 ? 9 + r() * 14 : 2.5 + r() * 3.5; if (ring === 1) x = (x < 0 ? -1 : 1) * (22 + Math.abs(x) * 0.3); if (ring === 2 && Math.abs(x) < 8) x += x < 0 ? -9 : 9; const px = x;
      pegs.push({ x: px, z, ph: r() * 6.3, s: 0.75 + r() * 0.5 }); pegBody.setColorAt(i, new THREE.Color(pegCols[i % 8])); } pegBody.instanceColor.needsUpdate = true; }
  const dm = new THREE.Matrix4(), dq = new THREE.Quaternion(), dp = new THREE.Vector3(), ds = new THREE.Vector3();

  // sofa phase props: hairpin + thread, popcorn, battery, breath puffs
  const P = new THREE.Vector3(-10, 19.4, -12.3), THREAD_L = 19;
  const pin = new THREE.Group(); scene.add(pin);
  { const pm = mat('#c9ced6', 0.3, { metalness: 0.9 }); const a = box(0.18, 0.18, 4.2, pm, 0.05); a.position.set(0.5, 0, 0); const b = box(0.18, 0.18, 4.2, pm, 0.05); b.position.set(-0.5, 0, 0); const c = cyl(0.5, 0.5, 0.18, pm, 12); c.rotation.x = Math.PI / 2; c.position.z = 2.1; pin.add(a, b); }
  const thread = cyl(0.07, 0.07, 1, mat('#ef4444', 0.6), 6); scene.add(thread);
  const rope = (a, b) => { const d = b.clone().sub(a), L = Math.max(0.001, d.length()); thread.position.copy(a).addScaledVector(d, 0.5); thread.scale.set(1, L, 1); thread.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  const popcorn = new THREE.Group(); popcorn.position.set(-5.5, 19, -24); scene.add(popcorn);
  for (const [x, y, z, r, c] of [[0, 1.5, 0, 1.7, '#fff4cf'], [1.2, 2.3, 0.4, 1.3, '#fff9e0'], [-1.1, 2.0, -0.5, 1.2, '#fff1c2'], [0.2, 3.0, -0.3, 0.9, '#fffbe8'], [0.1, 0.6, 1.3, 0.9, '#f5b73c']]) { const p = sph(r, mat(c, 0.9), 14); p.position.set(x, y, z); popcorn.add(p); }
  const bat = new THREE.Group(); scene.add(bat); bat.visible = false;
  { const inner = new THREE.Group(); inner.rotation.x = Math.PI / 2; bat.add(inner); const b1 = cyl(0.9, 0.9, 4.2, mat('#d97706', 0.35, { metalness: 0.4 }), 18); const b2 = cyl(0.55, 0.55, 0.7, mat('#e5e7eb', 0.25, { metalness: 0.9 }), 12); b2.position.y = 2.4; const b3 = cyl(0.9, 0.9, 0.5, mat('#111827', 0.5), 18); b3.position.y = -2.3; inner.add(b1, b2, b3); bat.userData.inner = inner; }
  const puffs = []; for (let i = 0; i < 14; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff4e0', transparent: true, opacity: 0, depthWrite: false })); p.visible = false; scene.add(p); puffs.push(p); }
  const motes = []; for (let i = 0; i < 40; i++) { const m = sph(0.07, new THREE.MeshBasicMaterial({ color: '#fff3d4', transparent: true, opacity: 0.7 }), 6); m.userData = { x: -26 + (i * 37 % 29), y: 3 + (i * 13 % 17), z: -4 - (i % 5) * 1.6, ph: i }; m.visible = false; scene.add(m); motes.push(m); }
  // middle seat cushion (cat disguise)
  let midCushion = null; sofaWorld.children.forEach((c) => { if (Math.abs(c.position.x) < 0.1 && Math.abs(c.position.y - 16.5) < 0.2) midCushion = c; });
  const midBase = midCushion ? midCushion.position.clone() : new THREE.Vector3();
  // hide the world's popcorn (rebuilt bigger) and move the cover
  world.living.children.forEach((c) => { if (c.isMesh && Math.abs(c.position.x + 8) < 0.1 && Math.abs(c.position.y - 19.2) < 0.1) c.visible = false; });
  const remote = world.living.userData.remote, cover = world.living.userData.remoteCover; const coverBase = cover.position.clone();

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.5, focus: 6, aperture: 0.0025 };

  // ---------------- timing ----------------
  const tThrow = wordT(/throw/i, 12, S(12).t0 + 1.2);
  const tNot = wordT(/not$|not/i, 22, S(22).t0 + 1.9);
  const tTumble = wordT(/tumbles/i, 19, S(19).t0 + 2.5);
  const tEye = S(23).t1 - 0.28;
  const tSlip = [0.3, 0.65, 0.97].map((u) => S(13).t0 + u * (S(13).t1 - S(13).t0));
  const tHalt = wordT(/halt/i, 3, S(3).t0 + 0.1), tBiscuit = wordT(/biscuit/i, 5, S(5).t0 + 2.5);
  const shakes = [[S(2).t0 + 0.2, 0.05, 0.35], [tHalt, 0.07, 0.4], [tSlip[0], 0.08, 0.35], [tSlip[1], 0.09, 0.35], [tSlip[2], 0.16, 0.6], [tBiscuit, 0.05, 0.4], [tThrow + 0.7, 0.05, 0.3], [tNot, 0.2, 0.6], [tEye, 0.55, 1.4], [tEye + 0.5, 0.2, 0.9]];
  const tVillageEnd = S(11).t0;
  const faceYaw = (a, x, z) => Math.atan2(x - a.root.position.x, z - a.root.position.z);
  const look = (a, x, z) => { a.root.rotation.y = faceYaw(a, x, z); };
  const talk = (a, t, i, k = 1) => { if (speakingIn(t, i)) { a.joints.rightArm.rotation.x += -0.8 * k * (0.5 + 0.5 * Math.sin(t * 9)); a.joints.leftArm.rotation.z += 0.15 * k * Math.sin(t * 7); a.joints.head.rotation.x += 0.05 * Math.sin(t * 11); } };

  // ---------------- poses ----------------
  // hero.js shoe uppers contain NaN vertices (pow of a tiny negative) -> black frames; repair them
  for (const a of [hero, captain, kid, woman, ...folk.map((f) => f.a)]) a.root.traverse((o) => { const pa = o.isMesh && o.geometry?.attributes?.position; if (!pa) return; let bad = false; for (let i = 0; i < pa.count; i++) { if (!isFinite(pa.getX(i) + pa.getY(i) + pa.getZ(i))) { bad = true; pa.setXYZ(i, isFinite(pa.getX(i)) ? pa.getX(i) : 0, isFinite(pa.getY(i)) ? pa.getY(i) : 0.13, isFinite(pa.getZ(i)) ? pa.getZ(i) : 0); } } if (bad) { pa.needsUpdate = true; o.geometry.computeVertexNormals(); o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere(); } });
  const hp = hero.root.position;
  const fn = (z, y0) => Math.max(0, z);
  function heroStand(t, i = 1) { hero.resetPose(); hero.applyIdleBreathing(t, i); hero.joints.leftArm.rotation.z *= 0.4; hero.joints.rightArm.rotation.z *= 0.4; }
  function climbPose(t, rate, flail) {
    const ph = t * rate;
    hero.joints.leftArm.rotation.x = -2.55 + 0.5 * Math.sin(ph); hero.joints.rightArm.rotation.x = -2.55 - 0.5 * Math.sin(ph);
    hero.joints.leftArm.rotation.z = 0.15; hero.joints.rightArm.rotation.z = -0.15;
    hero.joints.leftLeg.rotation.x = -0.5 + 0.7 * Math.max(0, Math.sin(ph + 3.14)); hero.joints.rightLeg.rotation.x = -0.5 + 0.7 * Math.max(0, Math.sin(ph));
    if (flail) { hero.joints.leftArm.rotation.x = -2.9 + Math.sin(t * 25) * 0.4; hero.joints.rightArm.rotation.x = -2.9 - Math.sin(t * 25) * 0.4; hero.joints.leftLeg.rotation.x = Math.sin(t * 22) * 0.7; hero.joints.rightLeg.rotation.x = -Math.sin(t * 22) * 0.7; }
  }
  const slope = (u, pts) => { for (let k = 1; k < pts.length; k++) if (u <= pts[k][0]) { const a = pts[k - 1], b = pts[k]; return lerp(a[1], b[1], ease.out(seg(u, a[0], b[0]))); } return pts[pts.length - 1][1]; };
  let yClimb = 0, slipping = false, swayA = 0;

  function poseHero(t) {
    hero.root.rotation.set(0, 0, 0); slipping = false; swayA = 0; hero.root.scale.setScalar(1);
    if (t < S(2).t0) { // walks into the village (toward -z)
      const z = lerp(31, 10, ease.inOut ? ease.inOut(seg(t, 0, S(2).t0 - 0.1)) : seg(t, 0, S(2).t0 - 0.1)); hero.resetPose(); hp.set(0, 0, z); hero.root.rotation.y = Math.PI;
      hero.applyWalkCycle(0, { distanceMeters: 31 - z, amplitude: 0.4, lean: 0.06 }); hero.setFace('deadpan');
    } else if (t < tVillageEnd) {
      heroStand(t); hp.set(0, 0, 10);
      const fw = [[S(2).t0, Math.PI, 0.1], [S(7).t0, Math.PI, 0], [S(7).t0 + 1.6, faceYaw(hero, 3, 7.4), 0.1]];
      if (t < S(7).t0 + 0.8) hero.root.rotation.y = Math.PI; else hero.root.rotation.y = lerp(Math.PI, 2.3, ease.out(seg(t, S(7).t0 + 0.8, S(7).t0 + 1.8)));
      if (t >= S(4).t0 && t < S(4).t1) hero.root.rotation.y = Math.PI - 0.3 * ease.out(seg(t, S(4).t0, S(4).t0 + 0.6));
      hero.setFace(t > S(9).t0 && t < S(10).t0 ? 'sus' : t > S(8).t0 ? 'confused' : 'deadpan');
      if (t > S(9).t0 && t < S(10).t0) { hero.joints.head.rotation.x = 0.12; hero.joints.head.rotation.z = 0.12 * Math.sin((t - S(9).t0) * 3); }
    } else if (t < S(12).t0) { // seg 11: walks to the foot of the sofa
      const u = seg(t, S(11).t0 + 0.3, S(12).t0 - 0.1); hero.resetPose(); hp.set(lerp(-5, -10, u), 0, lerp(5, -4.5, u)); hero.root.rotation.y = Math.PI + lerp(0.3, 0, u);
      hero.applyWalkCycle(0, { distanceMeters: u * 11, amplitude: 0.4, lean: 0.06 }); hero.setFace('deadpan');
    } else if (t < S(13).t0) { // seg 12: spins the hairpin and throws it
      heroStand(t, 2); hp.set(-10, 0, -4.5); hero.root.rotation.y = Math.PI; hero.setFace('smug');
      const w = seg(t, S(12).t0 + 0.2, tThrow - 0.05), th = seg(t, tThrow - 0.05, tThrow + 0.18);
      hero.joints.rightArm.rotation.x = t < tThrow - 0.05 ? -1.0 - 1.5 * Math.sin(w * 20) * 0.3 - w * 0.4 : lerp(-2.2, -2.9, ease.out(th)); hero.joints.rightArm.rotation.z = -0.3;
      hero.joints.torso.rotation.x = -0.15 * w + 0.35 * ease.out(th) * (t > tThrow ? 1 : 0);
    } else if (t < S(16).t0 + 1.1) { // seg 13-16: the climb
      const s13 = S(13), u13 = seg(t, s13.t0, s13.t1);
      if (t < s13.t0 + 0.5) { const u = seg(t, s13.t0, s13.t0 + 0.5); hero.resetPose(); hp.set(-10, 0, lerp(-4.5, -10.45, u)); hero.root.rotation.y = Math.PI; hero.applyWalkCycle(0, { distanceMeters: u * 6, amplitude: 0.4, lean: 0.03 }); hero.setFace('deadpan'); return; }
      hero.resetPose();
      if (t < s13.t1) yClimb = slope(u13, [[0.1, 0], [0.3, 4.6], [0.38, 3.0], [0.6, 9.4], [0.7, 7.2], [0.88, 11.2], [0.97, 11.2], [1.0, 2.6]]);
      else if (t < S(15).t0) yClimb = 2.6 + 0.12 * Math.sin((t - S(14).t0) * 2.3);
      else if (t < S(16).t0) yClimb = lerp(2.6, 15.8, ease.inOut ? ease.inOut(seg(t, S(15).t0, S(16).t0)) : seg(t, S(15).t0, S(16).t0));
      else yClimb = lerp(15.8, 19.3, ease.out(seg(t, S(16).t0, S(16).t0 + 0.9)));
      slipping = tSlip.some((ts) => t > ts && t < ts + 0.28) || (t > tSlip[2] && t < tSlip[2] + 0.45);
      swayA = t >= S(14).t0 && t < S(16).t0 + 0.7 ? 0.05 * Math.sin((t - S(14).t0) * 1.6) + 0.2 * seg(t, S(15).t0, S(15).t0 + 1) * Math.sin((t - S(15).t0) * 2.6) * (1 - seg(t, S(16).t0, S(16).t0 + 0.7)) : 0;
      const zWall = lerp(-10.45, -11.55, clamp01((yClimb - 12.5) / 2));
      const topU = seg(t, S(16).t0 + 0.65, S(16).t0 + 1.1);
      hp.set(-10, yClimb, zWall + Math.sin(swayA) * (P.y - yClimb) * 0.9 + topU * -2.8);
      hero.root.rotation.y = Math.PI;
      if (topU > 0) { hero.resetPose(); hp.y = 19.3 * ease.out(topU) + yClimb * (1 - ease.out(topU)); hero.joints.leftLeg.rotation.x = -0.8 * (1 - topU); hero.setFace('deadpan'); }
      else { climbPose(t, 4.2, slipping); hero.setFace(slipping ? 'terror' : t >= S(14).t0 && t < S(15).t0 ? 'deadpan' : 'worried'); if (swayA) hero.root.rotation.z = swayA * 0.8; }
    } else { // on the cushion
      hero.resetPose(); hero.setFace('deadpan');
      const T = (i) => S(i).t0;
      if (t < T(17)) { const u = seg(t, S(16).t0 + 1.1, S(16).t1 - 0.3); hp.set(lerp(-10, -9, u), 19.3, lerp(-14.1, -19, u)); hero.root.rotation.y = faceYaw(hero, -5.5, -24) + (u < 1 ? 0 : 0); hero.applyWalkCycle(0, { distanceMeters: u * 5, amplitude: 0.4, lean: 0.05 }); if (u >= 1) { heroStand(t); } }
      else if (t < T(18)) { const u = seg(t, T(17), S(17).t1); hp.set(-9, 19.3, -19); hero.root.rotation.y = faceYaw(hero, -5.5, -24) - 0.0; heroStand(t, 3);
        hero.joints.rightArm.rotation.x = -1.4 * ease.back(seg(t, T(17) + 0.3, T(17) + 0.75)) * (1 - seg(t, T(17) + 1.9, T(17) + 2.3)); hero.setFace(u > 0.55 ? 'sus' : 'smug'); }
      else if (t < T(19)) { const u = seg(t, T(18) + 0.2, S(18).t1 - 0.45), jump = seg(t, S(18).t1 - 0.45, S(18).t1 - 0.1); hero.resetPose();
        hp.set(lerp(-9, -13.4, u), 19.3 + 1.6 * ease.out(jump) + Math.sin(jump * Math.PI) * 1.2, lerp(-19, -15.2, u)); hero.root.rotation.y = faceYaw(hero, -15.6, -16.6); hero.applyWalkCycle(0, { distanceMeters: u * 6, amplitude: 0.4, lean: 0.05 }); if (jump > 0) { hero.joints.leftArm.rotation.x = -2; hero.joints.rightArm.rotation.x = -2; } }
      else if (t < T(20)) { const u = seg(t, T(19), tTumble); hero.resetPose(); hero.applyIdleBreathing(t, 4); hp.set(-14.9, 20.9, -16.0); hero.root.rotation.y = faceYaw(hero, -15.6, -17.3);
        hero.joints.torso.rotation.x = 0.35 + 0.1 * Math.sin(t * 14) * (t < tTumble ? 1 : 0); hero.joints.leftArm.rotation.x = -1.2 + 0.5 * Math.sin(t * 14); hero.joints.rightArm.rotation.x = -1.2 - 0.5 * Math.sin(t * 14); hero.joints.leftLeg.rotation.x = -0.3; hero.joints.rightLeg.rotation.x = -0.4;
        if (t > tTumble) { const h = seg(t, tTumble + 0.5, S(19).t1); hp.set(lerp(-14.9, -11.6, ease.out(h)), 20.9 - 1.6 * ease.out(h) + Math.sin(h * Math.PI) * 1.4, lerp(-16, -15.8, h)); hero.root.rotation.y = Math.PI / 2; hero.joints.torso.rotation.x = 0; hero.joints.leftArm.rotation.x = -1.4; hero.joints.rightArm.rotation.x = -1.4; }
        hero.setFace('deadpan'); }
      else if (t < T(21)) { const u = seg(t, T(20), S(20).t1); hp.set(-11.6 + bx(t) - bx0 , 19.3, -15.8); hero.root.rotation.y = Math.PI / 2; hero.resetPose(); hero.applyWalkCycle(0, { distanceMeters: u * 7, amplitude: 0.35, lean: 0.12 });
        hero.joints.leftArm.rotation.x = -1.35; hero.joints.rightArm.rotation.x = -1.35; hero.joints.torso.rotation.x = 0.4; hero.setFace('smug'); }
      else if (t < T(22)) { hp.set(-11.6 + bxEnd - bx0, 19.3, -15.8); hero.root.rotation.y = Math.PI / 2; heroStand(t, 5); const b = seg(t, T(21) + 0.8, T(21) + 1.2); hero.joints.torso.rotation.x = -0.18 * b + 0.04 * Math.sin(t * 5); hero.joints.head.rotation.x = -0.15 * b; hero.setFace(b > 0.5 ? 'worried' : 'sus'); }
      else { hp.set(-11.6 + bxEnd - bx0, 19.3, -15.8); hero.root.rotation.y = Math.PI / 2; heroStand(t, 6);
        const f = seg(t, tNot, tNot + 0.2); hero.joints.torso.rotation.x = -0.2 * f; hero.joints.leftArm.rotation.x = -0.5 * f; hero.joints.rightArm.rotation.x = -0.5 * f;
        hero.setFace(t > S(23).t0 ? 'terror' : t > tNot ? 'shock' : 'worried'); if (t > S(23).t0) { hero.joints.torso.rotation.z = 0.04 * Math.sin(t * 40); } }
    }
  }
  // battery path (x along the cushion)
  const bx0 = -9.4, bxEnd = -3.6;
  function bx(t) { return lerp(bx0, bxEnd, ease.inOut ? ease.inOut(seg(t, S(20).t0 + 0.15, S(20).t1 - 0.1)) : seg(t, S(20).t0 + 0.15, S(20).t1 - 0.1)); }

  function poseVillage(t) {
    // captain
    const c = captain; c.resetPose(); c.setFace('angry');
    const arrive = seg(t, S(2).t0 - 0.1, S(2).t0 + 1.4);
    if (t < S(2).t0 - 0.1) { c.root.position.set(6, 0, 2); c.root.rotation.y = 0.5; c.applyIdleBreathing(t, 3); }
    else if (t < S(6).t0) {
      if (t < S(2).t0 + 1.4) { c.walkAlongPath(t, S(2).t0 - 0.1, S(2).t0 + 1.4, [6, 2], [0, 6.5], { endYaw: 0, amplitude: 0.5 }); }
      else { c.root.position.set(0, 0, 6.5); c.root.rotation.y = 0; c.applyIdleBreathing(t, 3); talk(c, t, 3, 1.2); if (t > tHalt && t < tHalt + 0.5) c.joints.rightArm.rotation.x = -2.2 * ease.back(seg(t, tHalt, tHalt + 0.2)); }
      c.setFace(speakingIn(t, 3) || speakingIn(t, 5) ? 'furious' : t > S(4).t0 && t < S(5).t0 ? 'worried' : 'angry');
      if (t > S(5).t0) { c.setFace(speakingIn(t, 5) ? 'furious' : 'worried'); if (t > tBiscuit - 0.4 && t < S(6).t0) { c.joints.leftArm.rotation.x = -1.5; c.joints.leftArm.rotation.z = 0.3; } }
      if (t > S(5).t1 - 0.1) c.setFace('worried');
    } else { // salute at the wall
      const u = seg(t, S(6).t0 + 1.0, S(6).t0 + 2.2); c.walkAlongPath(t, S(6).t0 + 1.0, S(6).t0 + 2.2, [0, 6.5], [8, 3.4], { endYaw: Math.PI, amplitude: 0.45 });
      if (u >= 1) { c.root.rotation.y = Math.PI; const s = ease.back(seg(t, S(6).t0 + 2.4, S(6).t0 + 2.8)); c.resetPose(); c.applyIdleBreathing(t, 3); c.root.position.set(8, 0, 3.4); c.joints.rightArm.rotation.x = -2.5 * s; c.joints.rightArm.rotation.z = -0.5 * s; c.joints.head.rotation.x = -0.05; }
      c.setFace(u >= 1 ? 'smug' : 'angry');
      if (t > S(7).t0 + 1) { c.root.rotation.y = Math.PI; }
    }
    capLabel.visible = t > S(2).t0 + 1.0 && t < S(3).t0 + 0.4; { const p = c.root.position; capLabel.position.set(p.x, p.y + 3.6, p.z); }
    // kid
    const k = kid; k.resetPose(); k.root.position.set(-3.2, 0, 6.2); look(k, 0, 10); k.applyIdleBreathing(t, 7); k.setFace(speakingIn(t, 4) ? 'grin' : 'joy'); talk(k, t, 4, 1);
    if (t > S(4).t0 && t < S(4).t1) k.joints.leftArm.rotation.x = -1.2 * ease.back(seg(t, S(4).t0 + 1.4, S(4).t0 + 1.8));
    // woman: steps out of the dust
    const wm = woman; wm.resetPose(); wm.setFace('happy');
    if (t < S(7).t0) { wm.root.position.set(24, 0, -9); wm.root.rotation.y = 0; }
    else if (t < S(7).t0 + 2.6) { wm.walkAlongPath(t, S(7).t0 + 0.2, S(7).t0 + 2.6, [24, -9], [3.2, 7.2], { endYaw: faceYaw({ root: { position: new THREE.Vector3(3.2, 0, 7.2) } }, 0, 10), amplitude: 0.35 }); }
    else { wm.root.position.set(3.2, 0, 7.2); look(wm, 0, 10); wm.applyIdleBreathing(t, 9); talk(wm, t, 8, 0.8); talk(wm, t, 10, 0.8);
      if (t > S(10).t0 + 0.8) wm.joints.rightArm.rotation.x = -1.4 * ease.back(seg(t, S(10).t0 + 0.8, S(10).t0 + 1.2)); }
    womanLabel.visible = t > S(7).t0 + 1.2 && t < S(8).t0 + 0.4; { const p = wm.root.position; womanLabel.position.set(p.x, p.y + 3.3, p.z); }
    icon.visible = t > S(10).t0 + 0.9 && t < S(10).t1; icon.position.set(3.2, 3.6 + 0.12 * Math.sin(t * 3), 7.2);
    // villagers
    folk.forEach((f, i) => { const a = f.a; a.resetPose(); a.root.position.set(f.x, 0, f.z); a.applyIdleBreathing(t, i + 2); look(a, 0, 8); a.setFace(t > S(9).t0 ? 'worried' : i % 2 ? 'sus' : 'joy'); if (i % 3 === 0) a.joints.rightArm.rotation.x = -2.4 + 0.3 * Math.sin(t * 5 + i) * (t > S(7).t0 ? 1 : 0.2); });
    // pegs bob + stare
    for (let i = 0; i < NP; i++) { const p = pegs[i]; const bob = 0.05 * Math.sin(t * 3 + p.ph); ds.set(p.s, p.s, p.s);
      dp.set(p.x, 0.55 * p.s + bob, p.z); dq.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(0 - p.x, 8 - p.z)); dm.compose(dp, dq, ds); pegBody.setMatrixAt(i, dm);
      dp.set(p.x, 1.35 * p.s + bob, p.z); dm.compose(dp, dq, ds); pegHead.setMatrixAt(i, dm); }
    pegBody.instanceMatrix.needsUpdate = true; pegHead.instanceMatrix.needsUpdate = true;
  }

  function poseSofa(t) {
    // kid at the foot of the sofa
    const k = kid; k.resetPose(); k.root.position.set(-5.4, 0, -4.8); look(k, -10, -10); k.applyIdleBreathing(t, 7);
    k.setFace(speakingIn(t, 14) || speakingIn(t, 17) ? 'furious' : 'joy'); talk(k, t, 14, 1.2); talk(k, t, 17, 1.4);
    if (t > S(17).t0 && t < S(18).t0) { k.joints.leftArm.rotation.x = -2.6; k.joints.leftArm.rotation.z = 0.2; }
    if (t > S(14).t0 && t < S(15).t0) { k.joints.leftArm.rotation.x = -2.5 + 0.2 * Math.sin(t * 8); k.joints.rightArm.rotation.x = -2.5 - 0.2 * Math.sin(t * 8); }
    // hairpin + thread
    const handPos = new THREE.Vector3(hp.x + 0.5, hp.y + 1.6, hp.z - 0.3);
    if (t < tThrow + 0.02) { pin.position.copy(handPos); pin.rotation.set(0, 0.5, 0); pin.visible = t > S(12).t0; rope(handPos, handPos.clone().add(new THREE.Vector3(0.2, -2.2, 0.3))); }
    else { const u = seg(t, tThrow, tThrow + 0.75); const a = handPos.clone().lerp(P, ease.out(u)); a.y += Math.sin(u * Math.PI) * 5; if (u >= 1) a.copy(P); pin.position.copy(a); pin.rotation.set(0, 0.5 * (1 - u), 0); pin.visible = true;
      const sw = swayA; const tail = new THREE.Vector3(P.x, P.y - Math.cos(sw) * THREAD_L, P.z + Math.sin(sw) * THREAD_L);
      if (u < 1) rope(a, handPos.clone().add(new THREE.Vector3(0, -0.2, 0))); else rope(P, t < S(16).t0 + 1.4 ? tail : new THREE.Vector3(P.x, 0.4, P.z + 1.2)); }
    // hero's hands follow thread end (sway shifts hero), battery, cover, cushion, cat
    cover.position.copy(coverBase); cover.rotation.set(0, 0, 0);
    if (t >= S(19).t0) { const o = ease.back(seg(t, S(19).t0 + 1.0, tTumble - 0.1)); cover.position.y = coverBase.y + 0.9 * o; cover.position.z = coverBase.z + 2.2 * o; cover.rotation.x = -0.5 * o; }
    bat.visible = t >= tTumble && t < S(23).t1 + 3; bat.userData.inner.rotation.set(Math.PI / 2, 0, 0);
    if (bat.visible) {
      if (t < S(20).t0) { const u = seg(t, tTumble, S(20).t0 - 0.05); const from = new THREE.Vector3(-15.6, 21.4, -16.6); bat.position.set(lerp(from.x, bx0, u), lerp(from.y, 19.95, ease.in ? ease.in(u) : u * u) + Math.sin(u * Math.PI) * 1.8, lerp(from.z, -15.8, u)); bat.rotation.set(0, 0, -u * 7); }
      else { bat.position.set(bx(t), 19.95, -15.8); bat.rotation.set(0, 0, -(bx(t) - bx0) / 0.9); }
    }
    // the cushion breathes (it is the cat)
    const breathing = t > S(20).t0 + 1.4;
    const catOn = t >= tNot;
    if (midCushion) { const b = breathing ? 1 + 0.07 * Math.sin(t * 2.9) : 1; midCushion.scale.set(1, b, 1); midCushion.visible = !catOn; }
    cat.visible = catOn;
    if (catOn) { const sq = 1 + 0.12 * spring(t, tNot, 5, 8); cat.scale.set(0.5 * (1 - 0.08 * spring(t, tNot, 5, 8)), 0.5 * sq, 0.5); cat.userData.tail.rotation.z = 0.35 * Math.sin(t * 2.2); cat.userData.head.rotation.z = -0.02 * Math.sin(t * 2.9) + 0.05 * ease.out(seg(t, tNot, tNot + 0.5));
      const L = cat.userData.lids, open = ease.out(seg(t, tEye, tEye + 0.2)); L[1].scale.y = 1; L[1].position.y = 3.2;
      L[0].scale.y = lerp(1, 0.12, open); L[0].position.y = lerp(3.2, 5.1, open); L[0].scale.z = 1; }
    // breath puffs drifting toward the hero (seg 21-22)
    puffs.forEach((p, i) => { const per = 1.4, u = ((t - S(21).t0 - i * 0.28) / per); const on = t > S(21).t0 - 0.05 && t < S(22).t1 && u > 0 && u < 1.05 && !catOn || (catOn && t < tNot + 0.3 && u > 0 && u < 1.05 && t > S(21).t0); const uu = ((u % 1) + 1) % 1;
      p.visible = !!on && uu > 0; p.position.set(lerp(-2, -8, uu), 21.2 + 0.4 * Math.sin(i + t * 2), -16.2 + Math.sin(i * 2.1) * 1.2); p.scale.setScalar(0.5 + uu * 1.3); p.material.opacity = 0.16 * Math.sin(uu * Math.PI); });
    motes.forEach((m) => { const d = m.userData; m.visible = t > S(14).t0 && t < S(17).t0; m.position.set(d.x + Math.sin(t * 0.7 + d.ph) * 1.5 + (t - S(14).t0) * 1.2, d.y + Math.sin(t * 0.9 + d.ph * 2) * 0.8, d.z); });
  }

  // ---------------- camera ----------------
  const cam = (pos, lk, fov, t, k = 1, aper = 0.002) => {
    const s = shake(t, shakes);
    camera.position.set(pos[0] + s.x * k, pos[1] + s.y * k, pos[2]);
    camera.up.set(Math.sin(s.r * k), 1, 0);
    camera.lookAt(lk[0] + s.x * 0.5 * k, lk[1] + s.y * 0.5 * k, lk[2]);
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    post.focus = Math.hypot(pos[0] - lk[0], pos[1] - lk[1], pos[2] - lk[2]); post.aperture = aper;
  };
  const headPos = (a, out = new THREE.Vector3()) => { a.root.updateMatrixWorld(true); a.joints.head.getWorldPosition(out); return out; };
  const hv = new THREE.Vector3(), ev = new THREE.Vector3();
  const E = HH * 0.86;
  const U = (i, t) => seg(t, S(i).t0, S(i).t1);

  function shoot(t) {
    post.impact = 0; post.flash = 0; post.ca = 0; post.blur = 0; post.center = [0.5, 0.45];
    scene.updateMatrixWorld(true);
    const L = (i) => t >= S(i).t0 && t < S(i).t1;
    if (L(0)) { const p = rush(t, 0, 3.4, [4, 3.2, 38.5], [1.2, 2.5, 34], 0.03); cam(p, [0, 3.2, -6], 42, t, 0.5); post.blur = 0.5 * (1 - seg(t, 0, 0.8)); }
    else if (L(1)) { const u = U(1, t);
      if (u < 0.34) { const p = rush(t, S(1).t0, 2.2, [-26, 17, 36], [-6, 10, 26], 0.04); cam(p, [0, 1.5, hp.z - 4], 50, t, 0.4); }
      else { cam([13 - u * 4, 1.9, hp.z + 2.5], [-3, 2.4, hp.z - 9], 48, t, 0.4); post.ca = 0.1; } }
    else if (L(2)) { const u = U(2, t); cam([1.9 - u * 0.5, E + 0.9, hp.z + 4.0 - u * 0.5], [-0.2, 1.75, 6.5], 38, t, 0.3); }
    else if (L(3)) { const u = U(3, t); const k = ease.back(seg(t, tHalt - 0.05, tHalt + 0.2), 1.4); cam([4.4 - u * 0.5, 1.6, 10.6], [0.1, 1.9, 6.5], lerp(40, 30, k), t, 0.4); post.ca = 0.5 * Math.max(0, 1 - (t - tHalt) / 0.25) * (t > tHalt ? 1 : 0); }
    else if (L(4)) { const u = U(4, t); cam([-6.4 + u * 0.4, 1.2, 10.5], [-3.2, 1.55, 6.2], 34, t, 0.3); }
    else if (L(5)) { const u = U(5, t); if (t < tBiscuit + 0.2) cam([2.4 - u * 0.5, 0.9, 9.6], [0, 2.0, 6.5], 32 - u * 3, t, 0.3);
      else { const hh = headPos(hero, hv); const f = new THREE.Vector3(Math.sin(hero.root.rotation.y), 0, Math.cos(hero.root.rotation.y)); cam([hh.x + f.x * 2.2 + 0.4, hh.y + 0.1, hh.z + f.z * 2.2], [hh.x, hh.y, hh.z], 30, t, 0.25, 0.004); post.focus = 2.4; } }
    else if (L(6)) { const u = U(6, t); cam([14 - u * 2.5, 2.2, 14], [3.5, 1.8, 4.5], 46, t, 0.35); }
    else if (L(7)) { const u = U(7, t); cam([-7 + u * 2, 1.6, 17], [11 - u * 6, 1.7, 1.5 + u * 4], 42, t, 0.35); }
    else if (L(8)) { const u = U(8, t); cam([-1.6 + u * 0.3, 2.35, 13.4 - u * 0.4], [3.2, 1.55, 7.2], 30, t, 0.3, 0.003); }
    else if (L(9)) { const u = U(9, t); const hh = headPos(hero, hv); const yaw = hero.root.rotation.y; const f = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), r = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      const d = lerp(3.3, 2.5, ease.out(u)); cam([hh.x + f.x * d - r.x * 0.6, hh.y + 0.25, hh.z + f.z * d - r.z * 0.6], [hh.x, hh.y + 0.1, hh.z], 28, t, 0.2, 0.005); post.focus = d; }
    else if (L(10)) { const u = U(10, t); cam([6.4 - u * 0.6, 1.3, 11.6 - u * 0.4], [3.1, 1.1 + u * 0.2, 7.2], 34, t, 0.3); }
    // ---- sofa ----
    else if (L(11)) { const u = U(11, t); cam([-17 + u * 4, 1.3, 10 - u * 2], [-9, lerp(3, 14, ease.inOut ? ease.inOut(u) : u), -12], 54, t, 0.4); post.blur = 0.5 * (1 - seg(t, S(11).t0, S(11).t0 + 0.5)); }
    else if (L(12)) { const u = U(12, t); cam([9 - u * 1, lerp(3, 7, u), -1.2], [-10, lerp(3, 10, ease.inOut ? ease.inOut(u) : u), -9], 50, t, 0.4); }
    else if (L(13)) { const u = U(13, t); const y = hp.y; cam([2.6, y + 1.0, -5.2], [-10, y + 0.6, -10.8], 46 - (slipping ? 4 : 0), t, 0.6); post.blur = slipping ? 0.4 : 0; }
    else if (L(14)) { const u = U(14, t); cam([-1.8 - u * 0.4, 1.3, -2.0], [-9.2, 3.6, -10.6], 36, t, 0.3); }
    else if (L(15)) { const u = U(15, t); cam([6, 8 + u * 5, -3 - u * 2], [-10, hp.y + 2, -10.6], 56, t, 0.5); post.blur = 0.1; }
    else if (L(16)) { const u = U(16, t); if (t < S(16).t0 + 1.4) cam([-15, 17.2 + u * 3, -5.5], [-10, hp.y + 0.8, -12.5], 42, t, 0.3);
      else cam([-13.2 + u * 1.2, 21.1, -11.5], [-7.2, 21.6, -22], 40, t, 0.25); }
    else if (L(17)) { const u = U(17, t); if (u < 0.5) cam([-2.9, 0.9, -0.8], [-5.2, 1.6, -4.8], 34, t, 0.4);
      else cam([-3.2, 21.8, -13.5 + u], [-7, 21.2, -22], 38, t, 0.35); }
    else if (L(18)) { const u = U(18, t); cam([-27 + u * 6, 23.5, -6.5], [-13.5, 21.2, -19 + u * 2], 56 - u * 8, t, 0.35); }
    else if (L(19)) { if (t < tTumble - 0.1) { const u = U(19, t); cam([-22 + u, 23.6, -12.5], [-15.2, 21.4, -16.5], 36, t, 0.3); }
      else cam([-9.6, 20.9, -10.5], [-12.4, 20.5, -16], 38, t, 0.4); }
    else if (L(20)) { const x = bx(t); cam([x - 1.5 + (t - S(20).t0) * 0.1, 20.6, -9.8], [x + 2.2, 20.4, -16], 44, t, 0.5); }
    else if (L(21)) { const u = U(21, t); if (u < 0.5) { const hh = headPos(hero, hv); cam([hh.x + 0.9 + u * 0.3, hh.y + 0.25, hh.z + 3.4 + (0.5 - u) * 0.3], [hh.x + 0.3, hh.y + 0.12, hh.z], 28, t, 0.5, 0.004); post.focus = 2.3; post.blur = 0.15; }
      else cam([-19, 24.5, -8.5], [-3, 21.2, -19], 46 - (u - 0.5) * 8, t, 0.35); }
    else if (L(22)) { const u = U(22, t); if (t < tNot) cam([-13 + u * 1.5, 22.0, -13.4], [0, 21.8, -21], 38 - u * 3, t, 0.35);
      else { const k = ease.expo(seg(t, tNot, tNot + 0.5)); cam([lerp(-12, -17, k), lerp(24, 30, k), lerp(-12, -3.5, k)], [-1, 23, -21], lerp(32, 52, k), t, 0.7); post.ca = 0.6 * Math.max(0, 1 - (t - tNot) / 0.4); post.flash = 0.25 * Math.max(0, 1 - (t - tNot) / 0.15); } }
    else if (L(23)) { cat.userData.head.localToWorld(ev.set(8.4, 1.8, -3.8)); const u = U(23, t); const k = ease.inOut ? ease.inOut(u) : u;
      cam([lerp(-16, ev.x - 7.5, k), lerp(27, ev.y + 0.3, k), lerp(-6, ev.z + 3.2, k)], [lerp(-6, ev.x, k), lerp(22, ev.y, k), lerp(-19, ev.z, k)], lerp(46, 30, k), t, 0.25, 0.003); post.blur = 0.2;
      if (t > tEye - 0.06) { post.impact = t < tEye + 0.07 ? 1 : 0; } }
    else { const u = U(24, t); cat.userData.head.localToWorld(ev.set(8.4, 1.8, -3.8));
      const tw = wordT(/golden/i, 24, S(24).t0 + 2.4), dt = t - tEye;
      if (t < tw + 0.2) { const k = ease.back(seg(t, S(24).t0, S(24).t0 + 0.4), 1.2); cam([ev.x - lerp(7.5, 5.6, ease.out(seg(t, S(24).t0, S(24).t1))), ev.y + 0.3, ev.z + 3.2], [ev.x, ev.y, ev.z], lerp(30, 26, k), t, 0.5, 0.003); post.ca = 0.5 * Math.max(0, 1 - dt / 0.8); post.flash = dt > 0.07 && dt < 0.22 ? 0.5 * (1 - (dt - 0.07) / 0.15) : 0; }
      else { const v = seg(t, tw + 0.2, tw + 0.6); cam([lerp(-14, -17, v), 27, lerp(-8, -4, v)], [-6, 22.5, -18], 52, t, 0.5); }
      post.center = [0.5, 0.5]; }
  }

  function update(t) {
    const inVillage = t < tVillageEnd;
    world.show(inVillage ? 'village' : 'living');
    vx.visible = inVillage; for (const o of [pegBody, pegHead]) o.visible = inVillage;
    for (const a of [captain, woman, ...folk.map((f) => f.a)]) a.root.visible = inVillage;
    kid.root.visible = inVillage ? t < S(11).t0 + 0.0 + 99 : true;
    if (inVillage) {
      world.hemi.intensity = 1.25; world.hemi.color.set('#ffe2b8'); world.sun.intensity = 0.9; world.fill.intensity = 0;
      scene.background.set('#2a1b1d'); scene.fog = null;
    } else { world.tune.morning(); world.hemi.intensity = 1.0; scene.background.set('#d9c6f2'); }
    poseHero(t);
    if (inVillage) { poseVillage(t); pin.visible = false; thread.visible = false; popcorn.visible = false; bat.visible = false; cat.visible = false; puffs.forEach((p) => (p.visible = false)); motes.forEach((m) => (m.visible = false)); if (midCushion) midCushion.visible = true; }
    else { thread.visible = true; popcorn.visible = true; capLabel.visible = womanLabel.visible = icon.visible = false; poseSofa(t); }
    shoot(t);
    if (DBG.includes('p')) console.error('HEROPOS', t, JSON.stringify([hp.x, hp.y, hp.z, hero.root.rotation.x, hero.root.rotation.y, hero.root.rotation.z, yClimb, swayA]));
    if (DBG.includes('l')) { let n = 0; hero.root.traverse((o) => { if (o.isLight) { o.visible = false; n++; } }); }
    if (DBG.includes('n')) { const c = {}; scene.traverse((o) => { if (o.isLight && o.visible) { let v = true, q = o; while (q) { if (!q.visible) v = false; q = q.parent; } if (v) c[o.type] = (c[o.type] || 0) + 1; } }); console.error('LIGHTS', JSON.stringify(c)); }
    if (DBG.includes('b')) { hero.root.updateMatrixWorld(true); hero.root.traverse((o) => { if (o.isMesh || o.isSprite || o.isPoints) { const bb = new THREE.Box3().setFromObject(o); const z = bb.getSize(new THREE.Vector3()); const sc = o.getWorldScale(new THREE.Vector3()); if (!(z.length() < 6) || sc.x > 3) console.error('BIG', o.type, o.name, o.geometry?.type, z.toArray().map((v) => v.toFixed(1)).join(','), sc.toArray().map((v) => v.toFixed(1)).join(',')); } }); }
    if (DBG.includes('s')) hero.root.traverse((o) => { if (o.isSprite) o.visible = false; });
    if (DBG.includes('g')) { if (hero.glb) hero.glb.visible = false; }
    if (DBG.includes('x')) hero.root.traverse((o) => { if (o.isMesh && o.material && o.material.transparent) o.visible = false; });
    if (DBG.includes('w')) hero.root.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    if (DBG.includes('v')) hero.root.traverse((o) => { if (o.isMesh && o.geometry?.type === 'SphereGeometry') { const pa = o.geometry.attributes.position; let bad = 0; for (let i = 0; i < pa.count; i++) if (!isFinite(pa.getX(i) + pa.getY(i) + pa.getZ(i))) bad++; if (bad) { console.error('NANMESH', bad, o.parent?.name, o.parent?.type, JSON.stringify(o.geometry.parameters), pa.count); o.visible = false; } } });
    if (DBG.includes('k')) kid.root.visible = false; if (DBG.includes('h')) hero.root.visible = false; if (DBG.includes('t')) { thread.visible = false; pin.visible = false; } if (DBG.includes('m')) motes.forEach((m) => (m.visible = false)); if (DBG.includes('c')) { popcorn.visible = false; }
  }

  update(0);
  scene.traverse((o) => { if (o.isMesh && o.geometry?.parameters && Object.values(o.geometry.parameters).some((v) => typeof v === 'number' && !isFinite(v))) console.log('NANGEO', o.geometry.type, JSON.stringify(o.geometry.parameters), o.parent?.type); });
  return { scene, camera, update, post, dof: true };
}
