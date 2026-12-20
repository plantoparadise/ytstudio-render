// lx20261220 chapter 5 "Dollhouse Tea Party": sleepwalking Mia carries the village upstairs, plays dolls, hero whispers her toward the garden,
// the van is early (5:30), the lock is ten feet up, hero climbs her arm, doorbell, 5:58.
// segs: 0 hum | 1 carry up stairs | 2 pink room | 3 Mia "tea party" | 4 kid "freeze" | 5 dolls frozen | 6 bunny | 7 air-tea | 8 lifts you (eye) | 9 Mia "hoodie"
// 10 whisper | 11 smile | 12 Mia "garden party" | 13 scoop dollhouse | 14 down the stairs | 15 thump | 16 PAUSE kitchen | 17 clock 5:30 | 18 headlights | 19 kid "cat flap"
// 20 lock ten feet up | 21 Mia kneels | 22 grandma "hand is a ladder" | 23 sprint up arm | 24 doorbell (Gruff) | 25 5:58
import { createHusslyGLB } from '../../story/hero.js';
import { ease, seg, lerp, clamp01, spring, shake, rush } from '../../story/fx.js';
import { makeWorld, CAST, PALETTE } from './world.js';

const DBG = '';
export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, duration, timings }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.05, 700);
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
  const world = makeWorld(THREE, RoundedBoxGeometry, { seed: 55 });
  scene.add(world.root);
  scene.background = new THREE.Color('#1b2250');
  const clockH = world.kitchen.userData.clockHands;
  // dollhouse: detach so Mia can carry it; shift the house back to leave a strip of table in front for the dolls
  const dh = world.miaRoom.userData.dollhouse; scene.attach(dh); dh.children.slice(5, 10).forEach((c) => (c.position.z -= 3));
  const DS = 0.7; dh.scale.setScalar(DS);
  const dhLegs = dh.children.slice(1, 5);
  // tea table closer to Mia
  const tt = world.miaRoom.children.find((c) => c.isGroup && Math.abs(c.position.x - 16) < 0.01 && Math.abs(c.position.z - 6) < 0.01); if (tt) tt.position.set(8, 0, 7);
  { const ct = canvasTex(256, 256, (g, w) => { g.clearRect(0, 0, w, w); g.strokeStyle = '#1f2937'; g.lineWidth = 9; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r0 = i % 3 ? 100 : 86; g.beginPath(); g.moveTo(w / 2 + Math.sin(a) * r0, w / 2 - Math.cos(a) * r0); g.lineTo(w / 2 + Math.sin(a) * 116, w / 2 - Math.cos(a) * 116); g.stroke(); } g.lineWidth = 16; g.strokeStyle = '#d9a441'; g.beginPath(); g.arc(w / 2, w / 2, 122, 0, 6.283); g.stroke(); });
    const cf = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 10.4), new THREE.MeshBasicMaterial({ map: ct, transparent: true })); cf.position.set(-35, 34, -43.75); world.kitchen.add(cf); }
  // kitchen: door light (outside) + back-door ledge
  const ex = new THREE.Group(); scene.add(ex);

  // stairs set (night)
  const stairs = new THREE.Group(); scene.add(stairs);
  { const wallM = mat('#4b5aa8', 0.9);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), mat('#3a2c46', 0.8)); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; stairs.add(fl);
    const bw = box(180, 60, 1, wallM, 0.1); bw.position.set(0, 30, -12); stairs.add(bw);
    const wain = box(180, 12, 1.2, mat('#6b5aa8', 0.8), 0.1); wain.position.set(0, 6, -11.2); stairs.add(wain);
    for (let k = 0; k < 11; k++) { const st = box(5.2, 3 * (k + 1), 22, mat(k % 2 ? '#d9a06a' : '#c58f5a', 0.7), 0.15); st.position.set(-22 + k * 4.6 + 2.6, 1.5 * (k + 1), 0); stairs.add(st); }
    const lan = box(60, 3, 22, mat('#c58f5a', 0.7), 0.15); lan.position.set(-22 + 11 * 4.6 + 30, 16.5, 0); stairs.add(lan); // landing at y = 33
    lan.scale.y = 11; lan.position.y = 16.5;
    const rail = box(52, 1.2, 1.2, mat('#7c4a21', 0.6), 0.2); rail.position.set(2, 20, 10.5); rail.rotation.z = Math.atan2(33, 50.6); rail.visible = true; stairs.add(rail);
    for (let i = 0; i < 4; i++) { const fr = box(9, 12, 0.6, mat(['#fbbf24', '#f472b6', '#60a5fa', '#34d399'][i], 0.6), 0.2); fr.position.set(-14 + i * 12, 22 + i * 6, -11); fr.rotation.z = Math.atan2(33, 50.6) * 0.0; stairs.add(fr); }
    const nl = new THREE.Mesh(new THREE.SphereGeometry(1.0, 12, 10), glow('#ffe6a8', 1.8)); nl.position.set(-34, 6, -10.5); stairs.add(nl);
    const pl = new THREE.PointLight('#ffd9a0', 120, 80, 1.5); pl.position.set(-28, 16, 8); stairs.add(pl);
    const pl2 = new THREE.PointLight('#a8b8ff', 140, 90, 1.5); pl2.position.set(24, 50, 24); stairs.add(pl2); }
  const stairY = (x) => { const k = Math.floor((x + 22 - 0.0) / 4.6); return k < 0 ? 0 : k >= 11 ? 33 : 3 * (k + 1); };
  // matchbox tray (seg 0-1)
  const tray = new THREE.Group(); scene.add(tray);
  { const pl = box(30, 2, 18, mat('#a16207', 0.7), 0.4); pl.position.y = 14; tray.add(pl); tray.add(box(31, 1.2, 1, mat('#7c4a21', 0.7), 0.2)); tray.children[1].position.set(0, 15.6, 9.2);
    [[-9, '#f97316'], [-1, '#22d3ee'], [8, '#a3e635']].forEach(([x, c]) => { const b = box(6, 5, 5, mat(c, 0.7), 0.4); b.position.set(x, 18, -5.5); tray.add(b); const r = new THREE.Mesh(new THREE.ConeGeometry(4.6, 3, 4), mat('#ef4444', 0.7)); r.rotation.y = Math.PI / 4; r.position.set(x, 22, -5.5); r.castShadow = true; tray.add(r); }); }
  tray.scale.setScalar(DS);

  // ---------------- cast ----------------
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const mk = (spec, name) => { const a = avatarKit.createAvatar({ shoe: '#111', ...spec }, { name }); scene.add(a.root); return a; };
  const kid = mk(CAST.pocket, 'kid');
  const woman = mk({ ...CAST.grandmaThimble, hat: 'beanie', hatColor: '#cbd5e1', hair: 'bob' }, 'woman');
  const crumb = mk(CAST.captainCrumb, 'crumb');
  const mia = mk({ ...CAST.mia, hair: 'ponytail' }, 'mia');
  const gruff = mk(CAST.mrGruff, 'gruff');
  const crowd = []; for (let i = 0; i < 8; i++) crowd.push(mk({ ...CAST.villagers[i % 5], ...(i >= 5 ? { shirt: ['#f59e0b', '#06b6d4', '#84cc16'][i - 5], hair: 'bob', hat: undefined } : {}) }, 'v' + i));
  const MS = 12, K = MS / 9; mia.root.scale.setScalar(MS); gruff.root.scale.setScalar(MS);
  for (const a of [hero, kid, woman, crumb, mia, gruff, ...crowd]) a.root.traverse((o) => { const pa = o.isMesh && o.geometry?.attributes?.position; if (!pa) return; let bad = false; for (let i = 0; i < pa.count; i++) { if (!isFinite(pa.getX(i) + pa.getY(i) + pa.getZ(i))) { bad = true; pa.setXYZ(i, isFinite(pa.getX(i)) ? pa.getX(i) : 0, isFinite(pa.getY(i)) ? pa.getY(i) : 0.13, isFinite(pa.getZ(i)) ? pa.getZ(i) : 0); } } if (bad) { pa.needsUpdate = true; o.geometry.computeVertexNormals(); o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere(); } });

  // dolls: slot = [role, local x, local z] on the plank (top at local y = 15)
  const hero_slot = [0, 7.8];
  const dolls = [
    [crumb, -12, 7.6], [crowd[0], -8, 7.4], [crowd[1], -4, 7.8], [kid, 4, 7.6], [woman, 8, 7.4], [crowd[2], 12, 7.6],
    [crowd[3], -11, 4.6], [crowd[4], -6, 4.4], [crowd[5], -1, 4.6], [crowd[6], 4, 4.4], [crowd[7], 9, 4.6], [crowd[0 + 0], 13, 4.4],
  ];
  dolls.pop(); // 11 dolls + hero
  const POSES = [
    (a) => { a.joints.rightArm.rotation.set(-2.6, 0, 0); a.joints.leftArm.rotation.set(0.2, 0, 0.3); },
    (a) => { a.joints.leftArm.rotation.set(-2.2, 0, 0.5); a.joints.rightArm.rotation.set(-2.2, 0, -0.5); },
    (a) => { a.joints.rightArm.rotation.set(-1.5, 0, 0); a.joints.leftArm.rotation.set(-1.5, 0, 0); a.joints.torso.rotation.x = 0.25; },
    (a) => { a.joints.leftLeg.rotation.set(-0.9, 0, 0); a.joints.rightArm.rotation.set(-2.5, 0, -0.4); a.joints.leftArm.rotation.set(0, 0, 0.8); },
    (a) => { a.joints.leftArm.rotation.set(0, 0, 1.3); a.joints.rightArm.rotation.set(0, 0, -1.3); a.joints.head.rotation.z = 0.3; },
    (a) => { a.joints.rightArm.rotation.set(-1.5, 0, -0.4); a.joints.leftArm.rotation.set(-0.2, 0, 0.2); a.joints.torso.rotation.z = -0.25; },
  ];
  const crumbSalute = (a) => { a.joints.rightArm.rotation.set(-2.5, 0, -0.6); a.joints.leftArm.rotation.set(0, 0, 0.1); };

  // limb
  const faceYaw = (x0, z0, x, z) => Math.atan2(x - x0, z - z0);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.5, focus: 6, aperture: 0.0025 };

  // props: music notes, tea sparkles, headlights, doorbell, lock glow
  const noteTex = canvasTex(128, 128, (g, w) => { g.fillStyle = '#fde68a'; g.font = 'bold 110px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('\u266A', w / 2, w / 2 + 6); });
  const notes = []; for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex, transparent: true, depthTest: false })); s.scale.set(2.2, 2.2, 1); s.renderOrder = 9; s.visible = false; scene.add(s); notes.push(s); }
  const zTex = canvasTex(128, 128, (g, w) => { g.fillStyle = '#c7d2fe'; g.font = 'bold 100px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Z', w / 2, w / 2 + 6); });
  const zs = []; for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex, transparent: true, depthTest: false })); s.scale.set(2, 2, 1); s.renderOrder = 9; s.visible = false; scene.add(s); zs.push(s); }
  const sparks = []; for (let i = 0; i < 14; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: '#fbcfe8', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })); p.visible = false; scene.add(p); sparks.push(p); }
  const hlTex = canvasTex(256, 256, (g, w) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, w, w); g.fillStyle = 'rgba(255,248,214,.95)'; for (const [x, y] of [[20, 20], [140, 20], [20, 140], [140, 140]]) g.fillRect(x, y, 96, 96); const gr = g.createRadialGradient(w / 2, w / 2, 20, w / 2, w / 2, 180); gr.addColorStop(0, 'rgba(255,240,190,.5)'); gr.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const hlQuad = new THREE.Mesh(new THREE.PlaneGeometry(46, 34), new THREE.MeshBasicMaterial({ map: hlTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(hlQuad);
  const hlLight = new THREE.PointLight('#fff1c0', 0, 120, 1.3); scene.add(hlLight);
  const bell = box(1.8, 1.8, 0.6, mat('#fde047', 0.4), 0.3); scene.add(bell); const bellGlow = new THREE.PointLight('#ffe08a', 0, 20, 1.5); scene.add(bellGlow);
  const lockGlow = new THREE.PointLight('#ffd27a', 0, 20, 1.5); scene.add(lockGlow);
  const sleepyZ = (a, t, on) => zs.forEach((s, i) => { s.visible = on; if (!on) return; const u = ((t * 0.5 + i / 3) % 1); a.joints.head.getWorldPosition(mid); s.position.set(mid.x + 2 + u * 3, mid.y + 2 + u * 6, mid.z + 1.5); s.material.opacity = 1 - u; s.scale.setScalar(1.4 + u * 2); });
  const mid = V(), hv = V(), ev = V(), tmp = V();

  // ---------------- timing ----------------
  const tFreeze = wordT(/freeze/i, 4, S(4).t0 + 1.2), tScoop = wordT(/scoops/i, 13, S(13).t0 + 0.3), tThump = wordT(/thump/i, 15, S(15).t0 + 0.8);
  const tHead = S(18).t0 + 0.3, tDoor = wordT(/ding/i, 24, S(24).t0 + 1.2);
  const shakes = [[S(1).t0 + 0.6, 0.05, 0.5], [S(5).t0 + 0.3, 0.06, 0.4], [tScoop + 0.4, 0.12, 0.5], [tThump, 0.25, 0.6], [tThump + 0.5, 0.15, 0.6], [S(15).t0 + 0.2, 0.1, 0.4], [tHead, 0.2, 0.8], [tDoor, 0.1, 0.4], [S(25).t0 + 1.9, 0.2, 0.7]];
  const talk = (a, t, i, k = 1) => { if (speakingIn(t, i)) { a.joints.rightArm.rotation.x += -0.8 * k * (0.5 + 0.5 * Math.sin(t * 9)); a.joints.leftArm.rotation.z += 0.15 * k * Math.sin(t * 7); a.joints.head.rotation.x += 0.05 * Math.sin(t * 11); } };
  const U = (i, t) => seg(t, S(i).t0, S(i).t1);
  const hp = hero.root.position, mp = mia.root.position;
  const inout = (u) => (ease.inOut ? ease.inOut(u) : u * u * (3 - 2 * u));
  const easeIn = (u) => (ease.in ? ease.in(u) : u * u);
  function heroStand(t, i = 1) { hero.resetPose(); hero.applyIdleBreathing(t, i); hero.joints.leftArm.rotation.z *= 0.4; hero.joints.rightArm.rotation.z *= 0.4; }
  function climbPose(t, rate) { const ph = t * rate; hero.joints.leftArm.rotation.x = -2.55 + 0.5 * Math.sin(ph); hero.joints.rightArm.rotation.x = -2.55 - 0.5 * Math.sin(ph); hero.joints.leftArm.rotation.z = 0.15; hero.joints.rightArm.rotation.z = -0.15; hero.joints.leftLeg.rotation.x = -0.5 + 0.7 * Math.max(0, Math.sin(ph + 3.14)); hero.joints.rightLeg.rotation.x = -0.5 + 0.7 * Math.max(0, Math.sin(ph)); }
  function runPose(t, amp = 0.9, dist = 1) { hero.resetPose(); hero.applyWalkCycle(0, { distanceMeters: dist, amplitude: amp, lean: 0.15 }); }

  // Mia walk helper (yaw, position, walk cycle by distance)
  function miaWalk(x, y, z, yaw, dist, amp = 0.35) { mia.resetPose(); mp.set(x, y, z); mia.root.rotation.y = yaw; mia.applyWalkCycle(0, { distanceMeters: dist / MS * 0.9, amplitude: amp, lean: 0.02 }); }
  function miaStand(x, y, z, yaw, t) { mia.resetPose(); mp.set(x, y, z); mia.root.rotation.y = yaw; mia.applyIdleBreathing(t, 3); }
  const hand = (a, side = 'rightArm', L = 0.72, out = V()) => { a.root.updateMatrixWorld(true); return a.joints[side].localToWorld(out.set(0, -L, 0)); };
  const shoulder = (a, side = 'rightArm', out = V()) => { a.root.updateMatrixWorld(true); return a.joints[side].getWorldPosition(out); };
  const headPos = (a, out = V()) => { a.root.updateMatrixWorld(true); a.joints.head.getWorldPosition(out); return out; };

  // dh holder: place dolls on holder (dh or tray) local slots
  function holderYaw(h) { return h.rotation.y; }
  function placeDoll(a, h, lx, lz, ly = 15) { h.updateMatrixWorld(true); h.localToWorld(tmp.set(lx, ly, lz)); a.root.position.copy(tmp); a.root.rotation.y = holderYaw(h); }
  let frozen = false;
  function poseDolls(t, h, mode) {
    h.updateMatrixWorld(true);
    dolls.forEach(([a, lx, lz], i) => {
      a.resetPose(); a.root.visible = true; placeDoll(a, h, lx, lz);
      if (mode === 'frozen') { (a === crumb ? crumbSalute : POSES[i % POSES.length])(a); a.setFace('blank'); a.root.rotation.y += (i % 3 - 1) * 0.25; }
      else if (mode === 'scared') { a.applyIdleBreathing(t * 3, i); a.joints.leftArm.rotation.x = -2.3 + 0.4 * Math.sin(t * 14 + i); a.joints.rightArm.rotation.x = -2.3 + 0.4 * Math.sin(t * 14 + i + 1); a.setFace(i % 2 ? 'terror' : 'worried'); a.root.position.y += Math.abs(Math.sin(t * 9 + i)) * 0.25; }
      else { a.applyIdleBreathing(t, i); a.setFace(i % 2 ? 'worried' : 'shock'); }
      if (a === woman && mode !== 'frozen') { a.setFace('worried'); }
    });
  }

  // ---- phases ----
  const phaseOf = (t) => (t < S(2).t0 ? 'stairs' : t < S(14).t0 ? 'room' : t < S(16).t0 ? 'stairs' : (t >= S(24).t0 && t < S(24).t0 + 0.62 * (S(24).t1 - S(24).t0) ? 'garden' : 'kitchen'));
  const wait = () => {};

  // kitchen route A -> B -> C
  const KA = [-44, 0, 36], KB = [28, 0, 34], KC = [37.5, 0, -16];
  function kitchenPos(u) { const d1 = Math.hypot(KB[0] - KA[0], KB[2] - KA[2]), d2 = Math.hypot(KC[0] - KB[0], KC[2] - KB[2]); const d = u * (d1 + d2); if (d < d1) { const k = d / d1; return [lerp(KA[0], KB[0], k), lerp(KA[2], KB[2], k), Math.atan2(KB[0] - KA[0], KB[2] - KA[2]), d]; } const k = (d - d1) / d2; return [lerp(KB[0], KC[0], k), lerp(KB[2], KC[2], k), Math.atan2(KC[0] - KB[0], KC[2] - KB[2]), d]; }

  // Mia holds (arms forward) pose
  function miaCarry(t) { mia.joints.leftArm.rotation.set(-1.3, 0, 0.1); mia.joints.rightArm.rotation.set(-1.3, 0, -0.1); mia.joints.head.rotation.x = 0.12; }

  let heroOnDH = true;
  function pose(t, ph) {
    const bob = Math.sin(t * 9);
    // ---------------- STAIRS: segs 0,1 (tray) and 14,15 (dh) ----------------
    if (ph === 'stairs') {
      const asc = t < S(2).t0;
      let mx, up;
      if (asc) { const u = seg(t, S(0).t0 + 0.2, S(1).t1 - 0.1); mx = lerp(-24, 18, u * u * 0.4 + u * 0.6); up = u; } else { const u = seg(t, S(14).t0 + 0.1, S(15).t1 - 0.1); mx = lerp(20, -22, u); up = u; }
      const my = stairY(mx);
      const dir = asc ? 1 : -1; const yaw = asc ? Math.PI / 2 : -Math.PI / 2;
      miaWalk(mx, my + (asc ? 0 : 0), 2, yaw, (asc ? 1 : -1) * up * 60, 0.3); mp.y = my; mia.root.position.y += 0.4 * Math.abs(Math.sin(t * 7)) * (asc ? 1 : 1.2);
      miaCarry(t);
      mia.setFace(t >= tThump && !asc ? 'sleep' : 'sleep');
      // tray/dh carried in front
      const h = asc ? tray : dh;
      h.visible = true; (asc ? dh : tray).visible = asc ? false : false;
      if (asc) dh.visible = false;
      dhLegs.forEach((l) => (l.visible = false));
      h.rotation.set(0, yaw + Math.PI, 0);
      h.position.set(mx + dir * 10, my + 0.3 + 0.3 * Math.abs(bob), 2);
      if (!asc && t >= tThump) { const th = spring(t, tThump, 7, 5); h.position.y += 1.6 * th; mia.root.position.y -= 0.6 * th; }
      h.scale.setScalar(DS);
      poseDolls(t, h, asc ? 'scared' : 'scared');
      hero.root.visible = true; heroOnDH = true;
      hero.resetPose(); hero.applyIdleBreathing(t, 1); placeDoll(hero, h, hero_slot[0], hero_slot[1]); hero.root.rotation.y = holderYaw(h); hero.setFace(asc ? 'worried' : 'terror'); hero.joints.torso.rotation.z = 0.06 * Math.sin(t * 9); if (!asc) { hero.joints.leftArm.rotation.x = -1.2 + 0.2 * Math.sin(t * 15); hero.joints.rightArm.rotation.x = -1.2 + 0.2 * Math.sin(t * 15); }
      return;
    }
    // ---------------- ROOM: segs 2..13 ----------------
    if (ph === 'room') {
      tray.visible = false; dh.visible = true; dhLegs.forEach((l) => (l.visible = t < tScoop + 0.1));
      // Mia
      const MA = [-10, 0, 3]; // by the dollhouse table
      let mx = MA[0], mz = MA[2], yaw = Math.PI, walking = 0;
      if (t < S(2).t0 + 3.0) { const u = seg(t, S(2).t0, S(2).t0 + 3.0); mx = lerp(-4, MA[0], u); mz = lerp(24, MA[2], u); yaw = lerp(Math.PI + 0.3, Math.PI, u); walking = u < 1 ? 1 : 0; }
      if (t >= S(7).t0 - 0.2 && t < S(8).t0 + 0.3) { const u = seg(t, S(7).t0 - 0.2, S(7).t0 + 0.9); const u2 = seg(t, S(7).t1 - 0.5, S(8).t0 + 0.3); const k = u * (1 - u2); mx = lerp(MA[0], -3, k); mz = lerp(MA[2], 6, k); yaw = lerp(Math.PI, Math.PI / 2 + 0.55, k); walking = (u > 0 && u < 1) || (u2 > 0 && u2 < 1) ? 1 : 0; }
      if (walking) miaWalk(mx, 0, mz, yaw, 8 * t, 0.3); else miaStand(mx, 0, mz, yaw, t);
      mia.setFace('sleep');
      // leaning over the table
      const lean = seg(t, S(2).t0 + 3.0, S(3).t0 + 0.6) * (t < S(7).t0 - 0.2 ? 1 : 0) + (t >= S(8).t0 + 0.3 ? 1 : 0);
      if (!walking) { mia.joints.torso.rotation.x = 0.45 * Math.min(1, lean); mia.joints.head.rotation.x = 0.1; }
      // arms by phase
      if (t >= S(3).t0 && t < S(7).t0 - 0.2) { mia.joints.leftArm.rotation.set(-1.0 + 0.2 * Math.sin(t * 3), 0, 0.3); mia.joints.rightArm.rotation.set(-1.1 + 0.2 * Math.sin(t * 3 + 1), 0, -0.3); }
      // tea pour
      const pour = t >= S(7).t0 + 0.4 && t < S(8).t0;
      if (t >= S(7).t0 - 0.2 && t < S(8).t0 + 0.3) { mia.joints.rightArm.rotation.set(-1.45, 0, 0.2 - (pour ? 0.5 * Math.sin((t - S(7).t0) * 5) : 0)); mia.joints.leftArm.rotation.set(-1.2, 0, -0.1); mia.joints.torso.rotation.x = 0.25; }
      // hero lifted: right hand
      const lifted = t >= S(8).t0 + 0.5 && t < S(13).t0 - 0.0;
      const liftU = seg(t, S(8).t0 + 0.2, S(8).t0 + 1.4);
      if (t >= S(8).t0 + 0.2 && t < S(12).t0) { const raise = t < S(10).t0 ? -1.2 - 0.5 * ease.out(liftU) : -1.7; mia.joints.rightArm.rotation.set(raise, 0, -0.1); mia.joints.leftArm.rotation.set(-0.3, 0, 0.2); mia.joints.torso.rotation.x = t < S(10).t0 ? 0.3 : 0.1; mia.joints.head.rotation.x = 0.1; }
      if (t >= S(12).t0 && t < S(13).t0) { const c = ease.out(seg(t, S(12).t0 + 0.1, S(12).t0 + 0.6)); mia.joints.leftArm.rotation.set(-2.6 * c, 0, 0.3); mia.joints.rightArm.rotation.set(-2.6 * c, 0, -0.3); mia.setFace('joy'); mia.joints.torso.rotation.x = 0; }
      if (t >= S(11).t0 && t < S(12).t0) mia.setFace('joy');
      // scoop: dh from table to carried
      let hy = 0, hx = -14, hz = -12, hyaw = 0;
      if (t >= S(13).t0) { const u = seg(t, S(13).t0 + 0.0, S(13).t1 - 0.2); const k = ease.out(u); const mxw = mx, mzw = mz; const tx = mxw + 0, tz = mzw - 10; hx = lerp(-14, tx, k); hz = lerp(-12, tz, k); hy = lerp(0, 0.4, k) + 9 * Math.sin(u * Math.PI); hyaw = lerp(0, yaw + Math.PI - Math.PI, k); // turn to mia
        mia.joints.torso.rotation.x = 0.5 * (1 - u) + 0.1; miaCarry(t); mia.joints.leftArm.rotation.x = lerp(-0.9, -1.3, k); mia.joints.rightArm.rotation.x = lerp(-0.9, -1.3, k); mia.setFace('joy'); }
      dh.position.set(hx, hy, hz); dh.rotation.set(0, hyaw, t >= S(13).t0 ? 0.08 * Math.sin(t * 7) : 0);
      // dolls
      frozen = t > tFreeze;
      poseDolls(t, dh, t >= S(13).t0 + 0.2 ? 'scared' : frozen ? 'frozen' : 'scared');
      if (t < tFreeze) { dolls.forEach(([a], i) => { a.joints.leftArm.rotation.x = -2.4 + 0.5 * Math.sin(t * 13 + i); a.joints.rightArm.rotation.x = -2.2 - 0.5 * Math.sin(t * 13 + i); }); }
      // hero
      hero.resetPose();
      const heroBase = () => { placeDoll(hero, dh, hero_slot[0], hero_slot[1]); hero.root.rotation.y = hyaw; };
      if (t < S(8).t0 + 0.7) { hero.applyIdleBreathing(t, 1); hero.joints.leftArm.rotation.z *= 0.4; hero.joints.rightArm.rotation.z *= 0.4; heroBase(); hero.setFace(t < tFreeze ? 'worried' : 'deadpan'); if (t >= tFreeze) { hero.joints.leftArm.rotation.x = -0.25; } }
      else {
        // in Mia's palm -> on shoulder (whisper)
        mia.root.updateMatrixWorld(true);
        const hnd = hand(mia, 'rightArm', 0.74, V()); const sh = shoulder(mia, 'rightArm', V());
        if (t < S(10).t0) { hero.root.position.copy(hnd).add(V(0, 1.0, 0)); hero.root.rotation.y = mia.root.rotation.y + Math.PI; hero.applyIdleBreathing(t, 1); hero.setFace('sus'); hero.joints.leftArm.rotation.z *= 0.4; hero.joints.rightArm.rotation.z *= 0.4; }
        else { const hh = headPos(mia, V()); const side = V(Math.cos(mia.root.rotation.y), 0, -Math.sin(mia.root.rotation.y)); hero.root.position.set(sh.x - 1.1, sh.y + 2.7, sh.z); hero.root.rotation.y = mia.root.rotation.y + Math.PI / 2 * (-1); mia.joints.head.rotation.z = -0.35 * (t < S(12).t0 ? 1 : 0); hero.applyIdleBreathing(t, 1); hero.setFace('smug'); hero.joints.head.rotation.x = -0.1; hero.joints.torso.rotation.x = 0.1; if (t < S(12).t0) { hero.joints.rightArm.rotation.x = -1.0; } else { hero.root.position.copy(hero.root.position); } if (t >= S(13).t0) { heroBase(); hero.setFace('terror'); hero.joints.leftArm.rotation.x = -1.2; hero.joints.rightArm.rotation.x = -1.2; } }
      }
      return;
    }
    // ---------------- KITCHEN / GARDEN ----------------
    tray.visible = false; dh.visible = true;
    const kU = seg(t, S(16).t0, S(21).t0 - 0.2);
    const kk = kitchenPos(ease.inOut ? ease.inOut(kU) * 0.0 + kU : kU);
    let hOn = 'carry';
    if (t < S(21).t0) {
      miaWalk(kk[0], 0, kk[1], kk[2], kk[3] * 1.0, 0.3); miaCarry(t); mia.setFace('sleep'); if (t < S(21).t0 - 0.2) mp.y += 0.15 * Math.abs(Math.sin(t * 7));
      dhLegs.forEach((l) => (l.visible = false));
      dh.rotation.set(0, kk[2] + Math.PI, 0); const f = V(Math.sin(kk[2]), 0, Math.cos(kk[2])); dh.position.set(kk[0] + f.x * 10, 0.3 + 0.3 * Math.abs(Math.sin(t * 7)), kk[1] + f.z * 10);
    } else {
      // kneel at the door, dh on the floor at her side
      const kn = ease.out(seg(t, S(21).t0 + 0.2, S(21).t0 + 1.6));
      mia.resetPose(); mp.set(KC[0], -0.32 * MS * kn, KC[2]); mia.root.rotation.y = Math.PI / 2; mia.applyIdleBreathing(t, 3); mia.setFace('sleep');
      mia.joints.leftLeg.rotation.x = -0.9 * kn; mia.joints.rightLeg.rotation.x = -0.9 * kn; mia.joints.torso.rotation.x = 0.1 * kn; mia.joints.leftArm.rotation.set(-0.5, 0, 0.1);
      const up = ease.out(seg(t, S(22).t0 + 0.5, S(22).t0 + 1.4)); mia.joints.rightArm.rotation.set(lerp(-0.4, -2.35, up), 0, 0.0);
      if (t >= S(22).t0 + 1.4) mia.joints.rightArm.rotation.x = -2.35 + 0.04 * Math.sin(t * 3);
      dhLegs.forEach((l) => (l.visible = true));
      const put = ease.out(seg(t, S(21).t0 - 0.1, S(21).t0 + 1.2));
      const pf = V(Math.sin(kk[2]), 0, Math.cos(kk[2])); const sx = KC[0] - 9 + (1 - put) * 0, sz = KC[2] + 8.5;
      dh.rotation.set(0, 0, 0); dh.position.set(lerp(KC[0] - 10, 26, put), lerp(0.4, 0, put) + 3 * Math.sin(put * Math.PI) * (put < 1 ? 1 : 0), lerp(KC[2] + 6, -4, put));
    }
    // dolls
    const scaredNow = t >= S(19).t0;
    poseDolls(t, dh, scaredNow ? 'scared' : 'frozen');
    if (t >= S(21).t0) { dolls.forEach(([a], i) => { a.setFace('worried'); if (a !== woman) { a.joints.leftArm.rotation.x = -2.2 + 0.4 * Math.sin(t * 8 + i); a.joints.rightArm.rotation.x = 0.1; } }); }
    // woman: faces camera & talks (seg 22)
    if (t >= S(21).t0) { woman.root.rotation.y = 0.3; woman.setFace('worried'); talk(woman, t, 22, 1.2); }
    // hero
    hero.resetPose();
    const ph0 = t < S(21).t0;
    if (t < S(22).t0 + 0.6) { placeDoll(hero, dh, hero_slot[0], hero_slot[1]); hero.root.rotation.y = dh.rotation.y; hero.applyIdleBreathing(t, 1); hero.joints.leftArm.rotation.z *= 0.4; hero.joints.rightArm.rotation.z *= 0.4; hero.setFace(t >= S(19).t0 ? 'worried' : 'deadpan'); if (t >= S(21).t0) hero.root.rotation.y = Math.PI / 2; if (t >= S(20).t0 && t < S(21).t0) hero.root.rotation.y = Math.PI * 0.5; }
    if (t >= S(22).t0 + 0.6 && t < S(23).t0) { // walk to the plank back edge near Mia's shoulder
      dh.updateMatrixWorld(true); const a = dh.localToWorld(V(hero_slot[0], 15, hero_slot[1])), b = dh.localToWorld(V(12, 15, -7.0)); const u = seg(t, S(22).t0 + 0.6, S(23).t0 - 0.05); runPose(t, 0.5, u * 8); hero.root.position.lerpVectors(a, b, u); hero.root.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); hero.setFace('smug'); }
    if (t >= S(23).t0) {
      const sh = shoulder(mia, 'rightArm', V()); const hnd = hand(mia, 'rightArm', 0.72, V());
      dh.updateMatrixWorld(true); const a = dh.localToWorld(V(12, 15, -7.0));
      const T = [S(23).t0 + 0.1, S(23).t1 - 0.05]; const u = seg(t, T[0], T[1]);
      const door = V(44.6, hnd.y + 2.8, hnd.z - 0.4);
      const toDoor = t >= S(24).t0;
      if (!toDoor) {
        if (u < 0.2) { const k = u / 0.2; hero.root.position.lerpVectors(a, V(sh.x - 0.3, sh.y + 1.6, sh.z + 0.0), k); hero.root.position.y += 1.2 * Math.sin(k * Math.PI); runPose(t, 0.8, u * 20); }
        else { const k = (u - 0.2) / 0.8; const s2 = V(sh.x - 0.3, sh.y + 1.6, sh.z), h2 = V(hnd.x - 0.2, hnd.y + 1.0, hnd.z);
          if (k < 0.78) { hero.root.position.lerpVectors(s2, h2, k / 0.78); hero.root.position.y += 1.2; runPose(t, 1.0, k * 50); } else { const j = (k - 0.78) / 0.22; hero.root.position.lerpVectors(h2, door.clone().add(V(-0.7, 0, 0)), ease.out(j)); hero.root.position.y += 1.5 * Math.sin(j * Math.PI); climbPose(t, 14); } }
        hero.root.rotation.y = Math.PI / 2; hero.setFace(u > 0.2 ? 'joy' : 'smug');
      } else { hero.root.position.copy(door).add(V(-0.7 + 0.0, 0.0 + 0.0, 0)); hero.root.rotation.y = Math.PI / 2; climbPose(t, 3); hero.setFace(t >= S(25).t0 ? 'worried' : 'sus'); if (t >= S(25).t0 + 1.2) { const g = seg(t, S(25).t0 + 1.2, S(25).t1); hero.root.position.y += 0.9 * ease.out(g); climbPose(t, 8); } hero.root.position.x = 44.4; }
    }
  }

  // ---------------- camera ----------------
  const cam = (pos, lk, fov, t, k = 1, aper = 0.002) => {
    const s = shake(t, shakes);
    camera.position.set(pos[0] + s.x * k, pos[1] + s.y * k, pos[2]);
    camera.up.set(Math.sin(s.r * k), 1, 0);
    camera.lookAt(lk[0] + s.x * 0.5 * k, lk[1] + s.y * 0.5 * k, lk[2]);
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    post.focus = Math.hypot(pos[0] - lk[0], pos[1] - lk[1], pos[2] - lk[2]); post.aperture = aper * 0.6; if (!isFinite(post.focus) || [...pos, ...lk].some((v) => !isFinite(v))) console.error("C5NAN seg cam", pos, lk);
  };
  const kitDoor = [44.5, 22, -12];

  function shoot(t) {
    post.impact = 0; post.flash = 0; post.ca = 0; post.blur = 0; post.center = [0.5, 0.45];
    scene.updateMatrixWorld(true);
    const L = (i) => t >= S(i).t0 && t < S(i).t1;
    const mh = headPos(mia, V()); const hh = headPos(hero, V());
    const mx = mp.x, my = mp.y;
    const dy = dh.rotation.y, dside = V(Math.cos(dy), 0, -Math.sin(dy)), dfwd = V(Math.sin(dy), 0, Math.cos(dy));
    if (L(0)) { const u = U(0, t); cam([mx + 15 - u * 2, my + 17, 14], [mx + 1.5, my + 15.5, 2], 36, t, 0.3, 0.004); }
    else if (L(1)) { const u = U(1, t); cam([mx - 8 - u * 2, my + 24, 52 - u * 4], [mx + 9, my + 14, 0], 40, t, 0.4); }
    else if (L(2)) { const u = U(2, t); cam([lerp(22, 12, u), lerp(26, 20, u), lerp(52, 44, u)], [-8, 12, 0], lerp(46, 42, u), t, 0.4); }
    else if (L(3)) { const u = U(3, t); cam([mh.x + 13 - u * 2, mh.y + 2.5, mh.z - 24 + u * 2], [mh.x - 0.4, mh.y - 1.2, mh.z], 32, t, 0.3, 0.003); }
    else if (L(4)) { const u = U(4, t); const kh = headPos(kid, V()); cam([kh.x + 0.5 + u * 0.3, kh.y + 0.1, kh.z + 6.5 - u * 0.8], [kh.x, kh.y, kh.z], 28, t, 0.3, 0.003); }
    else if (L(5)) { const u = U(5, t); cam([lerp(3, 1, u), 14, -3.5], [-14, 11.8, -7], 38, t, 0.4, 0.003); post.ca = 0.2 * (1 - clamp01((t - S(5).t0) / 0.3)); }
    else if (L(6)) { const u = U(6, t); cam([lerp(-22, -17, u), 13, 42 - u * 4], [-31, 16.5 + u, 14], 34, t, 0.3, 0.004); post.blur = 0.04; }
    else if (L(7)) { const u = U(7, t); cam([lerp(14, 18, u), 22, 27 - u * 2], [3, 12, 7], 40, t, 0.35, 0.003); }
    else if (L(8)) { const u = U(8, t); const e = ease.out(u); cam([hp.x + 3.2 - e, hp.y + 6.5 - e * 2, hp.z - 10 + e * 2.5], [hp.x - 0.6, hp.y + 1.6, hp.z + 0.4], lerp(34, 28, e), t, 0.2, 0.003); }
    else if (L(9)) { const u = U(9, t); const mm = V().lerpVectors(hp, mh, 0.45); cam([mm.x + 7.5 - u, mm.y + 2.5, mm.z - 13], [mm.x - 0.6, mm.y + 0.6, mm.z], 30, t, 0.25, 0.003); }
    else if (L(10)) { const u = U(10, t); cam([hh.x + 3.6 - u * 0.5, hh.y + 0.5, hh.z - 6 + u * 0.6], [hh.x - 1.2, hh.y + 0.7, hh.z + 0.3], 28, t, 0.15, 0.0035); }
    else if (L(11)) { const u = U(11, t); cam([mh.x - 2.5 + u * 0.5, mh.y + 0.4, mh.z - 16 + u * 2], [mh.x, mh.y - 0.4, mh.z], 28, t, 0.2, 0.0035); post.blur = 0.05; }
    else if (L(12)) { const u = U(12, t); cam([mh.x + 10, mh.y - 8 + u * 2, mh.z - 20 + u * 2], [mh.x, mh.y + 1.5, mh.z], 44, t, 0.4); }
    else if (L(13)) { const u = U(13, t); cam([lerp(14, 12, u), 30 - u * 8, 44 - u * 6], [lerp(-14, mx, u), 11, lerp(-8, mz(), u)], 46, t, 0.5); post.blur = 0.1 * Math.sin(u * 3); }
    else if (L(14)) { const u = U(14, t); cam([mx + 28, my + 12, 44], [mx - 2, my + 11, 0], 42, t, 0.4); }
    else if (L(15)) { const u = U(15, t); cam([mx - 10 + u * 3, my + 5, 24], [mx - 3, my + 12, 0], 52, t, 0.9); post.ca = 0.25 * Math.max(0, 1 - (t - tThump) / 0.4) * (t > tThump ? 1 : 0); post.impact = t > tThump && t < tThump + 0.07 ? 1 : 0; }
    else if (L(16)) { const u = U(16, t); cam([lerp(-34, -26, u), lerp(34, 28, u), lerp(66, 58, u)], [mx + 6, 12, mp.z], 44, t, 0.4); post.blur = 0.03; }
    else if (L(17)) { const u = U(17, t); const cx = -35, cy = 34; cam([cx + 12 - u * 4, cy - 9, -16], [cx, cy - 1, -44.4], lerp(30, 24, u), t, 0.25, 0.003); }
    else if (L(18)) { const u = U(18, t); const k = ease.expo ? ease.expo(clamp01((t - tHead) / 0.4)) : 1; cam([-2, 24, 64], [lerp(14, 24, u), 13, -4], 56 - 6 * k, t, 0.5); post.flash = t > tHead && t < tHead + 0.12 ? 0.5 : 0; post.ca = 0.35 * Math.max(0, 1 - (t - tHead) / 0.5) * (t > tHead ? 1 : 0); post.impact = t > tHead && t < tHead + 0.07 ? 1 : 0; }
    else if (L(19)) { const u = U(19, t); const kh = headPos(kid, V()); const d = V(kh.x - mp.x, 0, kh.z - mp.z).normalize(); cam([kh.x + d.x * 3 + d.z * 13, kh.y + 5.5, kh.z + d.z * 3 - d.x * 13], [kh.x, kh.y - 0.3, kh.z], 30, t, 0.3, 0.003); }
    else if (L(20)) { const u = U(20, t); cam([lerp(28, 33, u), 12, -38], [44.5, lerp(16, 20, u), -12], 46, t, 0.5, 0.003); }
    else if (L(21)) { const u = U(21, t); cam([lerp(30, 34, u), 17, 26 - u * 3], [36, 8, -11], 44, t, 0.4); }
    else if (L(22)) { const u = U(22, t); const wh = headPos(woman, V()); cam([wh.x + 1.0 - u * 0.4, wh.y + 0.15, wh.z + 5.2 - u * 0.6], [wh.x, wh.y, wh.z], 27, t, 0.3, 0.003); }
    else if (L(23)) { const u = U(23, t); const hx = hp.x, hy = hp.y; if (u < 0.4) cam([22, 15, -33], [36, 11, -10], 42, t, 0.45, 0.003); else cam([lerp(30, 34, u), hy + 3, -34], [hx + 3, hy + 1.5, -12.4], 36, t, 0.45, 0.003); post.blur = 0.04; }
    else if (L(24)) {
      const gEnd = S(24).t0 + 0.62 * (S(24).t1 - S(24).t0); const gu = seg(t, S(24).t0, gEnd);
      if (t < gEnd) { cam([lerp(-18, -14, gu), 14, -14], [9, 9, 34], 52, t, 0.35, 0.003); }
      else { const k = seg(t, gEnd, S(24).t1); cam([lerp(30, 34, k), 14, -36], [43, 15.5, -12.2], lerp(40, 32, k), t, 0.35, 0.003); post.ca = 0.1; }
    }
    else { const u = U(25, t); if (u < 0.5) { const k = u / 0.5; cam([-35 + 6 - k * 2, 30, -22], [-35, 34, -44.4], 28 - k * 4, t, 0.2, 0.003); } else { const k = (u - 0.5) / 0.5; const hy = hp.y; cam([lerp(32, 37, k), hy + lerp(3, 4, k), lerp(-34, -28, k)], [44.6, hy + lerp(4, 5.5, k), -12.4], lerp(34, 26, k), t, 0.3, 0.003); post.ca = 0.4 * seg(t, S(25).t1 - 0.5, S(25).t1); post.blur = 0.1 * k; } }
  }
  const mz = () => mp.z;

  // ---------------- update ----------------
  function update(t) { try { update0(t); } catch (e) { console.error('C5ERR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')); throw e; } }
  function update0(t) {
    const ph = phaseOf(t);
    world.show(ph === 'room' ? 'miaRoom' : ph === 'kitchen' ? 'kitchen' : ph === 'garden' ? 'garden' : '');
    stairs.visible = ph === 'stairs'; ex.visible = true;
    // lighting
    if (ph === 'garden') { world.tune.dawn(); scene.background.set('#f7b9a0'); }
    else if (ph === 'kitchen') { world.tune.night(); world.hemi.intensity = 0.95; world.hemi.color.set('#aebcf5'); world.fill.intensity = 330; world.fill.color.set('#ffd9a8'); scene.background.set('#2a2f66'); world.sun.intensity = 0.8; }
    else if (ph === 'room') { world.tune.night(); world.hemi.intensity = 0.8; world.hemi.color.set('#f4c6ec'); world.fill.intensity = 120; world.fill.color.set('#ffb8e6'); world.sun.intensity = 0.7; scene.background.set('#3a2a5e'); }
    else { world.tune.night(); world.hemi.intensity = 0.8; scene.background.set('#1b2250'); world.fill.intensity = 200; }
    // clock
    clockH.setTime(5, t < S(17).t0 ? 30 : t < S(25).t0 ? 30 + 0.6 * seg(t, S(17).t0, S(24).t1) : 58);
    // posing
    gruff.root.visible = ph === 'garden'; bell.visible = ph === 'garden';
    if (ph === 'garden') {
      mia.root.visible = false; // not shown in garden
      const gu = seg(t, S(24).t0, S(24).t0 + 0.62 * (S(24).t1 - S(24).t0));
      gruff.resetPose(); gruff.root.position.set(8, 0, 30.8); gruff.root.rotation.y = 0; gruff.applyIdleBreathing(t, 5); gruff.setFace('happy');
      const press = Math.max(0, Math.sin(clamp01((gu - 0.15) / 0.2) * Math.PI)) + Math.max(0, Math.sin(clamp01((gu - 0.55) / 0.2) * Math.PI));
      gruff.joints.rightArm.rotation.set(-1.45 - 0.05 * press, 0, 0.0); gruff.joints.torso.rotation.x = 0.05 * press;
      const gh = hand(gruff, 'rightArm', 0.72, V()); bell.position.set(gh.x, gh.y, 38.3); bellGlow.position.set(gh.x, gh.y, 36); bellGlow.intensity = press > 0.3 ? 40 : 0;
      hero.root.visible = false; dolls.forEach(([a]) => (a.root.visible = false)); dh.visible = false; tray.visible = false; dhLegs.forEach((l) => (l.visible = true));
      hlQuad.material.opacity = 0; hlLight.intensity = 0; lockGlow.intensity = 0; notes.forEach((n) => (n.visible = false)); zs.forEach((n) => (n.visible = false)); sparks.forEach((n) => (n.visible = false));
      shoot(t); if (DBG.includes('g')) console.error('C5G cam=' + camera.position.toArray().map((x) => x.toFixed(1)) + ' gruffHead=' + headPos(gruff, V()).toArray().map((x) => x.toFixed(1)) + ' scale=' + gruff.root.scale.x + ' fov=' + camera.fov);
      return;
    }
    mia.root.visible = true; hero.root.visible = true; dolls.forEach(([a]) => (a.root.visible = true));
    pose(t, ph);
    // props
    notes.forEach((n, i) => { const on = t < S(2).t0 + 3 && (t < S(1).t0 + 2.5 || t >= S(2).t0) && ph !== 'kitchen'; n.visible = on; if (on) { const u = ((t * 0.35 + i / notes.length) % 1); mia.joints.head.getWorldPosition(mid); n.position.set(mid.x + Math.sin(u * 6 + i * 2) * 3.4, mid.y + 1 + u * 7, mid.z + 1.5 + Math.cos(i * 2) * 1.5); n.material.opacity = 1 - u; n.scale.setScalar(1.6 + (i % 3) * 0.4); } });
    sleepyZ(mia, t, t >= S(0).t0 && t < S(1).t0 + 1);
    // tea sparks
    const pour = t >= S(7).t0 + 0.5 && t < S(8).t0 + 0.2; sparks.forEach((p, i) => { p.visible = pour; if (!pour) return; const u = ((t * 1.3 + i / sparks.length) % 1); const hnd = hand(mia, 'rightArm', 0.74, V()); const cup = V(8 - 5 + 0.6, 14.5, 7.0); p.position.set(lerp(hnd.x, cup.x, u) + Math.sin(i * 3) * 0.3, lerp(hnd.y, cup.y, u * u), lerp(hnd.z, cup.z, u)); p.material.opacity = 0.9 * Math.sin(u * Math.PI); });
    // headlights: sweep across the back wall + light
    const hu = seg(t, tHead - 0.3, S(19).t0 + 1.2); const hlOn = ph === 'kitchen' && t > tHead - 0.3 && t < S(19).t0 + 1.8;
    hlQuad.visible = hlOn; hlQuad.material.opacity = hlOn ? 0.75 * Math.sin(clamp01(hu) * Math.PI) : 0; hlQuad.position.set(lerp(-50, 40, hu), 24 + hu * 3, -43); hlQuad.rotation.z = 0.2;
    hlLight.position.set(lerp(-30, 40, hu), 22, 50); hlLight.intensity = hlOn ? 900 * Math.sin(clamp01(hu) * Math.PI) : 0;
    lockGlow.intensity = ph === 'kitchen' && t >= S(20).t0 && t < S(20).t1 ? 30 : 0; lockGlow.position.set(41, 22, -12);
    shoot(t);
    if (DBG.includes('p')) { const f = (v) => v.toArray().map((x) => x.toFixed(1)).join(','); console.error('C5DBG t=' + t.toFixed(1) + ' mia=' + f(mp) + ' head=' + f(headPos(mia, V())) + ' hand=' + f(hand(mia, 'rightArm', 0.72, V())) + ' sh=' + f(shoulder(mia, 'rightArm', V())) + ' hero=' + f(hp) + ' cam=' + f(camera.position)); }
  }
  update(0);
  return { scene, camera, update, post, dof: true };
}
