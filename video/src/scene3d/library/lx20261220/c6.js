// lx20261220 chapter 6 "The Grow Dial": golden key -> cat flap -> Rolla parade across the lawn -> Gruff's fog -> hero grows (pause) -> Gruff flees
// -> Grandma Thimble reveals it was her -> Pocket in the hoodie pocket -> night: dial says "everyone" -> tease.
// segs: 0 key | 1 flap | 2 Rolla zooms | 3 hedge | 4 wide lawn | 5 Gruff | 6 Crumb | 7 gnome | 8 mist | 9 mist 30->20 | 10 dial | 11 kid | 12 turn dial | 13 PAUSE grow
// 14 burst/block | 15 tank | 16 flee | 17 fog drifts | 18 cheer | 19 thumb | 20-22 grandma | 23 pocket | 24 dial ticks | 25 tease
import { createHusslyGLB } from '../../story/hero.js';
import { ease, seg, lerp, clamp01, shake } from '../../story/fx.js';
import { makeWorld, CAST, PALETTE } from './world.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration, timings }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.05, 900);
  const N = 26;
  const SEG = timings?.segments?.length >= N ? timings.segments : Array.from({ length: N }, (_, i) => ({ t0: i * 3.5, t1: i * 3.5 + 3.4 }));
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
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

  // ---------------- world ----------------
  const world = makeWorld(THREE, RoundedBoxGeometry, { seed: 66 });
  scene.add(world.root);
  scene.background = new THREE.Color('#141a44');
  const kit = world.kitchen.userData, flapK = kit.flap, lockK = kit.lock;
  const gG = world.garden; const grp = gG.children.filter((c) => c.isGroup); const [hs, gnome, van, fogG] = grp;
  { const fh = hs.children[2]; fh.scale.set(2.1, 1.5, 1); fh.position.y = 5.2; } // cat flap seen from the lawn: big enough for Rolla
  const fog = gG.userData.fog; const fogMat = fogG.children[0].material;
  gG.userData.tank.visible = false;
  van.position.set(-66, 0, 12); van.rotation.y = Math.PI;
  const dawnSky = new THREE.Color('#f7b9a0'), nightSky = new THREE.Color('#141a44');

  // ---------------- cast ----------------
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const mk = (spec, name) => { const a = avatarKit.createAvatar({ shoe: '#111', ...spec }, { name }); scene.add(a.root); return a; };
  const kid = mk(CAST.pocket, 'kid');
  const woman = mk({ ...CAST.grandmaThimble, hat: 'beanie', hatColor: '#cbd5e1', hair: 'bob' }, 'woman');
  const crumb = mk(CAST.captainCrumb, 'crumb');
  const gruff = mk(CAST.mrGruff, 'gruff');
  const crowd = []; for (let i = 0; i < 8; i++) crowd.push(mk({ ...CAST.villagers[i % 5], ...(i >= 5 ? { shirt: ['#f59e0b', '#06b6d4', '#84cc16'][i - 5], hair: 'bob', hat: undefined } : {}) }, 'v' + i));
  const GS = 11, HS = 15; gruff.root.scale.setScalar(GS);
  for (const a of [hero, kid, woman, crumb, gruff, ...crowd]) a.root.traverse((o) => { const pa = o.isMesh && o.geometry?.attributes?.position; if (!pa) return; let bad = false; for (let i = 0; i < pa.count; i++) { if (!isFinite(pa.getX(i) + pa.getY(i) + pa.getZ(i))) { bad = true; pa.setXYZ(i, isFinite(pa.getX(i)) ? pa.getX(i) : 0, isFinite(pa.getY(i)) ? pa.getY(i) : 0.13, isFinite(pa.getZ(i)) ? pa.getZ(i) : 0); } } if (bad) { pa.needsUpdate = true; o.geometry.computeVertexNormals(); o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere(); } });

  // Rolla + hats
  const rolla = world.makeRolla(); scene.add(rolla); const RS = 0.75; rolla.scale.setScalar(RS);
  const NH = 150, hatMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(0.34, 0.8, 7), mat('#fff', 0.7), NH); hatMesh.castShadow = true; scene.add(hatMesh);
  const hats = []; { let sd = 7; const r = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); const cols = ['#ef4444', '#3b82f6', '#facc15', '#22c55e', '#a855f7', '#fb923c', '#ec4899', '#14b8a6'];
    for (let i = 0; i < NH; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 6.2; hats.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, ph: r() * 6.28, h: r(), sp: 7 + r() * 4 }); hatMesh.setColorAt(i, new THREE.Color(cols[i % cols.length])); } hatMesh.instanceColor.needsUpdate = true; }
  const deckSlots = { crumb: [3.2, 1.2], kid: [-3, 2.4], woman: [0.5, -3.4], hero: [0.5, 3.8] }; crowd.forEach((_, i) => { const a = i / 8 * 6.283 + 0.4; deckSlots['c' + i] = [Math.cos(a) * 3.9, Math.sin(a) * 3.9 * 0.9 - 0.4]; });
  const rp = rolla.position;
  const deckPos = (lx, lz, out = V()) => { const c = Math.cos(rolla.rotation.y), s = Math.sin(rolla.rotation.y); return out.set(rp.x + lx * c + lz * s, rp.y + 1.5, rp.z - lx * s + lz * c); };

  // dial prop (hand-held, small) and big bedroom dial
  const makeDial = (r) => { const g = new THREE.Group(); g.add(cyl(r, r, r * 0.28, mat('#1f2937', 0.4, { metalness: 0.5 }), 28)); g.children[0].rotation.x = Math.PI / 2;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.09, 8, 28), mat(PALETTE.brass, 0.3, { metalness: 0.9 })); g.add(ring);
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const cx = cv.getContext('2d'); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const draw = (word, lit) => { cx.fillStyle = '#0b1230'; cx.fillRect(0, 0, 256, 256); cx.strokeStyle = '#93c5fd'; cx.lineWidth = 6; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; cx.beginPath(); cx.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); cx.lineTo(128 + Math.sin(a) * (i % 6 ? 112 : 122), 128 - Math.cos(a) * (i % 6 ? 112 : 122)); cx.stroke(); }
      cx.fillStyle = lit ? '#fde68a' : '#7dd3fc'; cx.shadowColor = lit ? '#fbbf24' : '#38bdf8'; cx.shadowBlur = lit ? 30 : 12; cx.font = `bold ${word.length > 5 ? 46 : 64}px sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(word, 128, 128); cx.shadowBlur = 0; tex.needsUpdate = true; };
    const face = new THREE.Mesh(new THREE.CircleGeometry(r * 0.96, 28), new THREE.MeshBasicMaterial({ map: tex })); face.position.z = r * 0.15; g.add(face);
    const needle = box(r * 0.1, r * 0.8, r * 0.05, mat('#ef4444', 0.4), 0.01); needle.geometry.translate(0, r * 0.4, 0); needle.position.z = r * 0.2; g.add(needle); needle.visible = false;
    g.userData = { draw, needle, tex }; draw('GROW', false); return g; };
  const dialH = makeDial(0.5); dialH.userData.needle.visible = true; scene.add(dialH);
  const dialB = makeDial(3.4); dialB.position.set(5.5, 14.4, -23.2); dialB.rotation.x = -0.12; world.bedroom.add(dialB); dialB.userData.draw('house', false);
  const dialLight = new THREE.PointLight('#fde68a', 0, 40, 1.5); dialLight.position.set(5.5, 15, -18); world.bedroom.add(dialLight);

  // key at the lock
  const key = new THREE.Group(); { const m = mat(PALETTE.brass, 0.25, { metalness: 0.9 }); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.18, 8, 16), m); ring.position.x = -2.3; ring.rotation.y = Math.PI / 2; key.add(ring); const sh = cyl(0.14, 0.14, 3, m, 8); sh.rotation.z = Math.PI / 2; sh.position.x = -0.8; key.add(sh); const tooth = box(0.2, 0.7, 0.3, m, 0.04); tooth.position.set(0.5, -0.35, 0); key.add(tooth); }
  key.position.set(44.9, 22, -12); world.kitchen.add(key);
  const spill = new THREE.PointLight('#8fb4ff', 0, 60, 1.4); spill.position.set(51, 6, -20); world.kitchen.add(spill);

  // hose + tank
  const tank = cyl(1.9, 1.9, 4.2, mat('#9ca3af', 0.4, { metalness: 0.6 }), 16); scene.add(tank);
  const hoseBeads = []; for (let i = 0; i < 16; i++) { const b = sph(0.38, mat('#16a34a', 0.6), 8); scene.add(b); hoseBeads.push(b); }
  const nozzle = cyl(0.35, 0.5, 1.4, mat('#334155', 0.5), 10); scene.add(nozzle);
  // gnome gets a face-plant wobble
  gnome.scale.setScalar(1.1);
  // fx: growth ring, flash light, stars
  const ring1 = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ color: '#fde68a', transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); ring1.rotation.x = -Math.PI / 2; ring1.position.y = 0.1; scene.add(ring1);
  const ring2 = ring1.clone(); ring2.material = ring1.material.clone(); scene.add(ring2);
  const burst = new THREE.PointLight('#fff0b0', 0, 300, 1.2); scene.add(burst);
  const follow = new THREE.PointLight('#ffe6c0', 120, 60, 1.5); scene.add(follow);
  const sparkM = new THREE.MeshBasicMaterial({ color: '#fde68a', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const sparks = []; for (let i = 0; i < 24; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.4, 6, 5), sparkM.clone()); s.visible = false; scene.add(s); sparks.push(s); }
  const starTex = canvasTex(128, 128, (g, w) => { g.fillStyle = '#fde047'; g.font = 'bold 100px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('\u2605', w / 2, w / 2 + 6); });
  const stars = []; for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthTest: false })); s.scale.set(1.1, 1.1, 1); s.renderOrder = 9; s.visible = false; scene.add(s); stars.push(s); }
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.5, focus: 6, aperture: 0.0025 };
  const mid = V();

  // ---------------- timing ----------------
  const tClick = wordT(/click/i, 1, S(1).t0 + 0.1), tCharge = S(7).t0 + 0.2, tHit = S(7).t0 + 1.9;
  const tGrow0 = S(13).t0 + 0.25, tGrow1 = tGrow0 + 1.1, tDrop = S(15).t0 + 0.9, tCheer = S(18).t0 + 0.3, tEvery = wordT(/everyone/i, 24, S(24).t0 + 2.0);
  const shakes = [[S(1).t0 + 0.05, 0.12, 0.4], [S(2).t0 + 0.2, 0.1, 0.5], [tHit, 0.14, 0.5], [tGrow0, 0.5, 1.4], [tGrow1, 0.3, 0.8]];
  for (let k = 0; k < 6; k++) shakes.push([S(14).t0 + 0.3 + k * 0.5, 0.2, 0.35]); shakes.push([tDrop, 0.3, 0.6], [tCheer, 0.1, 0.5], [tEvery, 0.1, 0.4]);
  const U = (i, t) => seg(t, S(i).t0, S(i).t1);
  const talk = (a, t, i, k = 1) => { if (speakingIn(t, i)) { a.joints.rightArm.rotation.x += -0.8 * k * (0.5 + 0.5 * Math.sin(t * 9)); a.joints.leftArm.rotation.z += 0.15 * k * Math.sin(t * 7); a.joints.head.rotation.x += 0.05 * Math.sin(t * 11); } };
  const hand = (a, side = 'rightArm', L = 0.72, out = V()) => { a.root.updateMatrixWorld(true); return a.joints[side].localToWorld(out.set(0, -L, 0)); };
  const headPos = (a, out = V()) => { a.root.updateMatrixWorld(true); a.joints.head.getWorldPosition(out); return out; };
  const hp = hero.root.position, gp = gruff.root.position;
  const standHero = (t) => { hero.resetPose(); hero.applyIdleBreathing(t, 1); hero.joints.leftArm.rotation.z *= 0.4; hero.joints.rightArm.rotation.z *= 0.4; };
  const walkPose = (a, sc, dist, amp = 0.9) => { a.resetPose(); a.applyWalkCycle(0, { distanceMeters: dist / sc, amplitude: amp, lean: 0.12 }); };

  // ---- Rolla route: kitchen -> flap -> hedge -> parade back to the hero
  const rollaZ = (t) => (t < S(2).t0 ? 30 : t < S(3).t0 ? lerp(38, 6, ease.out(U(2, t))) : t < S(4).t0 ? lerp(6, -44, ease.inOut(U(3, t))) : t < S(5).t0 ? lerp(-44, -54, ease.out(U(4, t))) : t < S(17).t0 ? -54 : lerp(-54, -24, ease.inOut(seg(t, S(17).t0, S(18).t1))));
  const HERO_G = [-10, -48]; // where he jumps down
  // Gruff keyframes: z along the lawn
  const gruffZ = (t) => (t < S(8).t0 ? 34 : t < S(9).t0 ? lerp(34, 18, ease.inOut(U(8, t))) : t < S(10).t0 ? lerp(18, 6, U(9, t)) : t < S(13).t0 ? lerp(6, 2, seg(t, S(10).t0, S(12).t1)) : 2);
  const gruffX = (t) => (t < S(5).t0 ? -70 : t < S(8).t0 ? lerp(-70, -3, ease.out(seg(t, S(5).t0, S(6).t1))) : -3);

  function pose(t) {
    const bob = Math.abs(Math.sin(t * 9));
    // ---------- Rolla + riders ----------
    const moving = t > S(2).t0 && t < S(5).t0 || t > S(17).t0 && t < S(18).t1 - 0.3;
    rolla.visible = (t < S(24).t0); const inKit = t < S(2).t0;
    rolla.userData.spin(t); rolla.userData.setMood('friendly');
    const rz = rollaZ(t);
    if (inKit) rolla.position.set(37, 0, -26); else rolla.position.set(t < S(5).t0 && t > S(2).t0 ? Math.sin(t * 2.2) * 2.2 * (t < S(4).t0 ? 1 : 0) : (t > S(17).t0 ? lerp(0, 8, seg(t, S(17).t0, S(18).t1)) : 0), 0, rz);
    rolla.rotation.y = inKit ? Math.PI * 0.5 : Math.PI;
    rolla.position.y = moving ? 0.1 * Math.abs(Math.sin(t * 14)) : 0;
    const ph = t > S(17).t0 && t < S(18).t1 ? 1 : 0;
    // riders
    const rid = (a, key, yaw, extra = 0) => { const sl = deckSlots[key]; deckPos(sl[0], sl[1], a.root.position); a.root.position.y += (moving ? 0.25 * Math.abs(Math.sin(t * 10 + sl[0])) : 0) + extra; a.root.rotation.y = yaw; };
    const cheer = t >= tCheer && t < S(19).t0 + 0.4; const scared = t >= S(8).t0 + 0.6 && t < S(14).t0; const faceCam = 0;
    crowd.forEach((a, i) => { a.resetPose(); a.root.visible = t < S(24).t0; a.applyIdleBreathing(t, i);
      if (cheer) { a.joints.leftArm.rotation.x = -2.8 + 0.3 * Math.sin(t * 12 + i); a.joints.rightArm.rotation.x = -2.8 - 0.3 * Math.sin(t * 12 + i); a.setFace('joy'); rid(a, 'c' + i, 0, 0.5 * Math.abs(Math.sin(t * 8 + i))); }
      else if (scared) { a.joints.leftArm.rotation.x = -2.2 + 0.4 * Math.sin(t * 14 + i); a.joints.rightArm.rotation.x = -2.2 - 0.4 * Math.sin(t * 14 + i); a.setFace(i % 2 ? 'terror' : 'worried'); rid(a, 'c' + i, 0, 0.12 * Math.abs(Math.sin(t * 9 + i))); }
      else { a.setFace('happy'); rid(a, 'c' + i, (inKit ? Math.PI / 2 : Math.PI) + 0.15 * (i % 3 - 1)); if (moving) { a.joints.leftArm.rotation.x = -1.2; a.joints.rightArm.rotation.x = -1.2; a.setFace('shock'); } } });
    // hats
    const toss = t >= tCheer && t < tCheer + 3.4 ? seg(t, tCheer, tCheer + 3.4) : -1;
    hatMesh.visible = t < S(24).t0; const dm = new THREE.Object3D();
    hats.forEach((h, i) => { const c = Math.cos(rolla.rotation.y), s = Math.sin(rolla.rotation.y); let y = rp.y + 1.5 + 4.2 + (moving ? 0.35 * Math.abs(Math.sin(t * h.sp + h.ph)) : 0.04 * Math.sin(t * 3 + h.ph)); let lift = 0;
      if (toss >= 0) { const u = clamp01(toss * 1.6 - h.h * 0.6); lift = Math.sin(u * Math.PI) * (10 + h.h * 10); } dm.position.set(rp.x + h.x * c + h.z * s, y + lift - 3.2 * 0 - (h.h * 0.4) + 0.0, rp.z - h.x * s + h.z * c); dm.rotation.set(0.4 * Math.sin(t * 5 + h.ph) * (toss >= 0 ? 1 : 0.2), t * (toss >= 0 ? 6 : 0), 0); dm.updateMatrix(); hatMesh.setMatrixAt(i, dm.matrix); });
    hatMesh.instanceMatrix.needsUpdate = true;
    // crumb
    crumb.resetPose(); crumb.root.visible = t < S(24).t0; const cp = crumb.root.position;
    if (t < S(7).t0 + 0.0) { rid(crumb, 'crumb', Math.PI + 0.2, 0); crumb.applyIdleBreathing(t, 2); crumb.setFace(t >= S(6).t0 ? 'angry' : 'happy'); if (t >= S(6).t0 && t < S(7).t0) { crumb.root.rotation.y = 0.3; crumb.joints.rightArm.rotation.set(-2.6, 0, -0.3); crumb.joints.torso.rotation.x = -0.15; talk(crumb, t, 6, 1.2); } if (t < S(5).t0 && t > S(2).t0) { crumb.joints.leftArm.rotation.x = -1.1; crumb.joints.rightArm.rotation.x = -1.1; } }
    else if (t < S(8).t0 + 1.4) { // charge to the gnome and bonk
      const u = seg(t, tCharge, tHit); const sx = 6, sz = -44, ex = 18.6, ez = -10.4; const yaw = Math.atan2(ex - sx, ez - sz);
      if (t < tHit) { walkPose(crumb, 1, u * 60, 1.2); cp.set(lerp(sx, ex, u), 0.2 * Math.abs(Math.sin(t * 20)), lerp(sz, ez, u)); crumb.root.rotation.y = yaw; crumb.joints.rightArm.rotation.x = -2.6; crumb.setFace('angry'); }
      else { const k = ease.out(seg(t, tHit, tHit + 0.5)); crumb.applyIdleBreathing(t, 2); cp.set(ex - 0.8 * k, 0, ez - 1.5 * k); crumb.root.rotation.y = yaw; crumb.joints.torso.rotation.x = -1.35 * k; cp.y = 0.5 * k; crumb.joints.leftArm.rotation.x = -2.4 * k; crumb.joints.rightArm.rotation.x = -2.4 * k; crumb.setFace('shock'); }
    } else { rid(crumb, 'crumb', Math.PI, 0); crumb.applyIdleBreathing(t, 2); crumb.setFace(cheer ? 'joy' : 'worried'); if (t >= S(8).t0 + 1.4) { cp.set(rp.x + 8.5, 0, rp.z + 5.5); if (t > S(8).t0 + 1.4 && t < S(14).t0) crumb.setFace('terror'); if (t >= S(14).t0) { crumb.joints.leftArm.rotation.x = -2.8 + 0.3 * Math.sin(t * 12); crumb.joints.rightArm.rotation.x = -2.8; } } }
    // gnome wobble
    gnome.rotation.z = t > tHit ? 0.6 * Math.exp(-(t - tHit) * 2.5) * Math.sin((t - tHit) * 16) : 0;
    stars.forEach((s, i) => { const on = t > tHit && t < tHit + 1.8; s.visible = on; if (on) { const u = t - tHit, a = u * 4 + i * 1.57; headPos(crumb, mid); s.position.set(mid.x + Math.cos(a) * 1.0, mid.y + 0.7 + 0.1 * i, mid.z + Math.sin(a) * 1.0); } });
    // kid (Pocket), woman (Thimble)
    kid.resetPose(); woman.resetPose(); kid.root.visible = woman.root.visible = t < S(24).t0 + 0.0 || t >= S(25).t0;
    if (t < S(23).t0) { rid(kid, 'kid', inKit ? Math.PI / 2 : Math.PI, 0); kid.applyIdleBreathing(t, 3); kid.setFace(scared ? 'worried' : 'happy'); if (t >= S(11).t0 && t < S(12).t0) { kid.root.rotation.y = 0.3; kid.joints.rightArm.rotation.x = -2.4 + 0.5 * Math.sin(t * 9); kid.setFace('smug'); talk(kid, t, 11, 1.3); } if (cheer) { kid.joints.leftArm.rotation.x = -2.8; kid.joints.rightArm.rotation.x = -2.8; kid.setFace('joy'); kid.root.position.y += 0.4 * Math.abs(Math.sin(t * 8)); } }
    if (t < S(19).t0) { rid(woman, 'woman', inKit ? Math.PI / 2 : Math.PI, 0); woman.applyIdleBreathing(t, 4); woman.setFace(scared ? 'worried' : 'happy'); if (cheer) { woman.joints.leftArm.rotation.x = -2.6; woman.setFace('joy'); } }
    // hero (kneel / grow) + dial + gruff relation
    hero.resetPose(); hero.root.visible = !(t >= S(24).t0 && t < S(25).t0);
    const hr = hero.root, jh = hero.joints; let hsC = 1, kneel = 0;
    dialH.visible = false;
    if (t < S(0).t1) { // climbing at the lock
      hr.position.set(43.7, 20.6, -14.3); hr.rotation.y = Math.PI / 2; hero.applyIdleBreathing(t, 1); jh.leftArm.rotation.x = -1.7; jh.rightArm.rotation.x = -1.7; jh.leftLeg.rotation.x = -0.4 + 0.3 * Math.sin(t * 3); jh.rightLeg.rotation.x = -0.5; hero.setFace(t < S(0).t0 + 1.4 ? 'sus' : 'smug');
    } else if (t < S(2).t0) { hr.position.set(41.2, 0, -16.5); hr.rotation.y = Math.PI / 2 + 0.2; standHero(t); hero.setFace('smug'); }
    else if (t < S(9).t1 - 0.4) { // riding on Rolla (front), hops down at end of seg 9
      const hu = seg(t, S(9).t1 - 1.0, S(9).t1 - 0.4);
      standHero(t); deckPos(deckSlots.hero[0], deckSlots.hero[1], hr.position); hr.rotation.y = t < S(5).t0 ? Math.PI : Math.PI + 0.1;
      hr.position.y += (moving ? 0.25 * Math.abs(Math.sin(t * 10)) : 0);
      if (t < S(5).t0) jh.rightArm.rotation.x = 0;
      hero.setFace(scared ? 'worried' : 'smug');
      if (hu > 0) { const a = V(hr.position.x, hr.position.y, hr.position.z), b = V(HERO_G[0], 0, HERO_G[1]); hr.position.lerpVectors(a, b, hu); hr.position.y += 5 * Math.sin(hu * Math.PI); hr.rotation.y = Math.PI; }
    } else if (t < tGrow0) { hr.position.set(HERO_G[0], 0, HERO_G[1]); standHero(t); hr.rotation.y = lerp(0.2, 0.4, U(11, t)); hero.setFace(t < S(11).t0 ? 'worried' : t < S(12).t0 ? 'sus' : 'deadpan');
      if (t >= S(10).t0 && t < S(13).t0 + 0.4) { dialH.visible = true; jh.rightArm.rotation.x = -1.5; jh.leftArm.rotation.x = -0.6; jh.rightArm.rotation.z = 0.2; if (t < S(11).t0) { jh.rightArm.rotation.x += 0.05 * Math.sin(t * 40); } } }
    else { // GIANT
      const g = clamp01((t - tGrow0) / (tGrow1 - tGrow0)); hsC = lerp(1, HS, ease.back(g, 1.3));
      // positions: stays until burst, then walks toward Gruff, then stands, then to kneel spot
      const w0 = S(14).t0 + 0.2, w1 = S(14).t1 - 0.05;
      let x = HERO_G[0], z = HERO_G[1], yaw = 0.2, walking = 0, dist = 0;
      if (t >= w0 && t < S(17).t0) { const u = ease.inOut(seg(t, w0, w1)); x = lerp(HERO_G[0], 0, u); z = lerp(HERO_G[1], -12, u); yaw = Math.atan2(0 - HERO_G[0], 60) * (1 - u); walking = u < 1 ? 1 : 0; dist = u * 95; }
      if (t >= S(17).t0) { const u = ease.inOut(seg(t, S(17).t0, S(17).t1 - 0.3)); x = lerp(0, -6, u); z = lerp(-12, -20, u); yaw = lerp(0, Math.PI / 2, u); walking = u > 0 && u < 1 ? 1 : 0; dist = 20 + u * 40; }
      if (t >= S(18).t0) { x = -6; z = -20; yaw = Math.PI / 2; }
      hr.position.set(x, 0, z); hr.rotation.y = yaw; hr.scale.setScalar(hsC);
      if (walking) { walkPose(hero, HS, dist * 1.0, 0.7); } else { standHero(t); }
      hero.setFace(t < S(14).t0 + 1.0 ? 'smug' : t < S(16).t0 ? 'smug' : 'joy');
      if (t >= S(14).t0 + 1.6 && t < S(17).t0) { jh.rightArm.rotation.set(-1.6, 0, 0); jh.leftArm.rotation.set(-0.3, 0, 0.3); } // blocks the hose
      if (t >= S(15).t0 && t < S(17).t0) { jh.rightArm.rotation.x = -1.5 + 0.05 * Math.sin(t * 3); jh.leftArm.rotation.set(-1.0, 0, 0.1); hero.setFace('smug'); }
      kneel = ease.out(seg(t, S(18).t0 + 0.5, S(19).t0 + 0.2)) * (1 - ease.out(seg(t, S(22).t1 - 0.3, S(23).t0 + 0.5)));
      if (t >= S(18).t0 + 0.4) { hr.position.y = -0.32 * HS * kneel; jh.leftLeg.rotation.x = -0.9 * kneel; jh.rightLeg.rotation.x = -0.9 * kneel; jh.torso.rotation.x = 0.1 * kneel;
        const up = ease.out(seg(t, S(18).t0 + 0.6, S(19).t0 + 0.4)) * (1 - ease.out(seg(t, S(23).t0 + 0.1, S(23).t0 + 1.1)));
        jh.rightArm.rotation.set(-0.7 * up, 0, 0.1 * up); jh.leftArm.rotation.set(-0.3 * kneel, 0, 0.3); hero.setFace(t < S(21).t0 ? 'smug' : t < S(23).t0 ? 'shock' : 'joy'); }
      if (t >= S(23).t0) { const k = ease.out(seg(t, S(23).t0 + 0.2, S(23).t0 + 1.4)); hr.rotation.y = lerp(Math.PI / 2, 0.15, k); }
      if (t >= S(25).t0) { hr.position.set(0, 0, -6); hr.rotation.y = 0.0; hr.scale.setScalar(HS); standHero(t); hr.position.y = 0; hero.setFace(t < S(25).t0 + 2.0 ? 'smug' : 'smug'); jh.leftArm.rotation.set(-0.7, 0, 0.1); jh.rightArm.rotation.set(-0.7, 0, -0.1); }
    }
    hr.scale.setScalar(hsC);
    // hand dial
    if (dialH.visible) { hand(hero, 'rightArm', 0.8, mid); dialH.position.copy(mid).add(V(0.15, 0.1, 0.3)); dialH.rotation.set(-0.2, 0.0 + hr.rotation.y * 0, 0); const dn = dialH.userData.needle; const nd = t < S(12).t0 ? 0.3 : lerp(0.3, 5.2, ease.inOut(seg(t, S(12).t0 + 0.2, S(12).t1 + 0.3))); dn.rotation.z = -nd; }
    dialH.userData.needle.visible = true;

    // ---------- Gruff + hose + fog ----------
    const gOn = t >= S(5).t0 - 0.1 && t < S(17).t0 + 0.3; gruff.root.visible = gOn && !(t > S(16).t0 + 1.9);
    gruff.resetPose(); const gx = gruffX(t), gz = gruffZ(t); const fleeU = seg(t, S(16).t0 + 0.3, S(16).t0 + 2.2);
    let gyaw = 0;
    if (t < S(8).t0) { gyaw = Math.PI / 2 * (t < S(6).t1 ? 1 : 0.0) + (t < S(6).t1 ? 0 : 0); const du = t < S(6).t1 ? gx : 0; walkPose(gruff, GS, (t - S(5).t0) * 5 + 0, 0.5); if (t < S(6).t1) { gp.set(gx, 0, gz); gruff.root.rotation.y = Math.PI / 2; } else { gp.set(gx, 0, gz); gruff.root.rotation.y = lerp(Math.PI / 2, Math.PI, seg(t, S(6).t1, S(7).t1)); walkPose(gruff, GS, 0.0, 0.0); gruff.applyIdleBreathing(t, 5); } }
    else if (t < S(13).t0) { gp.set(gx, 0, gz); gruff.root.rotation.y = Math.PI; if (t < S(10).t0) walkPose(gruff, GS, (t - S(8).t0) * 5, 0.45); else gruff.applyIdleBreathing(t, 5); }
    else { gp.set(gx, 0, gz); gruff.root.rotation.y = Math.PI; gruff.applyIdleBreathing(t, 5); }
    const droop = t >= tDrop;
    if (t >= S(13).t0) { gruff.root.rotation.y = Math.PI; if (t < S(14).t0 + 1.0) gruff.applyIdleBreathing(t, 5); }
    gruff.setFace(t < S(13).t0 ? 'happy' : t < S(14).t1 ? 'shock' : 'terror');
    if (!droop) { gruff.joints.rightArm.rotation.set(-1.3, 0, 0.0); gruff.joints.leftArm.rotation.set(-0.5, 0, 0.1); }
    if (t >= S(14).t0 + 1.2) { gruff.joints.head.rotation.x = -0.6 * ease.out(seg(t, S(14).t0 + 1.2, S(14).t0 + 2.2)); gruff.joints.leftArm.rotation.x = -2.2; gruff.joints.rightArm.rotation.set(-2.2 + 0.2 * Math.sin(t * 30), 0, -0.3); }
    if (t >= S(16).t0 + 0.3) { const sx = 0, ex = -62; walkPose(gruff, GS, fleeU * 120, 1.2); gp.set(lerp(gx, ex, ease.inOut(fleeU)), 0, lerp(gz, 9, fleeU)); gruff.root.rotation.y = -Math.PI / 2 - 0.2; gruff.joints.leftArm.rotation.x = -2.8; gruff.joints.rightArm.rotation.x = -2.8; }
    gruff.root.visible = gOn && !(t > S(16).t0 + 2.0);
    // tank + hose
    const handG = hand(gruff, 'rightArm', 0.74, V()); const tankPos = V(gp.x + 0, t >= tDrop ? 2.1 : 9, gp.z + 4.5); const dr = ease.out(seg(t, tDrop, tDrop + 0.25)); if (t >= tDrop) tankPos.y = lerp(9, 2.1, dr * dr);
    if (t >= S(16).t0 + 0.3) tankPos.set(gp.x, 2.1, 8 + (gz - 8));
    tank.position.copy(tankPos); tank.visible = gOn || t >= tDrop && t < S(17).t0; if (t > S(16).t0 + 2.0) tank.position.set(0, 2.1, 6);
    tank.visible = t >= S(5).t0 - 0.1 && t < S(17).t0 + 0.3;
    nozzle.position.copy(handG).add(V(0, -0.5, -1)); nozzle.rotation.x = Math.PI / 2; nozzle.visible = tank.visible && t < tDrop + 0.01 || (t >= tDrop && t < S(17).t0);
    if (t >= tDrop) nozzle.position.set(gp.x - 1, 0.5, gp.z - 4);
    hoseBeads.forEach((b, i) => { const u = i / (hoseBeads.length - 1); b.visible = tank.visible; b.position.lerpVectors(tank.position, nozzle.position, u); b.position.y = Math.max(0.4, b.position.y - 3 * Math.sin(u * Math.PI)); });
    // fog (leading edge = front - 40)
    const frontZ = (t < S(8).t0 ? 90 : gz - 8 + (t >= S(13).t0 ? 0 : 0)); const fogIn = t < S(8).t0 ? 0 : seg(t, S(8).t0, S(8).t0 + 1.2);
    fog.set(t < S(8).t0 ? -300 : frontZ, t); fogG.children.forEach((p) => { p.scale.multiplyScalar(0.5); p.position.y *= 0.55; });
    fogMat.opacity = 0.55 * fogIn * (t >= S(14).t0 + 0.6 ? 1 - 0.35 * seg(t, S(14).t0 + 0.6, S(16).t1) : 1);
    if (t > S(16).t0 + 2.0) { fog.set(-6, t); fogG.children.forEach((p) => { p.scale.multiplyScalar(0.5); p.position.y *= 0.55; }); fogMat.opacity = 0.55 * (1 - 0.4 * seg(t, S(16).t0 + 2, S(17).t1)); } fogG.position.y = t > S(16).t0 + 1.8 ? 90 * ease.inOut(seg(t, S(16).t0 + 1.8, S(18).t0 + 2.5)) : 0; if (t > S(18).t0 + 2.4) fogG.visible = false;
    // van drive-off
    const vu = seg(t, S(16).t0 + 1.8, S(17).t1); van.position.set(-66 - 220 * vu * vu, 0, 12);
    // growth ring + sparks
    const gg = t - tGrow0; const ru = clamp01(gg / 1.2); ring1.position.set(HERO_G[0], 0.2, HERO_G[1]); ring2.position.copy(ring1.position);
    ring1.visible = ring2.visible = gg > 0 && gg < 1.8; ring1.scale.setScalar(1 + ease.out(ru) * 26); ring1.material.opacity = 0.9 * (1 - ru); const r2 = clamp01((gg - 0.2) / 1.2); ring2.scale.setScalar(1 + ease.out(r2) * 40); ring2.material.opacity = 0.6 * (1 - r2);
    burst.position.set(HERO_G[0], 18, HERO_G[1] + 8); burst.intensity = gg > 0 && gg < 1.0 ? 3000 * Math.sin(clamp01(gg / 1.0) * Math.PI) : 0;
    sparks.forEach((s, i) => { const on = gg > 0 && gg < 2.0; s.visible = on; if (on) { const u = gg / 2.0, a = i * 0.7 + 0.5 * i, rr = (2 + (i % 5)) * (0.5 + u * 3); s.position.set(HERO_G[0] + Math.cos(a) * rr, 1 + u * (6 + i % 7) * 2, HERO_G[1] + Math.sin(a) * rr); s.material.opacity = 0.9 * (1 - u); s.scale.setScalar(0.6 + 0.6 * (1 - u)); } });
    // grandma + kid after grow
    if (t >= S(19).t0) {
      const th = hand(hero, 'rightArm', 0.74, V()); const tp = V(th.x, th.y + 0.3, th.z);
      const cu = ease.inOut(seg(t, S(19).t0, S(19).t0 + 1.8)); const from = deckPos(deckSlots.woman[0], deckSlots.woman[1], V());
      woman.root.position.lerpVectors(from, tp, cu); woman.root.position.y += 3 * Math.sin(cu * Math.PI); woman.root.rotation.y = lerp(Math.PI, 0.2, cu); woman.applyIdleBreathing(t, 4); woman.setFace('happy');
      if (t >= S(19).t0 + 1.8) { woman.root.position.copy(tp); woman.root.rotation.y = 0.15; woman.setFace('happy'); talk(woman, t, 20, 1.0); talk(woman, t, 21, 1.0); talk(woman, t, 22, 1.0); if (t >= S(22).t0 && t < S(23).t0) woman.setFace('joy'); }
      if (t >= S(23).t0) { const hu2 = ease.out(seg(t, S(23).t0 + 0.2, S(23).t0 + 1.3)); const pocketP = V(hp.x, 0.78 * HS - 0.2, hp.z + 0.3 * HS); const from2 = V(woman.root.position.x - 1, th.y + 0.3 * (1 - hu2), woman.root.position.z); woman.root.position.copy(from2.lerp(V(th.x, th.y, th.z), 0.0)); }
      if (t >= S(23).t0) { const hu = ease.out(seg(t, S(23).t0 + 0.3, S(23).t0 + 1.3)); const pk = V(hp.x + 0.05, 0.62 * HS, hp.z + 0.32 * HS * Math.cos(hr.rotation.y)); const kk = th.clone(); kid.root.position.lerpVectors(kk, pk, hu); kid.root.position.y += 5 * Math.sin(hu * Math.PI); kid.root.rotation.y = lerp(0, 0, hu); kid.setFace(hu >= 1 ? 'happy' : 'terror'); kid.root.visible = true; if (hu >= 1) kid.applyIdleBreathing(t, 3); }
      else if (t >= S(19).t0) { kid.root.position.lerpVectors(deckPos(deckSlots.kid[0], deckSlots.kid[1], V()), V(th.x - 0.9, th.y + 0.0, th.z + 0.4), ease.inOut(cu)); kid.root.rotation.y = Math.PI * 0.0; kid.setFace('happy'); }
    }
    if (t >= S(23).t0) woman.root.visible = t < S(24).t0 || t >= S(25).t0;
    // bedroom finale placements
    if (t >= S(24).t0) {
      const bu = t >= S(25).t0;
      crowd.forEach((a, i) => { a.root.visible = bu; if (bu) { a.resetPose(); a.root.position.set(-13 + i * 3.4 + (i % 2) * 0.7, 0, 4 + (i % 3) * 2.2); a.root.rotation.y = Math.PI + (i % 3 - 1) * 0.15; a.applyIdleBreathing(t, i); a.joints.leftArm.rotation.x = -0.5; a.setFace('joy'); } });
      rolla.visible = false; hatMesh.visible = false;
      crumb.root.visible = bu; if (bu) { crumb.resetPose(); crumb.root.position.set(-17, 0, 9); crumb.root.rotation.y = Math.PI; crumb.joints.rightArm.rotation.x = -2.6; crumb.setFace('joy'); }
      woman.root.visible = bu; if (bu) { woman.resetPose(); woman.root.position.set(0.5, 0, 8.5); woman.root.rotation.y = Math.PI; woman.applyIdleBreathing(t, 3); woman.setFace('happy'); }
      kid.root.visible = bu; if (bu) { kid.resetPose(); kid.root.position.set(hp.x + 0.05, 0.62 * HS, hp.z + 0.32 * HS); kid.root.rotation.y = 0; kid.applyIdleBreathing(t, 3); kid.setFace('happy'); }
      gruff.root.visible = false;
    }
  }

  // ---------------- camera ----------------
  const cam = (pos, lk, fov, t, k = 1, aper = 0.002) => {
    const s = shake(t, shakes);
    camera.position.set(pos[0] + s.x * k, pos[1] + s.y * k, pos[2]);
    camera.up.set(Math.sin(s.r * k), 1, 0);
    camera.lookAt(lk[0] + s.x * 0.5 * k, lk[1] + s.y * 0.5 * k, lk[2]);
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    post.focus = Math.hypot(pos[0] - lk[0], pos[1] - lk[1], pos[2] - lk[2]); post.aperture = aper * 0.6; if (!isFinite(post.focus) || [...pos, ...lk].some((v) => !isFinite(v))) console.error('C6NAN', pos, lk);
  };

  function shoot(t) {
    post.impact = 0; post.flash = 0; post.ca = 0; post.blur = 0; post.center = [0.5, 0.45];
    scene.updateMatrixWorld(true);
    const L = (i) => t >= S(i).t0 && t < S(i).t1;
    const hh = headPos(hero, V()); const gh = headPos(gruff, V()); const wh = headPos(woman, V()); const ch = headPos(crumb, V()); const kh = headPos(kid, V());
    const rx = rp.x, rz = rp.z;
    if (L(0)) { const u = U(0, t); cam([lerp(33, 36, u), 23.6, -7.5], [43.6, 21.4, -13.4], lerp(36, 30, u), t, 0.25, 0.004); const turn = ease.inOut(seg(t, S(0).t0 + 1.6, S(0).t1 - 0.5)); key.rotation.x = turn * 1.57; post.blur = 0; if (t > S(0).t1 - 0.45) { post.flash = 0.25; } }
    else if (L(1)) { const u = U(1, t); cam([lerp(28, 33, u), lerp(7, 6, u), lerp(-9, -14, u)], [45, 6, -20], lerp(46, 38, u), t, 0.4, 0.003); post.ca = 0.25 * Math.max(0, 1 - (t - tClick) / 0.4) * (t > tClick ? 1 : 0); post.impact = t > tClick && t < tClick + 0.06 ? 1 : 0; }
    else if (L(2)) { const u = U(2, t); cam([rx - 30 + u * 6, 7, rz + 14], [rx, 3.5, rz - 3 - u * 5], 40, t, 0.4, 0.003); post.blur = 0.05; }
    else if (L(3)) { const u = U(3, t); cam([lerp(34, 12, u), lerp(34, 24, u), lerp(rz + 4, rz + 22, u)], [0, 2, lerp(-34, -60, u)], 44, t, 0.5, 0.0025); }
    else if (L(4)) { const u = U(4, t); cam([lerp(-75, -60, u), lerp(30, 50, u), -78], [0, 2, lerp(10, 0, u)], lerp(42, 50, u), t, 0.5, 0.0015); }
    else if (L(5)) { const u = U(5, t); cam([gp.x + 30 - u * 4, 11, gp.z - 34], [gp.x, 11, gp.z], 38, t, 0.4, 0.003); post.blur = 0.02; }
    else if (L(6)) { const u = U(6, t); cam([ch.x + 3.4 - u * 0.8, ch.y + 0.1, ch.z + 4.6 - u * 0.5], [ch.x, ch.y - 0.1, ch.z], 28, t, 0.2, 0.0035); }
    else if (L(7)) { const u = U(7, t); const cx = crumb.root.position.x, cz = crumb.root.position.z; cam([33, 6 - u * 2, lerp(-38, -22, u)], [cx - 1, 2.5, cz + 1], lerp(42, 34, u), t, 0.5, 0.003); post.blur = t < tHit ? 0.05 : 0; post.impact = t > tHit && t < tHit + 0.06 ? 1 : 0; post.ca = t > tHit ? 0.3 * Math.max(0, 1 - (t - tHit) / 0.4) : 0; }
    else if (L(8)) { const u = U(8, t); cam([lerp(-16, -10, u), 2.6, -52], [lerp(0, 2, u), 8, 14], 50, t, 0.4, 0.003); }
    else if (L(9)) { const u = U(9, t); cam([rx + 11 - u * 2, 3.4, rz + 1 - u * 0.5], [rx - 1, 2.9, rz + 0.5], lerp(36, 28, u), t, 0.3, 0.0035); post.center = [0.5, 0.45]; }
    else if (L(10)) { const u = U(10, t); cam([hp.x + 3.2 - u * 0.8, 1.7, hp.z + 4.6 - u * 0.6], [hp.x + 0.1, 1.35, hp.z], 28, t, 0.2, 0.004); }
    else if (L(11)) { const u = U(11, t); cam([kh.x - 2.4, kh.y + 0.1, kh.z + 4.4 - u * 0.5], [kh.x, kh.y - 0.1, kh.z], 28, t, 0.2, 0.0035); }
    else if (L(12)) { const u = U(12, t); const d = dialH.position; cam([d.x + 1.2, d.y + 0.3, d.z + 2.6 - u * 0.8], [d.x - 0.2, d.y, d.z], 30, t, 0.2, 0.004); post.ca = 0.1 * u; }
    else if (L(13)) { const u = U(13, t); const rr = ease.expo(clamp01((t - tGrow0) / 1.0)); cam([HERO_G[0] + lerp(30, 20, rr), lerp(2.5, 5, rr), HERO_G[1] + lerp(24, 22, rr)], [HERO_G[0], lerp(1.2, 14, rr), HERO_G[1]], lerp(44, 60, rr), t, 0.7, 0.002);
      post.flash = t > tGrow0 && t < tGrow0 + 0.14 ? 0.9 : (t >= tGrow0 + 0.14 && t < tGrow0 + 0.5 ? 0.3 * (1 - (t - tGrow0 - 0.14) / 0.36) : 0); post.impact = t > tGrow0 && t < tGrow0 + 0.1 ? 1 : (t > tGrow0 + 0.2 && t < tGrow0 + 0.28 ? 1 : 0); post.ca = 0.5 * Math.max(0, 1 - Math.max(0, t - tGrow0) / 1.0) * (t > tGrow0 ? 1 : 0); post.blur = 0.2 * Math.max(0, 1 - Math.max(0, t - tGrow0) / 0.6) * (t > tGrow0 ? 1 : 0); }
    else if (L(14)) { const u = U(14, t); cam([lerp(-34, -22, u), 5, lerp(-44, -24, u)], [hp.x, 16, hp.z], lerp(54, 46, u), t, 0.6, 0.002); }
    else if (L(15)) { const u = U(15, t); cam([gp.x + 34, 6, gp.z + 34], [-2, 14, -4], lerp(55, 48, u), t, 0.5, 0.002); post.ca = t > tDrop ? 0.25 * Math.max(0, 1 - (t - tDrop) / 0.4) : 0; post.impact = t > tDrop && t < tDrop + 0.06 ? 1 : 0; }
    else if (L(16)) { const u = U(16, t); cam([22, 11, 18], [lerp(-8, -45, ease.inOut(u)), 8, 10], 46, t, 0.4, 0.0025); post.blur = 0.04; }
    else if (L(17)) { const u = U(17, t); cam([lerp(34, 44, u), lerp(24, 34, u), 36], [lerp(-20, -10, u), lerp(30, 38, u), -6], 48, t, 0.3, 0.0015); }
    else if (L(18)) { const u = U(18, t); cam([rx + 14 - u * 3, 3.2, rz + 12 - u * 3], [rx - 1, 7, rz], 40, t, 0.4, 0.003); post.ca = 0.15 * (t > tCheer ? 1 : 0) * Math.max(0, 1 - (t - tCheer) / 0.5); }
    else if (L(19)) { const u = U(19, t); const th = hand(hero, 'rightArm', 0.74, V()); cam([th.x + 9 - u * 2, th.y + 1.0, th.z + 15 - u * 2], [th.x, th.y - 1.5 + u, th.z], 44, t, 0.3, 0.003); }
    else if (L(20)) { const u = U(20, t); cam([wh.x + 0.9 - u * 0.3, wh.y + 0.05, wh.z + 4.4 - u * 0.5], [wh.x, wh.y - 0.1, wh.z], 27, t, 0.15, 0.0035); post.blur = 0.0; }
    else if (L(21)) { const u = U(21, t); cam([hh.x + 18 - u * 3, hh.y - 2, hh.z + 8], [hh.x, hh.y - 1.5, hh.z], 34, t, 0.25, 0.004); }
    else if (L(22)) { const u = U(22, t); cam([wh.x - 0.6 + u * 0.4, wh.y + 0.0, wh.z + 3.6 - u * 0.6], [wh.x, wh.y - 0.1, wh.z], 26, t, 0.15, 0.0035); post.ca = 0.12 * seg(t, S(22).t0, S(22).t0 + 0.4) * (1 - seg(t, S(22).t0 + 0.4, S(22).t0 + 0.9)); }
    else if (L(23)) { const u = U(23, t); const k2 = hp.clone(); cam([hp.x + 2 + u * 3, 10.5 - u * 1, hp.z + 24 - u * 4], [hp.x, 14 + u * 3, hp.z], 38, t, 0.4, 0.002); post.blur = 0.03; }
    else if (L(24)) { const u = U(24, t); const d = dialB.position; const lit = t >= tEvery; cam([d.x - 3.6 + u * 3.2, d.y + 0.6, d.z + 10 - u * 5], [d.x, d.y, d.z], lerp(30, 24, u), t, 0.25, 0.004); post.flash = t > tEvery && t < tEvery + 0.1 ? 0.35 : 0; post.impact = t > S(24).t0 + 1.4 && t < S(24).t0 + 1.47 ? 1 : 0; }
    else { const u = U(25, t); const f = ease.expo(clamp01(u * 2)); cam([lerp(12, 8, u), lerp(2.2, 3.5, u), lerp(24, 20, u)], [0, lerp(8, 15, ease.inOut(u)), -6], lerp(64, 56, u), t, 0.35, 0.002); post.ca = 0.4 * seg(t, S(25).t1 - 0.5, S(25).t1); post.blur = 0.1 * seg(t, S(25).t1 - 0.5, S(25).t1); }
  }

  // ---------------- update ----------------
  function update(t) { try { update0(t); } catch (e) { console.error('C6ERR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')); throw e; } }
  function update0(t) {
    const where = t < S(2).t0 ? 'kitchen' : t < S(24).t0 ? 'garden' : 'bedroom';
    world.show(where);
    if (where === 'kitchen') { world.tune.night(); world.hemi.intensity = 0.95; world.hemi.color.set('#aebcf5'); world.fill.intensity = 330; world.fill.color.set('#ffd9a8'); world.sun.intensity = 0.8; scene.background.set('#2a2f66'); kit.clockHands.setTime(5, 59); }
    else if (where === 'garden') {
      if (t >= S(17).t0) { const dw = seg(t, S(17).t0, S(18).t0 + 1.5); world.tune.night(); world.hemi.intensity = lerp(0.9, 1.1, dw); world.hemi.color.set('#cfd7ff').lerp(new THREE.Color('#ffe2cf'), dw); world.sun.color.set('#9fb0ff').lerp(new THREE.Color('#ffb48a'), dw); world.sun.intensity = lerp(0.9, 1.9, dw); world.fill.intensity = 120; scene.background.copy(nightSky).lerp(dawnSky, dw); }
      else { world.tune.night(); world.hemi.intensity = 0.95; world.hemi.color.set('#a9b8ff'); world.sun.intensity = 0.95; world.fill.intensity = 140; scene.background.set('#141a44'); }
    } else { world.tune.night(); world.hemi.intensity = 0.8; world.hemi.color.set('#9fb0f5'); world.fill.intensity = 420; world.fill.color.set('#ffd9a8'); world.sun.intensity = 0.7; scene.background.set('#1a2050'); }
    // key / lock / flap / spill
    key.visible = where === 'kitchen' && t < S(1).t0 + 0.6; if (t >= S(1).t0) key.visible = false;
    flapK.rotation.x = t > tClick ? -1.2 * ease.back(clamp01((t - tClick) / 0.35)) + 0.05 * Math.sin(t * 5) * Math.exp(-(t - tClick) * 1.0) : 0;
    spill.intensity = t > tClick ? 70 * clamp01((t - tClick) / 0.3) : 0; lockK.rotation.x = key.rotation.x * 0.5;
    follow.position.set(hp.x + 4, Math.max(8, hero.root.scale.x * 1.6), hp.z + 10); follow.intensity = hero.root.scale.x > 3 ? 4200 : 160; if (where !== 'garden') follow.intensity = 0;
    // bedroom dial
    const lit = t >= tEvery; if (dialB.userData.lastLit !== lit) { dialB.userData.lastLit = lit; dialB.userData.draw(lit ? 'everyone' : 'house', lit); } dialLight.intensity = where === 'bedroom' ? (lit ? 160 : 40) + (Math.floor(t * 2) % 2) * 20 : 0; dialB.visible = where === 'bedroom'; dialB.userData.needle.visible = false;
    pose(t);
    shoot(t);
  }
  update(0);
  return { scene, camera, update, post, dof: true };
}
