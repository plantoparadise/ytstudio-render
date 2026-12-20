// "Nobody touches the King's sword": the farmer hangs his hat on it, then lifts it with one hand. AURA look (aura_kit.js).
// 0 rule | 1 hat | 2 silence, the King comes | 3 "WHO..." | 4 "a fence" | 5 "Give it back" | 6 PULL (drop at +1.3), galaxy, walk
// 7 king stunned | 8 "pretty light" | 9 sword slammed back -> King kneels -> everyone kneels -> hat back on
import { createHusslyGLB } from '../story/hero.js';
import { createFarmer } from '../story/friend.js';
import { ease, seg, lerp, clamp01, shake } from '../story/fx.js';
import { makeAuraKit } from '../story/aura_kit.js';

export async function createScene({ THREE, RoundedBoxGeometry, avatarKit, width, height, timings }) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, width / height, 0.05, 500);
  const N = 10, SEG = timings?.segments?.length >= N ? timings.segments : Array.from({ length: N }, (_, i) => ({ t0: i * 3, t1: i * 3 + 3 }));
  const S = (i) => SEG[i], W = timings?.words || [], WT = timings?.times || [];
  const wordT = (re, i, fb) => { for (let k = 0; k < W.length; k++) if (WT[k][0] >= S(i).t0 - 0.01 && WT[k][0] < S(i).t1 && re.test(W[k])) return WT[k][0]; return fb; };
  const speaking = (t, i) => WT.some(([a, b]) => a >= S(i).t0 - 0.01 && a < S(i).t1 && t >= a && t <= b + 0.03);
  const K = makeAuraKit(THREE, RoundedBoxGeometry, scene);
  const L = K.night({ top: '#080214', low: '#5c1440', fog: '#1d0a30' }), floor = K.floor({ w: 24, z0: -30, z1: 22, color: '#9a8fb0' }); K.street({ z0: -30, z1: 22, x: 11 }); K.castle(-36);

  const hero = await createHusslyGLB(avatarKit, THREE, { name: 'hussly' }); scene.add(hero.root);
  hero.root.traverse((o) => { const m = o.material; if (o.isMesh && m?.color && !m.map && m.color.getHSL({}).l > 0.75) { o.material = m.clone(); o.material.color.set('#8f94a6'); } });
  const pal = createFarmer(avatarKit, THREE, RoundedBoxGeometry); scene.add(pal.root); pal.root.scale.setScalar(0.9);
  const U = pal.height / 5.28 * 0.9, arm = 1.5 * U; // metres per stud, shoulder offset
  const hat = pal.makeHat(); hat.scale.setScalar(U); scene.add(hat);
  const cloth = ['#7d2233', '#2f5b8f', '#2d6b46', '#8a5a22', '#5c3b86', '#b9b2a4'];
  const folk = Array.from({ length: 16 }, (_, i) => { const a = K.fabric(avatarKit.createAvatar({ skin: ['#ffdbac', '#c68642', '#e0ac69', '#8d5524'][i % 4], shirt: cloth[i % 6], pants: ['#2a2430', '#3b2f22', '#1f2937'][i % 3], shoe: '#2a1b12', shirtStyle: i % 2 ? 'sweater' : 'tee', longSleeve: true, hair: ['short', 'ponytail', 'bob', 'afro'][i % 4], hairColor: ['#2b1a10', '#5b3a1a', '#111', '#7a4a20'][(i * 3) % 4] }, { name: 'folk' + i })); scene.add(a.root); const s = i % 2 ? 1 : -1; return { a, s, x: s * (3.0 + ((i * 37) % 5) * 0.42), z: -7 + i * 0.95 }; });
  const king = K.titan({ scale: 1.15 }), guard = K.titan();
  const army = Array.from({ length: 16 }, (_, i) => { const a = K.titan({ lod: 'lo' }); a.s = i % 2 ? 1 : -1; a.row = i >> 1; a.root.rotation.y = -a.s * Math.PI / 2; return a; });

  // the sword: 10 m, black steel with burning runes. origin = grip, blade along +y
  const sword = new THREE.Group(); scene.add(sword);
  { const steel = new THREE.MeshPhysicalMaterial({ color: '#3a3560', metalness: 0.85, roughness: 0.26, clearcoat: 0.6 }), dark = new THREE.MeshStandardMaterial({ color: '#191226', metalness: 0.5, roughness: 0.5 }), rune = K.glow('#ff5a1f', 2.2), gold = new THREE.MeshStandardMaterial({ color: '#c8963a', metalness: 0.85, roughness: 0.3, emissive: '#5a2a00', emissiveIntensity: 0.5 });
    const put = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; sword.add(o); return o; };
    const prof = new THREE.Shape(); prof.moveTo(-0.42, 1); prof.lineTo(-0.36, 8.1); prof.lineTo(0, 9.2); prof.lineTo(0.36, 8.1); prof.lineTo(0.42, 1); prof.closePath();
    const bg = new THREE.ExtrudeGeometry(prof, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.13, bevelSegments: 1 }); put(bg, steel, 0, 0, -0.01);
    put(new THREE.BoxGeometry(0.12, 6.6, 0.25), dark, 0, 4.6, 0);
    for (let i = 0; i < 9; i++) for (const z of [-1, 1]) { const y = 1.7 + i * 0.72; for (const [dx, dy, r, l] of [[[0, 0, 0.5, 0.4], [0.06, 0.1, -0.6, 0.26]], [[0, 0, 0, 0.42], [0, 0.12, 1.1, 0.24]], [[0, 0.1, 0.8, 0.28], [0, -0.1, -0.8, 0.28]]][i % 3]) { const o = put(new THREE.BoxGeometry(0.045, l, 0.02), rune, dx, y + dy, z * 0.135); o.rotation.z = r; o.castShadow = false; } }
    put(new RoundedBoxGeometry(2.9, 0.3, 0.42, 3, 0.1), gold, 0, 0.95, 0); for (const s of [-1, 1]) { put(new THREE.ConeGeometry(0.22, 0.7, 10), gold, s * 1.55, 1.15, 0).rotation.z = -s * 0.5; const lug = put(new THREE.ConeGeometry(0.15, 0.75, 10), gold, s * 0.72, 6.55, 0); lug.rotation.z = -s * (Math.PI / 2 - 0.35) + Math.PI * 0; }
    put(new THREE.CylinderGeometry(0.1, 0.1, 1.9, 12), dark, 0, -0.05, 0); for (let i = 0; i < 7; i++) put(new THREE.TorusGeometry(0.105, 0.02, 6, 16), gold, 0, -0.8 + i * 0.25, 0).rotation.x = Math.PI / 2; put(new THREE.OctahedronGeometry(0.28), rune, 0, -1.15, 0); }
  const planted = (up = 0, tilt = 0) => { sword.visible = true; sword.position.set(0, 8.05 + up, 0); sword.rotation.set(0, 0, Math.PI + tilt); };

  const rocks = K.rocks(170), trails = K.trails(18, '#ffd9c4'), motes = K.motes(280, '#ffd0b0'), gal = K.galaxy({ pos: [0, 20, -38], r: 15 }), crack = K.groundBolt('#ffb27a', 6, 10);
  const sky = K.bolts([[[-24, 15, -34], [24, 19, -36], 0.09], [[-20, 27, -36], [-2, 14, -34]], [[20, 28, -36], [4, 13, -34]]], '#ffd9c8');
  const hl = new THREE.PointLight('#cfdcff', 0, 10, 1.5), face = new THREE.PointLight('#ffe9dd', 0, 7, 1.4), ember = new THREE.PointLight('#ff5a2a', 0, 16, 1.3), runeL = new THREE.PointLight('#ff6a2a', 9, 7, 1.5); scene.add(hl, face, ember, runeL);
  const post = { impact: 0, flash: 0, ca: 0, blur: 0, center: [0.5, 0.5], grade: 0.4, focus: 6, aperture: 0.001, desat: 0, capY: 0.79 };

  const tSW = wordT(/SWORD/, 0, S(0).t0 + 2), tHang = S(1).t1 - 0.75, t2 = S(2).t0, t6 = S(6).t0, tPull = t6 + 1.3, tGal = t6 + 3.9, tWalk = t6 + 6.6, tARMY = wordT(/ARMY/, 7, S(7).t0 + 1), tEnd = S(9).t0, tSlam = tEnd + 0.5, tArmy = tEnd + 3.2, tOut = tEnd + 6.1;
  const kicks = [[tSW, 0.08, 0.5], [t2 + 1.2, 0.16, 0.8], [t2 + 2.3, 0.3, 0.9], [t6 + 0.5, 0.06, 0.8], [tPull, 0.45, 1.5], [tARMY, 0.1, 0.6], [tSlam, 0.4, 1.1], [tSlam + 1.4, 0.35, 0.9]];
  for (let r = 0; r < 8; r++) kicks.push([tArmy + 0.75 + r * 0.2, 0.12, 0.4]);
  const cam = (t, p, l, fov, k = 1) => { const s = shake(t, kicks); camera.position.set(p[0] + s.x * k, p[1] + s.y * k, p[2]); camera.up.set(s.r * k, 1, 0); camera.lookAt(l[0] + s.x * 0.5 * k, l[1] + s.y * 0.5 * k, l[2]); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } post.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]); };
  const mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
  const walk = (a, x, z, t, sp = 1.1, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.y = ry; a.applyWalkCycle(0, { amplitude: 0.4, distanceMeters: t * sp, lean: 0.02 }); };
  const still = (a, x, z, t, ry = 0) => { a.resetPose(); a.root.visible = true; a.root.position.set(x, 0, z); a.root.rotation.y = ry; a.applyIdleBreathing(t, x * 7); };
  const kneel = (a, u, look = 0.75) => { const J = a.joints, e = ease.inOut(clamp01(u)); J.hips.position.y = lerp(2.0, 0.95, e); J.leftLeg.rotation.x = lerp(0, -1.42, e); J.rightLeg.rotation.x = lerp(0, 1.25, e); J.torso.rotation.x = lerp(0, 0.55, e); J.head.rotation.x = lerp(0, look, e); J.leftArm.rotation.x = lerp(0, -0.9, e); J.rightArm.rotation.x = lerp(0, -0.7, e); };
  const shoulder = (x, z) => { pal.joints.leftArm.rotation.set(-1.2, 0, 0); sword.visible = true; sword.position.set(x + arm, 0.9, z + 0.42); sword.rotation.set(-1.0, 0, 0.1); }; // 10 m of steel resting on his shoulder
  const overhead = (x, z, t) => { pal.joints.leftArm.rotation.set(-3.05, 0, 0); sword.visible = true; sword.position.set(x + arm, 1.75, z + 0.04); sword.rotation.set(0.04, 0, -0.1 + Math.sin(t * 1.5) * 0.015); };

  function update(t) {
    Object.assign(post, { impact: 0, flash: 0, ca: 0, blur: 0, desat: 0, aperture: 0.0008, capY: 0.79 });
    L.sky.uniforms.dark.value = 0; L.key.intensity = 1.7; L.rim.intensity = 2.6; hl.intensity = 0; face.intensity = 0; ember.intensity = 0; hat.visible = false; pal.hat.visible = t < tHang || t >= tOut; pal.setFace('deadpan');
    for (const o of [hero.root, pal.root, king.root, guard.root, sword, ...army.map((a) => a.root)]) o.visible = false;
    let side = 0, hx = 0, hz = 0, power = 0, galU = 0, boltU = 0, crowd = 1, liftP = 0, fear = 0;
    const hang = () => { hat.visible = true; const w = Math.exp(-(t - tHang) * 2.2) * Math.sin((t - tHang) * 11) * 0.22; hat.position.set(-1.02, 1.5, 0.02); hat.rotation.set(0.15, 0.4, 0.62 + w); };
    const bigs = (z) => { king.root.visible = guard.root.visible = true; king.root.position.set(3.6, 0, z); king.root.rotation.y = -0.25; king.face('angry'); king.stand(t); king.j.head.rotation.x = 0.4; guard.root.position.set(-5.2, 0, z - 2); guard.root.rotation.y = 0.35; guard.face('angry'); guard.stand(t, 2); guard.j.head.rotation.x = 0.35; };

    if (t < S(1).t0) { // ---- 0: the sword stands in the square, everyone kneels around it
      const u = seg(t, 0, S(1).t0); planted(); bigs(-9); hz = 3; crowd = 1;
      if (t < tSW - 0.15) cam(t, mix([-2.3, 0.5, 8.6], [-1.7, 0.6, 7.4], ease.out(u)), [0.15, 4.3, 0], 56);
      else { const v = seg(t, tSW - 0.15, S(1).t0); cam(t, mix([1.5, 0.35, 3.6], [1.2, 0.4, 3.3], v), mix([0, 5.4, -0.5], [0, 2.6, 0], ease.inOut(v)), 58); post.ca = Math.max(0, 0.6 - (t - tSW) * 2); }
      ember.position.set(0, 3, -3); ember.intensity = 22;
    } else if (t < t2) { // ---- 1: the farmer strolls over and hangs his hat on it
      planted(); hz = 0.3; const u = seg(t, S(1).t0, tHang - 0.45), x = lerp(-2.5, -1.02, u);
      if (u < 1) walk(pal, x, 0.35, t, 1.5, Math.PI / 2 * 0.8); else { still(pal, -1.02, 0.35, t, 0.25); const k = ease.inOut(clamp01((t - tHang + 0.45) / 0.4)) * (1 - clamp01((t - tHang - 0.25) / 0.35)); pal.joints.leftArm.rotation.x = -2.5 * k; }
      if (t >= tHang) hang(); still(hero, 1.5, 0.5, t, -0.25); cam(t, mix([-0.5, 1.15, 7.8], [-0.25, 1.2, 6.2], ease.inOut(seg(t, S(1).t0, t2))), mix([-0.6, 1.5, 0], [-0.15, 1.3, 0], u), 42); side = 0; bigs(-12); hx = 0; face.position.set(-0.6, 2.3, 3); face.intensity = 9;
    } else if (t < S(3).t0) { // ---- 2: dead silence. then the steps
      const d = t - t2; planted(); hang(); hz = 0.3; fear = 1;
      if (d < 1.15) { cam(t, [-1.7, 1.5, lerp(2.5, 2.1, d / 1.15)], [-0.95, 1.55, 0], 34); post.aperture = 0.004; face.position.set(-1.8, 2.2, 1.8); face.intensity = 4; }
      else { still(pal, -1.02, 0.35, t, Math.PI + 0.1); still(hero, 1.3, 0.6, t, Math.PI - 0.1); king.root.visible = true; king.root.rotation.y = 0; king.face('angry'); const k = clamp01((d - 1.15) / 1.15); king.root.position.set(3.1, 0, lerp(-13, -7.6, ease.inOut(k))); king.walk((d - 1.2) * 1.36 / 2.6 + 0.6, 2.6); if (d > 2.3) king.stand(t); king.j.head.rotation.x = 0.4; cam(t, mix([-0.5, 0.5, 7.4], [-0.6, 0.6, 6.8], d - 1.15), mix([0.8, 3.6, -5], [1.4, 5.0, -6], k), 58); ember.position.set(2, 4, -3); ember.intensity = 18; }
    } else if (t < S(4).t0 || (t >= S(7).t0 && t < S(8).t0)) { // ---- 3 / 7: the King's face
      const b = t >= S(7).t0, i = b ? 7 : 3, u = seg(t, S(i).t0, S(i + 1).t0), tb = b ? tARMY : wordT(/WHO/, 3, S(3).t0), k = t > tb ? ease.out(clamp01((t - tb) / 0.25)) : 0, e = [0, 9.45 * 1.15, -6.7];
      king.root.visible = true; king.root.position.set(0, 0, -7.6); king.root.rotation.y = 0; king.stand(t); king.j.head.rotation.x = 0.1; crowd = 0; king.face(b ? (speaking(t, 7) && Math.floor(t * 8) % 3 === 0 ? 'talk' : 'shock') : speaking(t, 3) ? 'talk' : 'angry');
      cam(t, [lerp(0.6, 0.25, u), e[1] - 0.3, e[2] + lerp(5.2, 4.5, u) - k * 0.6], [0, e[1] - 0.1, e[2]], 40, 0.6); L.key.intensity = 0.9; L.rim.intensity = 2.2; ember.position.set(4.5, 7.5, -5); ember.intensity = 12; post.ca = k * Math.max(0, 0.8 - (t - tb) * 2); post.capY = 0.83;
    } else if (t < S(5).t0) { // ---- 4: "Sorry. I thought it was a fence."
      const u = seg(t, S(4).t0, S(5).t0); planted(); hang(); still(pal, -0.15, 1.1, t, 0); pal.joints.head.rotation.x = -0.22; pal.joints.head.rotation.z = 0.06; pal.setFace(speaking(t, 4) && Math.floor(t * 7) % 2 ? 'talk' : 'deadpan'); cam(t, mix([0.35, 1.2, 4.1], [0.25, 1.25, 3.5], u), [-0.12, 1.12, 1.1], 36); hx = -0.1; hz = 1.1; post.aperture = 0.004; fear = 1; post.capY = 0.82;
    } else if (t < t6) { // ---- 5: "Give it back to him."
      const u = seg(t, S(5).t0, t6); planted(); hang(); still(hero, 0.1, 1.2, t, -0.3); hero.joints.head.rotation.y = -0.2; cam(t, mix([0.3, 1.55, 3.7], [0.2, 1.5, 3.3], u), [0.05, 1.4, 1.2], 38); hz = 1.2; power = 0.25; post.aperture = 0.004; fear = 1;
    } else if (t < tPull) { // ---- 6a: one hand
      const d = t - t6; planted(d > 0.5 ? (d - 0.5) * 0.25 : 0, d > 0.5 ? Math.sin(t * 60) * 0.004 : 0); still(pal, -1.02, 0.3, t, 0.15); pal.joints.leftArm.rotation.set(-2.75 * ease.inOut(clamp01(d / 0.4)), 0, 0); hz = 0.3; fear = 1; liftP = clamp01(d - 0.5) * 0.25; cam(t, mix([-0.9, 0.7, 4.6], [-0.7, 0.9, 3.8], ease.inOut(d / 1.3)), [-0.45, 1.2, 0], 42);
    } else if (t < tGal) { // ---- 6b: it comes out of the ground
      const d = t - tPull, k = ease.expo(clamp01(d / 0.5)); planted(0.2 + 2.1 * k, 0.05 * k); still(pal, -1.02, 0.3, t, 0.15); pal.joints.leftArm.rotation.set(-3.05, 0, 0); still(hero, 1.5, 0.4, t, -0.2); hz = 0.2; power = k; liftP = k; fear = 1; const e = ease.out(clamp01(d / 2.2));
      cam(t, mix([-0.6, 0.6, 4.2], [1.4, 1.0, 10.6], e), mix([-0.5, 1.4, 0], [0, 3.9, 0], e), 50); post.flash = Math.max(0, 0.35 - d * 4); post.ca = Math.max(0, 1 - d * 2); post.blur = Math.max(0, 0.8 - d * 2.5); ember.position.set(0, 1.5, 1.5); ember.intensity = 30 * Math.max(0, 1 - d);
    } else if (t < tWalk) { // ---- 6c: sky opens above the blade
      const v = t - tGal; hz = -1; still(pal, -0.45, hz, t, 0); overhead(-0.45, hz, t); galU = clamp01(v / 0.8); boltU = v < 1 ? 1 : 0.55 + 0.45 * Math.sin(t * 9); L.sky.uniforms.dark.value = 0.85; post.desat = 0.55; power = 0.8; liftP = 0.8; cam(t, [lerp(0.7, -0.3, v / 2.7), 0.45, hz + lerp(6.6, 7.6, v / 2.7)], [0, lerp(3.9, 4.6, v / 2.7), hz - 1], 60); hl.position.set(0, 5, hz - 4); hl.intensity = 16 * galU; crowd = 0.5; side = 1; post.flash = Math.max(0, 0.25 - v * 2);
    } else if (t < S(7).t0) { // ---- 6d: two friends, one sword, toward the King
      const v = t - tWalk; hz = -2.5 + v * 1.15; walk(pal, -0.75, hz, t, 1.15); walk(hero, 0.95, hz - 0.1, t + 0.5, 1.15); shoulder(-0.75, hz); power = 0.8; liftP = 0.55; hl.position.set(hx + 2, 3, hz - 2); hl.intensity = 3; bigs(hz - 12); king.face('shock'); guard.face('shock'); const u = ease.inOut(v / 3.6); cam(t, mix([-0.6, 0.55, hz + 7.2], [0.5, 1.15, hz + 5.2], u), mix([0, 2.0, hz], [0.05, 1.3, hz], u), 48); ember.position.set(0, 3, hz - 5); ember.intensity = 18;
    } else if (t < tEnd) { // ---- 8: "It's pretty light."
      const u = seg(t, S(8).t0, tEnd); hz = 1; still(pal, -0.15, hz, t, 0); shoulder(-0.15, hz); pal.joints.head.rotation.x = -0.12; pal.setFace(speaking(t, 8) && Math.floor(t * 7) % 2 ? 'talk' : 'smug'); cam(t, mix([0.35, 1.2, 4.2], [0.2, 1.2, 3.6], u), [0.0, 1.15, hz], 38); hx = -0.1; power = 0.3; L.rim.intensity = 1; hl.position.set(2, 3, -1); hl.intensity = 2; post.aperture = 0.003; post.capY = 0.82;
    } else if (t < tArmy) { // ---- 9a: slams it back. the King goes down on one knee
      const d = t - tEnd, k = clamp01(d / 0.5); king.root.visible = true; king.root.position.set(3.4, 0, -6.6); king.root.rotation.y = -0.2; king.face('shock'); king.bow(Math.pow(clamp01((d - 0.95) / 0.95), 2), t); planted(3.2 * (1 - k * k * k)); still(pal, -1.4, 0.9, t, Math.PI - 0.2); pal.joints.leftArm.rotation.x = -2.2 * (1 - clamp01((d - 0.5) / 0.4)); still(hero, 1.4, 1.0, t, Math.PI + 0.1); hz = 0.5; side = 1; L.rim.intensity = 1.3; power = 0.35; cam(t, mix([-0.9, 0.8, 9.2], [-0.8, 0.95, 8.4], ease.out(d / 2.7)), mix([0.8, 4.6, -4], [1.2, 3.6, -4], ease.inOut(clamp01((d - 0.9) / 1))), 58); ember.position.set(0, 2, -2); ember.intensity = 18; post.ca = Math.max(0, 0.6 - Math.abs(d - 0.5) * 3);
    } else if (t < tOut) { // ---- 9b: every giant in the city kneels to a farmer
      const d = t - tArmy; crowd = 0; planted(); sword.position.z = 1; hz = 5 + d; walk(pal, -0.6, hz, t, 1); walk(hero, 0.6, hz, t + 0.4, 1); army.forEach((a) => { a.root.visible = true; a.face('closed'); a.bow((d - 0.2 - a.row * 0.2) / 0.5, t + a.row); a.root.position.set(a.s * 6.6, 0, -8 + a.row * 4.9); }); const e = ease.inOut(clamp01(d / 2.7)); cam(t, mix([0, 7, 20], [0, 24, 23], e), mix([0, 2.5, 2], [0, 0, 5], e), 50, 1.4); L.key.intensity = 2.2; hl.position.set(0, 4, hz); hl.intensity = 18; power = 0.6;
    } else { // ---- 9c: hat back on, home for dinner
      const d = t - tOut; hz = -3 + d * 1.15; walk(pal, -0.75, hz, t, 1.15); walk(hero, 0.85, hz - 0.05, t + 0.5, 1.15); pal.setFace('happy'); const k = 1 - clamp01((d - 0.5) / 0.5); pal.joints.leftArm.rotation.x = lerp(pal.joints.leftArm.rotation.x, -2.7, k); power = 0.75; liftP = 0.45; planted(); sword.position.z = hz - 6;
      [king, guard].forEach((g, i) => { g.root.visible = true; g.root.position.set((i ? -1 : 1) * 4.8, 0, hz - 10); g.root.rotation.y = i ? 0.3 : -0.3; g.face('closed'); g.bow(1, t + i); }); cam(t, mix([0.1, 0.75, hz + 7.2], [0, 1.1, hz + 5.4], ease.inOut(clamp01(d / 3))), [0.04, 1.3, hz], 47); ember.position.set(0, 3, hz - 5); ember.intensity = 22;
    }

    if ((hero.root.visible || pal.root.visible) && !hl.intensity) { hl.position.set(hx - 1.4, 2.6, hz - 1.6); hl.intensity = 9 * power; }
    if ((hero.root.visible || pal.root.visible) && !face.intensity) { face.position.set(hx + 1.1, 2.1, hz + 2.2); face.intensity = 5; }
    runeL.visible = sword.visible; runeL.position.set(sword.position.x + 0.6, 2.2, sword.position.z + 1); runeL.intensity = 6 + Math.sin(t * 5) * 1.5;
    floor.lift(t, hx, hz, liftP, 1.6); rocks.update(t, hx, hz, crowd ? power : 0, camera.position); trails.update(t, hx, hz, crowd ? power : 0, post.focus + 0.7); motes.update(t, hx, hz, Math.max(0.3, power));
    crack.update(t, tPull, 0, 0.1, 1.5); if (t > tSlam) crack.update(t, tSlam, 0, 0.1, 1.2); gal.update(t, galU); sky.update(t, boltU);
    folk.forEach((f, i) => { const a = f.a; a.root.visible = crowd > 0 && (!side || f.s === side); if (!a.root.visible) return; a.resetPose(); a.root.position.set(f.x + f.s * (liftP * 1.2 + fear * 0.5), 0, f.z + hz - 2); a.root.rotation.y = -f.s * 1.35; a.applyIdleBreathing(t, i); if (fear && i % 3) { a.joints.torso.rotation.x = -0.14; a.joints.leftArm.rotation.x = -2.3; a.joints.rightArm.rotation.x = -2.3; a.setFace('terror'); } else { kneel(a, 1); a.setFace('worried'); } });
    L.key.position.set(hx + 7, 15, hz + 12); L.key.target.position.set(hx, 1, hz - 2); L.rim.position.set(hx - 6, 9, hz - 14); L.rim.target.position.set(hx, 1, hz);
  }
  update(0);
  return { scene, camera, update, post, dof: true, bloom: [0.42, 0.5, 1.0], exposure: 1.12 };
}
