// lx20261220 chapter 3 "Three Parts": Biscuit the cat wakes, the chase (sofa trampoline, tail climb, golden key, sneeze),
// cereal bowl + junk drawer (rubber band climb, lens), the three parts by sunset, Grandma Thimble asks for them, the Grow Dial in the pocket.
// segs: 0 stretch | 1 kid "Don't run" | 2 run | 3 pounce | 4 flying cushion | 5 paw slam | 6 kid "tail" | 7 tail climb | 8 collar key | 9 unhook+ding
// 10 turns head | 11 PAUSE nose | 12 sneeze -> flight | 13 cereal bowl | 14 kid lens | 15 rubber band | 16 drawer | 17 roll lens | 18 three parts
// 19 grandma | 20 kid | 21 pocket ticks | 22 Grow Dial | 23 grow back any time
import { createHusslyGLB } from '../../story/hero.js';
import { ease, seg, lerp, clamp01, spring, shake, rush } from '../../story/fx.js';
import { makeWorld, CAST, PALETTE } from './world.js';

const DBG = '';
export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration, timings }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.05, 700);
  const N = 24;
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
  const brassM = mat(PALETTE.brass, 0.3, { metalness: 0.8 });

  // ---------------- world ----------------
  const world = makeWorld(THREE, RoundedBoxGeometry, { seed: 33 });
  scene.add(world.root);
  scene.background = new THREE.Color('#d9c6f2');
  const sofaWorld = world.living.userData.sofa;
  const kit = world.kitchen.userData;
  world.kitchen.traverse((o) => { if (o.isMesh && o.geometry?.type === 'CircleGeometry' && Math.abs(o.geometry.parameters.radius - 5.6) < 0.01) o.material = mat('#cbbf9c', 0.6); });
  kit.lens.forEach((o) => (o.visible = false)); // the lens is rebuilt below (it travels)
  // seat cushions: find the right one (x=18) and detach it so it can fly
  let cush = null; sofaWorld.children.forEach((c) => { if (Math.abs(c.position.x - 18) < 0.1 && Math.abs(c.position.y - 16.5) < 0.2) cush = c; });
  const cushC = new THREE.Vector3(18, 16.5, -21);
  if (cush) scene.attach(cush);
  const kitchenExtras = new THREE.Group(); scene.add(kitchenExtras);
  const livingExtras = new THREE.Group(); scene.add(livingExtras);

  // ---------------- cast ----------------
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const mk = (spec, name) => { const a = avatarKit.createAvatar({ shoe: '#111', ...spec }, { name }); scene.add(a.root); return a; };
  const kid = mk(CAST.pocket, 'kid');
  const woman = mk({ ...CAST.grandmaThimble, hat: 'beanie', hatColor: '#cbd5e1', hair: 'bob' }, 'woman');
  const CS = 0.5;
  const cat = world.makeCat(); cat.scale.setScalar(CS); scene.add(cat);
  const cu = cat.userData;
  // collar items moved to the top of the neck so the hero can reach them (cat-local coords)
  cu.bell.position.set(13.2, 19.0, -4.2); cu.key.visible = false;
  for (const a of [hero, kid, woman]) a.root.traverse((o) => { const pa = o.isMesh && o.geometry?.attributes?.position; if (!pa) return; let bad = false; for (let i = 0; i < pa.count; i++) { if (!isFinite(pa.getX(i) + pa.getY(i) + pa.getZ(i))) { bad = true; pa.setXYZ(i, isFinite(pa.getX(i)) ? pa.getX(i) : 0, isFinite(pa.getY(i)) ? pa.getY(i) : 0.13, isFinite(pa.getZ(i)) ? pa.getZ(i) : 0); } } if (bad) { pa.needsUpdate = true; o.geometry.computeVertexNormals(); o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere(); } });

  // limb helper (cylinder between two points)
  const limb = (m, a, b) => { const d = b.clone().sub(a), L = Math.max(0.001, d.length()); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  // giant paw
  const fur = mat('#f59e0b', 0.95), furL = mat('#fde7c3', 0.95), pad = mat('#f472b6', 0.6);
  const paw = new THREE.Group(); scene.add(paw);
  { const palm = sph(1, fur, 20); palm.scale.set(2.8, 1.6, 3.1); paw.add(palm);
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 1.35, z = 2.9 - Math.abs(i - 1.5) * 0.35; const toe = sph(1, furL, 12); toe.scale.set(0.8, 0.8, 1.1); toe.position.set(x, 0, z); paw.add(toe);
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.5, 6), mat('#f8fafc', 0.3)); claw.rotation.x = Math.PI / 2 + 0.5; claw.position.set(x, -0.35, z + 1.3); claw.castShadow = true; paw.add(claw); }
    const bp = sph(1, pad, 10); bp.scale.set(1.4, 0.3, 1.2); bp.position.set(0, -1.4, 0.2); paw.add(bp); }
  const arm = cyl(1.15, 1.35, 1, fur, 12); scene.add(arm);

  // lens (travels), key, battery, dial
  const lensG = new THREE.Group(); scene.add(lensG);
  { const ring = new THREE.Mesh(new THREE.TorusGeometry(2, 0.35, 10, 28), brassM); lensG.add(ring);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(1.9, 24), new THREE.MeshPhysicalMaterial({ color: '#bfe3ff', emissive: '#7cc4ff', emissiveIntensity: 0.35, transparent: true, opacity: 0.55, roughness: 0.05, side: THREE.DoubleSide })); lensG.add(gl);
    const gl2 = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.07, 8, 24), glow('#ffffff', 1.2)); lensG.add(gl2); lensG.userData = { ring, gl }; }
  const keyG = new THREE.Group(); scene.add(keyG);
  { const kb = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.14, 8, 16), brassM); kb.position.y = 0.95; keyG.add(kb); const ks = cyl(0.1, 0.1, 1.8, brassM, 8); keyG.add(ks);
    const t1 = box(0.4, 0.2, 0.12, brassM, 0.03); t1.position.set(0.22, -0.7, 0); const t2 = box(0.3, 0.2, 0.12, brassM, 0.03); t2.position.set(0.18, -0.4, 0); keyG.add(t1, t2); }
  const bat = new THREE.Group(); scene.add(bat);
  { const inner = new THREE.Group(); inner.rotation.z = Math.PI / 2; bat.add(inner); const b1 = cyl(0.9, 0.9, 4.2, mat('#d97706', 0.35, { metalness: 0.4 }), 18); const b2 = cyl(0.55, 0.55, 0.7, mat('#e5e7eb', 0.25, { metalness: 0.9 }), 12); b2.position.y = 2.4; const b3 = cyl(0.9, 0.9, 0.5, mat('#111827', 0.5), 18); b3.position.y = -2.3; inner.add(b1, b2, b3); }
  const dial = new THREE.Group(); scene.add(dial);
  { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.07, 10, 30), brassM); dial.add(ring);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.44, 30), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w) => { g.fillStyle = '#fff3d6'; g.fillRect(0, 0, w, w); g.strokeStyle = '#7c4a21'; g.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * 88, w / 2 + Math.sin(a) * 88); g.lineTo(w / 2 + Math.cos(a) * 112, w / 2 + Math.sin(a) * 112); g.stroke(); } g.fillStyle = '#7c4a21'; g.beginPath(); g.moveTo(w / 2, 40); g.lineTo(w / 2 + 14, 90); g.lineTo(w / 2 - 14, 90); g.fill(); g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.fillText('GROW', w / 2, 170); }), emissive: '#ffc873', emissiveIntensity: 0.25 })); face.position.z = 0.02; dial.add(face);
    const hand = box(0.05, 0.34, 0.03, mat('#b91c1c', 0.4), 0.01); hand.geometry.translate(0, 0.17, 0); hand.position.z = 0.05; dial.add(hand); const knob = cyl(0.1, 0.1, 0.2, brassM, 10); knob.rotation.x = Math.PI / 2; knob.position.set(0, 0.52, 0); dial.add(knob);
    dial.userData = { hand }; }
  const dialLight = new THREE.PointLight('#ffc060', 0, 14, 1.6); scene.add(dialLight);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(1.2, 28), new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(halo);

  // labels
  const label = (txt, color = '#bbf7d0') => {
    const tex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = 'rgba(20,12,30,.8)'; g.beginPath(); g.roundRect ? g.roundRect(6, 14, w - 12, h - 28, 26) : g.rect(6, 14, w - 12, h - 28); g.fill(); g.fillStyle = color; g.font = 'bold 56px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 2); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })); s.scale.set(3.4, 0.85, 1); s.renderOrder = 10; s.visible = false; scene.add(s); return s;
  };
  const lbBat = label('BATTERY \u2713'), lbKey = label('KEY \u2713'), lbLens = label('LENS \u2713');
  const partGlows = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(2.1, 28), new THREE.MeshBasicMaterial({ color: '#fde68a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.rotation.x = -Math.PI / 2; m.position.y = 0.06; scene.add(m); return m; });

  // puffs (sneeze spray, splash)
  const puffs = []; for (let i = 0; i < 16; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), new THREE.MeshBasicMaterial({ color: '#f8fafc', transparent: true, opacity: 0, depthWrite: false })); p.visible = false; scene.add(p); puffs.push(p); }
  const drops = []; for (let i = 0; i < 14; i++) { const p = sph(0.35, mat('#fffbeb', 0.2), 8); p.visible = false; scene.add(p); drops.push(p); }
  const ripple = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 32), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); ripple.rotation.x = -Math.PI / 2; scene.add(ripple);

  // kitchen extras: rubber band, drawer clutter
  { const band = box(1.5, 18.3, 0.35, mat('#f97316', 0.5), 0.1); band.position.set(10, 9.15, -24.2); kitchenExtras.add(band);
    const loop = box(1.5, 0.35, 1.9, mat('#f97316', 0.5), 0.1); loop.position.set(10, 18.2, -25.2); kitchenExtras.add(loop);
    const tape = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.8, 12, 24), mat('#fde047', 0.5)); tape.rotation.x = Math.PI / 2; tape.position.set(15, 18.95, -30); kitchenExtras.add(tape);
    const glue = cyl(0.9, 0.9, 4.2, mat('#f8fafc', 0.5), 14); glue.rotation.z = Math.PI / 2; glue.position.set(4.6, 19.1, -31); glue.rotation.y = 0.5; kitchenExtras.add(glue); const cap = cyl(0.45, 0.6, 1, mat('#ef4444', 0.5), 10); cap.rotation.z = Math.PI / 2; cap.position.set(2.1, 19.1, -31.9); kitchenExtras.add(cap);
    const sock = box(5.2, 1.4, 2.2, mat('#d1d5db', 0.95), 0.6); sock.position.set(14.8, 18.9, -26.4); sock.rotation.y = 0.35; kitchenExtras.add(sock); for (let i = 0; i < 3; i++) { const st = box(0.5, 1.45, 2.25, mat('#ef4444', 0.9), 0.05); st.position.set(13 + i * 1.2, 18.9, -26.1); st.rotation.y = 0.35; kitchenExtras.add(st); }
    const spot = new THREE.PointLight('#fff1d0', 120, 30, 1.6); spot.position.set(10, 28, -20); kitchenExtras.add(spot); }
  const mid = new THREE.Vector3(); const hv = new THREE.Vector3(), ev = new THREE.Vector3();

  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.5, focus: 6, aperture: 0.0025 };

  // ---------------- timing ----------------
  const tLand = wordT(/bounces/i, 3, S(3).t0 + 2.0), tSlam = wordT(/slams/i, 5, S(5).t0 + 0.9);
  const tUnhook = wordT(/unhook/i, 9, S(9).t0 + 0.2), tDing = wordT(/ding/i, 9, S(9).t0 + 1.0), tFreeze = wordT(/freezes/i, 9, S(9).t1 - 0.6);
  const tSneeze = wordT(/sneezes/i, 12, S(12).t0 + 0.7), tCut = tSneeze + 0.5;
  const tPlop = S(12).t1 - 0.05;
  const tFloor = S(4).t1 - 0.5;
  const shakes = [[tLand, 0.15, 0.6], [tFloor, 0.1, 0.5], [tSlam, 0.2, 0.6], [tDing, 0.06, 0.4], [tSneeze, 0.3, 0.7], [tPlop, 0.15, 0.5], [S(22).t0 + 0.1, 0.3, 1.0]];
  const faceYaw = (x0, z0, x, z) => Math.atan2(x - x0, z - z0);
  const talk = (a, t, i, k = 1) => { if (speakingIn(t, i)) { a.joints.rightArm.rotation.x += -0.8 * k * (0.5 + 0.5 * Math.sin(t * 9)); a.joints.leftArm.rotation.z += 0.15 * k * Math.sin(t * 7); a.joints.head.rotation.x += 0.05 * Math.sin(t * 11); } };
  const hp = hero.root.position;
  const U = (i, t) => seg(t, S(i).t0, S(i).t1);
  const inout = (u) => (ease.inOut ? ease.inOut(u) : u);
  function heroStand(t, i = 1) { hero.resetPose(); hero.applyIdleBreathing(t, i); hero.joints.leftArm.rotation.z *= 0.4; hero.joints.rightArm.rotation.z *= 0.4; }
  function runTo(t, t0, t1, a, b, amp = 0.8, lean = 0.12) { const u = seg(t, t0, t1); hero.resetPose(); hp.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)); hero.root.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2]); hero.applyWalkCycle(0, { distanceMeters: u * Math.hypot(b[0] - a[0], b[2] - a[2]) * 0.8, amplitude: amp, lean }); return u; }
  function climbPose(t, rate, flail) {
    const ph = t * rate;
    hero.joints.leftArm.rotation.x = -2.55 + 0.5 * Math.sin(ph); hero.joints.rightArm.rotation.x = -2.55 - 0.5 * Math.sin(ph);
    hero.joints.leftArm.rotation.z = 0.15; hero.joints.rightArm.rotation.z = -0.15;
    hero.joints.leftLeg.rotation.x = -0.5 + 0.7 * Math.max(0, Math.sin(ph + 3.14)); hero.joints.rightLeg.rotation.x = -0.5 + 0.7 * Math.max(0, Math.sin(ph));
  }
  const curl = () => { hero.resetPose(); hero.joints.torso.rotation.x = 0.9; hero.joints.leftArm.rotation.x = -1.2; hero.joints.rightArm.rotation.x = -1.2; hero.joints.leftLeg.rotation.x = -1.5; hero.joints.rightLeg.rotation.x = -1.5; hero.joints.head.rotation.x = 0.4; };

  // --- cat pose helpers
  const catLocal = (x, y, z, out = new THREE.Vector3()) => { cat.updateMatrixWorld(true); return cat.localToWorld(out.set(x, y, z)); };
  const tailPt = (i) => [-19 - 3.2 * i, 11 + Math.sin(i * 0.5) * 2 + i * 0.4 + (2.5 - i * 0.12) + 0.2, 0];
  const catPath = [tailPt(6), tailPt(4), tailPt(2), tailPt(0), [-12, 20.0, 0], [-4, 22.4, 0], [5, 22.2, 0], [6, 21.4, -1], [10.5, 20.4, -2.0]];
  function catPathPos(u, out) { const n = catPath.length - 1, f = u * n, k = Math.min(n - 1, Math.floor(f)), r = f - k; const a = catPath[k], b = catPath[k + 1]; return catLocal(lerp(a[0], b[0], r), lerp(a[1], b[1], r), lerp(a[2], b[2], r), out); }

  const CAT_FLOOR = [46, 0, 10], CUSH_FLOOR = [20, 2.5, 10];
  let frozen = false, sofaBounce = 0, ballVisible = false;

  // ======================= living room part 1 (0 .. tCut) =======================
  function poseLiving1(t) {
    // sofa trampoline
    sofaBounce = t > tLand ? 2.4 * spring(t, tLand, 3.2, 2.6) : 0; sofaWorld.position.y = sofaBounce;
    // cushion (flies with the hero)
    let rideCush = false;
    const tLaunch = tLand + 0.06;
    if (cush) {
      cush.visible = true; cush.rotation.set(0, 0, 0);
      if (t < tLaunch) cush.position.set(cushC.x, cushC.y + sofaBounce, cushC.z);
      else { const u = seg(t, tLaunch, tFloor); const e = u; cush.position.set(lerp(cushC.x, CUSH_FLOOR[0], u), lerp(cushC.y, CUSH_FLOOR[1], ease.in ? ease.in(u) : u * u) + 26 * Math.sin(Math.min(1, u * 1.0) * Math.PI) * (1 - 0.0), lerp(cushC.z, CUSH_FLOOR[2], inout(u)));
        cush.rotation.set(0.35 * Math.sin(u * 6.283 * 1.5), 0.6 * u, 0.4 * Math.sin(u * 6.283)); if (t >= tFloor) { cush.rotation.set(0, 0.4, 0); cush.position.set(CUSH_FLOOR[0], CUSH_FLOOR[1], CUSH_FLOOR[2]); } rideCush = t < tFloor + 2; }
    }
    // Biscuit
    cat.visible = true; cat.scale.setScalar(CS);
    cu.head.rotation.set(0, 0, 0); cu.tail.rotation.set(0, 0, 0); cu.body.scale.set(20, 11, 12); paw.visible = false; arm.visible = false; cat.rotation.set(0, Math.PI, 0);
    cat.updateMatrixWorld(true);
    const breath = Math.sin(t * 2.4);
    if (t < S(2).t0 + 0.2) {
      // seg 0: stretch on the middle cushion (head toward -x), paw reaches out over the cushion
      cat.position.set(3, 19.1, -21); const s0 = seg(t, S(0).t0 + 0.2, S(0).t1 - 0.3);
      const st = Math.sin(s0 * Math.PI); cu.body.scale.set(20 + 5 * st, 11 - 1.5 * st, 12); cu.head.position.set(22 + 3 * st, 14 - 4 * st, 0); cu.head.rotation.z = -0.35 * st; cu.body.position.y = 11 + breath * 0.2;
      cu.sleep && cu.sleep(t < S(0).t0 + 0.4 ? 0.2 : Math.min(1, 0.2 + s0 * 1.2)); cu.tail.rotation.y = 0.4 * Math.sin(t * 2);
      paw.visible = arm.visible = true; const pu = ease.out(seg(t, S(0).t0 + 0.3, S(0).t0 + 2.2)); const sh = catLocal(12, 9, -6);
      const pawP = new THREE.Vector3(lerp(sh.x - 1, -6.5, pu), lerp(sh.y, 24.2, pu), lerp(sh.z, -15.5, pu)); paw.position.copy(pawP); paw.rotation.set(0, -0.6, 0); paw.scale.setScalar(lerp(0.9, 1.9, pu)); limb(arm, sh, pawP);
      if (t > S(1).t0) { paw.position.y = 24.2 + 0.5 * (1 - seg(t, S(1).t0, S(1).t0 + 0.5)); }
      if (t > S(1).t0) { const pu2 = seg(t, S(1).t0, S(1).t0 + 0.8); paw.position.set(lerp(-6.5, sh.x - 2, pu2), lerp(24.2, sh.y + 1, pu2), lerp(-15.5, sh.z, pu2)); paw.scale.setScalar(lerp(1.9, 0.9, pu2)); limb(arm, sh, paw.position); }
    } else if (t < tLand) { // chase on the seat: turn toward +x then pounce
      const rot = Math.PI * (1 - ease.out(seg(t, S(2).t0 + 0.1, S(2).t0 + 0.6))); cat.rotation.y = rot;
      const run = seg(t, S(2).t0 + 0.3, S(3).t0 + 0.25); const hop = Math.abs(Math.sin(t * 11)) * 1.0 * (t < S(3).t0 + 0.2 ? 1 : 0);
      const jump = seg(t, S(3).t0 + 0.25, tLand);
      cat.position.set(lerp(3, 4.5 + 9, run * (1 - jump) + jump * 1.0) * 1.0, 19.1 + hop + 6 * Math.sin(jump * Math.PI), -21 + (run > 0 ? 2.2 * run : 0));
      if (jump > 0) { cat.position.x = lerp(7, 15, ease.in ? ease.in(jump) : jump); cat.rotation.z = -0.4 * Math.sin(jump * Math.PI); }
      else cat.position.x = lerp(3, 7, run);
      cu.tail.rotation.y = 0.6 * Math.sin(t * 9);
    } else if (t < S(4).t0 + 0.55) { cat.rotation.y = 0; cat.position.set(15, 19.1 + sofaBounce, -19.2); const sq = spring(t, tLand, 5, 7); cat.scale.set(CS * (1 + 0.1 * sq), CS * (1 - 0.1 * sq), CS); cu.tail.rotation.y = 0.5 * Math.sin(t * 8); }
    else if (t < tFloor + 0.05) { // leap to the floor, spin to face the hero
      const u = seg(t, S(4).t0 + 0.55, tFloor + 0.05); cat.rotation.y = Math.PI * ease.out(u); cat.position.set(lerp(15, CAT_FLOOR[0], u), lerp(19.1, 0, ease.in ? ease.in(u) : u * u) + 14 * Math.sin(u * Math.PI), lerp(-19.2, CAT_FLOOR[2], inout(u))); cat.rotation.z = 0.3 * Math.sin(u * Math.PI); }
    else {
      cat.position.set(CAT_FLOOR[0], 0, CAT_FLOOR[2]); cat.rotation.y = Math.PI; const land = spring(t, tFloor + 0.05, 5, 6); cat.scale.set(CS * (1 + 0.1 * land), CS * (1 - 0.1 * land), CS);
      cu.body.position.y = 11 + breath * 0.25; if (t < S(6).t0) cu.tail.rotation.y = 0.5 * Math.sin(t * 5); else cu.tail.rotation.y = 0;
      cu.sleep && cu.sleep(1);
      if (t >= S(5).t0 && t < S(7).t0 + 0.2) { // paw slam
        paw.visible = arm.visible = true; const up = seg(t, tFloor + 0.1, tSlam - 0.12), dn = seg(t, tSlam - 0.12, tSlam), lift = seg(t, S(5).t1 + 0.1, S(6).t0 + 0.8);
        const sh = catLocal(12, 8, -6); const hi = new THREE.Vector3(26, 11, CUSH_FLOOR[2] + 3.6), lo = new THREE.Vector3(25.5, 1.7, CUSH_FLOOR[2] + 3.4);
        const pp = t < tSlam - 0.12 ? sh.clone().lerp(hi, ease.out(up)) : t < tSlam ? hi.clone().lerp(lo, dn * dn) : lo.clone().lerp(hi, ease.out(lift));
        paw.position.copy(pp); paw.rotation.set(0, -Math.PI / 2 + 0.2, 0); paw.scale.setScalar(1.0); limb(arm, sh, pp); }
      if (t >= S(7).t0 + 0.2) cu.tail.rotation.y = 0;
      // head
      cu.head.rotation.y = 0; cu.head.rotation.z = 0;
      frozen = t > tFreeze; const turn = seg(t, S(10).t0 + 0.15, S(10).t0 + 1.3);
      if (t >= S(8).t0) { cu.head.rotation.y = Math.PI / 2 * ease.out(turn); if (frozen) { cu.body.position.y = 11; } }
      // key & bell
      cu.bell.rotation.set(0, 0, t > tDing ? 0.6 * spring(t, tDing, 9, 3) : 0.12 * Math.sin(t * 5));
      // sneeze build + release
      if (t > S(11).t0) { const b = seg(t, S(11).t0, S(11).t1), ss = t >= tSneeze; const sw = ss ? 1 - ease.out(seg(t, tSneeze, tSneeze + 0.3)) : b; cu.head.scale.setScalar(1 + 0.12 * sw); cu.head.rotation.z = ss ? 0.35 * (1 - seg(t, tSneeze, tSneeze + 0.12)) + 0.1 : -0.3 * b; if (!ss) cu.head.position.x = 22 - 1.5 * b; else cu.head.position.x = 22 + 4 * spring(t, tSneeze, 4, 7); }
    }
    // hero
    hero.root.rotation.set(0, 0, 0); hero.root.scale.setScalar(1);
    const sy = sofaBounce;
    if (t < S(2).t0) { heroStand(t, 1); hp.set(-6, 19.3, -13.2); hero.root.rotation.y = -Math.PI / 2 + 0.7; hero.setFace(t > S(0).t0 + 1.2 ? 'worried' : 'sus'); }
    else if (t < S(3).t0 + 0.0) { const u = runTo(t, S(2).t0 + 0.2, S(2).t1 - 0.15, [-6, 19.3, -13.8], [18, 19.3, -14.6], 0.85, 0.14); hero.setFace('terror'); }
    else if (t < tLaunch) { heroStand(t, 2); hp.set(18, 19.3 + sy, -14.6); hero.root.rotation.y = faceYaw(18, -14.6, -2, -21) + 0.0; hero.setFace('terror'); hero.joints.leftArm.rotation.x = -0.6; hero.joints.rightArm.rotation.x = -0.6; }
    else if (t < tFloor + 0.01 || (rideCush && t < S(6).t0)) {
      if (t < tFloor) { cush.updateMatrixWorld(true); const p = cush.localToWorld(new THREE.Vector3(0, 2.5, 0)); hp.copy(p); hero.resetPose(); hero.root.rotation.set(cush.rotation.x * 0.6, 1.0, cush.rotation.z * 0.6); hero.joints.leftArm.rotation.x = -2.6 + 0.4 * Math.sin(t * 14); hero.joints.rightArm.rotation.x = -2.6 - 0.4 * Math.sin(t * 14); hero.joints.leftLeg.rotation.x = 0.3; hero.joints.rightLeg.rotation.x = -0.3; hero.setFace(t < tFloor - 1.2 ? 'terror' : 'joy'); }
      else { const k = spring(t, tFloor, 6, 7); hero.resetPose(); hp.set(CUSH_FLOOR[0], 5.0, CUSH_FLOOR[2]); hero.root.rotation.y = 1.0; hero.joints.torso.rotation.x = -0.3 * Math.abs(k); hero.joints.leftArm.rotation.x = -0.9; hero.joints.rightArm.rotation.x = -0.9; hero.setFace('worried'); hero.root.scale.set(1 + 0.2 * k, 1 - 0.2 * k, 1 + 0.2 * k); }
    }
    else if (t < S(6).t0 + 0.15) { hero.resetPose(); hp.set(CUSH_FLOOR[0], 5.0, CUSH_FLOOR[2]); hero.root.rotation.y = 1.0; hero.applyIdleBreathing(t, 3); hero.setFace('worried'); hero.joints.leftArm.rotation.x = -0.9; hero.joints.rightArm.rotation.x = -0.9; }
    else if (t < S(7).t0 + 0.2) { // dash around the cat to the tail tip
      const tip = catLocal(-40.5, 0, 0); const pts = [[CUSH_FLOOR[0], 0, CUSH_FLOOR[2]], [26, 0, 19.5], [58, 0, 19.5], [tip.x, 0, tip.z]];
      const u = seg(t, S(6).t0 + 0.2, S(7).t0 + 0.2); const f = u * 3, k = Math.min(2, Math.floor(f)), r = f - k; const a = pts[k], b = pts[k + 1];
      hero.resetPose(); hp.set(lerp(a[0], b[0], r), 0, lerp(a[2], b[2], r)); hero.root.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2]); hero.applyWalkCycle(0, { distanceMeters: u * 55, amplitude: 0.85, lean: 0.14 }); hero.setFace('smug'); if (t < S(6).t0 + 0.7) hp.y = lerp(5, 0, seg(t, S(6).t0 + 0.15, S(6).t0 + 0.7));
    }
    else if (t < S(8).t0) { // climb the tail up to the shoulder
      const u = seg(t, S(7).t0 + 0.2, S(7).t1 - 0.1); const e = inout(u); catPathPos(e, mid); hp.copy(mid);
      hero.resetPose(); hero.root.rotation.y = -Math.PI / 2; hero.applyWalkCycle(0, { distanceMeters: u * 20, amplitude: 0.5, lean: -0.1 });
      if (u < 0.12) { hp.y += Math.sin(u / 0.12 * Math.PI) * 1.2; } hero.setFace(u > 0.5 ? 'deadpan' : 'joy');
      hero.joints.leftArm.rotation.x = -0.9 + 0.6 * Math.sin(t * 8); hero.joints.rightArm.rotation.x = -0.9 - 0.6 * Math.sin(t * 8);
      hero.root.rotation.z = 0; // hero upright on a horizontal cat
    }
    else { // on the collar
      const p = catLocal(10.5, 20.4, -2.0); hp.copy(p); heroStand(t, 4); hero.root.rotation.y = -Math.PI / 2 + 0.55; hero.setFace(t > tDing ? 'worried' : 'smug');
      const reach = seg(t, S(8).t0 + 0.6, S(8).t0 + 1.4) * (t < tDing ? 1 : 0);
      hero.joints.torso.rotation.x = 0.25 * reach; hero.joints.rightArm.rotation.x = -0.8 - 1.0 * reach; if (t >= tDing) { hero.joints.rightArm.rotation.x = -1.2; hero.joints.torso.rotation.x = -0.1; }
      if (t > S(10).t0) hero.setFace('terror');
      if (t >= tSneeze - 0.05) { // launched
        const u = seg(t, tSneeze, tCut + 0.2); hero.resetPose(); curl(); const p0 = catLocal(10.5, 20.4, -2.0); hp.set(p0.x + (-12) * u, p0.y + 14 * Math.sin(u * 2.4) , p0.z + 30 * u); hero.root.rotation.set(u * 12, 0, u * 6); hero.root.scale.setScalar(1 - 0.35 * Math.min(1, u * 3)); }
    }
    // key position
    keyG.visible = t >= S(8).t0 && t < S(12).t0; keyG.scale.setScalar(1.0);
    if (keyG.visible) { catLocal(12.0, 19.0, -4.6, mid); const hand = new THREE.Vector3(hp.x, hp.y + 1.2, hp.z + 0.5);
      hero.root.updateMatrixWorld(true); hero.joints.rightArm.getWorldPosition(hand); hand.y -= 0.55; const fu = ease.out(seg(t, tUnhook, tUnhook + 0.7)); keyG.position.lerpVectors(mid, hand, fu); keyG.rotation.set(0, 0, 0.3 + 0.2 * Math.sin(t * 6) * (1 - fu * 0.5)); }
    // sneeze spray
    puffs.forEach((p, i) => { const u = (t - tSneeze - i * 0.015) / 0.5; const on = u > 0 && u < 1 && t < tCut + 0.2; p.visible = on; if (on) { const nose = catLocal(35, 14, 0); cu.head.updateMatrixWorld(true); cu.head.localToWorld(ev.set(11, -0.4, 0)); p.position.set(ev.x + (i % 4 - 1.5) * 1.1 * u + 1.2, ev.y + (i % 3 - 1) * 0.9 * u, ev.z + u * 7 + 0.2 * i); p.scale.setScalar(0.4 + u * 2.2); p.material.opacity = 0.5 * (1 - u); } });
    if (cush) cush.visible = true;
    lensG.visible = false; bat.visible = false; dial.visible = false; kitchenExtras.visible = false; ball();
    // kid
    kid.resetPose(); kid.root.visible = true;
    if (t < S(6).t0 - 0.3) { kid.root.position.set(-4.6, 0, -6.4); kid.root.rotation.y = faceYaw(-4.6, -6.4, -2, -11.5); kid.setFace(speakingIn(t, 1) ? 'worried' : 'worried'); if (t >= S(4).t0) { kid.root.position.set(8, 0, 2); kid.root.rotation.y = faceYaw(8, 2, 20, 8); kid.setFace('shock'); } }
    else { kid.root.position.set(8, 0, 2); kid.root.rotation.y = faceYaw(8, 2, 24, 14); kid.setFace(speakingIn(t, 6) ? 'grin' : 'worried'); if (t > tSneeze) kid.setFace('shock'); }
    kid.applyIdleBreathing(t, 7); talk(kid, t, 1, 1.4); talk(kid, t, 6, 1.4); if (t >= S(6).t0 && t < S(7).t0) { kid.joints.leftArm.rotation.x = -2.5 + 0.3 * Math.sin(t * 9); }
    woman.root.visible = false;
  }
  function ball() { }

  // ======================= kitchen (tCut .. S(17)) =======================
  const BOWL = [-6, 26.6, 10];
  function poseKitchen(t) {
    cat.visible = false; paw.visible = arm.visible = false; keyG.visible = false; bat.visible = false; dial.visible = false; woman.root.visible = false;
    kitchenExtras.visible = true; hero.root.rotation.set(0, 0, 0); hero.root.scale.setScalar(1);
    kid.resetPose(); kid.root.visible = t >= S(14).t0 && t < S(15).t0; kid.root.position.set(8, 24, 13); kid.root.rotation.y = faceYaw(8, 13, -6, 10); kid.applyIdleBreathing(t, 3); kid.setFace(speakingIn(t, 14) ? 'grin' : 'joy'); talk(kid, t, 14, 1.2);
    const lens = lensG; lens.visible = true; lens.scale.setScalar(1); lens.rotation.set(0, 0, 0); lens.position.set(10, 20.6, -28);
    let splash = t - tPlop;
    if (t < tPlop) { const u = seg(t, tCut, tPlop); const x = lerp(-54, BOWL[0], u), z = lerp(40, BOWL[2], u), y = lerp(34, BOWL[1], u * u) + 14 * Math.sin(u * Math.PI);
      hero.resetPose(); curl(); hp.set(x, y, z); hero.root.rotation.set(u * 16, 0.5, u * 5); hero.root.scale.setScalar(0.8); hero.setFace('terror'); }
    else if (t < S(14).t0) { // standing soggy in the milk
      hero.resetPose(); hp.set(BOWL[0], BOWL[1] - 0.3 * Math.min(1, spring(t, tPlop, 5, 5) * -1 + 0.0) - (t < tPlop + 0.5 ? 0.3 * (1 - seg(t, tPlop, tPlop + 0.5)) : 0), BOWL[2]); hero.applyIdleBreathing(t, 5);
      hero.root.rotation.y = 0.25; hero.joints.torso.rotation.x = 0.15; hero.joints.leftArm.rotation.x = -0.3; hero.joints.rightArm.rotation.x = -0.3; hero.joints.leftArm.rotation.z = 0.5; hero.joints.rightArm.rotation.z = -0.5;
      hero.setFace(t < S(13).t0 + 1.4 ? 'worried' : t < S(13).t0 + 2.4 ? 'sus' : 'deadpan'); const sh = t > S(13).t0 + 0.8 && t < S(13).t0 + 1.5 ? Math.sin(t * 40) * 0.12 : 0; hero.root.rotation.y += sh; }
    else if (t < S(15).t0) { hero.resetPose(); hp.set(BOWL[0], BOWL[1], BOWL[2]); hero.root.rotation.y = 0.25; hero.applyIdleBreathing(t, 5); }
    else if (t < S(16).t0 + 0.2) { // rubber band climb
      const u = seg(t, S(15).t0 + 0.45, S(15).t1 - 0.2); const y = lerp(0, 18.1, ease.out(Math.min(1, u * 1.1)) * 0.5 + u * 0.5); hero.resetPose(); hp.set(10, y, -23.5); hero.root.rotation.y = Math.PI; climbPose(t, 5.5 * (u > 0 && u < 1 ? 1 : 0), false); hero.setFace(u > 0.8 ? 'smug' : 'deadpan');
      if (u <= 0) { heroStand(t, 6); hp.set(10, 0, -23.2); hero.root.rotation.y = Math.PI; hero.joints.rightArm.rotation.x = -1.2; hero.joints.leftArm.rotation.x = -1.2; }
      if (u >= 1) { hp.y = 18.1; const w2 = seg(t, S(15).t1 - 0.2, S(16).t0 + 0.2); hero.resetPose(); hp.set(10, 18.2, lerp(-23.5, -25.3, w2)); hero.applyWalkCycle(0, { distanceMeters: w2 * 2, amplitude: 0.4 }); hero.root.rotation.y = Math.PI; }
    }
    else { // inside the drawer
      hero.resetPose(); const u = seg(t, S(16).t0 + 0.2, S(16).t0 + 1.4); hp.set(lerp(10, 8.8, u), 18.25, lerp(-25.3, -26.9, u)); hero.root.rotation.y = Math.PI + lerp(0, 0.3, u); hero.applyWalkCycle(0, { distanceMeters: u * 3, amplitude: 0.4 });
      if (u >= 1) { heroStand(t, 7); hero.joints.rightArm.rotation.x = -1.5 * ease.back(seg(t, S(16).t0 + 1.6, S(16).t0 + 2.1)); hero.root.rotation.y = Math.PI + 0.3; hp.set(8.8, 18.25, -26.9); }
      hero.setFace(t > S(16).t0 + 1.5 ? 'joy' : 'sus'); const g = Math.max(0, Math.sin((t - S(16).t0 - 1.5) * 4)); lens.userData.gl.material.emissiveIntensity = 0.35 + 0.8 * g; lens.rotation.z = 0.05 * Math.sin(t * 3); }
    // splash
    ripple.visible = splash > 0 && splash < 1.3; if (ripple.visible) { const r = 1 + splash * 6; ripple.position.set(BOWL[0], BOWL[1] + 0.1, BOWL[2]); ripple.scale.setScalar(r); ripple.material.opacity = 0.7 * (1 - splash / 1.3); }
    drops.forEach((d, i) => { const a = i / drops.length * 6.283, v = 5 + (i % 3) * 2, tt = splash; const on = tt > 0 && tt < 0.9; d.visible = on; if (on) d.position.set(BOWL[0] + Math.cos(a) * v * tt * 0.5, BOWL[1] + 9 * tt * (1 + (i % 4) * 0.35) - 11 * tt * tt, BOWL[2] + Math.sin(a) * v * tt * 0.5); });
    puffs.forEach((p) => (p.visible = false));
  }

  // ======================= living room part 2 (S(17) ..) =======================
  const PART_X = [-6.5, -3.0, 5.0], PART_Z = -1.8;
  function poseLiving2(t) {
    cat.visible = false; paw.visible = arm.visible = false; kid.root.visible = true; kitchenExtras.visible = false; puffs.forEach((p) => (p.visible = false)); drops.forEach((d) => (d.visible = false)); ripple.visible = false;
    sofaWorld.position.y = 0; if (cush) { cush.visible = true; cush.position.set(CUSH_FLOOR[0], CUSH_FLOOR[1], CUSH_FLOOR[2]); cush.rotation.set(0, 0.4, 0); }
    hero.root.rotation.set(0, 0, 0); hero.root.scale.setScalar(1); lensG.visible = true; lensG.scale.setScalar(1); lensG.rotation.set(0, 0, 0);
    const R = 2.35; keyG.visible = false; bat.visible = false; dial.visible = false; woman.root.visible = false; lbBat.visible = lbKey.visible = lbLens.visible = false; partGlows.forEach((g) => (g.material.opacity = 0));
    if (t < S(18).t0) { // roll the lens home
      const u = seg(t, S(17).t0 + 0.2, S(17).t1 - 0.1), x = lerp(38, 4, u);
      lensG.position.set(x, R, -7); lensG.rotation.z = (38 - x) / R; hero.resetPose(); hp.set(x + 3.0, 0, -7); hero.root.rotation.y = -Math.PI / 2; hero.applyWalkCycle(0, { distanceMeters: (38 - x) * 0.9, amplitude: 0.55, lean: 0.22 }); hero.joints.leftArm.rotation.x = -1.5; hero.joints.rightArm.rotation.x = -1.5; hero.setFace('smug');
    } else {
      const hz = -4.2;
      lensG.position.set(PART_X[2], R, PART_Z); lensG.rotation.set(0, -0.15, 0); lensG.userData.gl.material.emissiveIntensity = 0.35;
      bat.visible = true; bat.position.set(PART_X[0], 0.9, PART_Z); bat.rotation.set(0, 0.3, 0); bat.children[0].rotation.set(0, 0, Math.PI / 2);
      keyG.visible = true; keyG.position.set(PART_X[1], 0.15, PART_Z); keyG.rotation.set(Math.PI / 2, 0, 0.5); keyG.scale.setScalar(1.6);
      const ap = (i, t0) => ease.back(seg(t, t0, t0 + 0.35)) ; const labs = [[lbBat, 0], [lbKey, 1], [lbLens, 2]];
      const tl = [S(18).t0 + 0.2, S(18).t0 + 0.9, S(18).t0 + 1.7];
      labs.forEach(([lb, i]) => { lb.visible = t > tl[i]; lb.position.set(PART_X[i], 4.4 + 0.25 * Math.sin(t * 3 + i), PART_Z + 0.2); lb.scale.set(3.2 * ap(i, tl[i]), 0.8 * ap(i, tl[i]), 1); partGlows[i].material.opacity = t > tl[i] ? 0.55 * (0.7 + 0.3 * Math.sin(t * 4 + i)) : 0; partGlows[i].position.set(PART_X[i], 0.06, PART_Z); });
      if (!(t > S(18).t0 + 1.7)) lbLens.visible = false;
      hero.resetPose(); hp.set(0, 0, hz); hero.root.rotation.y = 0; hero.applyIdleBreathing(t, 8); hero.setFace(t < S(18).t0 + 2.0 ? 'smug' : t < S(19).t0 + 0.6 ? 'joy' : t < S(21).t0 ? 'sus' : t < S(22).t0 ? 'confused' : 'shock');
      hero.joints.leftArm.rotation.z *= 0.4; hero.joints.rightArm.rotation.z *= 0.4;
      if (t >= S(20).t0) { hero.root.rotation.y = 0.25 * Math.sin(Math.min(1, (t - S(20).t0) / 1.0) * Math.PI) * 0; hero.joints.head.rotation.x = 0.12; }
      // pocket dial
      const dialOn = t >= S(21).t0 + 0.6; dial.visible = dialOn; const rise = ease.out(seg(t, S(22).t0 - 0.2, S(22).t0 + 0.7)), pocket = new THREE.Vector3(hp.x + 0.2, hp.y + 0.95, hp.z + 0.33);
      const held = new THREE.Vector3(hp.x - 0.35, hp.y + 1.0, hp.z + 0.8);
      if (t >= S(21).t0 + 0.6) { dial.position.lerpVectors(pocket, held, rise); dial.scale.setScalar(lerp(0.6, 1.15, rise)); dial.rotation.set(-0.15 * rise, 0, 0.1 * Math.sin(t * 20) * (1 - rise)); dial.userData.hand.rotation.z = -t * 8; }
      if (t >= S(22).t0 - 0.2) { hero.joints.rightArm.rotation.x = -1.2 * rise - 0.2; hero.joints.torso.rotation.x = -0.05; }
      const gl = clamp01(seg(t, S(22).t0 + 0.1, S(22).t0 + 0.6)) * (t < S(23).t0 ? 1 : 1) + 0.6 * seg(t, S(23).t0, S(23).t1);
      dialLight.intensity = (dialOn ? 6 : 0) + gl * 14 * (dialOn ? 1 : 0); dialLight.position.set(dial.position.x, dial.position.y + 0.4, dial.position.z + 1.4);
      halo.visible = false; halo.position.set(dial.position.x, dial.position.y, dial.position.z - 0.05); halo.scale.setScalar(1 + 0.2 * Math.sin(t * 5) + 1.2 * gl); halo.material.opacity = 0.35 * gl; halo.lookAt(camera.position);
      // grandma steps out of the sofa gap and stands behind the hero
      const wm = woman; wm.resetPose(); wm.root.visible = t >= S(19).t0 - 0.05; wm.setFace('happy');
      const wu = seg(t, S(19).t0 + 0.0, S(19).t0 + 1.9);
      if (wu < 1) { wm.root.position.set(lerp(-2.6, -2.0, wu), 0, lerp(-12.5, -8.6, wu)); wm.root.rotation.y = 0.0; wm.applyWalkCycle(0, { distanceMeters: wu * 4, amplitude: 0.35 }); }
      else { wm.root.position.set(-2.0, 0, -8.6); wm.root.rotation.y = 0.1; wm.applyIdleBreathing(t, 9); talk(wm, t, 19, 0.9); wm.joints.leftArm.rotation.x = -1.2 * ease.back(seg(t, S(19).t0 + 2.0, S(19).t0 + 2.6)); wm.joints.leftArm.rotation.z = 0.3; }
      if (t > S(21).t0) wm.setFace('smug');
    }
    // kid
    kid.resetPose(); kid.root.position.set(-4.2, 0, 3.4); kid.root.rotation.y = faceYaw(-4.2, 3.4, 0, -3); kid.applyIdleBreathing(t, 4); kid.setFace(t < S(17).t0 + 1 ? 'joy' : t < S(20).t0 ? 'joy' : 'worried'); talk(kid, t, 14, 1); talk(kid, t, 20, 1.3); if (t < S(18).t0 || t >= S(20).t0 + 2) { } if (t >= S(17).t0 && t < S(18).t0) kid.root.position.set(14, 0, -3);
    if (t < S(18).t0) { kid.root.rotation.y = faceYaw(14, -3, 6, -7); kid.joints.rightArm.rotation.x = -2.2 + 0.3 * Math.sin(t * 8); }
    if (t >= S(20).t0 && t < S(21).t0) { kid.joints.leftArm.rotation.x = -2.3 * ease.back(seg(t, S(20).t0 + 1.8, S(20).t0 + 2.2)); }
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

  function shoot(t) {
    post.impact = 0; post.flash = 0; post.ca = 0; post.blur = 0; post.center = [0.5, 0.45];
    scene.updateMatrixWorld(true);
    const L = (i) => t >= S(i).t0 && t < S(i).t1;
    if (L(0)) { const u = U(0, t); cam([lerp(42, 34, ease.out(u)), lerp(31, 28, u), lerp(20, 14, u)], [-2, 21.5, -17], 40, t, 0.4); }
    else if (L(1)) { const u = U(1, t); const hh = headPos(kid, hv); cam([hh.x + 1.7 - u * 0.4, hh.y - 0.1, hh.z + 4.1 - u * 0.5], [hh.x - 0.1, hh.y + 0.05, hh.z], 30, t, 0.3, 0.003); }
    else if (L(2)) { const u = U(2, t); cam([hp.x + 4, 26, 6], [hp.x + 1, 20.5, -15], 52, t, 0.5); post.blur = 0.12; }
    else if (L(3)) { const u = U(3, t); if (t < tLand) cam([10 + u * 6, 31, 18], [10, 21.5, -18], 48, t, 0.4); else cam([22 + (t - tLand) * 1.5, 32, 18], [16, 22, -17], 48 - 4 * seg(t, tLand, tLand + 0.4), t, 0.7); post.ca = 0.4 * Math.max(0, 1 - (t - tLand) / 0.3) * (t > tLand ? 1 : 0); }
    else if (L(4)) { const u = U(4, t); cam([-14, 26, 30], [lerp(18, 20, u), lerp(24, 3, u), lerp(-14, 8, u)], 54, t, 0.45); if (t > S(4).t0 + 0.2 && t < tFloor) { const c = cush.position; cam([c.x - 34 + u * 6, c.y + 6, c.z + 22], [c.x, c.y + 1, c.z], 48, t, 0.4); } post.blur = 0.2; }
    else if (L(5)) { const u = U(5, t); const slam = ease.out(seg(t, tSlam - 0.1, tSlam + 0.25)); cam([30 - u * 3, 11, 38], [26, 3.0, 11], lerp(46, 40, slam), t, 0.5); post.ca = 0.4 * Math.max(0, 1 - (t - tSlam) / 0.3) * (t > tSlam ? 1 : 0); post.impact = t > tSlam && t < tSlam + 0.07 ? 1 : 0; }
    else if (L(6)) { const u = U(6, t); const hh = headPos(kid, hv); cam([hh.x - 1.8 + u * 0.4, hh.y - 0.2, hh.z + 3.6], [hh.x + 0.3, hh.y + 0.05, hh.z], 32, t, 0.3, 0.003); }
    else if (L(7)) { const u = U(7, t); const px = hp.x, py = hp.y; if (u < 0.35) cam([px - 14, 7, 36], [px + 1, 3, 14], 52, t, 0.4); else cam([px + 3 + u * 3, py + 4, hp.z + 14], [px - 3, py + 0.8, hp.z], 40, t, 0.45); }
    else if (L(8)) { const u = U(8, t); catLocal(12.0, 19.0, -4.6, mid); cam([mid.x - 1.8 + u * 1.0, mid.y + 1.3, mid.z + 9.5 - u * 1.5], [mid.x - 0.3, mid.y - 0.1, mid.z], 32, t, 0.3, 0.004); }
    else if (L(9)) { const u = U(9, t); catLocal(15.2, 19, 3.2, mid); const hhh = headPos(hero, hv); const k = ease.back(seg(t, tDing - 0.05, tDing + 0.2), 1.3); cam([hhh.x + 3.8 - u * 1.5, hhh.y + 0.8, hhh.z + 10.0 - u * 1.0], [hhh.x - 1.0, hhh.y - 0.6, hhh.z], lerp(30, 24, k), t, 0.4, 0.004); post.ca = 0.35 * Math.max(0, 1 - (t - tDing) / 0.3) * (t > tDing ? 1 : 0); }
    else if (L(10)) { const u = U(10, t); cu.head.updateMatrixWorld(true); cu.head.getWorldPosition(mid); cam([mid.x - 3 + u * 5, mid.y - 2.5 + u * 0.5, mid.z + 17 - u * 7], [mid.x - 1.0, mid.y + 0.5, mid.z], 40 - u * 6, t, 0.35, 0.003); }
    else if (L(11)) { const u = U(11, t); cu.head.updateMatrixWorld(true); cu.head.localToWorld(ev.set(10.6, -0.4, 0)); const d = lerp(8.5, 3.6, ease.out(u)); cam([ev.x - 0.6, ev.y + 0.2, ev.z + d], [ev.x + 0.2, ev.y + 0.2, ev.z], 34, t, 0.2, 0.004); post.blur = 0.1 * u; }
    else if (L(12)) { if (t < tCut) { const a = seg(t, S(12).t0, tSneeze); cu.head.updateMatrixWorld(true); cu.head.localToWorld(ev.set(10.6, -0.4, 0)); cam([ev.x - 4 + 6 * a, ev.y + 2, ev.z + 13 - 3 * a], [ev.x - 3.5, ev.y + 5, ev.z + 1], 46, t, 0.6); post.flash = t > tSneeze && t < tSneeze + 0.15 ? 0.7 : 0; post.impact = t > tSneeze && t < tSneeze + 0.08 ? 1 : 0; post.ca = 0.8 * Math.max(0, 1 - (t - tSneeze) / 0.4) * (t > tSneeze ? 1 : 0); }
      else { const u = seg(t, tCut, tPlop); cam([lerp(-44, -16, u), 30 + 6 * u, lerp(46, 28, u)], [lerp(-40, -6, u), lerp(34, 27, u), lerp(34, 10, u)], 46, t, 0.4); post.blur = 0.3 * (1 - seg(t, tCut, tCut + 0.3)); } }
    else if (L(13)) { const u = U(13, t); cam([BOWL[0] + 1.5 - u * 0.8, 33.5 - u * 0.8, BOWL[2] + 5.8 - u * 0.8], [BOWL[0], BOWL[1] + 1.2, BOWL[2]], 36, t, 0.35, 0.003); }
    else if (L(14)) { const u = U(14, t); const hh = headPos(kid, hv); cam([hh.x - 2.2 + u * 0.4, hh.y - 0.3, hh.z + 6.5 - u * 0.5], [hh.x + 0.1, hh.y - 0.8, hh.z], 34, t, 0.3, 0.003); }
    else if (L(15)) { const u = U(15, t); const y = Math.max(hp.y, 2); cam([lerp(2, 16, u), y + 3, lerp(-6, -9, u)], [10, y + 0.6, -24], 46, t, 0.45); post.blur = 0.05; }
    else if (L(16)) { const u = U(16, t); if (u < 0.45) cam([lerp(-6, 0, u / 0.45), 28, -9], [10, 19.5, -28], 44, t, 0.4); else { const k = (u - 0.45) / 0.55; cam([lerp(2, 6, k), 22.8, lerp(-14, -17, k)], [9.4, 19.6, -28], 32 - k * 4, t, 0.3, 0.003); } }
    else if (L(17)) { const u = U(17, t); const x = lensG.position.x; cam([x + 4, 2.8, 8 - u * 1], [x - 3, 2.0, -7], 44, t, 0.4); post.blur = 0.1; }
    else if (L(18)) { const u = U(18, t); cam([lerp(2.5, 0.5, u), lerp(4.2, 3.4, u), lerp(14, 12, u)], [0, 1.4, -2.5], 38, t, 0.3); }
    else if (L(19)) { const u = U(19, t); cam([lerp(4, 2, u), 2.4, 10], [-0.6, 1.6, -7.0], 34, t, 0.3, 0.003); }
    else if (L(20)) { const u = U(20, t); const hh = headPos(kid, hv); cam([hh.x + 1.4 - u * 0.2, hh.y, hh.z + 4.6 - u * 0.4], [hh.x, hh.y + 0.02, hh.z], 30, t, 0.3, 0.003); }
    else if (L(21)) { const u = U(21, t); const hh = headPos(hero, hv); cam([lerp(1.6, 0.8, u), lerp(2.6, 1.6, u), lerp(8.0, 5.2, u)], [0, lerp(1.5, 1.1, u), hp.z + 0.4], lerp(36, 28, u), t, 0.25, 0.003); post.blur = 0.1; }
    else if (L(22)) { const u = U(22, t); const k = ease.expo(seg(t, S(22).t0, S(22).t0 + 0.4)); cam([lerp(1.0, 0.4, u), lerp(2.2, 1.8, k), lerp(5.6, 4.4, u) ], [dial.position.x, dial.position.y, dial.position.z], lerp(48, 30, k), t, 0.3, 0.003); post.ca = 0.6 * Math.max(0, 1 - (t - S(22).t0) / 0.5); post.flash = 0.3 * Math.max(0, 1 - (t - S(22).t0 - 0.05) / 0.12) * (t > S(22).t0 + 0.05 ? 1 : 0); post.impact = t > S(22).t0 + 0.08 && t < S(22).t0 + 0.15 ? 1 : 0; }
    else { const u = U(23, t); cam([lerp(0.4, 0.0, u), lerp(1.8, 4.0, ease.in ? ease.in(u) : u), lerp(4.4, 15, ease.inOut ? ease.inOut(u) : u)], [0, lerp(1.4, 1.8, u), -3], lerp(30, 42, u), t, 0.3, 0.003); post.ca = 0.1 * u; }
  }

  function update(t) {
    const phase = t < tCut ? 1 : t < S(17).t0 ? 2 : 3;
    world.show(phase === 2 ? 'kitchen' : 'living');
    world.tune.morning(); world.hemi.intensity = 1.1; if (phase === 2) world.fill.intensity = 220;
    scene.background.set(phase === 2 ? '#f3e2b8' : '#d9c6f2');
    if (phase === 3 && t >= S(19).t0) { world.hemi.intensity = 0.95; world.sun.color.set('#ffd9a0'); }
    if (phase === 1) poseLiving1(t); else if (phase === 2) poseKitchen(t); else poseLiving2(t);
    if (phase !== 3) { dial.visible = false; halo.visible = false; dialLight.intensity = 0; lbBat.visible = lbKey.visible = lbLens.visible = false; partGlows.forEach((g) => (g.material.opacity = 0)); }
    if (phase !== 2) { ripple.visible = false; drops.forEach((d) => (d.visible = false)); }
    if (phase === 1) { lensG.visible = false; }
    if (phase === 1 && t < S(8).t0) { woman.root.visible = false; }
    shoot(t);
    if (DBG.includes('w')) world.living.visible = false;
    if (DBG.includes('h')) hero.root.visible = false;
    if (DBG.includes('p')) { paw.visible = arm.visible = false; }
  }
  update(0);
  return { scene, camera, update, post, dof: true };
}
