// "Only the highest aura walks the carpet": gala night, levels float over every head. The farmer (2) steps on it, the champion (87) throws him off,
// Hussly's hidden level counts up to 999. Payoff: the champion becomes the farmer's bouncer, holding the rope against the crowd that wants his photo.
// 0 rule | 1 step | 2 silence, champion strides | 3 "Get OFF" | 4 "Sorry" | 5 "His problem" | 6 DROP (+1.2) | 7 999, galaxy, friends | 8 champion | 9 farmer asks | 10 bouncer payoff
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake } from '../story/fx.js';
import { makeAuraKit } from '../story/aura_kit.js';
import { makeMouth, talkFace } from '../story/talk.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, width / height, 0.05, 500);
  const N = 11, SEG = timings?.segments?.length >= N ? timings.segments : Array.from({ length: N }, (_, i) => ({ t0: i * 3.5, t1: i * 3.5 + 3.5 }));
  const S = (i) => SEG[i], W = timings?.words || [], WT = timings?.times || [];
  const wordT = (re, i, fb) => { for (let k = 0; k < W.length; k++) if (WT[k][0] >= S(i).t0 - 0.01 && WT[k][0] < S(i).t1 && re.test(W[k])) return WT[k][0]; return fb; };
  const mouth = makeMouth(timings);
  const K = makeAuraKit(THREE, RoundedBoxGeometry, scene);
  const L = K.night({ top: '#04121e', low: '#14677a', fog: '#0a2c3b' }), floor = K.floor({ w: 24, z0: -30, z1: 22, color: '#8f95ad' }); K.street({ z0: -26, z1: 24, x: 15 });
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---------- cast ----------
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root);
  const hat = pal.makeHat(); scene.add(hat);
  const champ = K.fabric(avatarKit.createAvatar({ skin: '#c68642', shirt: '#cfa02e', pants: '#f3efe4', shoe: '#2a1b12', shirtStyle: 'tee', longSleeve: true, hair: 'short', hairColor: '#2b1a10', height: 1.5 }, { name: 'champ' })); scene.add(champ.root);
  const cloth = ['#7d2233', '#2f5b8f', '#2d6b46', '#8a5a22', '#5c3b86', '#b9b2a4'];
  const lv = [14, 8, 22, 31, 6, 19, 27, 11, 35, 5, 24, 16, 9, 29, 12, 38, 7, 21, 33, 17, 4, 26, 10, 30];
  const NF = 24;
  const folk = Array.from({ length: NF }, (_, i) => { const a = K.fabric(avatarKit.createAvatar({ skin: ['#ffdbac', '#c68642', '#e0ac69', '#8d5524'][i % 4], shirt: cloth[i % 6], pants: ['#2a2430', '#3b2f22', '#1f2937'][i % 3], shoe: '#2a1b12', shirtStyle: i % 2 ? 'sweater' : 'tee', longSleeve: true, hair: ['short', 'ponytail', 'bob', 'afro'][i % 4], hairColor: ['#2b1a10', '#5b3a1a', '#111', '#7a4a20'][(i * 3) % 4] }, { name: 'folk' + i })); scene.add(a.root); const s = i % 2 ? 1 : -1, row = Math.floor(i / 2) % 2, k = Math.floor(i / 4); return { a, s, row, x: s * (3.35 + row * 1.25 + ((i * 7) % 3) * 0.12), z: 3.2 - k * 2.1 - row * 1.0, lv: lv[i] }; });
  const hOf = (a) => { a.root.updateMatrixWorld(true); return new THREE.Box3().setFromObject(a.root).max.y; };
  const hH = hOf(hero), hF = hOf(pal), hC = hOf(champ);
  const U = pal.height / 5.28 * 1; hat.scale.setScalar(U);

  // ---------- level tags ----------
  const makeTag = () => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    const mk = () => { const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; };
    const tx = mk(), tl = mk(), tr = mk(); tl.repeat.set(0.5, 1); tr.repeat.set(0.5, 1); tr.offset.set(0.5, 0);
    const sp = (m) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, transparent: true, depthTest: false, fog: false })); o.renderOrder = 20; o.visible = false; scene.add(o); return o; };
    const main = sp(tx), a = sp(tl), b = sp(tr); let key = '';
    const o = { main, draw(text, color, sub = 'LV') {
      const k = text + color + sub; if (k === key) return; key = k; g.clearRect(0, 0, 256, 128);
      g.fillStyle = 'rgba(5,9,18,0.86)'; g.beginPath(); g.roundRect(8, 8, 240, 112, 22); g.fill(); g.lineWidth = 7; g.strokeStyle = color; g.stroke();
      g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (sub) { g.font = '800 30px Arial Black, Arial, sans-serif'; g.fillText(sub, 128, 30); }
      g.font = `900 ${text.length > 3 ? 54 : sub ? 76 : 84}px Arial Black, Arial, sans-serif`; g.fillText(text, 128, sub ? 78 : 66);
      tx.needsUpdate = tl.needsUpdate = tr.needsUpdate = true; },
    at(x, y, z, s = 1, on = true, crack = 0) { const w = 1.0 * s, h = 0.5 * s; main.visible = on && crack <= 0; main.position.set(x, y, z); main.scale.set(w, h, 1);
      a.visible = b.visible = on && crack > 0; if (crack > 0) { const f = crack; a.scale.set(w * 0.5, h, 1); b.scale.set(w * 0.5, h, 1); a.position.set(x - w * 0.25 - f * 0.5, y - f * f * 3.2, z); b.position.set(x + w * 0.25 + f * 0.5, y - f * f * 4.2, z); a.material.rotation = f * 1.1; b.material.rotation = -f * 1.5; a.material.opacity = b.material.opacity = Math.max(0, 1 - f * 0.9); } } };
    return o;
  };
  const tHero = makeTag(), tFarm = makeTag(), tChamp = makeTag(); tFarm.draw('2', '#7dffb0'); tChamp.draw('87', '#ffcf4a');
  folk.forEach((f) => { f.tag = makeTag(); f.tag.draw(String(f.lv), '#9fd6ff'); f.hh = hOf(f.a); });

  // ---------- the set: carpet, ropes, gala arch ----------
  const redM = new THREE.MeshStandardMaterial({ color: '#b3122a', roughness: 0.85, metalness: 0.05, emissive: '#3a0510', emissiveIntensity: 0.6 }), goldM = new THREE.MeshStandardMaterial({ color: '#d9a43a', metalness: 0.9, roughness: 0.28, emissive: '#6a3a00', emissiveIntensity: 0.55 }), ropeM = new THREE.MeshStandardMaterial({ color: '#8c1020', roughness: 0.7, emissive: '#400610', emissiveIntensity: 0.5 });
  const tiles = []; for (let z = 15; z > -26; z -= 1) { const g = new THREE.Group(); g.position.z = z - 0.5; const m = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.07, 1.0), redM); m.position.y = 0.035; m.receiveShadow = true; g.add(m); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.085, 1.0), goldM); e.position.set(s * 1.59, 0.04, 0); g.add(e); } scene.add(g); tiles.push(g); }
  const postZ = []; for (let z = 3; z > -25; z -= 3) postZ.push(z);
  const ropes = []; // cylinder chains: sag + a bulge vector for the held rope
  const makeRope = () => { const g = new THREE.Group(), segs = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), ropeM); g.add(m); segs.push(m); } scene.add(g); return segs; };
  const setRope = (segs, A, B, sag = 0.28, bulge = null) => { const p = []; for (let i = 0; i <= 7; i++) { const u = i / 7, s = Math.sin(Math.PI * u); p.push(V3(lerp(A.x, B.x, u) + (bulge ? bulge.x * s : 0), lerp(A.y, B.y, u) - sag * s + (bulge ? bulge.y * s : 0), lerp(A.z, B.z, u) + (bulge ? bulge.z * s : 0))); } segs.forEach((m, i) => { const a = p[i], b = p[i + 1], d = b.clone().sub(a); m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); }); };
  for (const s of [-1, 1]) postZ.forEach((z, i) => { const p = new THREE.Group(); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.07, 14), goldM); base.position.y = 0.04; const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.0, 10), goldM); pole.position.y = 0.55; const ball = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), goldM); ball.position.y = 1.08; p.add(base, pole, ball); p.position.set(s * 1.95, 0, z); scene.add(p); if (i) ropes.push({ s, i, segs: makeRope(), A: V3(s * 1.95, 1.0, postZ[i - 1]), B: V3(s * 1.95, 1.0, z) }); });
  ropes.forEach((r) => setRope(r.segs, r.A, r.B));
  const held = ropes.find((r) => r.s === 1 && r.i === 1); // the rope between the first two right-hand posts
  { const wall = new THREE.Mesh(new THREE.BoxGeometry(46, 13, 1), new THREE.MeshStandardMaterial({ color: '#0b1d29', roughness: 0.8, metalness: 0.2 })); wall.position.set(0, 6.5, -29); scene.add(wall);
    const bt = K.tex(1024, 256, (g, w, h) => { g.fillStyle = '#071823'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e9b84a'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20); const gr = g.createLinearGradient(0, 40, 0, 220); gr.addColorStop(0, '#fff2b0'); gr.addColorStop(1, '#d9902a'); g.fillStyle = gr; g.font = '900 150px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AURA GALA', w / 2, h / 2 + 6); });
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(17, 4.25), new THREE.MeshBasicMaterial({ map: bt, fog: false, toneMapped: false })); ban.position.set(0, 9.5, -28.4); scene.add(ban);
    for (const x of [-9, -6, 6, 9]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 16, 20), goldM); c.position.set(x, 8, -27); c.castShadow = true; scene.add(c); }
    for (let i = 0; i < 4; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(16 - i * 1.4, 0.3, 3), new THREE.MeshStandardMaterial({ color: '#b6b1c4', roughness: 0.6 })); st.position.set(0, 0.15 + i * 0.3, -24.5 - i * 0.7); scene.add(st); } }
  const beams = [[-10, '#fff1c0'], [10, '#a8ecff'], [-5, '#a8ecff'], [5, '#fff1c0']].map(([x, c], i) => { const g = new THREE.Group(), geo = new THREE.ConeGeometry(2.1, 60, 24, 1, true); geo.translate(0, -30, 0); geo.rotateX(Math.PI); const m = new THREE.Mesh(geo, K.add(c, 1, 0.09)); g.add(m); g.position.set(x * 1.5, 0, -16 - (i % 2) * 4); scene.add(g); return { g, i }; });
  const fdot = K.tex(64, 64, (c) => { const q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(0.3, 'rgba(255,255,255,.85)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });
  const flashes = folk.map((f, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fdot, color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.visible = false; scene.add(s); return { s, f, per: 0.9 + ((i * 37) % 11) * 0.13, off: (i * 0.371) % 1 }; });

  const rocks = K.rocks(150), trails = K.trails(16, '#ffd9c4'), motes = K.motes(240, '#ffd0b0'), gal = K.galaxy({ pos: [0, 24, -38], r: 15 }), crack = K.groundBolt('#ffb27a', 6, 10);
  const sky = K.bolts([[[-24, 15, -36], [24, 19, -38], 0.09], [[-20, 27, -38], [-2, 14, -36]], [[20, 28, -38], [4, 13, -36]]], '#ffe0c8');
  const hl = new THREE.PointLight('#cfdcff', 0, 10, 1.5), face = new THREE.PointLight('#ffe9dd', 0, 7, 1.4), ember = new THREE.PointLight('#ff5a2a', 0, 16, 1.3), warm = new THREE.PointLight('#ffcf8a', 0, 14, 1.3);
  const spot = new THREE.SpotLight('#fff0cc', 0, 30, 0.38, 0.6, 1); scene.add(hl, face, ember, warm, spot, spot.target);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.4, focus: 6, aperture: 0.001, desat: 0, capY: 0.79 };

  // ---------- timeline anchors ----------
  const t1 = S(1).t0, tStepW = wordT(/stepped/, 1, t1 + 0.9), t2 = S(2).t0, t3 = S(3).t0, tOff = wordT(/OFF/, 3, t3 + 1.5), t4 = S(4).t0, t5 = S(5).t0, t6 = S(6).t0, tDrop = t6 + 1.2, t7 = S(7).t0, t8 = S(8).t0, t9 = S(9).t0, t10 = S(10).t0;
  const tStomp = t2 + 2.5, tLock = t7 + 2.6, tCrack = t9 - 0.05, tUp = t7 + 4.3, tSurge = t10 + 0.5, tSwap = t10 + 4.6, tEnd = t10 + (S(10).t1 - S(10).t0);
  const kicks = [[tStepW, 0.05, 0.5], [tStomp, 0.22, 0.9], [tOff, 0.3, 0.9], [t6 + 0.4, 0.05, 0.8], [tDrop, 0.5, 1.5], [tLock, 0.25, 1.2], [tCrack, 0.2, 0.8], [tSurge, 0.25, 0.9]];
  const cam = (t, p, l, fov, k = 1) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x * k, p[1] + s.y * k, p[2]); camera.up.set(s.r * k, 1, 0); camera.lookAt(l[0] + s.x * 0.5 * k, l[1] + s.y * 0.5 * k, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const walk = (a, x, z, dist, ry, amp = 0.4) => { a.resetPose(); a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); a.applyWalkCycle(0, { amplitude: amp, distanceMeters: dist, lean: 0.02 }); };
  const still = (a, x, z, t, ry = 0) => { a.resetPose(); a.root.position.set(x, 0, z); a.root.rotation.set(0, ry, 0); a.applyIdleBreathing(t, x * 7 + z); };
  const sit = (a, u) => { const J = a.joints, e = ease.out(clamp01(u)); J.hips.position.y = lerp(J.hips.position.y, 0.62, e); J.leftLeg.rotation.x = -1.45 * e; J.rightLeg.rotation.x = -1.35 * e; J.torso.rotation.x = 0.18 * e; };
  const PI = Math.PI;

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, desat: 0, aperture: 0.0008, capY: 0.79 });
    L.sky.uniforms.dark.value = 0; L.key.intensity = 1.5; L.rim.intensity = 2.2; hl.intensity = 0; face.intensity = 0; ember.intensity = 0; warm.intensity = 0; spot.intensity = 0; hat.visible = false;
    for (const o of [hero.root, pal.root, champ.root]) o.visible = true;
    pal.hat.visible = true; pal.setFace('worried'); champ.setFace('smug');
    let hx = 0, hz = 6, power = 0, galU = 0, boltU = 0, liftP = 0, fr = 0.5, mood = 'idle', surge = 0, heroTag = true;
    const dropU = Math.max(0, t - tDrop);

    // ---- characters by time ----
    // champion
    const cPos = (x, z, ry = 0) => { still(champ, x, z, t, ry); };
    if (t < t2) { cPos(0, -3.4); champ.joints.leftArm.rotation.set(-0.15, 0, 0.5); champ.joints.rightArm.rotation.set(-0.15, 0, -0.5); }
    else if (t < tStomp + 0.05) { const u = (t - t2 - 0.3) / 2.2, k = clamp01(u); const z = lerp(-3.4, 4.3, ease.inOut(k)); walk(champ, lerp(0, -0.25, k), z, z * 0.62, 0, 0.5); champ.setFace('angry'); }
    else if (t < t9) { cPos(-0.25, 4.3, 0); champ.setFace(t < t4 ? 'angry' : t < tDrop ? 'smug' : 'shock'); if (t >= t3 && t < t4) { const w = ease.inOut(clamp01((t - (tOff - 0.3)) / 0.3)) * (1 - ease.inOut(clamp01((t - tOff - 0.25) / 0.4))); champ.joints.rightArm.rotation.set(-1.35 * w - 0.2, 0, -0.3 * w); champ.joints.torso.rotation.y = lerp(0.45, -0.7, ease.out(clamp01((t - (tOff - 0.25)) / 0.3))) * (1 - ease.inOut(clamp01((t - tOff - 0.5) / 0.6))); }
      if (t >= tDrop && t < t8) { const k = ease.out(clamp01(dropU / 0.4)); champ.root.position.z = 4.3 - 0.8 * k; champ.joints.torso.rotation.x = -0.15 * k; champ.joints.leftArm.rotation.set(-0.4 * k, 0, 0.7 * k); champ.joints.rightArm.rotation.set(-0.4 * k, 0, -0.7 * k); }
      if (t >= t8) { champ.root.position.z = 3.5; champ.setFace(t < t9 ? 'angry' : 'panic'); }
      if (t >= t8 && t < t9) { champ.joints.leftArm.rotation.set(-0.9, 0, 0.9); champ.joints.rightArm.rotation.set(-0.9, 0, -0.9); champ.joints.head.rotation.set(0.05 - Math.max(0, mouth(t, 8)) * 0.05, Math.sin(t * 40) * 0.03, 0); } }
    else { const k = ease.inOut(clamp01((t - t9 - 0.1) / 1.0)), x = lerp(-0.25, 0.8, k), z = lerp(3.5, 1.5, k); if (k < 1) { walk(champ, x, z, (t - t9) * 3, lerp(0, PI / 2 * 0.9, k), 0.45); } else { still(champ, 0.8 + Math.sin(t * 38) * 0.015, 1.5, t, PI / 2); champ.joints.torso.rotation.x = 0.28; champ.joints.leftArm.rotation.set(-1.45, 0, 0.12); champ.joints.rightArm.rotation.set(-1.45, 0, -0.12); champ.joints.head.rotation.set(0.35, 0, 0); }
      champ.setFace('panic'); }

    // farmer + hero positions
    const fx = -0.5, fz = 6.0; let farmerOnCarpetZ = fz;
    if (t < t1) { still(pal, -1.9, 8.6, t, PI); pal.joints.head.rotation.set(0.1, Math.sin(t * 2) * 0.1, 0); pal.setFace('worried'); still(hero, -2.9, 8.3, t, PI); }
    else if (t < t2) { const u = clamp01((t - t1 - 0.2) / (tStepW - t1 - 0.2 + 0.25)); const x = lerp(-1.9, fx, ease.inOut(u)), z = lerp(8.6, fz, ease.inOut(u)); if (u < 1) walk(pal, x, z, u * 3.2, PI + 0.2 * (1 - u), 0.35); else { still(pal, fx, fz, t, PI); pal.joints.head.rotation.set(0.45, 0, 0); } pal.setFace('worried'); still(hero, -3.0, 8.3, t, PI); }
    else if (t < tOff) { still(pal, fx, fz, t, PI + (t < t3 ? 0 : 0.05)); pal.joints.head.rotation.set(t < t3 ? 0.2 : -0.1, Math.sin(t * 30) * 0.02, 0); pal.joints.leftArm.rotation.set(-0.6, 0, -0.2); pal.joints.rightArm.rotation.set(-0.6, 0, 0.2); pal.setFace('terror'); still(hero, -3.0, 8.3, t, PI); }
    else if (t < tUp + 1.8) { // thrown off, sitting at the roadside until he gets up
      const d = t - tOff, u = clamp01(d / 0.6), up = clamp01((t - tUp + 0.9) / 0.9);
      const sx = -3.3, sz = 7.6;
      if (u < 1 || t < t4) { const e = ease.out(u); still(pal, lerp(fx, sx, e), lerp(fz, sz, e), t, PI + u * 3.2); pal.root.position.y = Math.sin(PI * u) * 1.5; pal.root.rotation.x = -u * 1.0 * (1 - u) * 3; pal.setFace('terror'); pal.joints.leftArm.rotation.set(-2.4, 0, -0.5); pal.joints.rightArm.rotation.set(-2.4, 0, 0.5); }
      else { still(pal, sx, sz, t, t < t7 + 3.6 ? PI / 2 - 0.3 : PI / 2); sit(pal, 1 - up); pal.setFace(t < t4 ? 'terror' : t < t6 + 1.2 ? 'worried' : 'shock'); pal.joints.head.rotation.set(0.25, 0, 0); pal.joints.leftArm.rotation.set(-0.3, 0, -0.15); pal.joints.rightArm.rotation.set(-0.3, 0, 0.15); }
      if (t >= t4 && t < t5) pal.setFace(talkFace('worried', mouth(t, 4)));
      if (t >= tUp - 0.9) { const k = clamp01((t - tUp) / 1.8); if (t >= tUp) { const x = lerp(sx, -0.75, ease.inOut(k)), z = lerp(sz, 6.4, ease.inOut(k)); if (k < 1) { walk(pal, x, z, k * 3.5, PI - 0.5 * (1 - k)); pal.setFace('worried'); } else still(pal, -0.75, 6.4, t, PI); } }
      // hero
      if (t < t4) still(hero, -3.0, 8.3, t, PI);
      else if (t < t5) { still(hero, -3.6, 9.4, t, PI / 2); hero.joints.head.rotation.set(0.1, 0.1, 0); }
      else if (t < t6 + 1.0) { still(hero, -2.3, 8.5, t, PI); hero.joints.head.rotation.set(0.02, t < t6 ? lerp(0.4, -0.15, ease.inOut(clamp01((t - t5) / 1.5))) : -0.15, 0); }
      else { const d2 = t - tDrop; if (d2 < 0) { const u = clamp01((t - (t6 + 0.5)) / 0.7); if (u > 0) walk(hero, lerp(-2.3, -1.15, ease.inOut(u)), lerp(8.5, 8.1, u), u * 0.9, PI, 0.3); else still(hero, -2.3, 8.5, t, PI); } else { const k = clamp01(d2 / 5.5); walk(hero, lerp(-1.1, 0.05, ease.out(k)), lerp(8.0, 5.7, ease.out(k)), 0.8 + d2 * 0.55, PI, 0.38); hx = hero.root.position.x; hz = hero.root.position.z; } }
    }
    else if (t < t10) { const x = -0.75, z = 6.4; still(pal, x, z, t, PI); pal.joints.head.rotation.set(0.12, 0.35, 0.05); pal.joints.leftArm.rotation.set(-0.4 + Math.sin(t * 8) * 0.04, 0, -0.25); pal.joints.rightArm.rotation.set(-0.4, 0, 0.25); pal.setFace(t >= t9 ? talkFace('worried', mouth(t, 9)) : 'worried'); still(hero, 0.1, 5.7, t, PI); }
    if (t >= tUp + 1.8 && t < t10) { still(hero, 0.1, 5.7, t, PI); hx = 0.1; hz = 5.7; }
    else if (t >= t7 && t < tUp + 1.8 && t >= tDrop) { hx = hero.root.position.x; hz = hero.root.position.z; }
    if (t >= t10) { const k = clamp01((t - t10) / (tEnd - t10)), z0 = 6.0 - k * 5.8, d = (t - t10) * 1.05; walk(pal, -0.55, z0 + 0.4, d, PI, 0.33); pal.joints.head.rotation.set(0.1, 0.12, 0); walk(hero, 0.3, z0 - 0.3, d + 0.5, PI, 0.38); hx = 0.3; hz = z0;
      const wv = ease.inOut(clamp01((t - (tSwap - 0.3)) / 0.35)); if (wv > 0) { pal.joints.rightArm.rotation.set(-2.6 * wv, 0, 0.35 + Math.sin((t - tSwap) * 11) * 0.3 * wv); pal.setFace('happy'); } else pal.setFace('worried'); }

    // hat: on his head, flies off at OFF, lies on the carpet, back on his head when he rises
    if (t >= tOff && t < tUp + 1.2) { pal.hat.visible = false; hat.visible = true; const d = t - tOff, u = clamp01(d / 0.9), e = u; hat.position.set(lerp(fx, -0.1, e), 2.2 * Math.sin(PI * e) * 1.3 + lerp(1.6, 0.06, e * e), lerp(fz, 4.8, e)); hat.rotation.set(0.1 + (1 - e) * 4, e * 6, 0.15); if (u >= 1) hat.rotation.set(0.04, 6, 0.1); }
    const hpos = (a, h, tg) => { const p = a.root.position; tg.at(p.x, p.y + h * (a.root.scale?.y ?? 1) + 0.5, p.z, 1.0); };

    // ---- cameras (one shot per beat) ----
    if (t < t1) { // 0: the carpet, the Champion at the far end, every head wears a number
      const u = seg(t, 0, t1), tA = wordT(/AURA/, 0, 2.0);
      if (t < tA - 0.1) cam(t, mix([-2.6, 1.6, 15.8], [-2.4, 1.6, 14.2], ease.out(seg(t, 0, tA))), [-0.6, 2.0, -3.4], 60);
      else { const v = seg(t, tA - 0.1, t1); cam(t, mix([0.8, 1.0, 5.4], [0.3, 1.4, 2.6], ease.inOut(v)), [0, 2.9, -3.4], 50); post.ca = Math.max(0, 0.7 - (t - tA) * 2); spot.position.set(-4, 14, -1.0); }
      spot.intensity = 70; spot.position.set(-3, 14, 2); spot.target.position.set(0, 1.5, -3.4); mood = 'cam'; fr = 1.6; face.position.set(-1.6, 2.2, 9); face.intensity = 7; hx = -2; hz = 8.5;
    } else if (t < tStepW + 1.1) { // 1: his boot on the carpet, then up to his face
      const v = seg(t, t1, tStepW + 1.1);
      if (t < tStepW + 0.15) cam(t, mix([-1.3, 0.35, 8.3], [-0.9, 0.3, 7.3], ease.out(seg(t, t1, tStepW + 0.15))), [-0.6, 0.12, fz + 0.3], 40);
      else cam(t, mix([-1.9, 1.25, 3.7], [-1.5, 1.3, 3.9], ease.out(seg(t, tStepW + 0.15, tStepW + 1.1))), [fx, 1.35, fz], 36);
      mood = 'cam'; fr = 2.4; face.position.set(-1.4, 2.4, 8); face.intensity = 8; warm.position.set(-0.2, 1.0, 6.5); warm.intensity = 12; hx = fx; hz = fz;
    } else if (t < t2) { cam(t, [-1.5, 1.3, 3.9], [fx, 1.35, fz], 36); mood = 'cam'; fr = 2.4; face.position.set(-1.4, 2.4, 8); face.intensity = 8; hx = fx; hz = fz; }
    else if (t < t3) { // 2: silence. the farmer, then the stride
      const d = t - t2; fr = 0; mood = 'gasp'; hx = fx; hz = fz;
      if (d < 1.5) { cam(t, [-1.7, 1.35, lerp(3.6, 3.9, d / 1.5)], [fx, 1.4, fz], 32); post.aperture = 0.004; face.position.set(-1.6, 2.3, 8); face.intensity = 8; }
      else { const k = clamp01((t - t2 - 0.3) / 2.2); cam(t, mix([-2.5, 0.5, 8.2], [-2.3, 0.6, 7.6], (d - 1.5) / 1.9), [0.0, lerp(1.6, 2.8, k), lerp(-3.4, 4.3, ease.inOut(k)) - 0.3], 54); face.position.set(0, 4, 8); face.intensity = 8; }
      warm.position.set(0, 3, 4); warm.intensity = 9;
    } else if (t < t4) { // 3: low over the farmer's shoulder, up at the Champion
      const u = seg(t, t3, t4); cam(t, mix([-0.95, 0.75, 7.2], [-0.8, 0.9, 6.9], u), [-0.15, hC * 0.82, 4.3], 44); mood = 'laugh'; fr = 2.8; spot.intensity = 70; spot.position.set(-3, 14, 8); spot.target.position.set(-0.25, 1.5, 4.3); face.position.set(-1.8, 3, 7.5); face.intensity = 5; hx = fx; hz = fz; post.capY = 0.8;
    } else if (t < t5) { // 4: he sits at the roadside. Hussly stands next to him
      const u = seg(t, t4, t5); cam(t, mix([-1.2, 0.95, 10.0], [-1.7, 0.95, 9.2], u), [-3.3, 0.85, 7.7], 34); mood = 'laugh'; fr = 2.2; face.position.set(-1.4, 2.2, 9.2); face.intensity = 8; hx = -3.3; hz = 7.6; warm.position.set(-1.8, 1.0, 8.5); warm.intensity = 7; post.aperture = 0.003;
    } else if (t < t6) { // 5: Hussly, calm
      const u = seg(t, t5, t6); if (t < t5 + 1.45) cam(t, mix([-1.8, 1.55, 6.3], [-1.95, 1.5, 6.8], u / 0.6), [-2.3, hH * 0.86, 8.5], 34); else cam(t, mix([-4.3, 0.7, 7.0], [-4.0, 0.75, 7.2], seg(t, t5 + 1.45, t6)), [-2.1, 1.0, 8.5], 40);
      mood = 'gasp'; fr = 0.4; face.position.set(-1.2, 2.4, 6.4); face.intensity = 8; hx = -2.3; hz = 8.5; power = 0.2; post.aperture = 0.003; post.capY = 0.82;
    } else if (t < tDrop) { // 6a: the boot over the carpet edge
      const u = seg(t, t6, tDrop); cam(t, mix([-3.4, 0.4, 7.0], [-3.0, 0.35, 7.1], u), [-1.9, 0.5, 8.3], 42); mood = 'gasp'; fr = 0; face.position.set(-1.8, 1.6, 7); face.intensity = 7; hx = -1.4; hz = 8.2; power = 0.3; ember.position.set(-1.4, 0.4, 8); ember.intensity = 14 * u;
    } else if (t < t7) { // 6b: slow motion walk
      const d = dropU, e = ease.out(clamp01(d / 0.5)); hx = hero.root.position.x; hz = hero.root.position.z; power = 1; liftP = Math.min(1, 0.4 + d * 0.5); mood = 'awe'; fr = 3.2;
      post.flash = Math.max(0, 0.4 - d * 4); post.ca = Math.max(0, 1 - d * 2); post.blur = Math.max(0, 0.8 - d * 2.5); post.impact = d < 0.07 ? 1 : d < 0.14 ? 0 : d < 0.2 ? 0.8 : 0;
      if (d < 1.4) cam(t, mix([-1.2, 0.3, 9.8], [-0.2, 0.55, 8.6], ease.out(d / 1.4)), [hx, 1.0, hz], lerp(34, 52, e)); else if (d < 2.8) cam(t, mix([0.9, 0.35, 3.6], [0.4, 0.4, 4.6], seg(d, 1.4, 2.8)), [hx, 1.1, hz], 50); else cam(t, mix([-0.6, 1.2, 9.4], [-0.2, 1.5, 8.6], seg(d, 2.8, 3.3)), [hx, 1.4, hz - 0.5], 40);
      ember.position.set(hx, 1.2, hz + 1); ember.intensity = 24 * Math.max(0.2, 1 - d * 0.5);
    } else if (t < t8) { // 7: 999, galaxy, aerial, two friends
      const d = t - t7; power = 1; mood = 'awe'; liftP = 0.8; fr = d < 2.6 ? 3 : 0.6; hx = hero.root.position.x; hz = hero.root.position.z;
      if (d < 2.4) cam(t, mix([-0.9, 0.5, 9.4], [-0.4, 0.55, 8.4], d / 2.4), [hx - 0.1, 1.5, hz - 0.7], 46);
      else if (d < 4.1) { const v = d - 2.4; galU = clamp01(v / 0.8); boltU = v < 1 ? 1 : 0.5 + 0.5 * Math.sin(t * 9); L.sky.uniforms.dark.value = 0.8; post.desat = 0.4; post.flash = Math.max(0, 0.3 - v * 2); post.ca = Math.max(0, 0.7 - v * 2); cam(t, [lerp(0.6, -0.4, v / 1.7), 0.5, lerp(10.8, 11.6, v / 1.7)], [0, lerp(9, 13, v / 1.7), lerp(-24, -34, v / 1.7)], 62); hl.position.set(0, 5, 2); hl.intensity = 16 * galU; }
      else if (d < 5.3) { const v = seg(d, 4.1, 5.3); galU = 1; boltU = 0.6; L.sky.uniforms.dark.value = 0.8; post.desat = 0.4; cam(t, mix([-3, 15, 18], [-1.2, 7, 12], ease.inOut(v)), [0, 0, 1], 62); }
      else cam(t, mix([1.4, 1.2, 2.5], [1.0, 1.35, 2.9], seg(d, 5.3, 6.6)), [-0.15, 1.6, 6.0], 46);
      if (d >= 2.4) { galU = galU || 1; L.sky.uniforms.dark.value = 0.8; } ember.position.set(hx, 1.5, hz + 1); ember.intensity = 18; post.flash = Math.max(post.flash, Math.max(0, 0.5 - Math.abs(t - tLock) * 5));
      if (d >= 5.3) { hl.position.set(0, 5, 7); hl.intensity = 6; warm.position.set(0.5, 1.6, 4.4); warm.intensity = 7; }
    } else if (t < t9) { // 8: the Champion's face
      const u = seg(t, t8, t9); hx = 0; hz = 4; mood = 'awe'; fr = 0; power = 0.6; liftP = 0.5; cam(t, mix([2.4, hC * 0.8, 6.4], [2.1, hC * 0.8, 5.9], u), [-0.2, hC * 0.82, 3.5], 38, 0.6); post.capY = 0.82; spot.intensity = 70; spot.position.set(-3, 14, 9); spot.target.position.set(-0.25, 1.5, 3.5); face.position.set(1.2, 3, 7); face.intensity = 7; ember.position.set(0.5, 2, 6); ember.intensity = 12;
    } else if (t < t10) { // 9: the farmer, shy, next to Hussly
      const u = seg(t, t9, t10); cam(t, mix([-2.5, 1.45, 3.9], [-2.1, 1.5, 3.9], u), [-0.6, 1.5, 6.2], 34); hx = -0.3; hz = 6; mood = 'awe'; fr = 0; power = 0.5; hl.position.set(1.5, 3, 4.5); hl.intensity = 5; face.position.set(-2, 2.4, 8); face.intensity = 7; post.aperture = 0.003; post.capY = 0.82;
    } else { // 10: bouncer payoff
      const d = t - t10, zz = hz; mood = 'cheer'; fr = 3.5; power = 0.5; liftP = 0.3; surge = 1;
      if (d < 1.8) cam(t, mix([-2.6, 6.8, 9.0], [-1.4, 5.6, 6.6], d / 1.8), [0.9, 0.8, 2.2], 50);
      else if (d < 4.4) { const v = seg(d, 1.8, 4.4); cam(t, mix([-0.9, 0.85, zz - 5.0], [-1.0, 0.9, zz - 4.4], v), [-0.1, 1.2, zz + 1.2], 46); }
      else if (d < 6.3) { cam(t, [-0.4, 1.15, zz - 2.7], [-0.45, 1.45, zz + 0.4], 36); post.aperture = 0.003; post.capY = 0.82; }
      else { cam(t, mix([-1.3, 2.1, 7.0], [-1.2, 2.2, 6.6], seg(d, 6.3, 7.4)), [0.5, 1.7, 0.5], 62); }
      hl.position.set(0, 4, zz - 2); hl.intensity = 5; face.position.set(-0.5, 2.5, zz - 4); face.intensity = 6; warm.position.set(1, 2, zz - 1); warm.intensity = 6; spot.intensity = 70; spot.position.set(0, 14, zz - 6); spot.target.position.set(-0.2, 1, zz);
    }

    // ---- tags ----
    const hv = t < tDrop ? null : t >= tLock ? 999 : Math.max(1, Math.floor(999 * Math.pow((t - tDrop) / (tLock - tDrop), 3.2)));
    if (hv === null) tHero.draw('???', '#b98cff', ''); else tHero.draw(String(hv), hv < 87 ? '#9fd6ff' : '#ffcf4a', hv >= 999 ? 'LV' : 'LV');
    const lift = Math.max(0, 1 - Math.abs(t - tLock) * 3) * 0.0; void lift;
    { const p = hero.root.position, s = t >= tLock ? 1.25 : 1.2, j = t >= tLock && t < tLock + 0.5 ? Math.sin(t * 60) * 0.03 : 0; tHero.at(p.x + j - (t >= tSwap ? 0.28 : 0), hH + 0.45 + (t >= tLock ? 0.1 : 0), p.z, s, heroTag); }
    { const p = pal.root.position; const sw = t >= tSwap; if (sw) tFarm.draw('999', '#ffcf4a', 'FRIEND OF'); else tFarm.draw('2', t < t1 + 1 ? '#7dffb0' : '#ff6a6a'); const j = t >= t2 && t < tOff ? Math.sin(t * 45) * 0.02 : 0; tFarm.at(p.x + j + (sw ? 0.28 : 0), p.y + hF + (sw ? 0.5 : 0.45), p.z, sw ? 1.2 : 1.0, true); }
    { const p = champ.root.position; tChamp.at(p.x + (t >= t8 && t < t9 ? Math.sin(t * 50) * 0.03 : 0), hC + 0.5 + (t >= tStomp - 0.1 && t < t9 ? 0 : 0), p.z, 1.4, t < t10 || true, t >= tCrack ? Math.min(2.4, t - tCrack) : 0); if (t >= tCrack + 2.4) tChamp.at(0, -9, 0, 1, false); }

    // ---- crowd, flashes, set motion ----
    folk.forEach((f, i) => { const a = f.a, p = f.tag; a.resetPose(); const near = f.s === 1 && f.row === 0 && f.z < 3.4 && f.z > -0.5; const surgeK = surge ? ease.out(clamp01((t - tSurge) / 0.35)) : 0; const sx = f.x - f.s * (near ? surgeK * 0.55 : surgeK * 0.15);
      a.root.position.set(sx, 0, f.z); a.root.rotation.y = -f.s * (1.45 + Math.sin(i) * 0.1); a.applyIdleBreathing(t, i);
      const J = a.joints; if (mood === 'cam') { J.leftArm.rotation.set(-2.1, 0, 0.2); J.rightArm.rotation.set(-1.7 + Math.sin(t * 3 + i) * 0.05, 0, -0.1); a.setFace('happy'); }
      else if (mood === 'gasp') { J.leftArm.rotation.set(-1.2, 0, 0.2); J.rightArm.rotation.set(-1.2, 0, -0.2); a.setFace('shock'); }
      else if (mood === 'laugh') { J.torso.rotation.x = 0.25 + Math.sin(t * 14 + i * 2) * 0.12; J.head.rotation.x = -0.3; a.setFace('joy'); if (i % 2) J.rightArm.rotation.set(-2.0, 0, -0.1); }
      else if (mood === 'awe') { J.leftArm.rotation.set(-1.0, 0, 0.5); J.rightArm.rotation.set(-1.0, 0, -0.5); J.head.rotation.x = -0.2; a.setFace(i % 3 ? 'shock' : 'terror'); }
      else if (mood === 'cheer') { const w = Math.sin(t * 9 + i * 1.7) * 0.25; J.leftArm.rotation.set(-2.9 + w, 0, 0.35); J.rightArm.rotation.set(-2.5 - w, 0, -0.35); J.torso.rotation.x = near ? -0.1 + surgeK * 0.3 : 0; a.setFace('joy'); if (i % 2) J.rightArm.rotation.set(-1.8, 0, -0.1); }
      const c = hOf(a) * 0 + f.hh; p.at(sx, c + 0.4, f.z, 0.62, !(t >= t8 && t < t9)); });
    flashes.forEach(({ s, f, per, off }) => { const ph = ((t * fr) / per + off) % 1, on = fr > 0 && ph < 0.07; s.visible = on; if (on) { s.position.set(f.a.root.position.x - f.s * 0.35, 1.45, f.a.root.position.z); s.scale.setScalar(0.9 + (1 - ph / 0.07) * 0.7); s.material.opacity = 1 - ph / 0.07; } });
    beams.forEach(({ g, i }) => { g.rotation.z = Math.sin(t * 0.5 + i * 1.7) * 0.35 * (i % 2 ? 1 : -1); g.rotation.x = Math.cos(t * 0.4 + i) * 0.25; });
    tiles.forEach((g, i) => { const z = g.position.z, dd = Math.abs(z - hz), w = t >= tDrop ? Math.sin((dd - 7 * (t - tDrop)) * 1.7) * 0.22 * Math.exp(-(t - tDrop) * 0.55) * (dd < 7 * (t - tDrop) + 4 ? 1 : 0.0) * (t < t10 ? 1 : 0.15) : 0; g.position.y = Math.max(0, w); g.rotation.x = Math.cos((dd - 7 * (t - tDrop)) * 1.7) * 0.06 * (w > 0.001 ? 1 : 0); });
    ropes.forEach((r) => { if (r === held) { const bl = t >= tSurge ? 1 : 0; const k = ease.out(clamp01((t - tSurge) / 0.3)); setRope(r.segs, r.A, r.B, 0.28 * (1 - bl * 0.8), V3(-0.55 * k - 0.0, 0.1 * k, 0)); } });
    // the held rope: its middle sits in the Champion's hands
    rocks.update(t, hx, hz, power, camera.position); trails.update(t, hx, hz, power, post.focus + 0.7); motes.update(t, hx, hz, Math.max(0.3, power));
    floor.lift(t, hx, hz, liftP, 1.6); crack.update(t, tDrop, hx, hz, 1.5); gal.update(t, galU); sky.update(t, boltU);
    if (hl.intensity === 0 && power > 0 && hero.root.visible) { hl.position.set(hx - 1.4, 2.6, hz - 1.6); hl.intensity = 9 * power; }
    L.key.position.set(hx + 7, 15, hz + 12); L.key.target.position.set(hx, 1, hz - 2); L.rim.position.set(hx - 6, 9, hz - 14); L.rim.target.position.set(hx, 1, hz);
    spot.target.updateMatrixWorld(); void farmerOnCarpetZ; void hpos;
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.42, 0.5, 1.0], exposure: 1.12 };
}
