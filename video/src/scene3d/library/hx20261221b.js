// "In this town, if you're weak, you go UP": a giant balance scale in a sunset harbour. The farmer is thrown up, Hussly jumps up to him.
// 0 rule | 1 Champion taunts | 2 "He's with me" | 3 walk, leap, SLAM (+3.1) | 4 "Drop EVERYTHING" | 5 loot rains, nothing moves, galaxy
// 6 "Please don't get off" | 7 "You don't need me" | 8 Hussly steps off, scale stays; farmer hops: Champion catapulted into the sea; fist bump
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake, makeShockwave, makeDebris, makeCrack, makeAuraFlames } from '../story/fx.js';
import { makeAuraKit } from '../story/aura_kit.js';
import { makeMouth, talkFace } from '../story/talk.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, width / height, 0.05, 500);
  const N = 9, SEG = timings?.segments?.length >= N ? timings.segments : Array.from({ length: N }, (_, i) => ({ t0: i * 3, t1: i * 3 + 3 }));
  const S = (i) => SEG[i];
  const mouth = makeMouth(timings);
  const K = makeAuraKit(THREE, RoundedBoxGeometry, scene);
  const L = K.night({ top: '#10294f', low: '#ff8a45', fog: '#6b3f55', near: 28, far: 120 });
  L.key.color.set('#ffdcae'); L.rim.color.set('#43e0ff');
  const floor = K.floor({ w: 26, z0: -10, z1: 24, color: '#c2a98c' }); K.street({ z0: -8, z1: 24, x: 13 });

  let sd = 991; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
  const gold = mat('#e3ad3c', { metalness: 0.75, roughness: 0.3, emissive: '#6b3a00', emissiveIntensity: 0.55 }), bronze = mat('#8a5a2c', { metalness: 0.7, roughness: 0.42, emissive: '#2a1400', emissiveIntensity: 0.4 }), iron = mat('#3c4050', { metalness: 0.7, roughness: 0.4 }), wood = mat('#6e4426', { roughness: 0.9 }), stone = mat('#8d7f78', { roughness: 0.85 });
  const put = (p, geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const box = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, r), cyl = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n);

  // ---------- harbour: sea, pier posts, lighthouse, sailing ships ----------
  const sea = put(scene, new THREE.PlaneGeometry(400, 200), mat('#14586e', { metalness: 0.55, roughness: 0.28 }), 0, -0.25, -110, -Math.PI / 2); sea.castShadow = false;
  const waves = Array.from({ length: 150 }, (_, i) => { const m = put(scene, box(0.5 + rnd() * 1.8, 0.02, 0.07, 0.01), new THREE.MeshBasicMaterial({ color: i % 3 ? '#ff9d5c' : '#9fe6ff', transparent: true, opacity: 0.55 }), (rnd() - 0.5) * 60, -0.22, -11 - rnd() * 55); m.castShadow = false; return m; });
  for (let x = -14; x <= 14; x += 2) { put(scene, cyl(0.16, 0.19, 1.1, 12), wood, x, 0.3, -10.2); put(scene, new THREE.SphereGeometry(0.19, 10, 8), bronze, x, 0.9, -10.2); }
  { const lh = new THREE.Group(); lh.position.set(11, 0, -48); scene.add(lh); for (let i = 0; i < 6; i++) put(lh, cyl(1.5 - i * 0.14, 1.64 - i * 0.14, 2.2), mat(i % 2 ? '#c2413a' : '#f1e3cf'), 0, 1.1 + i * 2.2, 0); put(lh, cyl(0.8, 0.8, 1.2), K.glow('#ffe39a', 1.4), 0, 13.8, 0); put(lh, new THREE.ConeGeometry(1.2, 1.3, 20), mat('#7a2a2a'), 0, 15, 0); put(lh, cyl(3.5, 4.5, 1), stone, 0, 0, 0); }
  for (const [x, z, s] of [[-13, -40, 1.1], [3, -62, 1.3], [-28, -70, 1]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); put(g, box(7, 1.5, 2.4, 0.5), wood, 0, 0.3, 0); for (const [dx, h] of [[-1.6, 7], [1.5, 8.4]]) { put(g, cyl(0.12, 0.15, h, 8), wood, dx, h / 2, 0); put(g, box(2.6, h * 0.5, 0.15, 0.06), mat('#e9d8bd'), dx, h * 0.62, 0.15); } }

  // ---------- the scale ----------
  const PY = 6.4, ARM = 2.9, CH = 4.0, T0 = 0.56;
  const base = new THREE.Group(); base.position.set(0, 0, -0.9); scene.add(base);
  put(base, cyl(1.25, 1.5, 0.45), stone, 0, 0.22, 0); put(base, cyl(0.85, 1.0, 0.45), bronze, 0, 0.66, 0); put(base, cyl(0.26, 0.42, PY - 0.6), bronze, 0, (PY - 0.6) / 2 + 0.8, 0);
  for (const y of [1.6, 3.4, 5.2]) put(base, new THREE.TorusGeometry(0.4, 0.09, 10, 24), gold, 0, y, 0, Math.PI / 2);
  put(scene, new THREE.OctahedronGeometry(0.5), K.glow('#ffb547', 1.6), 0, PY + 1.15, -0.5); put(scene, new THREE.TorusGeometry(0.75, 0.09, 10, 40), gold, 0, PY + 1.15, -0.55);
  const beam = new THREE.Group(); beam.position.set(0, PY, -0.5); scene.add(beam);
  put(beam, box(ARM * 2, 0.3, 0.34, 0.12), gold, 0, 0, 0); for (const s of [-1, 1]) { put(beam, new THREE.SphereGeometry(0.28, 20, 14), bronze, s * ARM, 0, 0); put(beam, box(ARM * 0.75, 0.12, 0.38, 0.05), bronze, s * ARM * 0.5, 0.2, 0); }
  put(beam, cyl(0.42, 0.42, 0.55), bronze, 0, 0, 0, Math.PI / 2);
  const link = new THREE.CylinderGeometry(0.045, 0.045, 1, 8), UP = new THREE.Vector3(0, 1, 0);
  const mkPan = () => { const g = new THREE.Group(); scene.add(g); put(g, cyl(1.65, 1.35, 0.26, 40), bronze, 0, -0.02, 0); put(g, cyl(1.58, 1.58, 0.06, 40), gold, 0, 0.11, 0); put(g, new THREE.TorusGeometry(1.64, 0.07, 10, 48), gold, 0, 0.13, 0, Math.PI / 2);
    const chains = [[-1.45, -0.7], [1.45, -0.7], [0, -1.55]].map(([x, z]) => ({ x, z, m: put(scene, link, gold, 0, 0, 0) })); return { g, chains }; };
  const panL = mkPan(), panR = mkPan(), top = { l: new THREE.Vector3(), r: new THREE.Vector3() };
  const va = new THREE.Vector3(), vb = new THREE.Vector3();
  const setScale = (th) => { beam.rotation.z = -th; // th > 0: left pan high
    for (const [p, s, k] of [[panL, -1, 'l'], [panR, 1, 'r']]) { const ex = s * ARM * Math.cos(th), ey = PY - s * ARM * Math.sin(th), py = ey - CH; p.g.position.set(ex, py, 0); top[k].set(ex, py + 0.14, 0);
      for (const c of p.chains) { va.set(ex + c.x, py + 0.1, c.z); vb.set(ex, ey, -0.5).sub(va); const len = vb.length(); c.m.position.copy(va).addScaledVector(vb, 0.5); c.m.scale.y = len; c.m.quaternion.setFromUnitVectors(UP, vb.normalize()); } } };

  // ---------- cast ----------
  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  hero.root.traverse((o) => { const m = o.material; if (o.isMesh && m?.color && !m.map && m.color.getHSL({}).l > 0.75) { o.material = m.clone(); o.material.color.set('#8f94a6'); } });
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.root.scale.setScalar(0.9);
  const champ = K.fabric(avatarKit.createAvatar({ skin: '#c68642', shirt: '#7d1f30', pants: '#2a2138', shoe: '#d6a23a', shirtStyle: 'sweater', longSleeve: true, hair: 'short', hairColor: '#17100c' }, { name: 'champ' })); scene.add(champ.root); champ.root.scale.setScalar(1.42);
  { const J = champ.joints, P = champ.parts, cape = mat('#4b1a6e', { side: THREE.DoubleSide, emissive: '#1c0630' });
    put(P.torso, box(1.5, 0.85, 0.16), bronze, 0, 0.35, 0.56); put(P.torso, new THREE.OctahedronGeometry(0.26), mat('#c4122e', { metalness: 0.4, roughness: 0.25, emissive: '#50000c' }), 0, 0.38, 0.72); put(P.torso, box(2.16, 0.34, 1.16), gold, 0, -0.8, 0);
    put(P.torso, box(2.6, 2.9, 0.12), cape, 0, -0.55, -0.72, 0.14);
    for (const k of ['leftArm', 'rightArm']) { put(P[k], new THREE.SphereGeometry(0.72, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), gold, 0, 0.3, 0); put(P[k], box(1.1, 0.4, 1.1), gold, 0, -0.55, 0); }
    const cr = new THREE.Group(); cr.position.set(0, 1.22, 0); J.head.add(cr); put(cr, cyl(0.68, 0.68, 0.3, 28), gold, 0, 0, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; put(cr, new THREE.ConeGeometry(0.15, 0.5, 8), gold, Math.sin(a) * 0.6, 0.36, Math.cos(a) * 0.6); } put(cr, new THREE.OctahedronGeometry(0.13), K.glow('#ff3b3b', 1.4), 0, 0, 0.7); }
  const cloth = ['#2f7f8b', '#d98b3a', '#3f6b46', '#8a3f52', '#4d5b9c', '#c9bfa8'];
  const folk = Array.from({ length: 14 }, (_, i) => { const a = K.fabric(avatarKit.createAvatar({ skin: ['#ffdbac', '#c68642', '#e0ac69', '#8d5524'][i % 4], shirt: cloth[i % 6], pants: ['#2a2430', '#3b2f22', '#1f2937'][i % 3], shoe: '#2a1b12', shirtStyle: i % 2 ? 'sweater' : 'tee', longSleeve: true, hair: ['short', 'ponytail', 'bob', 'afro'][i % 4], hairColor: ['#2b1a10', '#5b3a1a', '#111', '#7a4a20'][(i * 3) % 4] }, { name: 'folk' + i })); scene.add(a.root); const s = i % 2 ? 1 : -1, k = i >> 1; return { a, s, x: s * (5.2 + (k % 4) * 1.15 + (k > 3 ? 0.5 : 0)), z: k > 3 ? -7.6 : -4.6 - (k % 2) * 1.1 }; });

  // ---------- the Champion's "everything": chests, anvils, a throne, a bell, sacks, coins. all land behind and beside them ----------
  const loot = [];
  const thing = (kind) => { const g = new THREE.Group();
    if (kind === 'chest') { put(g, box(0.82, 0.5, 0.55), wood, 0, 0.25, 0); put(g, cyl(0.28, 0.28, 0.82, 16), wood, 0, 0.5, 0, 0, 0, Math.PI / 2); for (const x of [-0.28, 0.28]) put(g, box(0.1, 0.62, 0.6, 0.02), gold, x, 0.33, 0); put(g, box(0.18, 0.2, 0.08, 0.03), gold, 0, 0.45, 0.3); }
    else if (kind === 'anvil') { put(g, box(0.5, 0.18, 0.4), iron, 0, 0.09, 0); put(g, box(0.26, 0.3, 0.26), iron, 0, 0.3, 0); put(g, box(0.85, 0.24, 0.42), iron, 0, 0.55, 0); put(g, new THREE.ConeGeometry(0.14, 0.45, 12), iron, 0.62, 0.55, 0, 0, 0, -Math.PI / 2); }
    else if (kind === 'throne') { put(g, box(1.3, 0.35, 0.8), gold, 0, 0.55, 0); put(g, box(1.3, 2.3, 0.2), gold, 0, 1.6, -0.35); put(g, box(1.0, 1.7, 0.1), mat('#9c1f30'), 0, 1.6, -0.22); for (const x of [-0.6, 0.6]) { put(g, box(0.18, 0.4, 0.18), gold, x, 0.2, 0.25); put(g, new THREE.SphereGeometry(0.17, 14, 10), gold, x, 2.8, -0.35); } }
    else if (kind === 'bell') { put(g, new THREE.LatheGeometry([[0.62, 0], [0.52, 0.12], [0.4, 0.5], [0.34, 0.85], [0.2, 1.0], [0.001, 1.04]].map(([x, y]) => new THREE.Vector2(x, y)), 28), bronze, 0, 0, 0); put(g, new THREE.TorusGeometry(0.17, 0.05, 8, 16), bronze, 0, 1.18, 0); }
    else { put(g, new THREE.SphereGeometry(0.38, 16, 12), mat('#b79a67', { roughness: 0.95 }), 0, 0.32, 0).scale.y = 0.9; put(g, cyl(0.12, 0.18, 0.22, 10), mat('#8b7048'), 0, 0.7, 0); }
    scene.add(g); return g; };
  [['throne', 0, 0, -1.05, 0.8], ['chest', -1.05, 0, -0.55, 0.45], ['chest', 1.05, 0, -0.55, 1.1], ['anvil', -1.1, 0.78, -0.6, 1.5], ['sack', 1.1, 0.75, -0.55, 1.8], ['bell', -1.3, 2.9, -1.15, 2.2], ['chest', -1.0, 1.45, -0.7, 2.5], ['chest', 1.0, 1.4, -0.7, 2.75], ['anvil', 1.15, 2.05, -0.75, 3.05], ['sack', -1.05, 2.1, -0.75, 3.3]].forEach(([k, x, y, z, t], i) => loot.push({ g: thing(k), x, y, z, t, i }));
  const coinG = cyl(0.13, 0.13, 0.045, 14), coins = Array.from({ length: 130 }, (_, i) => { const side = rnd() > 0.5 ? 1 : -1; const c = put(scene, coinG, gold, 0, 0, 0); return { c, x: side * (0.45 + rnd() * 1.0), z: -0.5 + rnd() * 1.2 - (rnd() > 0.6 ? 0.6 : 0), y: rnd() * 0.16, t: 0.15 + rnd() * 3.6, r: rnd() * 6, k: rnd(), i }; });
  // splash
  const drops = Array.from({ length: 90 }, () => ({ m: put(scene, new THREE.SphereGeometry(0.035 + rnd() * 0.05, 8, 6), K.glow('#bfe8f5', 0.85), 0, -9, 0), a: rnd() * 6.283, v: 1 + rnd() * 3.5, u: 4 + rnd() * 8 }));
  const ripple = put(scene, new THREE.TorusGeometry(1, 0.025, 6, 64), K.glow('#9fdcf0', 0.8), 0, -0.18, 0, Math.PI / 2);

  const rocks = K.rocks(110), trails = K.trails(14, '#ffe2b0'), motes = K.motes(220, '#ffd9a0'), gal = K.galaxy({ pos: [20, 29, -45], r: 16 });
  const sky = K.bolts([[[-26, 16, -44], [22, 22, -46], 0.1], [[-18, 30, -46], [-4, 14, -44]], [[18, 32, -46], [6, 14, -44]]], '#fff0d0');
  const wave = makeShockwave(THREE, '#ff3040'), debris = makeDebris(THREE, 46), crack = makeCrack(THREE, '#ff5030'), flames = makeAuraFlames(THREE); scene.add(wave, debris, crack, flames);
  const face = new THREE.PointLight('#fff0e0', 0, 9, 1.3), face2 = new THREE.PointLight('#fff0e0', 0, 9, 1.3), back = new THREE.PointLight('#ff3040', 0, 9, 1.5); scene.add(face, face2, back);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.2, focus: 8, aperture: 0.0006, desat: 0, capY: 0.79 };

  const tLand = S(3).t0 + 3.1, t5 = S(5).t0, t8 = S(8).t0, tOff = t8 + 0.5, tDown = t8 + 1.3, tSlam = t8 + 4.9, tSplash = t8 + 6.6, tBump = t8 + 8.7;
  const SPL = [-1.9, -0.25, -17];
  const kicks = [[tLand, 0.55, 1.3], [t5 + 0.8, 0.14, 0.6], [t5 + 2.2, 0.26, 0.8], [tSlam, 0.45, 1.1], [tSplash, 0.2, 0.6]];
  const cam = (t, p, l, fov) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x, p[1] + s.y, p[2]); camera.up.set(s.r, 1, 0); camera.lookAt(l[0] + s.x * 0.5, l[1] + s.y * 0.5, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const stand = (a, x, y, z, t, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.rotation.set(0, ry, 0); a.root.position.set(x, y, z); a.applyIdleBreathing(t, x * 3); };
  const arms = (a, lx, rx, lz = 0, rz = 0) => { a.joints.leftArm.rotation.set(lx, 0, lz); a.joints.rightArm.rotation.set(rx, 0, rz); };
  const theta = (t) => { if (t < tLand) return T0 + Math.sin(t * 1.3) * 0.012; let th = lerp(T0, -T0, ease.back(clamp01((t - tLand) / 0.4), 1.4)); if (t >= tSlam) th -= 0.13 * ease.back(clamp01((t - tSlam) / 0.3), 3); return th + (t > t5 && t < tOff ? Math.sin(t * 40) * 0.004 * Math.max(0, 1 - Math.abs(t - t5 - 2.2) * 2) : 0); };
  const light = (l, x, y, z, k) => { l.position.set(x, y, z); l.intensity = k; };

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, desat: 0, aperture: 0.0006, capY: 0.79 });
    L.sky.uniforms.dark.value = 0; L.key.intensity = 2.0; L.rim.intensity = 2.0; face.intensity = 0; face2.intensity = 0; back.intensity = 0;
    const th = theta(t); setScale(th);
    const PL = top.l, PR = top.r;
    let galU = 0, boltU = 0, power = 0, liftP = 0, hz = 3, hx = -2.4, flameP = 0;
    hero.root.visible = false;

    // ----- the farmer (always on the left pan) -----
    { const fx = PL.x + lerp(0.05, 0.62, ease.inOut(seg(t, S(3).t0 + 2.1, S(3).t0 + 2.7))), up = t < tLand;
      stand(pal, fx + (up ? Math.sin(t * 36) * 0.012 : 0), PL.y, 0.35, t, up ? 0.12 : -0.12); pal.setFace('worried');
      if (up) { arms(pal, -0.7 + Math.sin(t * 9) * 0.12, -0.7 - Math.sin(t * 9) * 0.12, -0.55, 0.55); pal.joints.head.rotation.set(0.2, Math.sin(t * 2.4) * 0.22, 0.08); pal.setFace('terror'); }
      else if (t < S(4).t0) { pal.setFace('shock'); arms(pal, -0.4, -0.4, -0.3, 0.3); pal.joints.head.rotation.set(0, -0.4, 0); }
      else if (t < S(6).t0) { arms(pal, -0.5, -0.5, -0.25, 0.25); pal.joints.head.rotation.set(-0.3, 0.35, 0); }
      else if (t < S(7).t0) { pal.root.rotation.y = -0.55; arms(pal, -1.0, -1.0, -0.35, 0.35); pal.joints.head.rotation.set(0.05, -0.25, 0.08); pal.setFace(talkFace('worried', mouth(t, 6))); }
      else if (t < t8) { pal.root.rotation.y = -0.6; arms(pal, -0.6, -0.6, -0.25, 0.25); pal.joints.head.rotation.set(0.1, -0.3, 0.06); }
      else {
        const d = t - t8;
        if (d < 2.9) { arms(pal, -2.3, -2.3, -0.2, 0.2); pal.joints.head.rotation.set(0.2, 0, Math.sin(t * 30) * 0.03); pal.setFace('terror'); }
        else if (d < 4.2) { const u = ease.inOut(clamp01((d - 2.9) / 0.4)); arms(pal, lerp(-2.3, -0.2, u), lerp(-2.3, -0.2, u)); pal.joints.head.rotation.set(0.35 * clamp01((d - 3.2) / 0.3) * (1 - clamp01((d - 3.8) / 0.3)), 0, 0); pal.setFace(d < 3.5 ? 'shock' : 'happy'); }
        else if (t < tSlam) { const c = clamp01((d - 4.2) / 0.25), u = clamp01((d - 4.45) / 0.45); pal.root.position.y += Math.sin(Math.PI * u) * 0.55; pal.root.scale.set(0.9 * (1 + 0.08 * c * (1 - u)), 0.9 * (1 - 0.12 * c * (1 - clamp01(u * 4))), 0.9); arms(pal, -0.5 - u, -0.5 - u, -0.3, 0.3); pal.setFace('happy'); }
        else { const e = t - tSlam; pal.root.scale.setScalar(0.9); pal.setFace(e < 0.9 ? 'shock' : 'happy'); arms(pal, -0.2, -0.2); pal.joints.head.rotation.set(e < 2.5 ? -0.2 : 0, e < 2.5 ? Math.PI * 0.18 : 0, 0); }
      }
      if (!(t >= t8 + 4.2 && t < tSlam)) pal.root.scale.setScalar(0.9);
    }

    // ----- the Champion (right pan, then the sky, then the sea) -----
    { const m1 = mouth(t, 1), m4 = mouth(t, 4); let x = PR.x, y = PR.y, z = 0.15;
      stand(champ, x, y, z, t, -0.18); champ.setFace('smug');
      if (t < S(1).t0) { arms(champ, -0.15, -0.15, 0.55, -0.55); champ.joints.head.rotation.set(-0.3, 0.45, 0); }
      else if (t < S(3).t0) { champ.setFace(talkFace('smug', m1)); champ.joints.head.rotation.set(-0.12 + Math.max(0, m1) * 0.05, 0.1, 0); arms(champ, -0.3, -1.9 + Math.sin(t * 3) * 0.12, 0.45, -0.3); }
      else if (t < tLand) { arms(champ, -0.15, -0.15, 0.5, -0.5); }
      else if (t < S(4).t0) { const u = clamp01((t - tLand) / 1.3); champ.root.position.y = PR.y + Math.sin(Math.PI * u) * 2.3; champ.root.rotation.z = Math.sin(Math.PI * u) * 0.35; arms(champ, -2.6 + Math.sin(t * 22) * 0.5, -2.6 - Math.sin(t * 22) * 0.5, 0.4, -0.4); champ.joints.leftLeg.rotation.x = Math.sin(t * 18) * 0.7 * Math.sin(Math.PI * u); champ.joints.rightLeg.rotation.x = -champ.joints.leftLeg.rotation.x; champ.setFace('shock'); }
      else if (t < S(6).t0 && t < t5 + 7.6) { champ.setFace(talkFace('angry', m4)); champ.joints.head.rotation.set(Math.max(0, m4) * 0.06 - 0.05, -0.1, 0); arms(champ, -0.5, t < t5 ? -2.7 : -0.5, 0.6, -0.3); if (t >= t5 + 0.6) { champ.setFace('smug'); arms(champ, -0.3, -0.3, 0.6, -0.6); champ.joints.head.rotation.set(-0.15, -0.2, 0); } }
      else if (t < tSlam) { champ.setFace('shock'); champ.joints.head.rotation.set(0.32, -0.45, 0); arms(champ, -0.9, -0.9, 0.5, -0.5); }
      else if (t < tSplash) { const u = clamp01((t - tSlam) / (tSplash - tSlam)); champ.root.position.set(lerp(x, SPL[0], u), lerp(y, -2.4, u * u) + Math.sin(Math.PI * u) * 7.5, lerp(z, SPL[2], u)); const cp = champ.root.position, seen = t > tSlam + 0.55; champ.root.rotation.set(0, seen ? Math.atan2(-4.5 - cp.x, -2.6 - cp.z) : -0.18, Math.sin(t * 9) * 0.7, 'YXZ'); arms(champ, -2.6, -2.6, 0.9, -0.9); champ.setFace('terror'); }
      else { const e = t - tSplash, rise = ease.back(clamp01((e - 0.5) / 0.6)); champ.root.position.set(SPL[0], lerp(-6, -1.95, rise) + Math.sin(t * 2.5) * 0.08, SPL[2]); champ.root.rotation.set(0, 0, Math.sin(t * 1.7) * 0.07, 'XYZ'); champ.setFace('worried'); arms(champ, -2.2 + Math.sin(t * 6) * 0.4, -2.2 - Math.sin(t * 6) * 0.4, 0.5, -0.5); champ.root.visible = e > 0.5; }
    }

    // ----- loot -----
    const tl = t - t5, fly = t - tSlam;
    loot.forEach((o) => { const dt = tl - o.t + 0.55; o.g.visible = dt > 0 && t < tSlam + 3; if (!o.g.visible) return; const u = clamp01(dt / 0.55), land = Math.max(0, dt - 0.55), b = Math.exp(-land * 9) * Math.sin(land * 28) * 0.1;
      o.g.position.set(PR.x + o.x, PR.y + o.y + (1 - u * u) * 11 + Math.abs(b), o.z); o.g.rotation.set(0, (o.i % 3 - 1) * 0.25, (1 - u) * 0.8 * (o.i % 2 ? 1 : -1));
      if (fly > 0) { const a = o.i * 2.4; o.g.position.x += Math.sin(a) * 6 * fly; o.g.position.y += (13 + (o.i % 4) * 2) * fly - 8 * fly * fly; o.g.position.z -= (4 + (o.i % 3) * 3) * fly; o.g.rotation.x = fly * 6; o.g.rotation.z = fly * 4 * Math.cos(a); } });
    coins.forEach((o) => { const dt = tl - o.t + 0.5; o.c.visible = dt > 0 && t < tSlam + 2.4; if (!o.c.visible) return; const u = clamp01(dt / 0.5); o.c.position.set(PR.x + o.x, PR.y + 0.03 + o.y + (1 - u * u) * 9, o.z); o.c.rotation.set((1 - u) * 9 + o.k * 0.2, o.r, (1 - u) * 5);
      if (fly > 0) { o.c.position.x += Math.sin(o.r) * 5 * fly; o.c.position.y += (7 + o.k * 9) * fly - 8 * fly * fly; o.c.position.z += Math.cos(o.r) * 3 * fly - 2 * fly; o.c.rotation.x = fly * 14; } });
    // splash
    const sp = t - tSplash; drops.forEach((d) => { d.m.visible = sp > 0 && sp < 2; if (!d.m.visible) return; d.m.position.set(SPL[0] + Math.cos(d.a) * d.v * sp * 0.8, -0.2 + d.u * sp - 7 * sp * sp, SPL[2] + Math.sin(d.a) * d.v * sp * 0.8); d.m.scale.set(1, 1 + Math.min(2.2, Math.abs(d.u - 14 * sp) * 0.25), 1); d.m.visible = d.m.position.y > -0.3; });
    ripple.visible = sp > 0; if (sp > 0) { ripple.position.set(SPL[0], -0.18, SPL[2]); ripple.scale.setScalar(1.3 + ((sp * 1.3) % 2.6)); }
    waves.forEach((w, i) => { w.position.x = ((i * 7.31 + t * (0.3 + (i % 5) * 0.08)) % 60) - 30; });

    // ----- townsfolk -----
    folk.forEach((f, i) => { const a = f.a; stand(a, f.x, 0, f.z, t + i, -f.s * 0.45); const J = a.joints; J.head.rotation.x = -0.25;
      if (t < S(3).t0) { a.setFace(i % 3 ? 'happy' : 'smug'); if (i % 3 === 0) arms(a, -2.4 + Math.sin(t * 7 + i) * 0.3, -0.2); }
      else if (t < tSlam) a.setFace('shock');
      else { a.setFace('happy'); const j = Math.abs(Math.sin(t * 6 + i)); a.root.position.y = j * 0.25; arms(a, -2.7, -2.7, -0.3, 0.3); } });

    // ===== shots =====
    if (t < S(1).t0) { // 0: the whole scale. then push up to the farmer
      const tUp = S(0).t1 - 1.2;
      if (t < tUp) { const u = seg(t, 0, tUp); cam(t, mix([-5.6, 1.3, 14.6], [-4.7, 1.5, 13.4], ease.out(u)), [-0.45, 3.8, 0], 48); light(face, -3.5, 6, 4, 14); light(face2, 2.5, 3.2, 4, 14); }
      else { const u = seg(t, tUp, S(1).t0); cam(t, mix([-3.6, 3.9, 7.0], [-3.2, 4.3, 5.6], ease.out(u)), [PL.x + 0.05, PL.y + 1.0, 0], 40); light(face, PL.x - 1, PL.y + 1.8, 3, 9); post.aperture = 0.003; }
    } else if (t < S(2).t0) { // 1: the Champion
      const u = seg(t, S(1).t0, S(2).t0); cam(t, mix([1.3, 1.6, 6.9], [1.6, 1.75, 6.1], u), [PR.x - 0.1, PR.y + 1.75, 0], 40); light(face, PR.x - 1.2, PR.y + 2.6, 3.2, 12); post.capY = 0.81;
    } else if (t < S(3).t0) { // 2: "He's with me."
      const u = seg(t, S(2).t0, S(3).t0); hero.root.visible = true; stand(hero, -2.4, 0, 8.4, t, Math.PI + 0.12); hero.joints.head.rotation.set(-0.08, -0.12, 0); hz = 8.4; power = 0.35; flameP = 0.35;
      cam(t, mix([-1.6, 1.45, 5.4], [-1.8, 1.45, 5.9], u), [-2.4, 1.4, 8.4], 40); light(face, -1.4, 2.3, 6.3, 7); light(back, -3.4, 2, 9.6, 14); post.aperture = 0.004;
    } else if (t < S(4).t0) { // 3: walk, leap, SLAM
      const d = t - S(3).t0; hero.root.visible = true;
      if (d < 1.6) { const u = d / 1.6, z = lerp(8.4, 4.4, u); hz = z; power = 1; liftP = 0.8; flameP = 0.55; hero.resetPose(); hero.root.position.set(-2.4, 0, z); hero.root.rotation.set(0, Math.PI + 0.05, 0); hero.applyWalkCycle(0, { amplitude: 0.42, distanceMeters: 8.4 - z, lean: 0.02 });
        cam(t, [-1.5, 0.55, z - lerp(3.6, 2.9, u)], [-2.45, 1.45, z], 48); light(face, -1.3, 2.0, z - 2, 6); light(back, -3.3, 2.0, z + 1.4, 18); post.aperture = 0.002; }
      else if (t < tLand) { const c = clamp01((d - 1.6) / 0.5), u = clamp01((d - 2.1) / 1.0); hz = lerp(4.4, 0.3, u); hx = lerp(-2.4, PL.x - 0.6, u); power = 1; flameP = 0.3;
        stand(hero, hx, lerp(0, T0 > 0 ? PL.y : 0, u) + Math.sin(Math.PI * u) * 2.2, hz, t, Math.PI * (u < 0.55 ? 1 : lerp(1, 2, ease.inOut((u - 0.55) / 0.45))));
        hero.root.scale.set(1, u > 0 ? 1.06 : 1 - 0.18 * ease.inOut(c), 1); if (u > 0) { arms(hero, -2.6 * Math.sin(Math.PI * u), -2.6 * Math.sin(Math.PI * u)); hero.joints.leftLeg.rotation.x = -1.0 * Math.sin(Math.PI * u); hero.joints.rightLeg.rotation.x = 0.5 * Math.sin(Math.PI * u); } else { arms(hero, 0.6 * c, 0.6 * c); hero.joints.torso.rotation.x = 0.3 * c; }
        const p = hero.root.position; if (d < 2.1) { cam(t, [p.x + 0.9, 0.45, p.z - lerp(3.3, 2.8, clamp01((d - 1.6) / 0.6))], [p.x, 1.35, p.z], 46); light(face, p.x + 1.2, 2.0, p.z - 2, 7); light(back, p.x - 1, 2, p.z + 1.4, 18); }
        else { pal.root.rotation.y = -1.45; pal.joints.head.rotation.set(-0.05, 0.1, 0); cam(t, [-11.2, 5.0, -1.7], mix([-2.3, 3.1, 2.3], [-2.4, 4.6, 0.9], ease.inOut(u)), 50); light(face, p.x - 4, p.y + 3, p.z - 1.5, 6); light(face2, PL.x - 2.5, PL.y + 2.4, -0.5, 7); } light(face2, PL.x - 3, PL.y + 2, 0.5, 9); }
      else if (d < 4.4) { const e = t - tLand; hz = 0.3; hx = PL.x - 0.6; power = 1; liftP = Math.max(0, 1 - e * 0.5); flameP = 1; stand(hero, hx, PL.y, 0.3, t, 0.15); const sq = Math.exp(-e * 6) * 0.2; hero.root.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5);
        cam(t, mix([-0.6, 1.0, 15.0], [-1.0, 1.4, 16.6], ease.out(clamp01(e / 1.3))), [0, 3.9, 0], 52); light(face, PL.x, 3, 4, 16); light(face2, 3, 6, 4, 14);
        post.impact = e < 0.1 ? 1 : 0; post.flash = e >= 0.1 ? Math.max(0, 0.5 - (e - 0.1) * 3) : 0; post.ca = Math.max(0, 1 - e * 1.4); post.blur = Math.max(0, 0.7 - e * 1.8); }
      else { const u = clamp01((d - 4.4) / 1.0); hz = 0.3; hx = PL.x - 0.6; power = 0.6; flameP = 0.7; stand(hero, hx, PL.y, 0.3, t, 0.2); hero.joints.head.rotation.y = 0.3;
        cam(t, mix([-2.1, 1.0, 5.9], [-2.2, 1.15, 5.2], u), [PL.x, PL.y + 1.15, 0.3], 42); light(face, PL.x - 0.8, PL.y + 2, 3, 8); light(back, PL.x - 1.5, PL.y + 2, -1.2, 16); post.aperture = 0.003; }
    } else {
      hero.root.visible = true; hz = 0.3; hx = PL.x - 0.6; power = 0.5; flameP = 0.55; stand(hero, hx, PL.y, 0.3, t, 0.2); hero.root.scale.set(1, 1, 1);
      if (t < t5) { // 4: "Drop EVERYTHING on my side!"
        const u = seg(t, S(4).t0, t5); cam(t, mix([0.9, 3.9, 6.6], [1.3, 4.3, 5.4], ease.out(clamp01(u * 2))), [PR.x, PR.y + 1.95, 0], 42); light(face, PR.x - 1.2, PR.y + 2.6, 3.2, 12); post.capY = 0.82;
      } else if (t < S(6).t0) { // 5: it all rains down. nothing moves
        const d = t - t5;
        if (d < 2.6) { cam(t, mix([0.2, 2.6, 11.2], [0.6, 2.8, 10.2], d / 2.6), [PR.x - 0.3, PR.y + 1.7, 0], 48); light(face, PR.x - 1, PR.y + 2.6, 3.5, 14); post.capY = 0.82; }
        else if (d < 4.8) { const u = (d - 2.6) / 2.2; cam(t, mix([-7.5, 10.5, 13.5], [-4.5, 11.5, 13], ease.inOut(u)), [0, 2.6, -0.8], 48); light(face, -3, 4, 4, 20); light(face2, 3, 7, 4, 18); }
        else if (d < 7.6) { const u = (d - 4.8) / 2.8; galU = clamp01((d - 4.8) / 0.8); boltU = d < 5.8 ? 1 : 0.5 + 0.4 * Math.sin(t * 9); L.sky.uniforms.dark.value = 0.6 * galU; power = 1; liftP = 0.5; flameP = 1;
          cam(t, mix([-6.4, 0.45, 9.6], [-5.6, 0.5, 10.4], u), mix([-0.6, 4.2, 0], [-0.4, 4.6, 0], u), 56); light(face, PL.x - 1, PL.y + 2.2, 3.4, 14); light(face2, 2, 6, 4, 18); light(back, PL.x - 1, 2.5, -1.5, 18); }
        else { const u = clamp01((d - 7.6) / 2.4); cam(t, mix([1.5, 4.6, 6.4], [1.9, 4.9, 5.4], ease.out(u)), [PR.x, PR.y + 1.7, 0], 42); light(face, PR.x - 1.2, PR.y + 2.6, 3.2, 12); post.capY = 0.82; }
      } else if (t < S(7).t0) { // 6: "Please don't get off."
        const u = seg(t, S(6).t0, S(7).t0); hero.root.rotation.y = -0.7; hero.joints.head.rotation.y = 1.0; power = 0.25; flameP = 0.3;
        cam(t, mix([-2.3, 1.95, 5.6], [-2.3, 1.95, 5.0], u), [PL.x, PL.y + 1.05, 0.3], 40); light(face, PL.x, PL.y + 2, 3, 8); post.aperture = 0.003; post.capY = 0.82;
      } else if (t < t8) { // 7: "You don't need me."
        const u = seg(t, S(7).t0, t8); hero.root.rotation.y = 0.35; hero.joints.head.rotation.set(0.02 + Math.sin(t * 5) * (mouth(t, 7) > 0 ? 0.03 : 0), 0.15, 0); power = 0.3; flameP = 0.3;
        cam(t, mix([PL.x - 0.1, PL.y + 1.55, 3.9], [PL.x - 0.2, PL.y + 1.55, 3.4], u), [PL.x - 0.55, PL.y + 1.35, 0.3], 36); light(face, PL.x + 0.2, PL.y + 2, 2.6, 6); light(back, PL.x - 1.8, PL.y + 2, -1, 12); post.aperture = 0.005;
      } else { // 8: he steps off. the scale does not care. the farmer hops
        const d = t - t8, u = clamp01((t - tOff) / (tDown - tOff)); power = 0.2; flameP = 0.25;
        const gx = PL.x - 1.6; hx = lerp(PL.x - 0.6, gx, u); stand(hero, hx, lerp(PL.y, 0, u) + Math.sin(Math.PI * u) * 0.8, lerp(0.3, 2.1, u), t, lerp(0.2, 0.45, u)); if (u > 0 && u < 1) arms(hero, -1.2, -1.2, -0.4, 0.4);
        if (d < 1.7) { cam(t, [-4.4, 1.8, 11.4], [PL.x - 0.7, PL.y + 1.1, 0.8], 44); light(face, PL.x - 0.5, 2.8, 3.5, 12); }
        else if (d < 2.9) { hero.joints.head.rotation.y = 0.25; cam(t, mix([-1.3, 1.6, 17.4], [-1.2, 1.6, 16.8], (d - 1.7) / 1.2), [-0.7, 3.5, 0], 52); light(face, PL.x, 2.8, 4, 14); light(face2, 3, 6, 4, 14); }
        else if (d < 4.2) { const v = (d - 2.9) / 1.3; cam(t, mix([PL.x + 0.2, PL.y + 1.5, 4.6], [PL.x + 0.35, PL.y + 1.5, 4.0], v), [PL.x + 0.62, PL.y + 1.05, 0.35], 38); light(face, PL.x + 0.2, PL.y + 2, 3, 7); post.aperture = 0.004; }
        else if (t < tSlam + 0.55) { const e = t - tSlam; hero.joints.head.rotation.y = 0.3; cam(t, [-1.6, 1.4, 16.6], [-0.6, 3.9, 0], 52); light(face, PL.x, 3, 4, 12); light(face2, 3, 6, 4, 3);
          if (e >= 0) { post.impact = e < 0.07 ? 1 : 0; post.flash = e >= 0.07 ? Math.max(0, 0.35 - (e - 0.07) * 3) : 0; post.ca = Math.max(0, 1 - e * 2); } }
        else if (t < tSplash - 0.15) { champ.root.updateMatrixWorld(true); const p = champ.root.localToWorld(va.set(0, 0.95, 0)); cam(t, [-4.5, 4.2, -2.6], [p.x, p.y, p.z], 42); light(face, p.x - 1, p.y + 3, p.z + 3, 40); face.distance = 14; }
        else if (d < 8.1) { const v = clamp01((t - tSplash + 0.15) / 1.6); cam(t, mix([-2.3, 2.6, -8.2], [-2.1, 2.3, -9.6], ease.out(v)), [SPL[0], 0.9, SPL[2]], 40); light(face, SPL[0] - 1, 2.5, SPL[2] + 3, 16); post.capY = 0.82; }
        else { const v = clamp01((d - 8.1) / 1.9), b = ease.back(clamp01((t - tBump + 0.35) / 0.35));
          const fxp = PL.x - 0.8; pal.root.position.set(fxp, PL.y, 0.6); pal.root.rotation.y = -1.0; pal.joints.head.rotation.set(0, 0.65, 0); pal.joints.leftArm.rotation.set(0, 0, 0); pal.joints.rightArm.rotation.set(-1.05 * b, 0, -0.1); pal.setFace('happy');
          stand(hero, fxp - 1.12, 0, 0.7, t, 1.0); hero.joints.head.rotation.y = -0.55; hero.joints.leftArm.rotation.set(-2.0 * b, 0, 0.1);
          cam(t, mix([-3.2, 1.9, 7.6], [-3.3, 1.8, 6.6], ease.inOut(v)), [fxp - 0.55, 1.45, 0.5], 42); light(face, fxp - 0.6, 2.6, 3.4, 9); post.aperture = 0.0012; post.capY = 0.82; }
      }
    }
    if (!(t > tSlam + 0.55 && t < tSplash - 0.15)) face.distance = 9;

    flames.position.copy(hero.root.position); flames.rotation.y = Math.abs(hero.root.rotation.y) > 1.6 ? Math.PI : 0; flames.userData.update(t, hero.root.visible && !(t >= t8 + 8.1) ? flameP : 0);
    wave.position.set(PL.x, 0.05, 0); wave.userData.update(t, tLand, 8, 0.9); if (t >= tSlam) wave.userData.update(t, tSlam, 7, 0.8);
    debris.position.set(PL.x, 0, 0.5); debris.userData.update(t, tLand, 2.2); if (t >= tSlam) debris.userData.update(t, tSlam, 1.8);
    crack.position.set(PL.x, 0.03, 0.2); crack.userData.update(t, tLand, 7.5);
    if (t > tSlam + 0.55 && t < tSplash - 0.15) debris.visible = false;
    floor.lift(t, -2.4, hz, liftP, 1.3); rocks.update(t, hx, hz, (t >= S(3).t0 && t < S(3).t0 + 1.6) || galU > 0 ? 0.7 : 0, camera.position); trails.update(t, hx, hz, t < S(3).t0 + 1.6 && t >= S(3).t0 ? 1 : 0, post.focus + 0.7); motes.update(t, hx, hz, Math.max(0.3, power));
    gal.update(t, galU); sky.update(t, boltU);
    L.key.position.set(5, 14, 13); L.key.target.position.set(0, 1, 0); L.rim.position.set(-8, 9, -14); L.rim.target.position.set(0, 2, 0);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.35, 0.45, 1.0], exposure: 1.1 };
}
